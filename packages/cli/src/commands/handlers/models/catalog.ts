import type { LocalModelCatalog, LocalModelDownload } from "@opencode/client"
import { Effect, Option } from "effect"
import { EOL } from "node:os"
import { Commands } from "../../commands"
import { Runtime } from "../../../framework/runtime"
import { request, connection } from "../../../services/local-client"
import { fitLabel, formatBytes, renderTable, reportFailure } from "./shared"

const handler = Effect.fn("cli.models.catalog")(function* (
  input: Runtime.Input<typeof Commands.commands.models.commands.catalog>,
) {
  const { client, location } = yield* connection()
  const catalog = yield* request((signal) => client.experimental.local.catalog({ location }, { signal }))
  const query = Option.getOrUndefined(input.search)?.toLowerCase()
  const entries = catalog.entries.filter(
    (entry) =>
      !query ||
      `${entry.name} ${entry.id} ${entry.parameters} ${entry.quantization}`.toLowerCase().includes(query),
  )
  const visible = { ...catalog, entries }
  if (input.json) {
    process.stdout.write(JSON.stringify(visible, null, 2) + EOL)
    return
  }
  process.stdout.write(renderCatalog(visible) + EOL)
})

export default Runtime.handler(Commands.commands.models.commands.catalog, (input) =>
  handler(input).pipe(Effect.catch(reportFailure)),
)

export function renderCatalog(catalog: LocalModelCatalog) {
  const lines: string[] = []
  if (!catalog.supported) {
    lines.push(
      catalog.starting
        ? "Starting Ollama..."
        : "Ollama is not running. Start or install Ollama to download models.",
    )
  }
  if (catalog.entries.length > 0) {
    if (lines.length > 0) lines.push("")
    lines.push(
      renderTable(
        ["MODEL", "ID", "PARAMETERS", "QUANT", "SIZE", "FIT", "STATE"],
        catalog.entries.map((entry) => [
          entry.name,
          entry.id,
          entry.parameters,
          entry.quantization,
          formatBytes(entry.size),
          fitLabel(entry.fit),
          entry.installed ? "installed" : "",
        ]),
      ),
    )
  } else {
    if (lines.length === 0) lines.push("No catalog models found.")
  }
  if (catalog.downloads.length > 0) {
    lines.push("", "Downloads:")
    for (const download of catalog.downloads) lines.push(renderDownload(download))
  }
  return lines.join(EOL)
}

export function renderDownload(download: LocalModelDownload) {
  const percent =
    download.total > 0 ? `${Math.min(100, Math.round((download.completed / download.total) * 100))}%` : ""
  const size = download.total > 0 ? `${formatBytes(download.completed)} / ${formatBytes(download.total)}` : ""
  const parts = [download.model, download.status, percent, size].filter(Boolean)
  if (download.error !== undefined) parts.push(download.error)
  return parts.join("  ")
}
