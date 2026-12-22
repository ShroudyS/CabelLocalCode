import { createMemo, createSignal, For, Show, type Component } from "solid-js"
import { createStore } from "solid-js/store"
import { Button } from "@opencode/ui/button"
import { useDialog } from "@opencode/ui/context/dialog"
import { Dialog, DialogBody, DialogFooter, DialogHeader, DialogTitleGroup } from "@opencode/ui/dialog"
import { Icon } from "@opencode/ui/icon"
import { IconButton } from "@opencode/ui/icon-button"
import { Loader } from "@opencode/ui/loader"
import { SegmentedControl, SegmentedControlItem } from "@opencode/ui/segmented-control"
import { Select } from "@opencode/ui/select"
import { TextInput } from "@opencode/ui/text-input"
import { Tooltip } from "@opencode/ui/tooltip"
import { useLanguage } from "@/runtime/i18n/language"
import { usePlatform } from "@/runtime/platform/platform"
import { useServerSDK } from "@/runtime/server/client"
import { ServerProvider } from "@/runtime/server/current"
import { useServers } from "@/runtime/server/registry"
import { showToast } from "@/shell/notifications/toast"
import { CollapsedSidebarToggleSpace } from "@/shell/sidebar-toggle"
import {
  CONTEXT_PRESETS,
  GROUP_ORDER,
  contextNeed,
  createLocalAIController,
  fitForNeed,
  formatBytes,
  formatCount,
  type CatalogEntry,
  type Download,
  type Group,
  type HuggingFaceModel,
  type HuggingFaceQuant,
  type Model,
  type Runtime,
} from "./model"

// The panel reads hardware and models through a server, so it mounts inside that server's context, as Home's tip does.
export const LocalAIScreen: Component = () => {
  const servers = useServers()
  const server = createMemo(() => servers.list.find(servers.current))

  return (
    <Show when={server()} keyed>
      {(conn) => (
        <ServerProvider conn={conn}>
          <LocalAIPanel />
        </ServerProvider>
      )}
    </Show>
  )
}

const LocalAIPanel: Component = () => {
  const controller = createLocalAIController()
  const language = useLanguage()
  const platform = usePlatform()
  const dialog = useDialog()
  const [copying, setCopying] = createSignal(false)

  const openCustomProvider = () => {
    void import("@/providers/custom/dialog").then((module) => dialog.show(() => <module.DialogAddOpenAICompatible />))
  }

  const copyDiagnostics = async () => {
    if (copying()) return

    const text = controller.diagnostics()

    const write = platform.writeClipboardText
      ? platform.writeClipboardText(text)
      : navigator.clipboard?.writeText(text)

    if (!write) {
      showToast({ variant: "error", title: language.t("localAI.diagnostics.failed") })

      return
    }

    setCopying(true)

    const copied = await write.then(
      () => true,
      () => false,
    )

    setCopying(false)
    showToast({
      variant: copied ? "success" : "error",
      title: language.t(copied ? "localAI.diagnostics.copied" : "localAI.diagnostics.failed"),
    })
  }

  const confirmDelete = (model: Model) =>
    dialog.show(() => (
      <DeleteModelDialog name={model.name} onConfirm={() => controller.remove.mutate(model.id)} />
    ))

  const editRuntime = (runtime: Runtime) =>
    dialog.show(() => <EditRuntimeDialog runtime={runtime} controller={controller} />)

  return (
    <div
      data-slot="local-ai-panel"
      class="mx-[var(--shell-inline-inset,8px)] mb-[var(--shell-bottom-inset,8px)] mt-[var(--shell-top-inset,8px)] flex min-h-0 flex-1 flex-col self-stretch overflow-hidden rounded-[10px] bg-v2-background-bg-base shadow-[var(--v2-elevation-raised)]"
    >
      <div
        data-slot="local-ai-header"
        data-tauri-drag-region
        class="flex h-12 shrink-0 items-center gap-2 px-3"
      >
        <CollapsedSidebarToggleSpace />
        <h1 class="truncate text-[13px] leading-4 font-[530] tracking-[-0.04px] text-v2-text-text-base">
          {language.t("localAI.panelTitle")}
        </h1>
        <div class="flex-1" />
        <Tooltip placement="bottom" value={language.t("localAI.diagnostics.copy")}>
          <IconButton
            type="button"
            variant="ghost-muted"
            size="large"
            icon={<Icon name="copy" />}
            onClick={() => void copyDiagnostics()}
            aria-label={language.t("localAI.diagnostics.copy")}
            disabled={copying() || controller.report.isPending}
          />
        </Tooltip>
        <Tooltip placement="bottom" value={language.t("localAI.refresh")}>
          <IconButton
            type="button"
            variant="ghost-muted"
            size="large"
            icon={<Icon name="outline-rotate-clockwise" />}
            onClick={controller.refresh}
            aria-label={language.t("localAI.refresh")}
            disabled={controller.report.isFetching}
          />
        </Tooltip>
      </div>

      <div data-scrollable class="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
        <Show when={controller.report.isError} fallback={<Content controller={controller} onConnect={openCustomProvider} onDelete={confirmDelete} onEditRuntime={editRuntime} />}>
          <div class="mx-auto flex w-full max-w-[440px] flex-col items-center gap-3 py-16 text-center">
            <span class="text-v2-icon-icon-muted">
              <Icon name="outline-brain" />
            </span>
            <div class="flex flex-col gap-1 text-[13px] leading-5 tracking-[-0.04px]">
              <h2 class="font-[530] text-v2-text-text-base">{language.t("localAI.failed")}</h2>
              <p class="font-[440] text-v2-text-text-muted">{language.t("localAI.failed.description")}</p>
            </div>
            <Button variant="neutral" size="small" onClick={controller.refresh}>
              {language.t("localAI.retry")}
            </Button>
          </div>
        </Show>
      </div>
    </div>
  )
}

