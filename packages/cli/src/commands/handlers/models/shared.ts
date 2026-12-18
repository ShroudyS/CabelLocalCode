import { Effect } from "effect"
import { EOL } from "node:os"
import { errorMessage } from "../../../util/error"

export function reportFailure(error: unknown) {
  return Effect.sync(() => {
    process.stderr.write(errorMessage(error) + EOL)
    process.exitCode = 1
  })
}

export function fitLabel(fit: "gpu" | "cpu" | "too-large" | "unknown" | "tight") {
  if (fit === "gpu") return "GPU"
  if (fit === "tight") return "Tight"
  if (fit === "cpu") return "CPU only"
  if (fit === "too-large") return "Too large"
  return "Unknown"
}

export function formatBytes(bytes: number) {
  const units = ["B", "KB", "MB", "GB", "TB"]
  let value = bytes
  let unit = 0
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024
    unit++
  }
  return `${value >= 10 || unit === 0 ? value.toFixed(0) : value.toFixed(1)} ${units[unit]}`
}

export function formatCount(value: number) {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(value >= 10_000_000 ? 0 : 1)}M`
  if (value >= 1_000) return `${(value / 1_000).toFixed(value >= 10_000 ? 0 : 1)}K`
  return String(value)
}

export function renderTable(headers: ReadonlyArray<string>, rows: ReadonlyArray<ReadonlyArray<string>>) {
  const widths = headers.map((header, index) => Math.max(header.length, ...rows.map((row) => row[index]!.length)))
  const line = (cells: ReadonlyArray<string>) =>
    cells
      .map((cell, index) => (index === cells.length - 1 ? cell : cell.padEnd(widths[index]!)))
      .join("  ")
      .trimEnd()
  return [line(headers), ...rows.map(line)].join(EOL)
}
