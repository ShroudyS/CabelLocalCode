import type { LocalModelCatalog, LocalModelInfo, LocalModelReport } from "@opencode/client/promise"
import { useMutation, useQuery, useQueryClient } from "@tanstack/solid-query"
import { createEffect, createMemo, onCleanup } from "solid-js"
import { createStore } from "solid-js/store"
import { useLanguage } from "@/runtime/i18n/language"
import { usePlatform } from "@/runtime/platform/platform"
import { formatServerError } from "@/runtime/server/errors"
import { useServerSDK } from "@/runtime/server/client"
import { showToast } from "@/shell/notifications/toast"

export type Report = LocalModelReport

export type Runtime = Report["runtimes"][number]

export type Model = LocalModelInfo

export type CatalogEntry = LocalModelCatalog["entries"][number]

export type Download = LocalModelCatalog["downloads"][number]

export type Group = { key: "new" | "loaded" | "ready" | "available"; models: ReadonlyArray<Model> }

const groupOrder = ["new", "loaded", "ready", "available"] as const

export function createLocalAIController() {
  const sdk = useServerSDK()
  const cache = useQueryClient()
  const language = useLanguage()
  const platform = usePlatform()
  const [state, set] = createStore({ query: "" })

  const report = useQuery(() => ({
    queryKey: [sdk.scope, "local-ai", "report"],
    queryFn: ({ signal }) => sdk.api.experimental.local.report(undefined, { signal }),
    enabled: sdk.connection.status() === "connected",
  }))

  const catalog = useQuery(() => ({
    queryKey: [sdk.scope, "local-ai", "catalog"],
    queryFn: ({ signal }) => sdk.api.experimental.local.catalog(undefined, { signal }),
    enabled: sdk.connection.status() === "connected",
    // Poll only while a pull is running; Ollama reports progress through this endpoint.
    refetchInterval: (query: { state: { data?: LocalModelCatalog } }) =>
      query.state.data?.downloads.some((download) => !download.done) ? 1_000 : false,
  }))

  const models = createMemo(() => report.data?.models ?? [])

  const needle = createMemo(() => state.query.trim().toLowerCase())

  const matches = (parts: ReadonlyArray<string | undefined>) =>
    parts.join(" ").toLowerCase().includes(needle())

  const filtered = createMemo(() => {
    if (!needle()) return models()

    return models().filter((model) =>
      matches([model.name, model.id, model.providerID, model.parameters, model.quantization]),
    )
  })

  const catalogEntries = createMemo(() => catalog.data?.entries ?? [])

  const filteredCatalog = createMemo(() => {
    if (!needle()) return catalogEntries()

    return catalogEntries().filter((entry) => matches([entry.name, entry.id, entry.parameters, entry.quantization]))
  })

  const downloads = createMemo(
    () => new Map((catalog.data?.downloads ?? []).map((download) => [download.model, download])),
  )

  const download = useMutation(() => ({
    mutationFn: (model: string) => sdk.api.experimental.local.pull({ model }),
    onSuccess: (result) => {
      if (!result.started) return
      void cache.invalidateQueries({ queryKey: [sdk.scope, "local-ai", "catalog"] })
    },
    onError: (error) => {
      showToast({
        variant: "error",
        title: language.t("common.requestFailed"),
        description: formatServerError(error, language.t),
      })
    },
  }))

  // Pull progress lives behind the catalog endpoint; the report changes when a runtime loads or drops a model.
  const refresh = () => {
    void report.refetch()
    void catalog.refetch()
  }

  // Deleting and unloading both change what the runtime holds, so read both lists again once either finishes.
  const act = (run: (model: string) => Promise<{ done: boolean }>) =>
    useMutation(() => ({
      mutationFn: run,
      onSuccess: (result: { done: boolean }) => {
        if (result.done) return refresh()
        showToast({
          variant: "error",
          title: language.t("common.requestFailed"),
          description: language.t("localAI.action.failed"),
        })
      },
      onError: (error) =>
        showToast({
          variant: "error",
          title: language.t("common.requestFailed"),
          description: formatServerError(error, language.t),
        }),
    }))

  const remove = act((model) => sdk.api.experimental.local.delete({ model }))
  const unload = act((model) => sdk.api.experimental.local.unload({ model }))

  // Plugins load asynchronously after the server starts, so a first report can land before Ollama is registered.
  onCleanup(sdk.event.on("plugin.updated", refresh))
  onCleanup(sdk.event.on("provider.updated", refresh))
  onCleanup(sdk.event.on("model.updated", refresh))

  // A finished pull changes what the runtime holds, so read the report again once per model.
  const finished = new Set<string>()

  createEffect(() => {
    const done = (catalog.data?.downloads ?? []).filter(
      (download) => download.done && download.status === "success" && !finished.has(download.model),
    )

    if (done.length === 0) return

    done.forEach((download) => finished.add(download.model))
    refresh()
  })

  const groups = createMemo<Group[]>(() =>
    groupOrder.flatMap((key) => {
      const items = filtered().filter((model) => (!model.isNew || key === "new") && filler(model) === key)

      return items.length ? [{ key, models: items }] : []
    }),
  )

  const hardware = createMemo(() => report.data?.hardware)

  const runtimes = createMemo(() => report.data?.runtimes ?? [])

  const pressure = createMemo(() => {
    const value = report.data

    if (!value) return
    const ram = { used: value.hardware.ramTotal - value.hardware.ramFree, total: value.hardware.ramTotal }

    const loaded = value.models.reduce(
      (sum, model) => sum + (model.state === "loaded" ? (model.loadedMemory ?? 0) : 0),
      0,
    )

    return {
      ram,
      loaded,
      gpus: value.hardware.gpus.map((gpu) => ({ ...gpu, used: gpu.total - gpu.free })),
    }
  })

  // Plain text for a support request: what the app runs on, what it found, and where each runtime listens.
  const diagnostics = createMemo(() => {
    const value = report.data

    const lines = [
      "CabelLocalCode diagnostics",
      `Version: ${platform.version ?? "unknown"}`,
      `Platform: ${platform.platform}${platform.os === undefined ? "" : ` (${platform.os})`}`,
      `User agent: ${navigator.userAgent}`,
    ]

    if (!value) return lines.join("\n")

    lines.push(`CPU: ${value.hardware.cpu}`)
    lines.push(
      `RAM: ${formatBytes(value.hardware.ramTotal - value.hardware.ramFree)} used of ${formatBytes(value.hardware.ramTotal)}`,
    )

    if (value.hardware.gpus.length === 0) lines.push("GPU: none detected")

    for (const gpu of value.hardware.gpus)
      lines.push(`GPU: ${gpu.name} — ${formatBytes(gpu.free)} free of ${formatBytes(gpu.total)}`)

    lines.push("", `Servers: ${value.runtimes.length}`)

    if (value.runtimes.length === 0) lines.push("None reported")

    for (const runtime of value.runtimes)
      lines.push(
        `- ${runtime.kind} (${runtime.providerID}): ${runtime.online ? "running" : "stopped"} at ${runtime.url}`,
      )

    lines.push("", `Models: ${value.models.length}`)

    for (const model of value.models)
      lines.push(
        `- ${model.providerID}/${model.id}: ${model.state}${model.size === undefined ? "" : `, ${formatBytes(model.size)}`}`,
      )

    return lines.join("\n")
  })

  return {
    report,
    catalog,
    hardware,
    runtimes,
    pressure,
    diagnostics,
    models,
    filtered,
    catalogEntries,
    filteredCatalog,
    downloads,
    download,
    remove,
    unload,
    groups,
    query: () => state.query,
    setQuery(query: string) {
      set("query", query)
    },
    refresh,
  }
}

function filler(model: Model): Group["key"] {
  if (model.isNew) return "new"

  if (model.state === "loaded") return "loaded"

  if (model.state === "ready") return "ready"

  return "available"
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