const Content: Component<{
  controller: ReturnType<typeof createLocalAIController>
  onConnect: () => void
  onDelete: (model: Model) => void
  onEditRuntime: (runtime: Runtime) => void
}> = (props) => {
  const language = useLanguage()

  return (
    <Show
      when={!props.controller.report.isPending}
      fallback={
        <div class="flex items-center justify-center gap-2 py-16 text-[13px] text-v2-text-text-muted">
          <Loader />
          {language.t("localAI.loading")}
        </div>
      }
    >
      <div class="mx-auto flex w-full max-w-[720px] flex-col gap-4 pt-1">
        <Hardware controller={props.controller} />
        <Runtimes controller={props.controller} onEdit={props.onEditRuntime} />
        <SegmentedControl
          value={props.controller.tab()}
          onChange={(value) => {
            if (value === "installed" || value === "huggingface") props.controller.setTab(value)
          }}
          aria-label={language.t("localAI.tabs.label")}
        >
          <SegmentedControlItem value="installed">{language.t("localAI.tab.installed")}</SegmentedControlItem>
          <SegmentedControlItem value="huggingface">{language.t("localAI.tab.huggingface")}</SegmentedControlItem>
        </SegmentedControl>
        <Show when={props.controller.tab() === "installed"} fallback={<HuggingFace controller={props.controller} />}>
          <Show
            when={props.controller.models().length > 0 || props.controller.catalogEntries().length > 0}
            fallback={
              <div class="flex flex-col items-center gap-3 rounded-lg bg-v2-background-bg-layer-01 px-6 py-12 text-center">
                <span class="text-v2-icon-icon-muted">
                  <Icon name="outline-brain" />
                </span>
                <div class="flex flex-col gap-1 text-[13px] leading-5 tracking-[-0.04px]">
                  <h2 class="font-[530] text-v2-text-text-base">{language.t("localAI.empty.title")}</h2>
                  <p class="font-[440] text-v2-text-text-muted">{language.t("localAI.empty.description")}</p>
                </div>
                <Button variant="neutral" size="small" onClick={props.onConnect}>
                  <Icon name="plus" size="small" />
                  {language.t("localAI.empty.cta")}
                </Button>
              </div>
            }
          >
            <div class="flex flex-col gap-1">
              <TextInput
                type="search"
                class="w-full"
                value={props.controller.query()}
                onInput={(event) => props.controller.setQuery(event.currentTarget.value)}
                placeholder={language.t("localAI.search")}
                aria-label={language.t("localAI.search")}
                leadingIcon={<Icon name="magnifying-glass" />}
                showClearButton
                clearIcon="close"
                onClearClick={() => props.controller.setQuery("")}
                spellcheck={false}
                autocomplete="off"
              />
            </div>
            <Show when={props.controller.groups().length > 0}>
              <For each={GROUP_ORDER}>
                {(key) => (
                  <Show when={props.controller.groups().find((group) => group.key === key)}>
                    {(group) => (
                      <ModelGroup
                        group={group()}
                        pending={
                          props.controller.remove.isPending ||
                          props.controller.unload.isPending ||
                          props.controller.applyContext.isPending
                        }
                        onUnload={(model) => props.controller.unload.mutate(model.id)}
                        onDelete={props.onDelete}
                        onContext={(model, context) =>
                          props.controller.applyContext.mutate({ model: model.id, context })
                        }
                      />
                    )}
                  </Show>
                )}
              </For>
            </Show>
            <Catalog controller={props.controller} />
            <Show
              when={
                props.controller.query().trim().length > 0 &&
                props.controller.groups().length === 0 &&
                props.controller.filteredCatalog().length === 0
              }
            >
              <div class="py-10 text-center text-[13px] leading-5 text-v2-text-text-faint">
                {language.t("localAI.empty.filtered")}
              </div>
            </Show>
            <p class="px-1 text-[12px] leading-4 text-v2-text-text-faint">{language.t("localAI.hint")}</p>
          </Show>
        </Show>
      </div>
    </Show>
  )
}

