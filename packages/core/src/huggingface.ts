import type { HuggingFaceModel, HuggingFaceQuant, HuggingFaceQuants, HuggingFaceSort } from "@opencode/schema/local-model"
import { Option, Schema } from "effect"
import { estimate, fit, type Hardware } from "./local-model.js"

const API = "https://huggingface.co/api"
const timeout = 20_000
const metadataBytes = 2 * 1024 * 1024

const RemoteSearchModel = Schema.Struct({
  id: Schema.String,
  downloads: Schema.optional(Schema.Finite),
  likes: Schema.optional(Schema.Finite),
  lastModified: Schema.optional(Schema.String),
  gated: Schema.optional(Schema.Union([Schema.Boolean, Schema.String])),
  private: Schema.optional(Schema.Boolean),
})

const SearchResponse = Schema.Array(RemoteSearchModel)

const TreeEntry = Schema.Struct({
  type: Schema.String,
  path: Schema.String,
  size: Schema.optional(Schema.Finite),
  lfs: Schema.optional(Schema.Struct({ size: Schema.optional(Schema.Finite) })),
})

const TreeResponse = Schema.Array(TreeEntry)

/** Searches public GGUF repositories on Hugging Face. */
export async function searchHuggingFace(
  query: string,
  sort: HuggingFaceSort,
  limit: number,
): Promise<{ models: ReadonlyArray<HuggingFaceModel>; error?: string }> {
  const url = new URL(`${API}/models`)
  const text = query.trim()
  if (text.length > 0) url.searchParams.set("search", text)
  url.searchParams.set("filter", "gguf")
  url.searchParams.set("sort", sort === "recent" ? "lastModified" : "downloads")
  url.searchParams.set("direction", "-1")
  url.searchParams.set("limit", String(Math.min(Math.max(limit, 1), 50)))

  const response = await fetch(url, { signal: AbortSignal.timeout(timeout) }).catch(() => undefined)
  if (response === undefined) return { models: [], error: "Hugging Face did not answer." }
  if (!response.ok) return { models: [], error: `Hugging Face answered ${response.status}.` }
  const body = await response.json().catch(() => undefined)
  const entries = Option.getOrUndefined(Schema.decodeUnknownOption(SearchResponse)(body))
  if (entries === undefined) return { models: [], error: "Hugging Face returned unexpected data." }

  return {
    models: entries
      .filter((model) => model.private !== true && (model.gated === undefined || model.gated === false))
      .map((model) => ({
        id: model.id,
        downloads: model.downloads ?? 0,
        likes: model.likes ?? 0,
        updated: model.lastModified ?? "",
      })),
  }
}

/** Lists the GGUF quantizations in one repository with exact sizes and GGUF metadata. */
export async function huggingFaceQuants(
  repo: string,
  hardware: Hardware,
  installed: ReadonlySet<string>,
): Promise<HuggingFaceQuants> {
  const name = repo.split("/").at(-1) ?? repo
  if (!/^[^/\s]+\/[^/\s]+$/.test(repo)) return { repo, name, quants: [], error: "Enter a Hugging Face repository id." }

  const encodedRepo = repo
    .split("/")
    .map((part) => encodeURIComponent(part))
    .join("/")
  const url = new URL(`${API}/models/${encodedRepo}/tree/main`)
  url.searchParams.set("recursive", "true")

  const response = await fetch(url, { signal: AbortSignal.timeout(timeout) }).catch(() => undefined)
  if (response === undefined) return { repo, name, quants: [], error: "Hugging Face did not answer." }
  if (!response.ok) return { repo, name, quants: [], error: `Hugging Face answered ${response.status}.` }
  const body = await response.json().catch(() => undefined)
  const entries = Option.getOrUndefined(Schema.decodeUnknownOption(TreeResponse)(body))
  if (entries === undefined) return { repo, name, quants: [], error: "Hugging Face returned unexpected data." }

  const groups = new Map<string, { quantization: string; size: number; files: ReadonlyArray<string> }>()
  for (const entry of entries) {
    if (entry.type !== "file" || !/\.gguf$/i.test(entry.path)) continue
    if (entry.path.split("/").some((part) => /mmproj/i.test(part))) continue
    const size = entry.lfs?.size ?? entry.size
    if (size === undefined || size <= 0) continue
    const quantization = quantName(entry.path)
    const current = groups.get(quantization.toLowerCase())
    if (current === undefined) {
      groups.set(quantization.toLowerCase(), { quantization, size, files: [entry.path] })
    } else {
      groups.set(quantization.toLowerCase(), {
        quantization: current.quantization,
        size: current.size + size,
        files: [...current.files, entry.path].toSorted(),
      })
    }
  }
  if (groups.size === 0) return { repo, name, quants: [], error: "This repository has no GGUF files." }

  const grouped = [...groups.values()].toSorted(
    (a, b) => a.size - b.size || a.quantization.localeCompare(b.quantization),
  )
  const metadata = await readMetadata(repo, encodedRepo, grouped.slice(0, 2).map((group) => group.files[0]!))
  const local = new Set([...installed].map((model) => model.toLowerCase()))

  const quants: HuggingFaceQuant[] = grouped.map((group) => {
    const need = estimate(group.size)
    const tag = `hf.co/${repo}:${group.quantization}`
    return {
      tag,
      quantization: group.quantization,
      size: group.size,
      need,
      fit: fit(need, hardware),
      contextLength: metadata.contextLength,
      kvBytesPerToken: metadata.kvBytesPerToken,
      installed:
        local.has(tag.toLowerCase()) || local.has(`${repo}:${group.quantization}`.toLowerCase()),
    }
  })

  return { repo, name, quants }
}

