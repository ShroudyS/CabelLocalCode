import { LocalModel } from "@opencode/schema/local-model"
import type { Model } from "@opencode/schema/model"
import { Provider } from "@opencode/schema/provider"
import { Option, Schema } from "effect"
import { spawn, spawnSync } from "node:child_process"
import { existsSync } from "node:fs"
import os from "node:os"
import { detectGpus } from "./local-gpu.js"

export type Fit = LocalModel.Fit
export type Gpu = LocalModel.Gpu
export type Hardware = LocalModel.Hardware
export type LocalModelInfo = LocalModel.Info
export type Report = LocalModel.Report
export type Runtime = LocalModel.Runtime
export type CatalogEntry = LocalModel.CatalogEntry

export type PullProgress = {
  readonly status: string
  readonly completed: number
  readonly total: number
}

const GB = 1024 * 1024 * 1024

// Sizes are the Q4 quantizations Ollama serves by default. A few percent of drift is fine: the fit badge only
// needs the ballpark, and the runtime reports the exact size once a model is downloaded.
export const CATALOG: ReadonlyArray<{
  readonly id: string
  readonly name: string
  readonly description: string
  readonly size: number
  readonly parameters: string
  readonly quantization: string
}> = [
  // Coding models, smallest first.
  {
    id: "qwen2.5-coder:0.5b",
    name: "Qwen2.5 Coder 0.5B",
    description: "Tiny coding model for weak machines and quick edits.",
    size: Math.round(0.4 * GB),
    parameters: "0.5B",
    quantization: "Q4_K_M",
  },
  {
    id: "qwen2.5-coder:1.5b",
    name: "Qwen2.5 Coder 1.5B",
    description: "Fast everyday coding on a laptop.",
    size: Math.round(1.0 * GB),
    parameters: "1.5B",
    quantization: "Q4_K_M",
  },
  {
    id: "qwen2.5-coder:3b",
    name: "Qwen2.5 Coder 3B",
    description: "Compact coding model that beats the 1.5B on real edits.",
    size: Math.round(1.9 * GB),
    parameters: "3B",
    quantization: "Q4_K_M",
  },
  {
    id: "qwen2.5-coder:7b",
    name: "Qwen2.5 Coder 7B",
    description: "The sweet spot between speed and code quality.",
    size: Math.round(4.7 * GB),
    parameters: "7B",
    quantization: "Q4_K_M",
  },
  {
    id: "qwen2.5-coder:14b",
    name: "Qwen2.5 Coder 14B",
    description: "Stronger coding for 16 GB cards and up.",
    size: Math.round(9.0 * GB),
    parameters: "14B",
    quantization: "Q4_K_M",
  },
  {
    id: "qwen2.5-coder:32b",
    name: "Qwen2.5 Coder 32B",
    description: "The strongest Qwen2.5 coder; wants a 24 GB card.",
    size: Math.round(20.0 * GB),
    parameters: "32B",
    quantization: "Q4_K_M",
  },
  {
    id: "qwen3-coder:30b",
    name: "Qwen3 Coder 30B",
    description: "Mixture-of-experts coder with fast active paths; 24 GB card.",
    size: Math.round(19.0 * GB),
    parameters: "30B",
    quantization: "Q4_K_M",
  },
  {
    id: "deepseek-coder:1.3b",
    name: "DeepSeek Coder 1.3B",
    description: "Tiny DeepSeek coder for completions on any machine.",
    size: Math.round(0.8 * GB),
    parameters: "1.3B",
    quantization: "Q4_K_M",
  },
  {
    id: "deepseek-coder:6.7b",
    name: "DeepSeek Coder 6.7B",
    description: "An older but still solid coding model.",
    size: Math.round(3.8 * GB),
    parameters: "6.7B",
    quantization: "Q4_K_M",
  },
  {
    id: "deepseek-coder:33b",
    name: "DeepSeek Coder 33B",
    description: "Large DeepSeek coder; needs a 24 GB card.",
    size: Math.round(19.0 * GB),
    parameters: "33B",
    quantization: "Q4_K_M",
  },
  {
    id: "deepseek-coder-v2:16b",
    name: "DeepSeek Coder V2 16B",
    description: "Mixture-of-experts coder with strong benchmarks for its size.",
    size: Math.round(8.9 * GB),
    parameters: "16B",
    quantization: "Q4_K_M",
  },
  {
    id: "deepseek-r1:1.5b",
    name: "DeepSeek R1 1.5B",
    description: "Tiny reasoning model for quick logic checks.",
    size: Math.round(1.1 * GB),
    parameters: "1.5B",
    quantization: "Q4_K_M",
  },
  {
    id: "deepseek-r1:7b",
    name: "DeepSeek R1 7B",
    description: "Reasoning on a mainstream 8 GB card.",
    size: Math.round(4.7 * GB),
    parameters: "7B",
    quantization: "Q4_K_M",
  },
  {
    id: "deepseek-r1:8b",
    name: "DeepSeek R1 8B",
    description: "Reasoning tuned on Llama 3.1, with a slightly larger base.",
    size: Math.round(4.9 * GB),
    parameters: "8B",
    quantization: "Q4_K_M",
  },
  {
    id: "deepseek-r1:14b",
    name: "DeepSeek R1 14B",
    description: "Deep reasoning for 16 GB cards.",
    size: Math.round(9.0 * GB),
    parameters: "14B",
    quantization: "Q4_K_M",
  },
  {
    id: "deepseek-r1:32b",
    name: "DeepSeek R1 32B",
    description: "The heaviest R1 that fits a 24 GB card.",
    size: Math.round(20.0 * GB),
    parameters: "32B",
    quantization: "Q4_K_M",
  },
  {
    id: "codellama:7b",
    name: "Code Llama 7B",
    description: "Meta's coding model with fill-in-the-middle support.",
    size: Math.round(3.8 * GB),
    parameters: "7B",
    quantization: "Q4_K_M",
  },
  {
    id: "codellama:13b",
    name: "Code Llama 13B",
    description: "Larger Code Llama for tougher refactors.",
    size: Math.round(7.4 * GB),
    parameters: "13B",
    quantization: "Q4_K_M",
  },
  {
    id: "codegemma:2b",
    name: "CodeGemma 2B",
    description: "Tiny Gemma coder for fast completions.",
    size: Math.round(1.6 * GB),
    parameters: "2B",
    quantization: "Q4_K_M",
  },
  {
    id: "codegemma:7b",
    name: "CodeGemma 7B",
    description: "Gemma coding model for everyday work.",
    size: Math.round(5.0 * GB),
    parameters: "7B",
    quantization: "Q4_K_M",
  },
  {
    id: "starcoder2:3b",
    name: "StarCoder2 3B",
    description: "Tiny code model trained on many languages.",
    size: Math.round(1.7 * GB),
    parameters: "3B",
    quantization: "Q4_K_M",
  },
  {
    id: "starcoder2:7b",
    name: "StarCoder2 7B",
    description: "Mid-size StarCoder for completion and edits.",
    size: Math.round(4.0 * GB),
    parameters: "7B",
    quantization: "Q4_K_M",
  },
  {
    id: "starcoder2:15b",
    name: "StarCoder2 15B",
    description: "Larger StarCoder for harder completion tasks.",
    size: Math.round(9.1 * GB),
    parameters: "15B",
    quantization: "Q4_K_M",
  },
  {
    id: "granite-code:3b",
    name: "Granite Code 3B",
    description: "IBM's code model with a small footprint.",
    size: Math.round(2.0 * GB),
    parameters: "3B",
    quantization: "Q4_K_M",
  },
  {
    id: "granite-code:8b",
    name: "Granite Code 8B",
    description: "IBM's code model for mainstream cards.",
    size: Math.round(4.9 * GB),
    parameters: "8B",
    quantization: "Q4_K_M",
  },
  {
    id: "granite-code:20b",
    name: "Granite Code 20B",
    description: "IBM's code model; wants a 24 GB card.",
    size: Math.round(12.0 * GB),
    parameters: "20B",
    quantization: "Q4_K_M",
  },
  {
    id: "yi-coder:1.5b",
    name: "Yi Coder 1.5B",
    description: "Tiny multilingual code model.",
    size: Math.round(0.9 * GB),
    parameters: "1.5B",
    quantization: "Q4_K_M",
  },
  {
    id: "yi-coder:9b",
    name: "Yi Coder 9B",
    description: "Multilingual code model for 12 GB cards.",
    size: Math.round(5.3 * GB),
    parameters: "9B",
    quantization: "Q4_K_M",
  },
  {
    id: "devstral:24b",
    name: "Devstral 24B",
    description: "Mistral's agentic coding model; needs a 24 GB card.",
    size: Math.round(14.0 * GB),
    parameters: "24B",
    quantization: "Q4_K_M",
  },
  {
    id: "magicoder:7b",
    name: "Magicoder 7B",
    description: "Instruction-tuned code model for daily edits.",
    size: Math.round(3.9 * GB),
    parameters: "7B",
    quantization: "Q4_K_M",
  },
  {
    id: "opencoder:1.5b",
    name: "OpenCoder 1.5B",
    description: "Compact fully open code model for small machines.",
    size: Math.round(1.0 * GB),
    parameters: "1.5B",
    quantization: "Q4_K_M",
  },
  // General models, smallest first.
  {
    id: "qwen3:0.6b",
    name: "Qwen3 0.6B",
    description: "The smallest Qwen3 for quick answers and classification.",
    size: Math.round(0.5 * GB),
    parameters: "0.6B",
    quantization: "Q4_K_M",
  },
  {
    id: "qwen3:1.7b",
    name: "Qwen3 1.7B",
    description: "Tiny reasoning model that runs almost anywhere.",
    size: Math.round(1.4 * GB),
    parameters: "1.7B",
    quantization: "Q4_K_M",
  },
  {
    id: "qwen3:4b",
    name: "Qwen3 4B",
    description: "General reasoning with a small memory footprint.",
    size: Math.round(2.5 * GB),
    parameters: "4B",
    quantization: "Q4_K_M",
  },
  {
    id: "qwen3:8b",
    name: "Qwen3 8B",
    description: "General reasoning for mainstream GPUs.",
    size: Math.round(5.2 * GB),
    parameters: "8B",
    quantization: "Q4_K_M",
  },
  {
    id: "qwen3:14b",
    name: "Qwen3 14B",
    description: "Strong local reasoning for 16 GB cards.",
    size: Math.round(9.3 * GB),
    parameters: "14B",
    quantization: "Q4_K_M",
  },
  {
    id: "qwen3:30b-a3b",
    name: "Qwen3 30B A3B",
    description: "Mixture-of-experts reasoning with fast active paths.",
    size: Math.round(19.0 * GB),
    parameters: "30B",
    quantization: "Q4_K_M",
  },
  {
    id: "qwen3:32b",
    name: "Qwen3 32B",
    description: "Dense reasoning model; wants a 24 GB card.",
    size: Math.round(20.0 * GB),
    parameters: "32B",
    quantization: "Q4_K_M",
  },
  {
    id: "llama3.2:1b",
    name: "Llama 3.2 1B",
    description: "Meta's smallest Llama for simple tasks.",
    size: Math.round(1.3 * GB),
    parameters: "1B",
    quantization: "Q4_K_M",
  },
  {
    id: "llama3.2:3b",
    name: "Llama 3.2 3B",
    description: "Small general-purpose model from Meta.",
    size: Math.round(2.0 * GB),
    parameters: "3B",
    quantization: "Q4_K_M",
  },
  {
    id: "llama3.1:8b",
    name: "Llama 3.1 8B",
    description: "Widely used general model for 8 GB cards.",
    size: Math.round(4.7 * GB),
    parameters: "8B",
    quantization: "Q4_K_M",
  },
  {
    id: "llama3.3:70b",
    name: "Llama 3.3 70B",
    description: "Meta's largest Llama 3; needs about 48 GB of memory.",
    size: Math.round(42.0 * GB),
    parameters: "70B",
    quantization: "Q4_K_M",
  },
  {
    id: "gemma3:1b",
    name: "Gemma 3 1B",
    description: "Tiny Google model for simple tasks.",
    size: Math.round(0.8 * GB),
    parameters: "1B",
    quantization: "Q4_K_M",
  },
  {
    id: "gemma3:4b",
    name: "Gemma 3 4B",
    description: "Google's compact model with good multilingual support.",
    size: Math.round(3.3 * GB),
    parameters: "4B",
    quantization: "Q4_K_M",
  },
  {
    id: "gemma3:12b",
    name: "Gemma 3 12B",
    description: "Gemma for 16 GB cards and up.",
    size: Math.round(8.1 * GB),
    parameters: "12B",
    quantization: "Q4_K_M",
  },
  {
    id: "gemma3:27b",
    name: "Gemma 3 27B",
    description: "Large Gemma; wants a 24 GB card.",
    size: Math.round(17.0 * GB),
    parameters: "27B",
    quantization: "Q4_K_M",
  },
  {
    id: "phi4:14b",
    name: "Phi-4 14B",
    description: "Microsoft's reasoning model for 16 GB cards.",
    size: Math.round(9.1 * GB),
    parameters: "14B",
    quantization: "Q4_K_M",
  },
  {
    id: "phi4-mini:3.8b",
    name: "Phi-4 Mini 3.8B",
    description: "Compact Phi for laptops.",
    size: Math.round(2.5 * GB),
    parameters: "3.8B",
    quantization: "Q4_K_M",
  },
  {
    id: "mistral:7b",
    name: "Mistral 7B",
    description: "Fast general-purpose model for 8 GB cards.",
    size: Math.round(4.1 * GB),
    parameters: "7B",
    quantization: "Q4_K_M",
  },
  {
    id: "mistral-small3.1:24b",
    name: "Mistral Small 3.1 24B",
    description: "Mistral's mid-size general model; needs a 24 GB card.",
    size: Math.round(15.0 * GB),
    parameters: "24B",
    quantization: "Q4_K_M",
  },
  {
    id: "glm4:9b",
    name: "GLM-4 9B",
    description: "Chat and reasoning model for 12 GB cards.",
    size: Math.round(5.5 * GB),
    parameters: "9B",
    quantization: "Q4_K_M",
  },
  {
    id: "hermes3:8b",
    name: "Hermes 3 8B",
    description: "Instruction-following model for everyday chat.",
    size: Math.round(4.7 * GB),
    parameters: "8B",
    quantization: "Q4_K_M",
  },
  {
    id: "aya-expanse:8b",
    name: "Aya Expanse 8B",
    description: "Cohere's multilingual model covering 23 languages.",
    size: Math.round(5.1 * GB),
    parameters: "8B",
    quantization: "Q4_K_M",
  },
]