const Hardware: Component<{ controller: ReturnType<typeof createLocalAIController> }> = (props) => {
  const language = useLanguage()
  const pressure = () => props.controller.pressure()

  return (
    <Show when={pressure()}>
      {(value) => (
        <section class="flex flex-col gap-3 rounded-lg bg-v2-background-bg-layer-01 p-3">
          <div class="flex items-center justify-between gap-3">
            <h2 class="text-[13px] leading-4 font-[530] tracking-[-0.04px] text-v2-text-text-base">
              {language.t("localAI.hardware.title")}
            </h2>
            <span class="truncate text-[12px] leading-4 text-v2-text-text-muted" dir="auto">
              {props.controller.hardware()?.cpu}
            </span>
          </div>
          <Bar
            label={language.t("localAI.hardware.ram")}
            used={value().ram.used}
            total={value().ram.total}
            detail={language.t("localAI.hardware.used", {
              used: formatBytes(value().ram.used),
              total: formatBytes(value().ram.total),
            })}
          />
          <Show
            when={value().gpus.length > 0}
            fallback={
              <p class="text-[12px] leading-4 text-v2-text-text-faint">{language.t("localAI.hardware.noGpu")}</p>
            }
          >
            <For each={value().gpus}>
              {(gpu) => (
                <Bar
                  label={gpu.name}
                  used={gpu.used}
                  total={gpu.total}
                  detail={language.t("localAI.hardware.used", {
                    used: formatBytes(gpu.used),
                    total: formatBytes(gpu.total),
                  })}
                />
              )}
            </For>
          </Show>
          <p class="text-[12px] leading-4 text-v2-text-text-muted">
            {language.t("localAI.hardware.loaded", { size: formatBytes(value().loaded) })}
          </p>
        </section>
      )}
    </Show>
  )
}

const Runtimes: Component<{
  controller: ReturnType<typeof createLocalAIController>
  onEdit: (runtime: Runtime) => void
}> = (props) => {
  const language = useLanguage()

  return (
    <Show when={props.controller.runtimes().length > 0}>
      <section
        class="flex flex-col gap-3 rounded-lg bg-v2-background-bg-layer-01 p-3"
        aria-label={language.t("localAI.runtimes.title")}
      >
        <h2 class="text-[13px] leading-4 font-[530] tracking-[-0.04px] text-v2-text-text-base">
          {language.t("localAI.runtimes.title")}
        </h2>
        <For each={props.controller.runtimes()}>
          {(runtime) => (
            <div class="flex min-w-0 items-center gap-2">
              <span
                class="h-2 w-2 shrink-0 rounded-full"
                classList={{
                  "bg-v2-state-fg-success": runtime.online,
                  "bg-v2-text-text-faint": !runtime.online,
                }}
                aria-hidden="true"
              />
              <span class="shrink-0 text-[13px] leading-4 font-[530] text-v2-text-text-base">
                {language.t(`localAI.runtime.${runtime.kind}`)}
              </span>
              <span class="shrink-0 text-[12px] leading-4 text-v2-text-text-muted">
                {language.t(
                  runtime.online
                    ? "localAI.runtime.running"
                    : runtime.kind === "ollama" && props.controller.catalog.data?.starting
                      ? "localAI.runtime.starting"
                      : "localAI.runtime.stopped",
                )}
              </span>
              <div class="flex-1" />
              <span
                class="min-w-0 truncate text-[12px] leading-4 text-v2-text-text-faint"
                dir="ltr"
                title={runtime.url}
              >
                {runtime.url}
              </span>
              <Button variant="ghost" size="small" onClick={() => props.onEdit(runtime)}>
                {language.t("localAI.runtime.edit")}
              </Button>
            </div>
          )}
        </For>
      </section>
    </Show>
  )
}

const Bar: Component<{ label: string; used: number; total: number; detail: string }> = (props) => {
  const percent = () => (props.total > 0 ? Math.min(100, Math.round((props.used / props.total) * 100)) : 0)

  return (
    <div class="flex flex-col gap-1">
      <div class="flex items-center justify-between gap-3 text-[12px] leading-4">
        <span class="truncate text-v2-text-text-muted" dir="auto">
          {props.label}
        </span>
        <span class="shrink-0 tabular-nums text-v2-text-text-faint">{props.detail}</span>
      </div>
      <div class="h-1.5 w-full overflow-hidden rounded-full bg-v2-background-bg-layer-02">
        <div
          class="h-full rounded-full bg-v2-text-text-muted"
          style={{ width: `${percent()}%` }}
          aria-hidden="true"
        />
      </div>
    </div>
  )
}

const ModelGroup: Component<{
  group: Group
  pending: boolean
  onUnload: (model: Model) => void
  onDelete: (model: Model) => void
  onContext: (model: Model, context: number) => void
}> = (props) => {
  const language = useLanguage()

  return (
    <section class="flex flex-col gap-1">
      <h2 class="flex h-6 items-center gap-1.5 px-1.5 text-[12px] leading-4 font-medium tracking-[-0.04px] text-v2-text-text-muted">
        {language.t(`localAI.group.${props.group.key}`)}
        <span class="text-v2-text-text-faint">{props.group.models.length}</span>
      </h2>
      <For each={props.group.models}>
        {(model) => (
          <ModelRow
            model={model}
            pending={props.pending}
            onUnload={() => props.onUnload(model)}
            onDelete={() => props.onDelete(model)}
            onContext={(context) => props.onContext(model, context)}
          />
        )}
      </For>
    </section>
  )
}

