export * as LocalModels from "./local-models"

import type { ModelInfo, ProviderInfo } from "@opencode/client"
import { Option, Schema } from "effect"
import { spawnSync } from "node:child_process"
import os from "node:os"

// CabelLocalCode runs local models only, so the CLI can read the machine's real limits and ask each local runtime what
// it holds. This module keeps that hardware and endpoint probing out of the command handlers.

export type Fit = "gpu" | "cpu" | "too-large" | "unknown"

export type Gpu = {
  readonly name: string
  readonly total: number
  readonly free: number
}

export type Hardware = {
  readonly cpu: string
  readonly ramTotal: number
  readonly ramFree: number
  readonly gpus: ReadonlyArray<Gpu>
}

export type LocalModel = {
  readonly providerID: string
  readonly id: string
  readonly name: string
  readonly state: "loaded" | "ready" | "available" | "remote"
  readonly size?: number
  readonly parameters?: string
  readonly quantization?: string
  readonly context?: number
  /** Bytes the runtime reports for a loaded model, and whether it sits in VRAM. */
  readonly loadedMemory?: number
  readonly loadedOnGpu?: boolean
  /** Estimated bytes needed to load the model, used for the fit verdict. */
  readonly need?: number
  readonly fit: Fit
  readonly isNew: boolean
}

export type Report = {
  readonly hardware: Hardware
  readonly models: ReadonlyArray<LocalModel>
}

type Entry = {
  readonly downloaded: boolean
  readonly loaded: boolean
  readonly size?: number
  readonly parameters?: string
  readonly quantization?: string
  readonly context?: number
  readonly loadedMemory?: number
  readonly loadedOnGpu?: boolean
  readonly remote?: boolean
}

const OllamaDetails = Schema.Struct({
  family: Schema.String.pipe(Schema.optional),
  parameter_size: Schema.String.pipe(Schema.optional),
  quantization_level: Schema.String.pipe(Schema.optional),
  context_length: Schema.Finite.pipe(Schema.optional),
})

const OllamaTags = Schema.Struct({
  models: Schema.Array(
    Schema.Struct({
      name: Schema.String,
      model: Schema.String,
      size: Schema.Finite,
      details: OllamaDetails,
    }),
  ),
})

const OllamaPs = Schema.Struct({
  models: Schema.Array(
    Schema.Struct({
      name: Schema.String,
      model: Schema.String,
      size: Schema.Finite,
      size_vram: Schema.Finite,
    }),
  ),
})

const OllamaShow = Schema.Struct({
  parameters: Schema.String.pipe(Schema.optional),
  serving_context_length: Schema.Finite.pipe(Schema.optional),
  model_info: Schema.Record(Schema.String, Schema.Unknown).pipe(Schema.optional),
})

const LmStudioModels = Schema.Struct({
  data: Schema.Array(
    Schema.Struct({
      id: Schema.String,
      state: Schema.String.pipe(Schema.optional),
      arch: Schema.String.pipe(Schema.optional),
      quantization: Schema.String.pipe(Schema.optional),
      max_context_length: Schema.Finite.pipe(Schema.optional),
    }),
  ),
})

const OpenAIModels = Schema.Struct({
  data: Schema.Array(Schema.Struct({ id: Schema.String })),
})

const timeout = 2_500

export async function inspect(
  providers: ReadonlyArray<ProviderInfo>,
  models: ReadonlyArray<ModelInfo>,
  known: ReadonlySet<string>,
): Promise<Report> {
  const hardware = detectHardware()
  const probes = new Map<string, Map<string, Entry>>()
  await Promise.all(
    providers.map(async (provider) => {
      probes.set(provider.id, await probe(provider))
    }),
  )
  return {
    hardware,
    models: models
      .map((model) => {
        const probe = probes.get(model.providerID)
        return classify(model, probe?.get(model.id) ?? probe?.get(""), hardware, known)
      })
      .toSorted(compare),
  }
}

function classify(
  model: ModelInfo,
  entry: Entry | undefined,
  hardware: Hardware,
  known: ReadonlySet<string>,
): LocalModel {
  const key = `${model.providerID}/${model.id}`
  const size = entry?.size
  const need = size === undefined ? undefined : Math.round(size * 1.1 + 512 * 1024 * 1024)
  const state = entry?.remote
    ? "remote"
    : entry?.loaded
      ? "loaded"
      : entry?.downloaded
        ? "ready"
        : "available"
  return {
    providerID: model.providerID,
    id: model.id,
    name: model.name,
    state,
    size,
    parameters: entry?.parameters,
    quantization: entry?.quantization,
    context: entry?.context,
    loadedMemory: entry?.loadedMemory,
    loadedOnGpu: entry?.loadedOnGpu,
    need,
    fit: fit(need, hardware),
    isNew: !known.has(key),
  }
}

function compare(a: LocalModel, b: LocalModel) {
  const rank = (model: LocalModel) => (model.state === "loaded" ? 0 : model.isNew ? 1 : 2)
  return rank(a) - rank(b) || a.id.localeCompare(b.id)
}

function fit(need: number | undefined, hardware: Hardware): Fit {
  if (need === undefined) return "unknown"
  if (hardware.gpus.some((gpu) => need <= gpu.total)) return "gpu"
  if (need <= hardware.ramTotal) return "cpu"
  return "too-large"
}

export function detectHardware(): Hardware {
  return {
    cpu: os.cpus()[0]?.model.trim() ?? "unknown CPU",
    ramTotal: os.totalmem(),
    ramFree: os.freemem(),
    gpus: queryGpus(),
  }
}

