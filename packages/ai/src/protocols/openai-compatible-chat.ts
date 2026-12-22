import { Effect } from "effect"
import { Api } from "../api.js"
import type { LLMRequest } from "../schema/index.js"
import { StreamEvent } from "../schema/index.js"
import { flattenTools } from "./shared.js"
import * as OpenAIChat from "./openai-chat.js"
import { parseToolCalls, potentialToolCall, settledAsText, type RecoveredToolCall } from "./utils/text-tool-calls.js"
import { ToolStream } from "./utils/tool-stream.js"

const ADAPTER = "openai-compatible-chat"

interface State {
  readonly inner: OpenAIChat.ParserState
  readonly tools: ReadonlySet<string>
  readonly text: string
  readonly held: ReadonlyArray<StreamEvent>
  readonly holding: boolean
}

const isTextEvent = (event: StreamEvent) =>
  event.type === "text-start" || event.type === "text-delta" || event.type === "text-end"

const isToolEvent = (event: StreamEvent) =>
  event.type === "tool-input-start" ||
  event.type === "tool-input-delta" ||
  event.type === "tool-input-end" ||
  event.type === "tool-input-error" ||
  event.type === "tool-call"

const readTools = (request: LLMRequest): ReadonlySet<string> | undefined => {
  if (request.toolChoice?.type === "none") return undefined
  const names = new Set(flattenTools(request.tools).map((tool) => tool.name))
  return names.size === 0 ? undefined : names
}

const initial = (request: LLMRequest): State => {
  const tools = readTools(request)
  return {
    inner: OpenAIChat.protocol.stream.initial(request),
    tools: tools ?? new Set(),
    text: "",
    held: [],
    holding: tools !== undefined,
  }
}

const step = (state: State, event: Parameters<typeof OpenAIChat.protocol.stream.step>[1]) =>
  Effect.map(OpenAIChat.protocol.stream.step(state.inner, event), ([inner, events]) => {
    if (!state.holding) return [{ ...state, inner, held: [] }, events] as const
    const out: StreamEvent[] = []
    const held = [...state.held]
    let text = state.text
    let holding = true
    const release = () => {
      out.push(...held)
      held.length = 0
      holding = false
    }
    for (const item of events) {
      if (!holding) {
        out.push(item)
        continue
      }
      if (isTextEvent(item)) {
        held.push(item)
        if (item.type === "text-delta") {
          text += item.text
          if (!potentialToolCall(text) || settledAsText(text, state.tools)) release()
        }
        continue
      }
      if (isToolEvent(item)) {
        release()
        out.push(item)
        continue
      }
      out.push(item)
    }
    return [{ inner, tools: state.tools, text, held, holding }, out] as const
  })

const onHalt = (state: State) =>
  Effect.gen(function* () {
    const halt = OpenAIChat.protocol.stream.onHalt
    const events = halt ? yield* halt(state.inner) : []
    if (!state.holding) return events
    const calls = parseToolCalls(state.text, state.tools)
    if (calls === undefined) return [...state.held, ...events]
    const toolEvents = yield* recoveredToolEvents(calls)
    if (toolEvents === undefined) return [...state.held, ...events]
    const kept = events.filter((event) => !isTextEvent(event))
    const finish = kept.find((event) => event.type === "finish")
    const others = kept.filter((event) => event.type !== "finish")
    const updated =
      finish?.type === "finish" ? StreamEvent.finish({ ...finish, reason: "tool-calls" }) : undefined
    return [...others, ...toolEvents, ...(updated ? [updated] : [])]
  })

const recoveredToolEvents = (calls: ReadonlyArray<RecoveredToolCall>) =>
  Effect.gen(function* () {
    let tools = ToolStream.empty<number>()
    const events: StreamEvent[] = []
    for (const [index, call] of calls.entries()) {
      const result = ToolStream.appendOrStart(
        ADAPTER,
        tools,
        index,
        {
          id: `call_${crypto.randomUUID().replaceAll("-", "")}`,
          name: call.name,
          text: call.arguments,
        },
        "Recovered tool call is missing id or name",
      )
      if (ToolStream.isError(result)) return undefined
      tools = result.tools
      events.push(...result.events)
    }
    const finished = yield* ToolStream.finishAll(ADAPTER, tools)
    events.push(...finished.events)
    return events
  })

const protocol = {
  ...OpenAIChat.protocol,
  stream: {
    ...OpenAIChat.protocol.stream,
    initial,
    step,
    onHalt,
  },
}

/** Chat Completions as non-OpenAI hosts serve it; each host binds its own base URL, auth and diagnostic id. */
export const api = Api.http({
  name: "chat-completions",
  kind: "language",
  protocol: OpenAIChat.protocol,
  path: OpenAIChat.PATH,
  framing: OpenAIChat.framing,
})

/**
 * Chat Completions for local hosts, recovering tool calls that models write as JSON text. Small local models often
 * write a tool call as JSON text instead of a native `tool_calls` array, and some leave out the `<tool_call>` tags
 * hosts parse on. Text that could be a tool call is held until it diverges or the response ends; a complete call to a
 * declared tool becomes a normal tool call, and any other text streams on as usual.
 */
export const localApi = Api.http({
  name: "chat-completions",
  kind: "language",
  protocol,
  path: OpenAIChat.PATH,
  framing: OpenAIChat.framing,
})

export * as OpenAICompatibleChat from "./openai-compatible-chat.js"