const Catalog: Component<{ controller: ReturnType<typeof createLocalAIController> }> = (props) => {
  const language = useLanguage()

  return (
    <Show when={props.controller.catalog.data}>
      {(catalog) => (
        <Show
          when={
            !catalog().supported ||
            catalog().starting ||
            props.controller.filteredCatalog().length > 0
          }
        >
          <section class="flex flex-col gap-1">
            <h2 class="flex h-6 items-center gap-1.5 px-1.5 text-[12px] leading-4 font-medium tracking-[-0.04px] text-v2-text-text-muted">
              {language.t("localAI.catalog.title")}
              <Show when={catalog().supported}>
                <span class="text-v2-text-text-faint">{props.controller.filteredCatalog().length}</span>
              </Show>
            </h2>
            <Show when={catalog().starting}>
              <div class="flex items-center gap-2 px-1.5 py-1 text-[12px] leading-4 text-v2-text-text-muted">
                <Loader />
                {language.t("localAI.runtime.starting")}
              </div>
            </Show>
            <Show
              when={catalog().supported || catalog().starting}
              fallback={
                <p class="px-1.5 text-[12px] leading-4 text-v2-text-text-faint">
                  {language.t("localAI.catalog.unsupported")}
                </p>
              }
            >
              <For each={props.controller.filteredCatalog()}>
                {(entry) => (
                  <CatalogRow
                    entry={entry}
                    download={props.controller.downloads().get(entry.id)}
                    pending={props.controller.download.isPending}
                    onDownload={() => props.controller.download.mutate({ model: entry.id })}
                  />
                )}
              </For>
            </Show>
          </section>
        </Show>
      )}
    </Show>
  )
}

const CatalogRow: Component<{
  entry: CatalogEntry
  download: Download | undefined
  pending: boolean
  onDownload: () => void
}> = (props) => {
  const language = useLanguage()

  const percent = () => {
    const download = props.download

    if (!download || download.total <= 0) return undefined

    return Math.min(100, Math.round((download.completed / download.total) * 100))
  }

  const busy = () => props.download !== undefined && !props.download.done

  const installed = () =>
    props.entry.installed || (props.download?.done === true && props.download.error === undefined)

  return (
    <div class="flex flex-col gap-1.5 rounded-lg px-3 py-2.5 hover:bg-v2-background-bg-layer-01">
      <div class="flex min-w-0 items-center gap-2">
        <span class="truncate text-[13px] leading-5 font-[530] tracking-[-0.04px] text-v2-text-text-base" dir="auto">
          {props.entry.name}
        </span>
        <div class="flex-1" />
        <FitBadge fit={props.entry.fit} />
        <Show
          when={installed()}
          fallback={
            <Button variant="neutral" size="small" disabled={busy() || props.pending} onClick={props.onDownload}>
              {language.t("localAI.catalog.download")}
            </Button>
          }
        >
          <span class="shrink-0 text-[12px] leading-4 text-v2-text-text-muted">
            {language.t("localAI.catalog.installed")}
          </span>
        </Show>
      </div>
      <p class="text-[12px] leading-4 text-v2-text-text-faint" dir="auto">
        {props.entry.description}
      </p>
      <div class="flex min-w-0 items-center gap-1.5 text-[12px] leading-4 text-v2-text-text-faint">
        <span class="shrink-0 tabular-nums">{formatBytes(props.entry.size)}</span>
        <span aria-hidden="true">·</span>
        <span class="truncate" dir="auto">
          {props.entry.parameters} · {props.entry.quantization}
        </span>
        <Show when={busy()}>
          <div class="flex-1" />
          <span class="shrink-0 tabular-nums text-v2-text-text-muted">
            {percent() === undefined
              ? language.t("localAI.catalog.starting")
              : language.t("localAI.catalog.progress", { percent: percent()! })}
          </span>
        </Show>
      </div>
      <Show when={busy()}>
        <div class="h-1 w-full overflow-hidden rounded-full bg-v2-background-bg-layer-02">
          <div
            class="h-full rounded-full bg-v2-text-text-muted transition-[width] duration-300"
            style={{ width: `${percent() ?? 0}%` }}
            aria-hidden="true"
          />
        </div>
      </Show>
      <Show when={props.download?.error}>
        {(error) => (
          <p class="text-[12px] leading-4 text-[color:var(--v2-state-fg-danger)]" dir="auto">
            {error()}
          </p>
        )}
      </Show>
    </div>
  )
}