function queryGpus(): ReadonlyArray<Gpu> {
  const result = spawnSync(
    "nvidia-smi",
    ["--query-gpu=name,memory.total,memory.free", "--format=csv,noheader,nounits"],
    { encoding: "utf8", timeout: 3_000, windowsHide: true },
  )
  if (result.status !== 0 || !result.stdout) return []
  return result.stdout
    .trim()
    .split(/\r?\n/)
    .flatMap((line) => {
      const [name, total, free] = line.split(",").map((part) => part.trim())
      if (!name || !total || !free) return []
      return [{ name, total: Number(total) * 1024 * 1024, free: Number(free) * 1024 * 1024 }]
    })
}

async function probe(provider: ProviderInfo): Promise<Map<string, Entry>> {
  const baseURL = typeof provider.settings?.baseURL === "string" ? provider.settings.baseURL : undefined
  const remote = baseURL !== undefined && !isLoopback(baseURL)
  if (remote) return new Map([["", { downloaded: true, loaded: false, remote: true }]])
  const kind = providerKind(provider.id, baseURL)
  if (kind === "ollama") return probeOllama(rootURL(baseURL, process.env.OLLAMA_HOST, 11434))
  if (kind === "lmstudio") return probeLmStudio(rootURL(baseURL, process.env.LMSTUDIO_HOST, 1234))
  return probeOpenAI(rootURL(baseURL, process.env.VLLM_HOST, 8000))
}

function providerKind(id: string, baseURL: string | undefined) {
  if (id === "ollama" || id === "lmstudio") return id
  if (baseURL === undefined) return "openai"
  const port = URL.canParse(baseURL) ? new URL(baseURL).port : undefined
  if (port === "11434") return "ollama"
  if (port === "1234") return "lmstudio"
  return "openai"
}

function rootURL(baseURL: string | undefined, fallback: string | undefined, port: number) {
  const raw = baseURL ?? fallback ?? `http://127.0.0.1:${port}`
  const withScheme = raw.includes("://") ? raw : `http://${raw}`
  return withScheme.replace(/\/+$/, "").replace(/\/(?:v1|api)$/, "")
}

function isLoopback(value: string) {
  if (!URL.canParse(value)) return false
  const { hostname } = new URL(value)
  return (
    hostname === "localhost" ||
    hostname === "0.0.0.0" ||
    hostname === "::1" ||
    hostname === "[::1]" ||
    hostname.startsWith("127.") ||
    hostname.endsWith(".localhost")
  )
}

async function probeOllama(root: string) {
  const entries = new Map<string, Entry>()
  const tags = await getJson(`${root}/api/tags`, OllamaTags)
  const summaries = tags?.models ?? []
  const contexts = await Promise.all(summaries.map((model) => probeOllamaContext(root, model.model)))
  summaries.forEach((model, index) => {
    entries.set(model.model, {
      downloaded: true,
      loaded: false,
      size: model.size,
      parameters: model.details.parameter_size,
      quantization: model.details.quantization_level,
      context: contexts[index] ?? model.details.context_length,
    })
  })
  const running = await getJson(`${root}/api/ps`, OllamaPs)
  for (const model of running?.models ?? []) {
    const current = entries.get(model.model)
    entries.set(model.model, {
      downloaded: true,
      loaded: true,
      size: current?.size,
      parameters: current?.parameters,
      quantization: current?.quantization,
      context: current?.context,
      loadedMemory: model.size,
      loadedOnGpu: model.size_vram > 0,
    })
  }
  return entries
}

async function probeOllamaContext(root: string, model: string) {
  const response = await fetch(`${root}/api/show`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ model }),
    signal: AbortSignal.timeout(timeout),
  }).catch(() => undefined)
  if (response === undefined || !response.ok) return undefined
  const body = await response.json().catch(() => undefined)
  const show = Option.getOrUndefined(Schema.decodeUnknownOption(OllamaShow)(body))
  if (show === undefined) return undefined
  const configured = show.parameters
    ?.split(/\r?\n/)
    .map((line) => /^\s*num_ctx\s+(\S+)\s*$/.exec(line)?.[1])
    .map((value) => (value === undefined ? undefined : Number(value)))
    .find((value) => value !== undefined && Number.isSafeInteger(value) && value > 0)
  if (configured !== undefined) return configured
  if (show.serving_context_length !== undefined && show.serving_context_length > 0)
    return show.serving_context_length
  return Object.entries(show.model_info ?? {}).flatMap(([key, value]) =>
    key.endsWith(".context_length") && typeof value === "number" && value > 0 ? [value] : [],
  )[0]
}

async function probeLmStudio(root: string) {
  const entries = new Map<string, Entry>()
  const response = await getJson(`${root}/api/v0/models`, LmStudioModels)
  for (const model of response?.data ?? []) {
    entries.set(model.id, {
      downloaded: true,
      loaded: model.state === "loaded",
      quantization: model.quantization,
      context: model.max_context_length,
    })
  }
  return entries
}

async function probeOpenAI(root: string) {
  const entries = new Map<string, Entry>()
  const response = await getJson(`${root}/v1/models`, OpenAIModels)
  for (const model of response?.data ?? []) entries.set(model.id, { downloaded: true, loaded: false })
  return entries
}

async function getJson<A, I>(url: string, schema: Schema.Codec<A, I>): Promise<A | undefined> {
  const response = await fetch(url, { signal: AbortSignal.timeout(timeout) }).catch(() => undefined)
  if (response === undefined || !response.ok) return undefined
  const body = await response.json().catch(() => undefined)
  return Option.getOrUndefined(Schema.decodeUnknownOption(schema)(body))
}
