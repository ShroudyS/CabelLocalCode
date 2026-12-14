import { Button } from "@opencode/ui/button"
import { Dialog, DialogBody, DialogFooter, DialogHeader, DialogTitle } from "@opencode/ui/dialog"
import { TextInput } from "@opencode/ui/text-input"
import { useDialog } from "@opencode/ui/context/dialog"
import { createSignal, Show, type Component } from "solid-js"
import { useLanguage } from "@/runtime/i18n/language"
import { useServerSDK } from "@/runtime/server/client"
import { showToast } from "@/shell/notifications/toast"
import "@/settings/settings.css"

const providerID = "custom"

const providerPackage = "@opencode/ai/providers/openai-compatible"

type Phase = "idle" | "saving" | "invalidURL" | "failed"

export const DialogAddOpenAICompatible: Component = () => {
  const language = useLanguage()
  const dialog = useDialog()
  const sdk = useServerSDK()
  const [baseURL, setBaseURL] = createSignal("")
  const [apiKey, setApiKey] = createSignal("")
  const [phase, setPhase] = createSignal<Phase>("idle")

  const error = () => {
    if (phase() === "invalidURL") return language.t("settings.providers.custom.invalidURL")

    if (phase() === "failed") return language.t("settings.providers.custom.failed")

    return
  }

  const submit = async () => {
    if (phase() === "saving") return

    const url = normalizeBaseURL(baseURL())

    if (!url) {
      setPhase("invalidURL")

      return
    }

    setPhase("saving")

    try {
      await sdk.api.experimental.config.update({
        providers: {
          [providerID]: {
            package: providerPackage,
            settings: { baseURL: url, apiKey: apiKey().trim() },
          },
        },
      })
    } catch {
      setPhase("failed")

      return
    }

    showToast({ variant: "success", title: language.t("settings.providers.custom.added") })
    dialog.close()
  }

  const keyDown = (event: KeyboardEvent) => {
    if (event.key !== "Enter" || event.isComposing) return

    event.preventDefault()
    void submit()
  }

  return (
    <Dialog fit class="settings-server-dialog">
      <DialogHeader hideClose>
        <DialogTitle>{language.t("settings.providers.custom.title")}</DialogTitle>
      </DialogHeader>
      <DialogBody class="flex w-full min-w-0 flex-1 flex-col gap-4 px-4 pt-4 pb-2">
        <p class="settings-server-dialog-notice">{language.t("settings.providers.custom.description")}</p>
        <div class="flex w-full min-w-0 flex-col gap-2">
          <label for="dialog-custom-url" class="settings-server-dialog-label">
            {language.t("settings.providers.custom.baseURL")}
          </label>
          <TextInput
            id="dialog-custom-url"
            type="text"
            appearance="large"
            class="!w-full self-stretch"
            dir="ltr"
            spellcheck={false}
            autocapitalize="off"
            value={baseURL()}
            placeholder={language.t("settings.providers.custom.baseURLPlaceholder")}
            invalid={phase() === "invalidURL"}
            disabled={phase() === "saving"}
            autofocus
            onInput={(event) => {
              setBaseURL(event.currentTarget.value)

              if (phase() === "invalidURL") setPhase("idle")
            }}
            onKeyDown={keyDown}
          />
        </div>
        <div class="flex w-full min-w-0 flex-col gap-2">
          <label for="dialog-custom-key" class="settings-server-dialog-label">
            {language.t("settings.providers.custom.apiKey")}
          </label>
          <TextInput
            id="dialog-custom-key"
            type="password"
            appearance="large"
            class="!w-full self-stretch"
            dir="ltr"
            spellcheck={false}
            autocapitalize="off"
            value={apiKey()}
            placeholder={language.t("settings.providers.custom.apiKeyPlaceholder")}
            disabled={phase() === "saving"}
            onInput={(event) => setApiKey(event.currentTarget.value)}
            onKeyDown={keyDown}
          />
        </div>
        <Show when={error()}>
          <span id="dialog-custom-error" role="alert" class="settings-server-dialog-error">
            {error()}
          </span>
        </Show>
      </DialogBody>
      <DialogFooter>
        <Button variant="ghost" disabled={phase() === "saving"} onClick={() => dialog.close()}>
          {language.t("common.cancel")}
        </Button>
        <Button
          variant="submit"
          disabled={phase() === "saving" || baseURL().trim().length === 0}
          onClick={() => void submit()}
        >
          {language.t("settings.providers.custom.submit")}
        </Button>
      </DialogFooter>
    </Dialog>
  )
}

// Accepts a bare host:port/path as well as a full URL, and returns undefined when it cannot be a server address.
function normalizeBaseURL(value: string) {
  const trimmed = value.trim().replace(/\/+$/, "")

  if (!trimmed) return

  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `http://${trimmed}`

  if (!URL.canParse(candidate)) return

  const url = new URL(candidate)

  if (url.protocol !== "http:" && url.protocol !== "https:") return

  return candidate
}