// CabelLocalCode runs local models only, so it can read the machine's real limits and ask each local runtime what it
// holds. This module keeps that hardware and endpoint probing out of the command handlers and the HTTP panel.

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
  model_info: Schema.Record(Schema.String, Schema.Unknown).pipe(Schema.optional),
  serving_context_length: Schema.Finite.pipe(Schema.optional),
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
  providers: ReadonlyArray<Provider.Info>,
  models: ReadonlyArray<Model.Info>,
  known: ReadonlySet<string>,
): Promise<Report> {
  const hardware = detectHardware()
  const probes = new Map<string, Probed>()
  await Promise.all(
    providers.map(async (provider) => {
      probes.set(provider.id, await probe(provider))
    }),
  )
  const runtimes: Runtime[] = providers.flatMap((provider) => {
    const baseURL = providerBaseURL(provider)
    if (baseURL !== undefined && !isLoopback(baseURL)) return []
    const kind = providerKind(provider.id, baseURL)
    return [
      {
        providerID: provider.id,
        kind,
        url: runtimeEndpoint(kind, baseURL),
        online: probes.get(provider.id)?.online ?? false,
      },
    ]
  })
  // The managed Ollama is the default runtime, and its provider only registers after it discovers a model. Report the
  // endpoint anyway, so the panel and diagnostics show where it listens before the first pull.
  if (runtimes.length === 0) {
    const root = ollamaEndpoint(providers) ?? rootURL(undefined, process.env.OLLAMA_HOST, 11434)
    const probe = await probeOllama(root)
    runtimes.push({ providerID: Provider.ID.make("ollama"), kind: "ollama", url: root, online: probe.online })
  }
  return {
    hardware,
    models: models
      .map((model) => {
        const probe = probes.get(model.providerID)
        return classify(model, probe?.entries.get(model.id) ?? probe?.entries.get(""), hardware, known)
      })
      .toSorted(compare),
    runtimes,
  }
}