const ModelRow: Component<{
  model: Model
  pending: boolean
  onUnload: () => void
  onDelete: () => void
  onContext: (context: number) => void
}> = (props) => {
  const language = useLanguage()

  const details = () =>
    [props.model.parameters, props.model.quantization]
      .filter((part) => part !== undefined && part.length > 0)
      .join(" · ")

  // Only the Ollama runtime is managed here, so another local runtime's models stay read-only.
  const managed = () => props.model.providerID === "ollama"
  const downloaded = () => props.model.state === "ready" || props.model.state === "loaded"

  const contextOptions = () => {
    const current = props.model.context

    if (current === undefined || current <= 0) return [...CONTEXT_PRESETS]

    return [...new Set([...CONTEXT_PRESETS, current])].toSorted((a, b) => a - b)
  }

  return (
    <div class="flex flex-col gap-1 rounded-lg px-3 py-2.5 hover:bg-v2-background-bg-layer-01">
      <div class="flex min-w-0 items-center gap-2">
        <span class="truncate text-[13px] leading-5 font-[530] tracking-[-0.04px] text-v2-text-text-base" dir="auto">
          {props.model.name}
        </span>
        <Show when={props.model.isNew}>
          <span class="shrink-0 rounded-[4px] bg-v2-background-bg-layer-02 px-1 py-0.5 text-[10px] leading-3 font-[530] tracking-[-0.04px] text-v2-text-text-muted">
            {language.t("localAI.badge.new")}
          </span>
        </Show>
        <div class="flex-1" />
        <Show when={managed() && downloaded()}>
          <div class="flex shrink-0 items-center gap-1">
            <Show when={props.model.state === "loaded"}>
              <Button variant="ghost" size="small" disabled={props.pending} onClick={props.onUnload}>
                {language.t("localAI.action.unload")}
              </Button>
            </Show>
            <Button variant="ghost-danger" size="small" disabled={props.pending} onClick={props.onDelete}>
              {language.t("localAI.action.delete")}
            </Button>
          </div>
        </Show>
        <span class="shrink-0 text-[12px] leading-4 text-v2-text-text-muted">
          {language.t(`localAI.state.${props.model.state}`)}
        </span>
      </div>
      <div class="flex min-w-0 items-center gap-1.5 text-[12px] leading-4 text-v2-text-text-faint">
        <span class="truncate" dir="ltr">
          {props.model.providerID}
        </span>
        <Show when={props.model.size !== undefined}>
          <span aria-hidden="true">·</span>
          <span class="shrink-0 tabular-nums">{formatBytes(props.model.size!)}</span>
        </Show>
        <Show when={details().length > 0}>
          <span aria-hidden="true">·</span>
          <span class="truncate" dir="auto">
            {details()}
          </span>
        </Show>
        <div class="flex-1" />
        <FitBadge fit={props.model.fit} />
      </div>
      <Show when={managed() && downloaded()}>
        <div class="flex min-w-0 items-center gap-2">
          <span class="shrink-0 text-[12px] leading-4 text-v2-text-text-faint">
            {language.t("localAI.context.title")}
          </span>
          <Select
            appearance="small"
            options={contextOptions()}
            current={props.model.context}
            value={(context) => String(context)}
            label={(context) => formatContext(context)}
            placeholder={language.t("localAI.context.placeholder")}
            onSelect={(context) => {
              if (context !== null && context !== props.model.context) props.onContext(context)
            }}
            disabled={props.pending}
            aria-label={language.t("localAI.context.label", { name: props.model.name })}
          />
        </div>
      </Show>
    </div>
  )
}

const FitBadge: Component<{ fit: Model["fit"] | "tight" }> = (props) => {
  const language = useLanguage()

  const label = () => {
    if (props.fit === "too-large") return language.t("localAI.fit.tooLarge")

    if (props.fit === "tight") return language.t("localAI.fit.tight")

    return language.t(`localAI.fit.${props.fit}`)
  }

  return (
    <span
      class="shrink-0 rounded-[4px] px-1.5 py-0.5 text-[10px] leading-3 font-[530] tracking-[-0.04px] shadow-[inset_0_0_0_0.5px_var(--v2-border-border-muted)]"
      classList={{
        "text-[color:var(--v2-state-fg-success)]": props.fit === "gpu",
        "text-[color:var(--v2-state-fg-warning)]": props.fit === "tight",
        "text-[color:var(--v2-state-fg-danger)]": props.fit === "too-large",
        "text-v2-text-text-muted": props.fit === "cpu" || props.fit === "unknown",
      }}
    >
      {label()}
    </span>
  )
}

function formatContext(context: number) {
  const thousands = context / 1024

  if (thousands >= 1024) {
    const millions = thousands / 1024

    return `${Number.isInteger(millions) ? millions : millions.toFixed(1)}M`
  }

  return `${Number.isInteger(thousands) ? thousands : thousands.toFixed(1)}K`
}

