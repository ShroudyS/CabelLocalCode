import type { LocalModel } from "@opencode/schema/local-model"
import { Option, Schema } from "effect"
import { spawnSync } from "node:child_process"

/**
 * CabelLocalCode runs on Windows with any GPU vendor, so NVIDIA's tool is only the first source. When it is absent,
 * Windows reports the adapters through WMI and their real VRAM through the display class registry.
 */

const WindowsAdapters = Schema.Struct({
  controllers: Schema.Array(
    Schema.Struct({
      name: Schema.String,
      adapterRam: Schema.NullOr(Schema.Finite).pipe(Schema.optional),
      pnp: Schema.NullOr(Schema.String).pipe(Schema.optional),
    }),
  ),
  registry: Schema.Array(
    Schema.Struct({
      name: Schema.NullOr(Schema.String).pipe(Schema.optional),
      vram: Schema.NullOr(Schema.Finite).pipe(Schema.optional),
    }),
  ),
})

/** Software and virtual display adapters that hold no VRAM a model could use. */
const VIRTUAL = /microsoft basic|remote display|vmware|virtualbox|citrix|parsec|indirect display|virtual display|\bidd\b/i

const POWERSHELL = `[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$controllers = @(Get-CimInstance Win32_VideoController -ErrorAction SilentlyContinue | ForEach-Object { [pscustomobject]@{ name = $_.Name; adapterRam = $_.AdapterRAM; pnp = $_.PNPDeviceID } })
$class = 'HKLM:\\SYSTEM\\CurrentControlSet\\Control\\Class\\{4d36e968-e325-11ce-bfc1-08002be10318}'
$registry = @(Get-ChildItem $class -ErrorAction SilentlyContinue | Where-Object { $_.PSChildName -match '^\\d{4}$' } | ForEach-Object { $props = Get-ItemProperty $_.PSPath -ErrorAction SilentlyContinue; $size = $props.'HardwareInformation.qwMemorySize'; if ($size) { [pscustomobject]@{ name = $props.DriverDesc; vram = [uint64]$size } } })
[pscustomobject]@{ controllers = $controllers; registry = $registry } | ConvertTo-Json -Depth 4 -Compress`

export type WindowsGpu = LocalModel.Gpu & { readonly pnp?: string }

/** Reads the WMI adapter list and matches each current adapter to its registry VRAM, ignoring stale registry keys. */
export function parseWindowsGpus(output: string): ReadonlyArray<WindowsGpu> {
  const parsed = Option.getOrUndefined(Schema.decodeUnknownOption(Schema.fromJsonString(WindowsAdapters))(output))
  if (parsed === undefined) return []

  const used = new Set<number>()
  return parsed.controllers
    .filter((adapter) => !VIRTUAL.test(adapter.name))
    .flatMap((adapter) => {
      const name = adapter.name.trim()
      const key = name.toLowerCase()
      // AdapterRAM is a 32-bit field that caps at 4 GB, so the registry's QWORD is preferred when it matches by name.
      const index = parsed.registry.findIndex(
        (entry, i) => !used.has(i) && entry.name?.trim().toLowerCase() === key && (entry.vram ?? 0) > 0,
      )
      const vram = index >= 0 ? parsed.registry[index].vram : undefined
      if (index >= 0) used.add(index)
      const total = vram ?? adapter.adapterRam ?? 0
      if (!(total > 0)) return []
      return [{ name, total, free: total, pnp: adapter.pnp ?? undefined }]
    })
    .toSorted((a, b) => b.total - a.total)
}

function queryNvidia(): ReadonlyArray<LocalModel.Gpu> {
  const result = spawnSync(
    "nvidia-smi",
    ["--query-gpu=name,memory.total,memory.free", "--format=csv,noheader,nounits"],
    { encoding: "utf8", timeout: 3_000, windowsHide: true },
  )
  if (result.status !== 0 || !result.stdout) return []
  return result.stdout
    .trim()
    .split(/\r?\n/)
    .flatMap((line) => {
      const [name, total, free] = line.split(",").map((part) => part.trim())
      if (!name || !total || !free) return []
      const totalBytes = Number(total) * 1024 * 1024
      const freeBytes = Number(free) * 1024 * 1024
      if (!Number.isFinite(totalBytes) || !Number.isFinite(freeBytes)) return []
      return [{ name, total: totalBytes, free: freeBytes }]
    })
}

function queryWindows(): ReadonlyArray<WindowsGpu> {
  const result = spawnSync(
    "powershell.exe",
    ["-NoProfile", "-NonInteractive", "-WindowStyle", "Hidden", "-Command", POWERSHELL],
    { encoding: "utf8", timeout: 5_000, windowsHide: true },
  )
  if (result.status !== 0 || !result.stdout) return []
  return parseWindowsGpus(result.stdout)
}

/**
 * Every adapter the machine has, largest VRAM first. NVIDIA cards keep the exact free memory nvidia-smi reports;
 * other adapters (AMD, Intel, a laptop's integrated GPU) come from Windows and count their total as free.
 */
export function detectGpus(): ReadonlyArray<LocalModel.Gpu> {
  const nvidia = queryNvidia()
  if (process.platform !== "win32") return nvidia

  const extra = queryWindows().flatMap((gpu) => {
    if (nvidia.length > 0 && /VEN_10DE/i.test(gpu.pnp ?? "")) return []
    if (nvidia.some((card) => card.name.toLowerCase() === gpu.name.toLowerCase())) return []
    return [{ name: gpu.name, total: gpu.total, free: gpu.free }]
  })

  return [...nvidia, ...extra].toSorted((a, b) => b.total - a.total)
}