export function catalog(hardware: Hardware, installed: ReadonlySet<string>): ReadonlyArray<CatalogEntry> {
  return CATALOG.map((entry) => ({
    ...entry,
    installed: installed.has(entry.id),
    fit: fit(estimate(entry.size), hardware),
  }))
}

function classify(
  model: Model.Info,
  entry: Entry | undefined,
  hardware: Hardware,
  known: ReadonlySet<string>,
): LocalModelInfo {
  const key = `${model.providerID}/${model.id}`
  const size = entry?.size
  const need = size === undefined ? undefined : estimate(size)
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
    isNew: entry?.downloaded === true && !known.has(key),
  }
}

/** Bytes to keep free for the runtime: the weights plus context and overhead. */
export function estimate(size: number) {
  return Math.round(size * 1.1 + 512 * 1024 * 1024)
}

function compare(a: LocalModelInfo, b: LocalModelInfo) {
  const rank = (model: LocalModelInfo) => (model.state === "loaded" ? 0 : model.isNew ? 1 : 2)
  return rank(a) - rank(b) || a.id.localeCompare(b.id)
}

export function fit(need: number | undefined, hardware: Hardware): Fit {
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
    gpus: detectGpus(),
  }
}

type Probed = {
  readonly entries: Map<string, Entry>
  readonly online: boolean
}

