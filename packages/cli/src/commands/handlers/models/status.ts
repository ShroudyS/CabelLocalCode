import { OpenCode } from "@opencode/client"
import { Service } from "@opencode/client/effect/service"
import { Effect, FileSystem, Option, Schema } from "effect"
import { EOL } from "node:os"
import path from "node:path"
import { Global } from "@opencode/util/global"
import { Commands } from "../../commands"
import { Runtime } from "../../../framework/runtime"
import { ServerConnection } from "../../../services/server-connection"
import { waitForPlugins } from "../../../services/plugin-startup"
import { LocalModels } from "../../../services/local-models"
import { formatContext } from "../../../util/context-window"

const Seen = Schema.fromJsonString(Schema.Array(Schema.String))

export default Runtime.handler(
  Commands.commands.models.commands.status,
  Effect.fn("cli.models.status")(function* (input: Runtime.Input<typeof Commands.commands.models.commands.status>) {
    const server = yield* ServerConnection.resolve()
    const client = OpenCode.make({
      baseUrl: server.endpoint.url,
      headers: Service.headers(server.endpoint),
    })
    yield* waitForPlugins(client, process.cwd())

    const location = { directory: process.cwd() }
    const [models, providers] = yield* Effect.all([
      Effect.promise(() => client.model.list({ location })),
      Effect.promise(() => client.provider.list({ location })),
    ])

    const fs = yield* FileSystem.FileSystem
    const global = yield* Global.Service
    const seenFile = path.join(global.state, "models-seen.json")
    const seenText = yield* fs.readFileString(seenFile).pipe(Effect.orElseSucceed(() => "[]"))
    const known = new Set(Option.getOrElse(Schema.decodeUnknownOption(Seen)(seenText), () => []))

    const report = yield* Effect.promise(() => LocalModels.inspect(providers.data, models.data, known))

    const query = Option.getOrUndefined(input.search)?.toLowerCase()
    const visible = report.models.filter(
      (model) =>
        (!query ||
          `${model.providerID}/${model.id}`.toLowerCase().includes(query) ||
          model.name.toLowerCase().includes(query)) &&
        (!input.loaded || model.state === "loaded"),
    )

    const recorded = [
      ...new Set([...known, ...report.models.map((model) => `${model.providerID}/${model.id}`)]),
    ]
    yield* fs.writeFileString(seenFile, JSON.stringify(recorded)).pipe(Effect.orElseSucceed(() => undefined))

    if (input.json) {
      process.stdout.write(JSON.stringify({ hardware: report.hardware, models: visible }, null, 2) + EOL)
      return
    }
    process.stdout.write(render(report.hardware, visible) + EOL)
  }),
)

function render(hardware: LocalModels.Hardware, models: ReadonlyArray<LocalModels.LocalModel>) {
  const header = [
    `CPU: ${hardware.cpu}`,
    `RAM: ${formatBytes(hardware.ramTotal)} (${formatBytes(hardware.ramFree)} free)`,
    hardware.gpus.length === 0
      ? "GPU: none detected (inference runs on CPU)"
      : `GPU: ${hardware.gpus
          .map((gpu) => `${gpu.name} (${formatBytes(gpu.total)}, ${formatBytes(gpu.free)} free)`)
          .join("; ")}`,
  ]
  if (models.length === 0) return [...header, "", "No local models found."].join(EOL)

  const rows = models.map((model) => [
    model.isNew ? "*" : "",
    `${model.providerID}/${model.id}`,
    model.state,
    model.size === undefined ? "-" : formatBytes(model.size),
    details(model),
    model.context === undefined ? "-" : formatContext(model.context),
    memory(model),
    fit(model.fit),
  ])
  const headers = ["", "MODEL", "STATE", "SIZE", "DETAILS", "CONTEXT", "MEMORY", "FIT"]
  const widths = headers.map((header, index) =>
    Math.max(header.length, ...rows.map((row) => row[index]!.length)),
  )
  const line = (cells: ReadonlyArray<string>) =>
    cells
      .map((cell, index) => (index === cells.length - 1 ? cell : cell.padEnd(widths[index]!)))
      .join("  ")
      .trimEnd()

  const table = [line(headers), ...rows.map(line)].join(EOL)
  const footer = models.some((model) => model.isNew) ? `${EOL}* downloaded since the last check` : ""
  return [...header, "", table + footer].join(EOL)
}

function details(model: LocalModels.LocalModel) {
  return (
    [model.parameters, model.quantization].filter((part) => part !== undefined && part.length > 0).join(" · ") || "-"
  )
}

function memory(model: LocalModels.LocalModel) {
  if (model.loadedMemory !== undefined)
    return `${formatBytes(model.loadedMemory)} ${model.loadedOnGpu ? "VRAM" : "RAM"}`
  if (model.need !== undefined) return `≈${formatBytes(model.need)}`
  return "-"
}

function fit(value: LocalModels.Fit) {
  if (value === "gpu") return "GPU ✓"
  if (value === "cpu") return "CPU only"
  if (value === "too-large") return "too big ✗"
  return "?"
}

function formatBytes(bytes: number) {
  const units = ["B", "KB", "MB", "GB", "TB"]
  let value = bytes
  let unit = 0
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024
    unit++
  }
  return `${value >= 10 || unit === 0 ? value.toFixed(0) : value.toFixed(1)} ${units[unit]}`
}
