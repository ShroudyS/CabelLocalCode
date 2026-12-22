import { Option, Schema } from "effect"
import { encodeJson, isRecord } from "../shared.js"

/** A tool call a model wrote as text instead of returning a native tool call. */
export interface RecoveredToolCall {
  readonly name: string
  /** The JSON arguments text. Always valid JSON. */
  readonly arguments: string
}

const TAG = "<tool_call>"
const CLOSE_TAG = "</tool_call>"
const FENCE = "```"
const FENCE_LANGUAGES = new Set(["", "json", "jsonc", "json5"])

const decodeJson = Schema.decodeUnknownOption(Schema.fromJsonString(Schema.Unknown))

/**
 * Rewrites Python-style triple-quoted strings that small local models write inside JSON text, such as
 * `"code": """\nprint(1)\n"""`, into ordinary JSON strings. Text without them is returned unchanged.
 */
const normalizeTripleQuoted = (text: string): string => {
  if (!text.includes('"""') && !text.includes("'''")) return text
  let out = ""
  let index = 0
  while (index < text.length) {
    const char = text[index]!
    if (char === '"') {
      if (text.startsWith('"""', index)) {
        const close = text.indexOf('"""', index + 3)
        if (close === -1) return text
        out += JSON.stringify(text.slice(index + 3, close))
        index = close + 3
        continue
      }
      let end = index + 1
      let escaped = false
      while (end < text.length) {
        const next = text[end]!
        if (escaped) escaped = false
        else if (next === "\\") escaped = true
        else if (next === '"') break
        end++
      }
      if (end >= text.length) return text
      out += text.slice(index, end + 1)
      index = end + 1
      continue
    }
    if (char === "'" && text.startsWith("'''", index)) {
      const close = text.indexOf("'''", index + 3)
      if (close === -1) return text
      out += JSON.stringify(text.slice(index + 3, close))
      index = close + 3
      continue
    }
    out += char
    index++
  }
  return out
}

/**
 * Whether text so far may still become a tool call written as JSON text. Once false, the text can be streamed as
 * ordinary text without waiting for the response to end.
 */
export const potentialToolCall = (text: string): boolean => {
  const lead = text.trimStart()
  if (lead.length === 0) return true
  if (lead.startsWith("<")) return TAG.startsWith(lead) || lead.startsWith(TAG)
  if (lead.startsWith("{") || lead.startsWith("[")) return true
  if (!lead.startsWith("`")) return false
  if (!FENCE.startsWith(lead) && !lead.startsWith(FENCE)) return false
  if (!lead.startsWith(FENCE)) return true
  const lineEnd = lead.indexOf("\n")
  if (lineEnd === -1) return true
  if (!FENCE_LANGUAGES.has(lead.slice(FENCE.length, lineEnd).trim().toLowerCase())) return false
  const body = lead.slice(lineEnd + 1).trimStart()
  return body.length === 0 || potentialToolCall(body)
}

/**
 * Whether text that started like a tool call can no longer become one: its first complete value is not valid JSON or
 * names no tool declared in the request. Once true, the text can stream as ordinary text without waiting for the end.
 */
export const settledAsText = (text: string, tools: ReadonlySet<string>): boolean => {
  if (tools.size === 0) return true
  const lead = text.trimStart()
  if (lead.length === 0) return false
  if (lead.startsWith(TAG)) {
    const close = lead.indexOf(CLOSE_TAG)
    if (close === -1) return false
    const values = jsonValues(lead.slice(TAG.length, close))
    return values === undefined || toCalls(values, tools) === undefined
  }
  if (lead.startsWith(FENCE)) {
    const lineEnd = lead.indexOf("\n")
    if (lineEnd === -1) return false
    if (!FENCE_LANGUAGES.has(lead.slice(FENCE.length, lineEnd).trim().toLowerCase())) return true
    const body = lead.slice(lineEnd + 1)
    const trimmedBody = body.trimEnd()
    if (trimmedBody.endsWith(FENCE)) {
      // Backticks inside a streamed JSON string can look like a closing fence; only settle once the value is complete.
      return firstJsonValueInvalid(trimmedBody.slice(0, -FENCE.length).trim(), tools)
    }
    const trimmed = body.trimStart()
    if (trimmed.startsWith(TAG)) return settledAsText(trimmed, tools)
    if (trimmed.startsWith("{") || trimmed.startsWith("[")) return firstJsonValueInvalid(trimmed, tools)
    return false
  }
  if (lead.startsWith("{") || lead.startsWith("[")) return firstJsonValueInvalid(lead, tools)
  return true
}

/**
 * Reads tool calls out of an assistant message that wrote them as text: bare JSON objects, a JSON array, a fenced JSON
 * block, or `<tool_call>` blocks. Only tools declared in the request are accepted, so ordinary JSON text that names
 * something else stays text.
 */