const HuggingFace: Component<{ controller: ReturnType<typeof createLocalAIController> }> = (props) => {
  const language = useLanguage()

  return (
    <div class="flex flex-col gap-4">
      <div class="flex flex-col gap-2">
        <TextInput
          type="search"
          class="w-full"
          value={props.controller.hfQuery()}
          onInput={(event) => props.controller.setHfQuery(event.currentTarget.value)}
          placeholder={language.t("localAI.hf.search")}
          aria-label={language.t("localAI.hf.search")}
          leadingIcon={<Icon name="magnifying-glass" />}
          showClearButton
          clearIcon="close"
          onClearClick={() => props.controller.setHfQuery("")}
          spellcheck={false}
          autocomplete="off"
        />
        <div class="flex min-w-0 items-center gap-2">
          <span class="shrink-0 text-[12px] leading-4 text-v2-text-text-muted">
            {language.t("localAI.hf.sort.label")}
          </span>
          <SegmentedControl
            value={props.controller.hfSort()}
            onChange={(value) => {
              if (value === "downloads" || value === "recent") props.controller.setHfSort(value)
            }}
            aria-label={language.t("localAI.hf.sort.label")}
          >
            <SegmentedControlItem value="downloads">{language.t("localAI.hf.sort.downloads")}</SegmentedControlItem>
            <SegmentedControlItem value="recent">{language.t("localAI.hf.sort.recent")}</SegmentedControlItem>
          </SegmentedControl>
        </div>
      </div>
      <div class="flex min-w-0 items-center gap-2">
        <span class="shrink-0 text-[12px] leading-4 text-v2-text-text-muted">
          {language.t("localAI.hf.context")}
        </span>
        <Select
          appearance="small"
          options={[...CONTEXT_PRESETS]}
          current={props.controller.context()}
          value={(context) => String(context)}
          label={(context) => formatContext(context)}
          onSelect={(context) => {
            if (context !== null && context !== props.controller.context()) props.controller.setContextPreset(context)
          }}
          aria-label={language.t("localAI.hf.context")}
        />
      </div>
      <Show when={props.controller.repo().length === 0} fallback={<HuggingFaceQuants controller={props.controller} />}>
        <HuggingFaceResults controller={props.controller} />
      </Show>
    </div>
  )
}

const HuggingFaceResults: Component<{ controller: ReturnType<typeof createLocalAIController> }> = (props) => {
  const language = useLanguage()

  return (
    <Show
      when={props.controller.hfModels().length > 0}
      fallback={
        <Show
          when={props.controller.huggingFaceSearch.isPending}
          fallback={
            <div class="py-10 text-center text-[13px] leading-5 text-v2-text-text-faint">
              {props.controller.huggingFaceSearch.isError
                ? language.t("localAI.action.failed")
                : (props.controller.huggingFaceSearch.data?.error ?? language.t("localAI.hf.empty"))}
            </div>
          }
        >
          <div class="flex items-center justify-center gap-2 py-10 text-[13px] text-v2-text-text-muted">
            <Loader />
            {language.t("localAI.hf.loading")}
          </div>
        </Show>
      }
    >
      <Show when={props.controller.huggingFaceSearch.data?.error}>
        {(error) => (
          <p class="px-1 text-[12px] leading-4 text-[color:var(--v2-state-fg-danger)]" dir="auto">
            {error()}
          </p>
        )}
      </Show>
      <section class="flex flex-col gap-1">
        <For each={props.controller.hfModels()}>
          {(model) => <HuggingFaceModelRow model={model} onSelect={() => props.controller.selectRepo(model.id)} />}
        </For>
      </section>
    </Show>
  )
}

const HuggingFaceModelRow: Component<{ model: HuggingFaceModel; onSelect: () => void }> = (props) => {
  const language = useLanguage()

  return (
    <button
      type="button"
      class="flex w-full flex-col gap-1 rounded-lg px-3 py-2.5 text-start hover:bg-v2-background-bg-layer-01 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-v2-border-border-focus"
      onClick={props.onSelect}
    >
      <span class="truncate text-[13px] leading-5 font-[530] tracking-[-0.04px] text-v2-text-text-base" dir="ltr">
        {props.model.id}
      </span>
      <span class="flex min-w-0 items-center gap-1.5 text-[12px] leading-4 text-v2-text-text-faint">
        <span class="shrink-0 tabular-nums">
          {language.plural("localAI.hf.downloads", props.model.downloads, {
            downloads: formatCount(props.model.downloads),
          })}
        </span>
        <span aria-hidden="true">·</span>
        <span class="shrink-0 tabular-nums">
          {language.plural("localAI.hf.likes", props.model.likes, { likes: formatCount(props.model.likes) })}
        </span>
        <Show when={props.model.updated.length > 0}>
          <span aria-hidden="true">·</span>
          <span class="truncate tabular-nums" dir="ltr">
            {props.model.updated.slice(0, 10)}
          </span>
        </Show>
      </span>
    </button>
  )
}

