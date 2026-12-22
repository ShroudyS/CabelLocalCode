import { describe, expect, test } from "bun:test"
import { Effect, Stream } from "effect"
import { ai, LanguageModel, ToolDefinition } from "../src/effect.js"
import { OpenAICompatibleChat } from "../src/protocols/openai-compatible-chat.js"
import { parseToolCalls, potentialToolCall, settledAsText } from "../src/protocols/utils/text-tool-calls.js"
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

  test("repairs triple-quoted strings in JSON text calls", () => {
    const tools = new Set(["execute"])
    const code = '\nimport time\n\nfor i in range(1, 4):\n    print(i)\n    time.sleep(1)\n    '
    const text = '```json\n{\n  "name": "execute",\n  "arguments": {\n    "code": """' + code + '"""\n  }\n}\n```'
    expect(parseToolCalls(text, tools)).toEqual([{ name: "execute", arguments: JSON.stringify({ code }) }])
    expect(parseToolCalls(JSON.stringify({ name: "execute", arguments: { code: `print("hi")` } }), tools)).toEqual([
      { name: "execute", arguments: '{"code":"print(\\"hi\\")"}' },
    ])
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

  test("settles ordinary JSON as text without waiting for the response to end", () => {
    const tools = new Set(["execute"])
    expect(settledAsText('{"name":"other","arguments":{}}', tools)).toBe(true)
    expect(settledAsText("[1, 2]", tools)).toBe(true)
    expect(settledAsText('```json\n{"name":"other","arguments":{}}\n```', tools)).toBe(true)
    expect(settledAsText("<tool_call>{\"name\":\"other\"}</tool_call>", tools)).toBe(true)
    expect(settledAsText('{"name":"execute","arguments":{', tools)).toBe(false)
    expect(settledAsText('{"name":"execute","arguments":{}}', tools)).toBe(false)
    expect(settledAsText('```json\n{"name":"execute","arguments":{', tools)).toBe(false)
    expect(settledAsText('```json\n{"name":"execute","arguments":{"code":"echo ```', tools)).toBe(false)
    expect(settledAsText('{"name":"execute","arguments":{"code":"say \\"\\"\\"', tools)).toBe(false)
    expect(settledAsText("<tool_call>{\"name\":\"execute\"", tools)).toBe(false)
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

  it.effect("recovers a fenced call with Python triple-quoted code", () =>
    Effect.gen(function* () {
      const code = '\nimport time\n\nfor i in range(1, 4):\n    print(i)\n    time.sleep(1)\n    '
      const text = '```json\n{\n  "name": "execute",\n  "arguments": {\n    "code": """' + code + '"""\n  }\n}\n```'
      const events = yield* streamEvents([
        deltaChunk({ role: "assistant", content: text }),
        finishChunk("stop"),
      ])
      const call = events.find((event) => event.type === "tool-call")
      expect(call).toMatchObject({ type: "tool-call", name: "execute", input: { code } })
      expect(events.at(-1)).toMatchObject({ type: "finish", reason: "tool-calls" })
    }),
  )

  it.effect("recovers a triple-quoted fenced call streamed in pieces", () =>
    Effect.gen(function* () {
      const code = '\nimport time\n\nfor i in range(1, 4):\n    print(i)\n    time.sleep(1)\n    '
      const text = '```json\n{\n  "name": "execute",\n  "arguments": {\n    "code": """' + code + '"""\n  }\n}\n```'
      const events = yield* streamEvents([
        deltaChunk({ role: "assistant", content: text.slice(0, 12) }),
        ...Array.from({ length: Math.ceil((text.length - 12) / 20) }, (_, index) =>
          deltaChunk({ content: text.slice(12 + index * 20, 12 + (index + 1) * 20) }),
        ),
        finishChunk("stop"),
      ])
      const call = events.find((event) => event.type === "tool-call")
      expect(call).toMatchObject({ type: "tool-call", name: "execute", input: { code } })
      expect(events.some((event) => event.type === "text-delta")).toBe(false)
    }),
  )

  it.effect("recovers a fenced call whose code contains backticks", () =>
    Effect.gen(function* () {
      const code = "```python\nprint(1)\n```"
      const text = '```json\n{"name":"execute","arguments":{"code":' + JSON.stringify(code) + "}}\n```"
      const split = text.indexOf("```python") + 3
      const events = yield* streamEvents([
        deltaChunk({ role: "assistant", content: text.slice(0, split) }),
        deltaChunk({ content: text.slice(split) }),
        finishChunk("stop"),
      ])
      const call = events.find((event) => event.type === "tool-call")
      expect(call).toMatchObject({ type: "tool-call", name: "execute", input: { code } })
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

  it.effect("keeps every text event in a provider chunk that releases held text", () =>
    Effect.gen(function* () {
      const events = yield* streamEvents([
        deltaChunk({ role: "assistant", content: "Hello", refusal: " world" }),
        finishChunk("stop"),
      ])
      expect(events.filter((event) => event.type === "text-delta").map((event) => event.text)).toEqual([
        "Hello",
        " world",
      ])
      expect(events.some((event) => event.type === "text-end")).toBe(true)
    }),
  )

  it.effect("releases completed non-tool JSON before the response ends", () =>
    Effect.gen(function* () {
      const protocol = OpenAICompatibleChat.localApi.protocol
      const request = ai.request({ model, tools: [execute], prompt: "Count to three." })
      const [next, events] = yield* protocol.stream.step(
        protocol.stream.initial(request),
        deltaChunk({ role: "assistant", content: '{"name":"other","arguments":{}}' }),
      )
      expect(events.filter((event) => event.type === "text-delta").map((event) => event.text)).toEqual([
        '{"name":"other","arguments":{}}',
      ])
      const [, rest] = yield* protocol.stream.step(next, deltaChunk({ content: "\nmore" }))
      expect(rest.filter((event) => event.type === "text-delta").map((event) => event.text)).toEqual(["\nmore"])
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
