import type { LocalModelHuggingFaceQuants } from "@opencode/client"
import { Effect } from "effect"
import { EOL } from "node:os"
import { Commands } from "../../commands"
import { Runtime } from "../../../framework/runtime"
import { request, connection } from "../../../services/local-client"
import { formatContext } from "../../../util/context-window"
import { fitLabel, formatBytes, renderTable, reportFailure } from "./shared"

const handler = Effect.fn("cli.models.quants")(function* (
  input: Runtime.Input<typeof Commands.commands.models.commands.quants>,
) {
  const { client, location } = yield* connection()
  const result = yield* request((signal) =>
    client.experimental.local.huggingface.quants({ location, repo: input.repo }, { signal }),
  )
  if (input.json) {
    process.stdout.write(JSON.stringify(result, null, 2) + EOL)
    if (result.error !== undefined) process.exitCode = 1
    return
  }
  process.stdout.write(renderQuants(result) + EOL)
  if (result.error !== undefined) process.exitCode = 1
})

export default Runtime.handler(Commands.commands.models.commands.quants, (input) =>
  handler(input).pipe(Effect.catch(reportFailure)),
)

export function renderQuants(result: LocalModelHuggingFaceQuants) {
  const lines: string[] = []
  if (result.name.length > 0) lines.push(result.name)
  if (result.error !== undefined) lines.push(`Hugging Face: ${result.error}`)
  if (result.quants.length === 0) {
    if (lines.length === 0) lines.push(`No GGUF quantizations found for ${result.repo}.`)
    return lines.join(EOL)
  }
  if (lines.length > 0) lines.push("")
  lines.push(
    renderTable(
      ["TAG", "QUANT", "SIZE", "NEED", "FIT", "MAX CONTEXT", "STATE"],
      result.quants.map((quant) => [
        quant.tag,
        quant.quantization,
        formatBytes(quant.size),
        formatBytes(quant.need),
        fitLabel(quant.fit),
        quant.contextLength !== undefined && quant.contextLength > 0
          ? formatContext(quant.contextLength)
          : "-",
        quant.installed ? "installed" : "",
      ]),
    ),
  )
  return lines.join(EOL)
}