function quantName(path: string): string {
  const segments = path.split("/")
  const filename = segments.at(-1) ?? path
  const base = filename.replace(/\.gguf$/i, "")
  const folder = segments.length > 1 ? segments[segments.length - 2] : undefined
  const fromFolder = folder === undefined ? undefined : findQuant(folder)
  if (fromFolder !== undefined) return fromFolder
  const bare = base.replace(/-\d{5}-of-\d{5}$/i, "")
  return findQuant(bare) ?? bare
}

const quantPattern =
  /(?:UD-)?(?:BF16|F16|F32|FP16|FP32|MXFP4|INT4|INT8|IQ\d+_[A-Z]+|Q\d+_K(?:_[A-Z]+)?|Q\d+_\d(?:_\d+)?)/gi

function findQuant(value: string) {
  const matches = [...value.matchAll(quantPattern)]
  return matches.at(-1)?.[0].toUpperCase()
}

async function readMetadata(repo: string, encodedRepo: string, files: ReadonlyArray<string>) {
  for (const file of files) {
    const url = `https://huggingface.co/${encodedRepo}/resolve/main/${file.split("/").map(encodeURIComponent).join("/")}`
    const response = await fetch(url, {
      headers: { Range: `bytes=0-${metadataBytes - 1}` },
      signal: AbortSignal.timeout(timeout),
    }).catch(() => undefined)
    if (response === undefined || !response.ok) continue
    const data = new Uint8Array(await readLimited(response, metadataBytes))
    const parsed = parseGgufMetadata(data)
    if (parsed.contextLength !== undefined || parsed.kvBytesPerToken !== undefined) return parsed
  }
  return { contextLength: undefined, kvBytesPerToken: undefined } as {
    contextLength?: number
    kvBytesPerToken?: number
  }
}

async function readLimited(response: Response, limit: number): Promise<ArrayBuffer> {
  if (response.body === null) return new ArrayBuffer(0)
  const reader = response.body.getReader()
  const chunks: Uint8Array[] = []
  let total = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    const remaining = limit - total
    if (remaining <= 0) {
      await reader.cancel().catch(() => undefined)
      break
    }
    const chunk = value.length > remaining ? value.subarray(0, remaining) : value
    chunks.push(chunk)
    total += chunk.length
    if (total >= limit) {
      await reader.cancel().catch(() => undefined)
      break
    }
  }
  const result = new Uint8Array(total)
  let offset = 0
  for (const chunk of chunks) {
    result.set(chunk, offset)
    offset += chunk.length
  }
  return result.buffer
}

