import { DialogBody, DialogHeader, DialogTitle, Dialog } from "@opencode/ui/dialog"
import { ProviderModelIcon } from "@/providers/models/provider-group"
import { useDialog } from "@opencode/ui/context/dialog"
import { useTheme } from "@opencode/ui/theme"
import type { Component } from "solid-js"
import type { ModelSelection } from "@/providers/models/selection"
import { useLanguage } from "@/runtime/i18n/language"

export const DialogSelectModelUnpaid: Component<{ model?: ModelSelection }> = () => {
  const dialog = useDialog()
  const theme = useTheme()
  const language = useLanguage()

  const openCustomProvider = () => {
    void import("@/providers/custom/dialog").then((x) => dialog.show(() => <x.DialogAddOpenAICompatible />))
  }

  return (
    <Dialog
      size="large"
      fit
      class="[font-family:var(--v2-font-family-sans)] [&_[data-slot=dialog-header]]:!px-5 [&_[data-slot=dialog-header]]:!pb-1 [&_[data-slot=dialog-header-title]]:!text-[15px] [&_[data-slot=dialog-header-title]]:!tracking-[-0.13px]"
    >
      <DialogHeader closeLabel={language.t("common.close")}>
        <DialogTitle>{language.t("dialog.model.select.title")}</DialogTitle>
      </DialogHeader>
      <DialogBody class="min-h-0 gap-0">
        <div class="flex w-full flex-col p-2">
          <div
            class="flex w-full flex-col items-start rounded-lg p-2.5 pt-2 shadow-[inset_0_0_0_0.5px_var(--v2-border-border-muted)]"
            classList={{
              "bg-v2-background-bg-layer-02": theme.mode() !== "dark",
              "bg-v2-background-bg-layer-01": theme.mode() === "dark",
            }}
          >
            <div class="flex h-8 w-full select-none items-center px-0.5 pb-2">
              <div class="flex h-5 items-center text-[13px] font-[440] leading-5 tracking-[-0.04px] text-v2-text-text-muted [font-family:var(--v2-font-family-sans)] [font-variant-numeric:tabular-nums] [font-variation-settings:'slnt'_0]">
                {language.t("dialog.model.unpaid.addMore.title")}
              </div>
            </div>
            <div class="grid w-full grid-cols-1 gap-y-1.5 gap-x-2 sm:grid-cols-2">
              <button
                type="button"
                data-provider-id="custom"
                class="flex min-h-11 w-full scroll-my-3.5 flex-row items-start gap-2 rounded-md bg-v2-background-bg-base px-3 py-2.5 text-left text-[13px] font-[530] leading-5 tracking-[-0.04px] text-v2-text-text-base [font-family:var(--v2-font-family-sans)] [font-variation-settings:'slnt'_0] hover:bg-v2-background-bg-layer-01"
                classList={{
                  "border-[0.5px] border-transparent shadow-[var(--v2-elevation-raised)]": theme.mode() !== "dark",
                  "shadow-[inset_0_0_0_0.5px_var(--v2-border-border-strong)]": theme.mode() === "dark",
                }}
                onClick={openCustomProvider}
              >
                <ProviderModelIcon
                  provider={{ id: "custom", name: "OpenAI-compatible" }}
                  class="mt-0.5 shrink-0 text-v2-icon-icon-base"
                />
                <span class="flex min-w-0 flex-col">
                  <span class="truncate">OpenAI-compatible</span>
                  <span class="truncate font-[440] text-v2-text-text-muted">
                    {language.t("settings.providers.custom.tileNote")}
                  </span>
                </span>
              </button>
            </div>
          </div>
        </div>
      </DialogBody>
    </Dialog>
  )
}
