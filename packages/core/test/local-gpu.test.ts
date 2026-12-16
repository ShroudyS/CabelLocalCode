import { expect, test } from "bun:test"
import { parseWindowsGpus } from "../src/local-gpu.js"

const report = (controllers: unknown[], registry: unknown[]) => JSON.stringify({ controllers, registry })

test("keeps registry VRAM over the capped AdapterRAM and drops virtual adapters", () => {
  const gpus = parseWindowsGpus(
    report(
      [
        { name: "AMD Radeon RX 7900 XTX", adapterRam: 4293918720, pnp: "PCI\\VEN_1002&DEV_744C" },
        { name: "Intel(R) UHD Graphics 770", adapterRam: 1073741824, pnp: "PCI\\VEN_8086&DEV_4680" },
        { name: "Microsoft Basic Render Driver", adapterRam: 0, pnp: "ROOT\\BASICRENDER" },
        { name: "Parsec Virtual Display Adapter", adapterRam: 0, pnp: "ROOT\\PARSEC" },
      ],
      [{ name: "AMD Radeon RX 7900 XTX", vram: 25753026560 }],
    ),
  )

  expect(gpus.map((gpu) => [gpu.name, gpu.total, gpu.free])).toEqual([
    ["AMD Radeon RX 7900 XTX", 25753026560, 25753026560],
    ["Intel(R) UHD Graphics 770", 1073741824, 1073741824],
  ])
})

test("ignores a stale registry entry that is no longer an adapter", () => {
  const gpus = parseWindowsGpus(
    report(
      [{ name: "NVIDIA GeForce RTX 5070", adapterRam: 4293918720, pnp: "PCI\\VEN_10DE&DEV_2F04" }],
      [
        { name: "NVIDIA GeForce GTX 980", vram: 4294967296 },
        { name: "NVIDIA GeForce RTX 5070", vram: 12820938752 },
      ],
    ),
  )

  expect(gpus.map((gpu) => [gpu.name, gpu.total])).toEqual([["NVIDIA GeForce RTX 5070", 12820938752]])
})

test("returns nothing for unreadable output", () => {
  expect(parseWindowsGpus("")).toEqual([])
  expect(parseWindowsGpus("not json")).toEqual([])
})