/** Reads the architecture keys needed to estimate the KV cache from a GGUF header. */
export function parseGgufMetadata(data: Uint8Array): { contextLength?: number; kvBytesPerToken?: number } {
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength)
  if (data.byteLength < 16) return {}
  if (data[0] !== 0x47 || data[1] !== 0x47 || data[2] !== 0x55 || data[3] !== 0x46) return {}
  const version = view.getUint32(4, true)
  let offset = 8
  const readCount = () => {
    if (version >= 2) {
      if (offset + 8 > data.byteLength) return undefined
      const value = Number(view.getBigUint64(offset, true))
      offset += 8
      return value
    }
    if (offset + 4 > data.byteLength) return undefined
    const value = view.getUint32(offset, true)
    offset += 4
    return value
  }
  const tensorCount = readCount()
  const kvCount = readCount()
  if (tensorCount === undefined || kvCount === undefined || kvCount > 100_000) return {}

  const values = new Map<string, unknown>()
  const stringDecoder = new TextDecoder()

  const readString = () => {
    if (offset + 8 > data.byteLength) return undefined
    const length = Number(view.getBigUint64(offset, true))
    offset += 8
    if (length > data.byteLength - offset) return undefined
    const value = stringDecoder.decode(data.subarray(offset, offset + length))
    offset += length
    return value
  }

  const fixedSize = (type: number) => {
    if (type === 0 || type === 1 || type === 7) return 1
    if (type === 2 || type === 3) return 2
    if (type === 4 || type === 5 || type === 6) return 4
    if (type === 10 || type === 11 || type === 12) return 8
    return undefined
  }

  const readValue = (type: number, keep: boolean): { ok: boolean; value?: unknown } => {
    const size = fixedSize(type)
    if (size !== undefined) {
      if (offset + size > data.byteLength) return { ok: false }
      if (!keep) {
        offset += size
        return { ok: true }
      }
      const value =
        type === 0
          ? view.getUint8(offset)
          : type === 1
            ? view.getInt8(offset)
            : type === 2
              ? view.getUint16(offset, true)
              : type === 3
                ? view.getInt16(offset, true)
                : type === 4
                  ? view.getUint32(offset, true)
                  : type === 5
                    ? view.getInt32(offset, true)
                    : type === 6
                      ? view.getFloat32(offset, true)
                      : type === 7
                        ? view.getUint8(offset) !== 0
                        : type === 10
                          ? Number(view.getBigUint64(offset, true))
                          : type === 11
                            ? Number(view.getBigInt64(offset, true))
                            : view.getFloat64(offset, true)
      offset += size
      return { ok: true, value }
    }
    if (type === 8) {
      const value = readString()
      return value === undefined ? { ok: false } : { ok: true, value }
    }
    if (type === 9) {
      if (offset + 12 > data.byteLength) return { ok: false }
      const elementType = view.getUint32(offset, true)
      const count = Number(view.getBigUint64(offset + 4, true))
      offset += 12
      const elementSize = fixedSize(elementType)
      if (elementSize !== undefined && !keep) {
        const total = count * elementSize
        if (total > data.byteLength - offset) return { ok: false }
        offset += total
        return { ok: true }
      }
      if (elementSize !== undefined && keep) {
        if (count > 65_536 || count * elementSize > data.byteLength - offset) return { ok: false }
        const array: unknown[] = []
        for (let i = 0; i < count; i++) {
          const item = readValue(elementType, true)
          if (!item.ok || item.value === undefined) return { ok: false }
          array.push(item.value)
        }
        return { ok: true, value: array }
      }
      if (count > 1_000_000) return { ok: false }
      const array: unknown[] | undefined = keep ? [] : undefined
      for (let i = 0; i < count; i++) {
        const item = readValue(elementType, keep)
        if (!item.ok) return { ok: false }
        if (array !== undefined) array.push(item.value)
      }
      return { ok: true, value: array }
    }
    return { ok: false }
  }

  for (let i = 0; i < kvCount; i++) {
    const key = readString()
    if (key === undefined || offset + 4 > data.byteLength) break
    const type = view.getUint32(offset, true)
    offset += 4
    const keep =
      key === "general.architecture" ||
      key.endsWith(".context_length") ||
      key.endsWith(".block_count") ||
      key.endsWith(".attention.head_count") ||
      key.endsWith(".attention.head_count_kv") ||
      key.endsWith(".attention.key_length") ||
      key.endsWith(".attention.value_length") ||
      key.endsWith(".embedding_length")
    const result = readValue(type, keep)
    if (!result.ok) break
    if (keep) values.set(key, result.value)
  }

  const architecture = values.get("general.architecture")
  if (typeof architecture !== "string" || architecture.length === 0) return {}
  const number = (suffix: string) => {
    const value = values.get(`${architecture}.${suffix}`)
    return typeof value === "number" && Number.isFinite(value) && value > 0 ? value : undefined
  }
  const array = (suffix: string) => {
    const value = values.get(`${architecture}.${suffix}`)
    return Array.isArray(value) ? value.filter((item): item is number => typeof item === "number") : undefined
  }

  const contextLength = number("context_length")
  const blocks = number("block_count")
  const heads = number("attention.head_count")
  const kvArray = array("attention.head_count_kv")
  const kvScalar = number("attention.head_count_kv")
  const embedding = number("embedding_length")
  const headLength = heads === undefined || embedding === undefined ? undefined : embedding / heads
  const keyLength = number("attention.key_length") ?? headLength
  const valueLength = number("attention.value_length") ?? keyLength

  let kvBytesPerToken: number | undefined
  if (blocks !== undefined && keyLength !== undefined && valueLength !== undefined) {
    if (kvScalar !== undefined) {
      kvBytesPerToken = Math.round(blocks * kvScalar * (keyLength + valueLength) * 2)
    } else if (kvArray !== undefined && kvArray.length > 0) {
      let totalLayers = 0
      for (let i = 0; i < blocks; i++) totalLayers += kvArray[i] ?? kvArray[kvArray.length - 1] ?? 0
      kvBytesPerToken = Math.round(totalLayers * (keyLength + valueLength) * 2)
    }
  }
  return { contextLength, kvBytesPerToken }
}
