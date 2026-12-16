import { Button } from "@opencode/ui/button"
import { useLanguage } from "@/runtime/i18n/language"
import { usePlatform } from "@/runtime/platform/platform"
import { createResource, createSignal, Show, type Component } from "solid-js"
import { availableUpdate } from "./check"

const LATEST_RELEASE = "https://api.github.com/repos/ShroudyS/CabelLocalCode/releases/latest"

/** A quiet corner notice when GitHub has a newer installer than the running build. */
export const UpdateBanner: Component = () => {
  const platform = usePlatform()
  const language = useLanguage()
  const [dismissed, setDismissed] = createSignal(false)

  const [update] = createResource(
    () => platform.version,
    async (version) => {
      if (!version) return

      const request = platform.fetch ?? fetch

      const response = await request(LATEST_RELEASE, {
        headers: { Accept: "application/vnd.github+json" },
      }).catch(() => undefined)

      if (!response?.ok) return

      return availableUpdate(await response.text(), version)
    },
  )

  return (
    <Show when={!dismissed() && update()}>
      {(value) => (
        <div
          role="status"
          data-slot="update-banner"
          class="fixed bottom-4 start-4 z-40 flex max-w-[340px] items-start gap-2 rounded-[10px] border border-v2-border-border-muted bg-v2-background-bg-layer-01 px-3 py-2.5 shadow-[var(--v2-elevation-raised)]"
        >
          <div class="flex min-w-0 flex-col gap-1">
            <span class="text-[13px] leading-4 font-[530] tracking-[-0.04px] text-v2-text-text-base">
              {language.t("update.banner.title")}
            </span>
            <span class="text-[12px] leading-4 text-v2-text-text-muted">
              {language.t("update.banner.description", { version: value().version })}
            </span>
            <div class="mt-1 flex items-center gap-2">
              <Button variant="neutral" size="small" onClick={() => platform.openExternal(value().url)}>
                {language.t("update.banner.download")}
              </Button>
              <Button variant="ghost" size="small" onClick={() => setDismissed(true)}>
                {language.t("update.banner.dismiss")}
              </Button>
            </div>
          </div>
        </div>
      )}
    </Show>
  )
}