export const parseToolCalls = (
  text: string,
  tools: ReadonlySet<string>,
): ReadonlyArray<RecoveredToolCall> | undefined => {
  if (tools.size === 0) return undefined
  const trimmed = text.trim()
  if (trimmed.length === 0) return undefined
  if (trimmed.startsWith(TAG)) return toCalls(tagValues(trimmed), tools)
  if (trimmed.startsWith(FENCE)) {
    const body = unwrapFence(trimmed)
    if (body === undefined) return undefined
    if (body.startsWith(TAG)) return toCalls(tagValues(body), tools)
    return toCalls(jsonValues(body), tools)
  }
  return toCalls(jsonValues(trimmed), tools)
}

const unwrapFence = (text: string) => {
  const lineEnd = text.indexOf("\n")
  if (lineEnd === -1) return undefined
  if (!FENCE_LANGUAGES.has(text.slice(FENCE.length, lineEnd).trim().toLowerCase())) return undefined
  const body = text.slice(lineEnd + 1).trimEnd()
  if (!body.endsWith(FENCE)) return undefined
  return body.slice(0, -FENCE.length).trim()
}

const tagValues = (text: string): ReadonlyArray<unknown> | undefined => {
  const values: unknown[] = []
  let rest = text
  while (rest.length > 0) {
    rest = rest.trimStart()
    if (!rest.startsWith(TAG)) return undefined
    const close = rest.indexOf(CLOSE_TAG)
    const body = rest.slice(TAG.length, close === -1 ? undefined : close).trim()
    const parsed = jsonValues(body)
    if (parsed === undefined) return undefined
    values.push(...parsed)
    rest = close === -1 ? "" : rest.slice(close + CLOSE_TAG.length)
  }
  return values.length > 0 ? values : undefined
}

const firstJsonValueInvalid = (text: string, tools: ReadonlySet<string>): boolean => {
  const first = nextJsonValue(normalizeTripleQuoted(text).trim())
  return first !== undefined && toCalls([first.value], tools) === undefined
}

// Top-level JSON values in sequence, skipping whitespace and commas between them.
const jsonValues = (text: string): ReadonlyArray<unknown> | undefined => {
  const values: unknown[] = []
  let rest = normalizeTripleQuoted(text).trim()
  while (rest.length > 0) {
    const found = nextJsonValue(rest)
    if (found === undefined) return undefined
    values.push(found.value)
    rest = found.rest.trimStart()
    if (rest.startsWith(",")) rest = rest.slice(1).trimStart()
  }
  return values.length > 0 ? values : undefined
}

const nextJsonValue = (text: string): { value: unknown; rest: string } | undefined => {
  let depth = 0
  let inString = false
  let escaped = false
  let end = -1
  for (let index = 0; index < text.length; index++) {
    const char = text[index]!
    if (inString) {
      if (escaped) escaped = false
      else if (char === "\\") escaped = true
      else if (char === '"') inString = false
      continue
    }
    if (char === '"') inString = true
    else if (char === "{" || char === "[") depth++
    else if (char === "}" || char === "]") {
      depth--
      if (depth === 0) {
        end = index
        break
      }
    }
  }
  if (end === -1) return undefined
  const decoded = decodeJson(text.slice(0, end + 1))
  if (Option.isNone(decoded)) return undefined
  return { value: decoded.value, rest: text.slice(end + 1) }
}

const toCalls = (
  values: ReadonlyArray<unknown> | undefined,
  tools: ReadonlySet<string>,
): ReadonlyArray<RecoveredToolCall> | undefined => {
  if (values === undefined) return undefined
  const calls: RecoveredToolCall[] = []
  for (const value of values) {
    const items = Array.isArray(value) ? value : [value]
    for (const item of items) {
      const call = toCall(item, tools)
      if (call === undefined) return undefined
      calls.push(call)
    }
  }
  return calls.length > 0 ? calls : undefined
}

const toCall = (value: unknown, tools: ReadonlySet<string>): RecoveredToolCall | undefined => {
  if (!isRecord(value)) return undefined
  const source = isRecord(value.function) ? value.function : value
  const name = source.name ?? source.tool
  if (typeof name !== "string" || !tools.has(name)) return undefined
  const raw = source.arguments ?? source.parameters ?? source.input
  if (raw === undefined || raw === null) return { name, arguments: "{}" }
  if (typeof raw === "string") {
    const normalized = normalizeTripleQuoted(raw)
    if (Option.isNone(decodeJson(normalized))) return undefined
    return { name, arguments: normalized }
  }
  return { name, arguments: encodeJson(raw) }
}
