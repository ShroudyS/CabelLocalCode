import { describe, expect, test } from "bun:test"
import { Effect, Stream } from "effect"
import { ai, LanguageModel, ToolDefinition } from "../src/effect.js"
import { OpenAICompatibleChat } from "../src/protocols/openai-compatible-chat.js"
import { parseToolCalls, potentialToolCall } from "../src/protocols/utils/text-tool-calls.js"
import { Auth } from "../src/route/auth.js"
import { it } from "./lib/effect.js"
import { fixedResponse } from "./lib/http.js"
import { deltaChunk, finishChunk } from "./lib/openai-chunks.js"
import { protocolStream } from "./lib/response.js"
import { sseEvents } from "./lib/sse.js"

const model = LanguageModel.make({
  id: "qwen2.5-coder:1.5b",
  provider: "ollama",
  api: OpenAICompatibleChat.localApi.with({
    baseURL: "http://127.0.0.1:11434/v1",
    auth: Auth.bearer("test"),
    metadataKey: "ollama",
  }),
})

const execute = ToolDefinition.make({
  name: "execute",
  description: "Run code",
  inputSchema: {
    type: "object",
    properties: { code: { type: "string" } },
    required: ["code"],
  },
})

const streamEvents = (chunks: object[]) =>
  protocolStream(ai.request({ model, tools: [execute], prompt: "Count to three." })).pipe(
    Stream.runCollect,
    Effect.provide(fixedResponse(sseEvents(...chunks))),
    Effect.map((events) => Array.from(events)),
  )

describe("text tool calls", () => {
  test("holds only text that could still be a tool call", () => {
    expect(potentialToolCall("")).toBe(true)
    expect(potentialToolCall("  ")).toBe(true)
    expect(potentialToolCall("{")).toBe(true)
    expect(potentialToolCall('{"name":')).toBe(true)
    expect(potentialToolCall("[")).toBe(true)
    expect(potentialToolCall("<")).toBe(true)
    expect(potentialToolCall("<tool_call>")).toBe(true)
    expect(potentialToolCall("`")).toBe(true)
    expect(potentialToolCall("``")).toBe(true)
    expect(potentialToolCall("```json\n{")).toBe(true)
    expect(potentialToolCall("Hello")).toBe(false)
    expect(potentialToolCall("<div>")).toBe(false)
    expect(potentialToolCall("`code`")).toBe(false)
    expect(potentialToolCall("```python\nprint(1)")).toBe(false)
    expect(potentialToolCall("```json\n[1, 2]")).toBe(true)
  })

  test("parses bare, fenced, tagged, and combined JSON calls", () => {
    const tools = new Set(["execute", "read"])
    const call = { name: "execute", arguments: { code: "print(1)" } }
    const expected = [{ name: "execute", arguments: '{"code":"print(1)"}' }]
    expect(parseToolCalls(JSON.stringify(call), tools)).toEqual(expected)
    expect(parseToolCalls("```json\n" + JSON.stringify(call) + "\n```", tools)).toEqual(expected)
    expect(parseToolCalls("<tool_call>\n" + JSON.stringify(call) + "\n</tool_call>", tools)).toEqual(expected)
    expect(
      parseToolCalls(`<tool_call>${JSON.stringify({ name: "execute", arguments: '{"code":"1"}' })}</tool_call>`, tools),
    ).toEqual([{ name: "execute", arguments: '{"code":"1"}' }])
    expect(parseToolCalls(JSON.stringify({ name: "execute", arguments: {} }), tools)).toEqual([
      { name: "execute", arguments: "{}" },
    ])
    expect(parseToolCalls(JSON.stringify([call, { name: "read", parameters: { file: "a.ts" } }]), tools)).toEqual([
      ...expected,
      { name: "read", arguments: '{"file":"a.ts"}' },
    ])
    expect(parseToolCalls(JSON.stringify(call) + "\n" + JSON.stringify(call), tools)).toEqual([...expected, ...expected])
  })

  test("leaves text that is not a call to a declared tool alone", () => {
    const tools = new Set(["execute"])
    expect(parseToolCalls("Hello", tools)).toBeUndefined()
    expect(parseToolCalls(JSON.stringify({ name: "unknown", arguments: {} }), tools)).toBeUndefined()
    expect(parseToolCalls(JSON.stringify({ name: "execute", arguments: "{bad" }), tools)).toBeUndefined()
    expect(parseToolCalls(JSON.stringify({ name: "execute", arguments: {} }), new Set())).toBeUndefined()
    expect(parseToolCalls("```python\nprint(1)\n```", tools)).toBeUndefined()
    expect(parseToolCalls("before " + JSON.stringify({ name: "execute", arguments: {} }), tools)).toBeUndefined()
  })
})

describe("OpenAI-compatible chat text tool calls", () => {
  it.effect("runs a call the model wrote as plain JSON text", () =>
    Effect.gen(function* () {
      const events = yield* streamEvents([
        deltaChunk({ role: "assistant", content: '{"name":"execute",' }),
        deltaChunk({ content: '"arguments":{"code":"print(1)"}}' }),
        finishChunk("stop"),
      ])
      expect(events.map((event) => event.type)).toEqual([
        "tool-input-start",
        "tool-input-delta",
        "tool-input-end",
        "tool-call",
        "finish",
      ])
      expect(events[3]).toMatchObject({ type: "tool-call", name: "execute", input: { code: "print(1)" } })
      expect(events[4]).toMatchObject({ type: "finish", reason: "tool-calls" })
    }),
  )

  it.effect("streams ordinary text as it arrives", () =>
    Effect.gen(function* () {
      const events = yield* streamEvents([
        deltaChunk({ role: "assistant", content: "Hello" }),
        deltaChunk({ content: " world" }),
        finishChunk("stop"),
      ])
      expect(events.filter((event) => event.type === "text-delta").map((event) => event.text)).toEqual([
        "Hello",
        " world",
      ])
      expect(events.some((event) => event.type === "tool-call")).toBe(false)
    }),
  )

  it.effect("keeps JSON text that names no declared tool as text", () =>
    Effect.gen(function* () {
      const events = yield* streamEvents([
        deltaChunk({ role: "assistant", content: '{"name":"other","arguments":{}}' }),
        finishChunk("stop"),
      ])
      expect(events.some((event) => event.type === "tool-call")).toBe(false)
      expect(events.filter((event) => event.type === "text-delta").map((event) => event.text).join("")).toBe(
        '{"name":"other","arguments":{}}',
      )
    }),
  )
})
