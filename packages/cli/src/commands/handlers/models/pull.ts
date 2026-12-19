import type { LocalModelDownload } from "@opencode/client"
import { Effect, Option } from "effect"
import { EOL } from "node:os"
import { Commands } from "../../commands"
import { Runtime } from "../../../framework/runtime"
import { request, connection } from "../../../services/local-client"
import { formatContext } from "../../../util/context-window"
import { formatBytes, reportFailure } from "./shared"

const handler = Effect.fn("cli.models.pull")(function* (
  input: Runtime.Input<typeof Commands.commands.models.commands.pull>,
) {
  const { client, location } = yield* connection()
  const context = Option.getOrUndefined(input.context)
  const started = yield* request((signal) =>
    client.experimental.local.pull({ location, model: input.model, context }, { signal }),
  )
  if (!started.started) {
    return yield* Effect.fail(new Error(started.error ?? "Cannot start download: Ollama is not available."))
  }
  process.stdout.write(`Downloading ${input.model}` + EOL)

  let last = ""
  for (;;) {
    const catalog = yield* request((signal) => client.experimental.local.catalog({ location }, { signal }))
    const download = catalog.downloads.find((item) => item.model === input.model)
    if (download === undefined) {
      yield* Effect.sleep("1 second")
      continue
    }
    if (download.done) {
      if (download.error !== undefined) return yield* Effect.fail(new Error(download.error))
      process.stdout.write(
        `Downloaded ${input.model}${context === undefined ? "" : ` with ${formatContext(context)} context`}.` + EOL,
      )
      return
    }
    const line = renderProgress(download)
    if (line !== last) {
      last = line
      process.stdout.write(line + EOL)
    }
    yield* Effect.sleep("1 second")
  }
})

export default Runtime.handler(Commands.commands.models.commands.pull, (input) =>
  handler(input).pipe(Effect.catch(reportFailure)),
)

export function renderProgress(download: LocalModelDownload) {
  const percent =
    download.total > 0 ? `${Math.min(100, Math.round((download.completed / download.total) * 100))}%` : ""
  const size = download.total > 0 ? `${formatBytes(download.completed)} / ${formatBytes(download.total)}` : ""
  return [`${download.model}: ${download.status}`, percent, size].filter(Boolean).join(" ")
}