function providerBaseURL(provider: Provider.Info) {
  return typeof provider.settings?.baseURL === "string" ? provider.settings.baseURL : undefined
}

function runtimeEndpoint(kind: LocalModel.RuntimeKind, baseURL: string | undefined) {
  if (kind === "ollama") return rootURL(baseURL, process.env.OLLAMA_HOST, 11434)
  if (kind === "lmstudio") return rootURL(baseURL, process.env.LMSTUDIO_HOST, 1234)
  return rootURL(baseURL, process.env.VLLM_HOST, 8000)
}

async function probe(provider: Provider.Info): Promise<Probed> {
  const baseURL = providerBaseURL(provider)
  const remote = baseURL !== undefined && !isLoopback(baseURL)
  if (remote) return { entries: new Map([["", { downloaded: true, loaded: false, remote: true }]]), online: false }
  const kind = providerKind(provider.id, baseURL)
  if (kind === "ollama") return probeOllama(runtimeEndpoint(kind, baseURL))
  if (kind === "lmstudio") return probeLmStudio(runtimeEndpoint(kind, baseURL))
  return probeOpenAI(runtimeEndpoint(kind, baseURL))
}

function providerKind(id: string, baseURL: string | undefined): LocalModel.RuntimeKind {
  if (id === "ollama" || id === "lmstudio") return id
  if (baseURL === undefined) return "openai"
  const port = URL.canParse(baseURL) ? new URL(baseURL).port : undefined
  if (port === "11434") return "ollama"
  if (port === "1234") return "lmstudio"
  return "openai"
}