const HuggingFaceQuants: Component<{ controller: ReturnType<typeof createLocalAIController> }> = (props) => {
  const language = useLanguage()
  const quants = () => props.controller.huggingFaceQuants.data

  return (
    <section class="flex flex-col gap-1">
      <div class="flex min-w-0 items-center gap-2 px-1.5">
        <Button variant="ghost" size="small" onClick={() => props.controller.clearRepo()}>
          {language.t("localAI.hf.back")}
        </Button>
        <span class="min-w-0 flex-1 truncate text-[12px] leading-4 font-medium text-v2-text-text-muted" dir="ltr">
          {quants()?.repo ?? props.controller.repo()}
        </span>
      </div>
      <Show
        when={quants()}
        keyed
        fallback={
          <Show
            when={props.controller.huggingFaceQuants.isError}
            fallback={
              <div class="flex items-center justify-center gap-2 py-10 text-[13px] text-v2-text-text-muted">
                <Loader />
                {language.t("localAI.hf.quants.loading")}
              </div>
            }
          >
            <div class="py-10 text-center text-[13px] leading-5 text-v2-text-text-faint">
              {language.t("localAI.action.failed")}
            </div>
          </Show>
        }
      >
        {(data) => (
          <>
            <Show when={data.error}>
              {(error) => (
                <p class="px-1.5 text-[12px] leading-4 text-[color:var(--v2-state-fg-danger)]" dir="auto">
                  {error()}
                </p>
              )}
            </Show>
            <For each={props.controller.hfQuants()}>
              {(quant) => <HuggingFaceQuantRow controller={props.controller} quant={quant} />}
            </For>
          </>
        )}
      </Show>
    </section>
  )
}

const HuggingFaceQuantRow: Component<{
  controller: ReturnType<typeof createLocalAIController>
  quant: HuggingFaceQuant
}> = (props) => {
  const language = useLanguage()

  const context = () => props.controller.context()
  const need = () => contextNeed(props.quant, context())
  const fit = () => fitForNeed(need(), props.controller.hardware())
  const download = () => props.controller.downloads().get(props.quant.tag)

  const busy = () => {
    const current = download()

    return current !== undefined && !current.done
  }

  const installed = () => props.quant.installed || (download()?.done === true && download()?.error === undefined)

  const percent = () => {
    const current = download()

    if (current === undefined || current.total <= 0) return undefined

    return Math.min(100, Math.round((current.completed / current.total) * 100))
  }

  return (
    <div class="flex flex-col gap-1.5 rounded-lg px-3 py-2.5 hover:bg-v2-background-bg-layer-01">
      <div class="flex min-w-0 items-center gap-2">
        <span class="truncate text-[13px] leading-5 font-[530] tracking-[-0.04px] text-v2-text-text-base">
          {props.quant.quantization}
        </span>
        <div class="flex-1" />
        <FitBadge fit={fit()} />
        <Show
          when={installed()}
          fallback={
            <Button
              variant="neutral"
              size="small"
              disabled={busy() || props.controller.download.isPending}
              onClick={() =>
                props.controller.download.mutate({ model: props.quant.tag, context: context() })
              }
            >
              {language.t("localAI.catalog.download")}
            </Button>
          }
        >
          <span class="shrink-0 text-[12px] leading-4 text-v2-text-text-muted">
            {language.t("localAI.catalog.installed")}
          </span>
        </Show>
      </div>
      <div class="flex min-w-0 flex-wrap items-center gap-1.5 text-[12px] leading-4 text-v2-text-text-faint">
        <span class="shrink-0 tabular-nums">
          {language.t("localAI.hf.need", {
            size: formatBytes(need()),
          })}
        </span>
        <Show when={props.quant.size !== undefined}>
          <span aria-hidden="true">·</span>
          <span class="shrink-0 tabular-nums">{formatBytes(props.quant.size!)}</span>
        </Show>
        <Show when={props.quant.kvBytesPerToken !== undefined}>
          <span aria-hidden="true">·</span>
          <span class="shrink-0 tabular-nums">
            {language.t("localAI.hf.kv", {
              size: formatBytes((props.quant.kvBytesPerToken ?? 0) * context()),
              context: formatContext(context()),
            })}
          </span>
        </Show>
        <Show when={props.quant.contextLength !== undefined}>
          <span aria-hidden="true">·</span>
          <span class="shrink-0 tabular-nums">
            {language.t("localAI.hf.maxContext", { context: formatContext(props.quant.contextLength!) })}
          </span>
        </Show>
        <Show when={busy()}>
          <div class="flex-1" />
          <span class="shrink-0 tabular-nums text-v2-text-text-muted">
            {percent() === undefined
              ? language.t("localAI.catalog.starting")
              : language.t("localAI.catalog.progress", { percent: percent()! })}
          </span>
        </Show>
      </div>
      <Show when={busy()}>
        <div class="h-1 w-full overflow-hidden rounded-full bg-v2-background-bg-layer-02">
          <div
            class="h-full rounded-full bg-v2-text-text-muted transition-[width] duration-300"
            style={{ width: `${percent() ?? 0}%` }}
            aria-hidden="true"
          />
        </div>
      </Show>
      <Show when={download()?.error}>
        {(error) => (
          <p class="text-[12px] leading-4 text-[color:var(--v2-state-fg-danger)]" dir="auto">
            {error()}
          </p>
        )}
      </Show>
    </div>
  )
}

