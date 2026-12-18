import type { LocalModelHuggingFaceSearch } from "@opencode/client"
import { Effect } from "effect"
import { EOL } from "node:os"
import { Commands } from "../../commands"
import { Runtime } from "../../../framework/runtime"
import { request, connection } from "../../../services/local-client"
import { formatCount, renderTable, reportFailure } from "./shared"

const handler = Effect.fn("cli.models.search")(function* (
  input: Runtime.Input<typeof Commands.commands.models.commands.search>,
) {
  const { client, location } = yield* connection()
  const result = yield* request((signal) =>
    client.experimental.local.huggingface.search(
      { location, query: input.query, sort: input.sort, limit: input.limit },
      { signal },
    ),
  )
  if (input.json) {
    process.stdout.write(JSON.stringify(result, null, 2) + EOL)
    if (result.error !== undefined) process.exitCode = 1
    return
  }
  process.stdout.write(renderSearch(result) + EOL)
  if (result.error !== undefined) process.exitCode = 1
})

export default Runtime.handler(Commands.commands.models.commands.search, (input) =>
  handler(input).pipe(Effect.catch(reportFailure)),
)

export function renderSearch(result: LocalModelHuggingFaceSearch) {
  const lines: string[] = []
  if (result.error !== undefined) lines.push(`Hugging Face: ${result.error}`)
  if (result.models.length === 0) {
    if (lines.length === 0) lines.push("No GGUF models found.")
    return lines.join(EOL)
  }
  if (lines.length > 0) lines.push("")
  lines.push(
    renderTable(
      ["MODEL", "DOWNLOADS", "LIKES", "UPDATED"],
      result.models.map((model) => [model.id, formatCount(model.downloads), formatCount(model.likes), model.updated]),
    ),
  )
  return lines.join(EOL)
}