/** The Ollama endpoint a download can use, when a reachable Ollama provider exists. */
export function ollamaEndpoint(providers: ReadonlyArray<Provider.Info>): string | undefined {
  return providers.flatMap((provider) => {
    const baseURL = typeof provider.settings?.baseURL === "string" ? provider.settings.baseURL : undefined
    if (baseURL !== undefined && !isLoopback(baseURL)) return []
    if (providerKind(provider.id, baseURL) !== "ollama") return []
    return [rootURL(baseURL, process.env.OLLAMA_HOST, 11434)]
  })[0]
}

/** The local Ollama the panel starts and pulls from: the configured endpoint, or the default when none is registered. */
export function ollamaRoot(providers: ReadonlyArray<Provider.Info>): string | undefined {
  const endpoint = ollamaEndpoint(providers)
  if (endpoint !== undefined) return endpoint
  // A registered provider points somewhere the app does not manage, so leave that runtime alone.
  if (providers.some((provider) => provider.id === "ollama")) return undefined
  return rootURL(undefined, process.env.OLLAMA_HOST, 11434)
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

async function probeOllama(root: string): Promise<Probed> {
  const entries = new Map<string, Entry>()
  const tags = await getJson(`${root}/api/tags`, OllamaTags)
  const summaries = tags?.models ?? []
  const contexts = await Promise.all(summaries.map((model) => ollamaContext(root, model.model)))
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
  return { entries, online: tags !== undefined || running !== undefined }
}

async function ollamaContext(root: string, model: string): Promise<number | undefined> {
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

async function probeLmStudio(root: string): Promise<Probed> {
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
  return { entries, online: response !== undefined }
}

async function probeOpenAI(root: string): Promise<Probed> {
  const entries = new Map<string, Entry>()
  const response = await getJson(`${root}/v1/models`, OpenAIModels)
  for (const model of response?.data ?? []) entries.set(model.id, { downloaded: true, loaded: false })
  return { entries, online: response !== undefined }
}

async function getJson<A, I>(url: string, schema: Schema.Codec<A, I>): Promise<A | undefined> {
  const response = await fetch(url, { signal: AbortSignal.timeout(timeout) }).catch(() => undefined)
  if (response === undefined || !response.ok) return undefined
  const body = await response.json().catch(() => undefined)
  return Option.getOrUndefined(Schema.decodeUnknownOption(schema)(body))
}

const PullEvent = Schema.fromJsonString(
  Schema.Struct({
    status: Schema.String.pipe(Schema.optional),
    digest: Schema.String.pipe(Schema.optional),
    completed: Schema.Finite.pipe(Schema.optional),
    total: Schema.Finite.pipe(Schema.optional),
    error: Schema.String.pipe(Schema.optional),
  }),
)

/** Streams an Ollama pull, reporting one aggregate progress value across every layer. */
export async function pull(root: string, model: string, onProgress: (progress: PullProgress) => void) {
  const response = await fetch(`${root}/api/pull`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ model, stream: true }),
  })
  if (!response.ok || response.body === null) {
    const detail = response.body === null ? "" : (await response.text().catch(() => "")).trim()
    throw new Error(detail ? `Ollama answered ${response.status}: ${detail}` : `Ollama answered ${response.status}`)
  }

  const layers = new Map<string, { total: number; completed: number }>()
  let last = { completed: 0, total: 0 }

  const report = (status: string) => {
    const total = [...layers.values()].reduce((sum, layer) => sum + layer.total, 0)
    const completed = [...layers.values()].reduce((sum, layer) => sum + layer.completed, 0)
    if (total > 0) last = { completed, total }
    onProgress({ status, ...last })
  }

  const handle = (line: string) => {
    const event = Option.getOrUndefined(Schema.decodeUnknownOption(PullEvent)(line))
    if (event === undefined) return
    if (event.error !== undefined) throw new Error(event.error)
    if (event.digest !== undefined && event.total !== undefined)
      layers.set(event.digest, { total: event.total, completed: event.completed ?? 0 })
    report(event.status ?? "working")
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ""
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split(/\r?\n/)
    buffer = lines.pop() ?? ""
    lines.forEach(handle)
  }
  if (buffer.trim()) handle(buffer)
}