const DeleteModelDialog: Component<{ name: string; onConfirm: () => void }> = (props) => {
  const language = useLanguage()
  const dialog = useDialog()

  return (
    <Dialog fit>
      <DialogHeader hideClose>
        <DialogTitleGroup
          title={language.t("localAI.delete.title")}
          description={language.t("localAI.delete.description", { name: props.name })}
        />
      </DialogHeader>
      <DialogFooter>
        <Button variant="ghost" autofocus onClick={() => dialog.close()}>
          {language.t("common.cancel")}
        </Button>
        <Button
          variant="danger"
          onClick={() => {
            // Close first so the row that changes is the one the reader already sees.
            dialog.close()
            props.onConfirm()
          }}
        >
          {language.t("localAI.delete.button")}
        </Button>
      </DialogFooter>
    </Dialog>
  )
}

type EndpointPhase = "idle" | "saving" | "invalidURL" | "failed"

const EditRuntimeDialog: Component<{
  runtime: Runtime
  controller: ReturnType<typeof createLocalAIController>
}> = (props) => {
  const language = useLanguage()
  const dialog = useDialog()
  const sdk = useServerSDK()

  const [state, set] = createStore<{ url: string; phase: EndpointPhase }>({
    url: props.runtime.url,
    phase: "idle",
  })

  const name = () => language.t(`localAI.runtime.${props.runtime.kind}`)

  const error = () => {
    if (state.phase === "invalidURL") return language.t("localAI.endpoint.invalid")

    if (state.phase === "failed") return language.t("localAI.endpoint.failed")

    return undefined
  }

  const submit = async () => {
    if (state.phase === "saving") return

    const url = localServerURL(state.url)

    if (url === undefined) {
      set("phase", "invalidURL")

      return
    }

    set("phase", "saving")

    try {
      // The config update replaces a provider's settings object, so keep every other setting the provider has.
      const entries = await sdk.api.config.get()

      const existing = entries
        .flatMap((entry) => (entry.type === "document" ? [entry.info.providers?.[props.runtime.providerID]] : []))
        .find((provider) => provider !== undefined)

      await sdk.api.experimental.config.update({
        providers: {
          [props.runtime.providerID]: { settings: { ...existing?.settings, baseURL: url } },
        },
      })
    } catch {
      set("phase", "failed")

      return
    }

    props.controller.refresh()
    showToast({ variant: "success", title: language.t("localAI.endpoint.saved") })
    dialog.close()
  }

  const keyDown = (event: KeyboardEvent) => {
    if (event.key !== "Enter" || event.isComposing) return

    event.preventDefault()
    void submit()
  }

  return (
    <Dialog fit>
      <DialogHeader hideClose>
        <DialogTitleGroup
          title={language.t("localAI.endpoint.title")}
          description={language.t("localAI.endpoint.description", { name: name() })}
        />
      </DialogHeader>
      <DialogBody class="flex w-full min-w-0 flex-1 flex-col gap-2 px-4 pt-4 pb-2">
        <label
          for="dialog-local-runtime-url"
          class="text-[12px] leading-4 font-[440] text-v2-text-text-muted"
        >
          {language.t("localAI.endpoint.url")}
        </label>
        <TextInput
          id="dialog-local-runtime-url"
          type="text"
          appearance="large"
          class="!w-full self-stretch"
          dir="ltr"
          spellcheck={false}
          autocapitalize="off"
          value={state.url}
          placeholder={language.t("localAI.endpoint.placeholder")}
          invalid={state.phase === "invalidURL"}
          disabled={state.phase === "saving"}
          autofocus
          onInput={(event) => {
            set("url", event.currentTarget.value)

            if (state.phase === "invalidURL") set("phase", "idle")
          }}
          onKeyDown={keyDown}
        />
        <Show when={error()}>
          <span role="alert" class="text-[12px] leading-4 text-[color:var(--v2-state-fg-danger)]">
            {error()}
          </span>
        </Show>
      </DialogBody>
      <DialogFooter>
        <Button variant="ghost" disabled={state.phase === "saving"} onClick={() => dialog.close()}>
          {language.t("common.cancel")}
        </Button>
        <Button
          variant="submit"
          disabled={state.phase === "saving" || state.url.trim().length === 0}
          onClick={() => void submit()}
        >
          {language.t("common.save")}
        </Button>
      </DialogFooter>
    </Dialog>
  )
}

// Accepts a bare host:port as well as a full URL, and only returns an address on this PC that the panel can manage.
function localServerURL(value: string) {
  const trimmed = value.trim().replace(/\/+$/, "")

  if (!trimmed) return

  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `http://${trimmed}`

  if (!URL.canParse(candidate)) return

  const url = new URL(candidate)

  if (url.protocol !== "http:" && url.protocol !== "https:") return

  const host = url.hostname

  const local =
    host === "localhost" ||
    host === "0.0.0.0" ||
    host === "::1" ||
    host === "[::1]" ||
    host.startsWith("127.") ||
    host.endsWith(".localhost")

  if (!local) return

  return candidate
}
