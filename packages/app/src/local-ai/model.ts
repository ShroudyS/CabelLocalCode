import type {
  LocalModelCatalog,
  LocalModelHuggingFaceModel,
  LocalModelHuggingFaceQuant,
  LocalModelInfo,
  LocalModelReport,
} from "@opencode/client/promise"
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

export type HuggingFaceModel = LocalModelHuggingFaceModel

export type HuggingFaceQuant = LocalModelHuggingFaceQuant

export type HuggingFaceSort = "downloads" | "recent"

export type LocalTab = "installed" | "huggingface"

/** Largest context window the panel offers and the server accepts from the CLI. */
export const MAX_CONTEXT = 4_194_304

export const CONTEXT_PRESETS = [
  4096,
  8192,
  16384,
  32768,
  65536,
  131072,
  262144,
  524288,
  1048576,
  2097152,
  MAX_CONTEXT,
] as const

export type GroupKey = "new" | "loaded" | "ready" | "available"

export type Group = { key: GroupKey; models: ReadonlyArray<Model> }

export const GROUP_ORDER = ["new", "loaded", "ready", "available"] as const

export function createLocalAIController() {
  const sdk = useServerSDK()
  const cache = useQueryClient()
  const language = useLanguage()
  const platform = usePlatform()

  const [state, set] = createStore<{
    query: string
    tab: LocalTab
    hfQuery: string
    hfSearch: string
    hfSort: HuggingFaceSort
    repo: string
    context: number
  }>({
    query: "",
    tab: "installed",
    hfQuery: "",
    hfSearch: "",
    hfSort: "downloads",
    repo: "",
    context: 8192,
  })

  const report = useQuery(() => ({
    queryKey: [sdk.scope, "local-ai", "report"],
    queryFn: ({ signal }) => sdk.api.experimental.local.report(undefined, { signal }),
    enabled: sdk.connection.status() === "connected",
  }))

  const catalog = useQuery(() => ({
    queryKey: [sdk.scope, "local-ai", "catalog"],
    queryFn: ({ signal }) => sdk.api.experimental.local.catalog(undefined, { signal }),
    enabled: sdk.connection.status() === "connected",
    // Poll while a pull is running or while a stopped Ollama is being launched; both report through this endpoint.
    refetchInterval: (query: { state: { data?: LocalModelCatalog } }) =>
      query.state.data?.starting || query.state.data?.downloads.some((download) => !download.done) ? 1_000 : false,
  }))

  const huggingFaceSearch = useQuery(() => ({
    queryKey: [sdk.scope, "local-ai", "hf-search", state.hfSearch, state.hfSort],
    queryFn: ({ signal }) =>
      sdk.api.experimental.local.huggingface.search(
        { query: state.hfSearch, sort: state.hfSort, limit: 20 },
        { signal },
      ),
    enabled: sdk.connection.status() === "connected" && state.tab === "huggingface",
  }))

  const huggingFaceQuants = useQuery(() => ({
    queryKey: [sdk.scope, "local-ai", "hf-quants", state.repo],
    queryFn: ({ signal }) => sdk.api.experimental.local.huggingface.quants({ repo: state.repo }, { signal }),
    enabled: sdk.connection.status() === "connected" && state.tab === "huggingface" && state.repo.length > 0,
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
    mutationFn: (input: { model: string; context?: number }) => sdk.api.experimental.local.pull(input),
    onSuccess: (result) => {
      if (!result.started) {
        showToast({
          variant: "error",
          title: language.t("localAI.failed"),
          description: result.error ?? language.t("localAI.action.failed"),
        })

        return
      }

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

    if (state.repo.length > 0)
      void cache.invalidateQueries({ queryKey: [sdk.scope, "local-ai", "hf-quants"] })
  }

  const applyContext = useMutation(() => ({
    mutationFn: (input: { model: string; context: number }) => sdk.api.experimental.local.context(input),
    onSuccess: (result: { done: boolean }) => {
      if (!result.done) {
        showToast({
          variant: "error",
          title: language.t("common.requestFailed"),
          description: language.t("localAI.action.failed"),
        })

        return
      }

      refresh()
      showToast({ variant: "success", title: language.t("localAI.context.saved") })
    },
    onError: (error) =>
      showToast({
        variant: "error",
        title: language.t("common.requestFailed"),
        description: formatServerError(error, language.t),
      }),
  }))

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

  // Once a launched runtime answers, refresh the report so the runtime list and installed states catch up.
  let starting = false
  createEffect(() => {
    const current = catalog.data?.starting === true

    if (starting && !current && catalog.data?.supported) refresh()
    starting = current
  })

  const groups = createMemo<Group[]>(() =>
    GROUP_ORDER.flatMap((key) => {
      const items = filtered().filter((model) => (!model.isNew || key === "new") && filler(model) === key)

      return items.length ? [{ key, models: items }] : []
    }),
  )

  const hardware = createMemo(() => report.data?.hardware)

  const runtimes = createMemo(() => report.data?.runtimes ?? [])

  const hfModels = createMemo(() => huggingFaceSearch.data?.models ?? [])

  const hfQuants = createMemo(() => huggingFaceQuants.data?.quants ?? [])

  let searchTimer: ReturnType<typeof setTimeout> | undefined

  onCleanup(() => {
    if (searchTimer !== undefined) clearTimeout(searchTimer)
  })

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
    applyContext,
    remove,
    unload,
    groups,
    huggingFaceSearch,
    huggingFaceQuants,
    hfModels,
    hfQuants,
    query: () => state.query,
    setQuery(query: string) {
      set("query", query)
    },
    tab: () => state.tab,
    setTab(tab: LocalTab) {
      set("tab", tab)
    },
    hfQuery: () => state.hfQuery,
    setHfQuery(value: string) {
      set("hfQuery", value)

      if (searchTimer !== undefined) clearTimeout(searchTimer)

      searchTimer = setTimeout(() => set("hfSearch", value.trim()), 350)
    },
    hfSort: () => state.hfSort,
    setHfSort(sort: HuggingFaceSort) {
      set("hfSort", sort)
    },
    repo: () => state.repo,
    selectRepo(repo: string) {
      set("repo", repo)
    },
    clearRepo() {
      set("repo", "")
    },
    context: () => state.context,
    setContextPreset(context: number) {
      set("context", context)
    },
    refresh,
  }
}

export function contextNeed(quant: HuggingFaceQuant, context: number) {
  return quant.need + (quant.kvBytesPerToken ?? 0) * context
}

export function fitForNeed(need: number, hardware: LocalModelReport["hardware"] | undefined) {
  if (hardware === undefined) return "unknown" as const

  if (hardware.gpus.some((gpu) => need <= gpu.free)) return "gpu" as const

  if (hardware.gpus.some((gpu) => need <= gpu.total)) return "tight" as const

  if (need <= hardware.ramTotal) return "cpu" as const

  return "too-large" as const
}

export function formatCount(value: number) {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(value >= 10_000_000 ? 0 : 1)}M`

  if (value >= 1_000) return `${(value / 1_000).toFixed(value >= 10_000 ? 0 : 1)}K`

  return String(value)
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