/** Deletes a downloaded model from the runtime. */
export async function removeModel(root: string, model: string) {
  const response = await fetch(`${root}/api/delete`, {
    method: "DELETE",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ model }),
  })
  // Read the body so the runtime closes the request instead of leaving it in flight.
  await response.text()
  if (!response.ok) throw new Error(`Ollama answered ${response.status}`)
}

/** Unloads a model from memory; it stays on disk and loads again on the next request. */
export async function unloadModel(root: string, model: string) {
  const response = await fetch(`${root}/api/generate`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ model, keep_alive: 0 }),
  })
  await response.text()
  if (!response.ok) throw new Error(`Ollama answered ${response.status}`)
}

const CreateEvent = Schema.fromJsonString(
  Schema.Struct({
    status: Schema.String.pipe(Schema.optional),
    error: Schema.String.pipe(Schema.optional),
  }),
)

/** Persists num_ctx on the model and unloads it so the next request uses the new context window. */
export async function setContext(root: string, model: string, context: number) {
  const response = await fetch(`${root}/api/create`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ model, from: model, parameters: { num_ctx: context }, stream: false }),
  })
  const text = await response.text()
  if (!response.ok) throw new Error(`Ollama answered ${response.status}`)
  for (const line of text.split(/\r?\n/)) {
    if (line.trim().length === 0) continue
    const event = Option.getOrUndefined(Schema.decodeUnknownOption(CreateEvent)(line))
    if (event?.error !== undefined) throw new Error(event.error)
  }
  await unloadModel(root, model).catch(() => undefined)
}

const startTimeout = 15_000
const startCooldown = 5_000
const startProbe = 1_000
const startPoll = 500

let starting: Promise<boolean> | undefined
let attempted = 0

/**
 * Non-blocking check for the catalog: a running runtime answers at once; otherwise an installed Ollama is
 * started in the background so the panel can render a starting state while it comes up.
 */
export async function ollamaReady(root: string): Promise<{ running: boolean; starting: boolean }> {
  if (await answering(root)) return { running: true, starting: false }
  const started = wakeOllama(root)
  return { running: false, starting: started || ollamaStarting(root) }
}

/** True while this process is waiting for an Ollama it just launched to answer. */
export function ollamaStarting(root: string): boolean {
  return starting !== undefined && root === rootURL(undefined, process.env.OLLAMA_HOST, 11434)
}

/**
 * Brings a stopped Ollama back so the panel's refresh also revives the runtime. A running runtime answers first,
 * and a start already in flight is shared. Only the default endpoint is started: that is where the runtime listens.
 */
export async function ensureOllama(root: string): Promise<boolean> {
  if (await answering(root)) return true
  if (starting !== undefined) return starting
  if (!wakeOllama(root)) return false
  return starting ?? false
}

/** Launches Ollama once per cooldown and returns whether a start is now in flight. */
function wakeOllama(root: string): boolean {
  if (root !== rootURL(undefined, process.env.OLLAMA_HOST, 11434)) return false
  if (starting !== undefined) return true
  if (Date.now() - attempted < startCooldown) return false
  const launch = ollamaLaunch()
  if (launch === undefined) return false

  attempted = Date.now()
  startOllama(launch.binary)
  const current = waitForRuntime(root)
  starting = current
  void current.then(() => {
    if (starting === current) starting = undefined
  })
  return true
}

async function waitForRuntime(root: string) {
  const deadline = Date.now() + startTimeout
  while (Date.now() < deadline) {
    if (await answering(root)) return true
    await new Promise((resolve) => setTimeout(resolve, startPoll))
  }
  return false
}

async function answering(root: string) {
  const response = await fetch(`${root}/api/tags`, { signal: AbortSignal.timeout(startProbe) }).catch(
    () => undefined,
  )
  return response?.ok === true
}

type Launch = {
  readonly binary: string
}

/**
 * What to start when Ollama is not answering: the server binary directly, never the desktop app whose window
 * would pop up. On Windows, only a detached process survives this server, and a detached console gets its own
 * console window despite windowsHide; PowerShell's Start-Process launches it hidden and independent instead.
 */
function ollamaLaunch(): Launch | undefined {
  const local = process.env.LOCALAPPDATA
  const serve = [
    process.env.OLLAMA_BIN,
    local === undefined ? undefined : `${local}\\Programs\\Ollama\\ollama.exe`,
    where(),
  ].find(isFile)
  return serve === undefined ? undefined : { binary: serve }
}

function startOllama(binary: string) {
  if (process.platform !== "win32") {
    spawn(binary, ["serve"], { detached: true, stdio: "ignore", windowsHide: true }).unref()
    return
  }
  spawn(
    "powershell.exe",
    [
      "-NoProfile",
      "-NonInteractive",
      "-WindowStyle",
      "Hidden",
      "-Command",
      "Start-Process -FilePath $env:CLC_OLLAMA_BIN -ArgumentList 'serve' -WindowStyle Hidden",
    ],
    {
      stdio: "ignore",
      windowsHide: true,
      env: { ...process.env, CLC_OLLAMA_BIN: binary },
    },
  ).unref()
}

function isFile(candidate: string | undefined): candidate is string {
  return candidate !== undefined && existsSync(candidate)
}

function where() {
  const result = spawnSync("where", ["ollama.exe"], { encoding: "utf8", timeout: 3_000, windowsHide: true })
  if (result.status !== 0 || !result.stdout) return undefined
  return result.stdout.split(/\r?\n/)[0]?.trim() || undefined
}
