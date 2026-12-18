# Changelog

Release notes for CabelLocalCode, newest first.

## v1.1.0 - 2026-12-17

This release adds a standalone Windows CLI, raises configurable context windows to 4M in both the desktop app and the CLI, adds a Hugging Face GGUF browser with KV-cache and VRAM estimates, and includes a durable fix for the 404 error when chatting with local models.

### Highlights

- **Standalone Windows CLI.** `CabelLocalCode-CLI-1.1.0.exe` is a console build with the same local model management as the desktop app: status, catalog, Hugging Face search, quantizations, downloads, delete, unload and context.
- **Context windows up to 4M.** Choose 4K, 8K, 16K, 32K, 64K, 128K, 256K, 512K, 1M, 2M, or 4M (4,194,304 tokens) in the Local AI panel, or pass exact token counts and K/M suffixes such as `128K` or `4M` to the CLI.
- **Hugging Face GGUF tab.** The Local AI panel now has Installed and Hugging Face tabs. Search public GGUF repositories, sort by downloads or recent updates, and open a repository to see every quantization with its exact file size.
- **VRAM and KV-cache estimates.** CLC reads each GGUF header for the maximum context length and estimates KV-cache size per token. Every quantization shows whether the weights plus the chosen context fit in free VRAM, fit tightly in total VRAM, run on CPU RAM, or are too large.
- **Fixed 404 when chatting.** Local OpenAI-compatible providers normalize their chat base URL to `/v1` during discovery and again when provider or model settings are read from config, so requests reach Ollama's `/v1/chat/completions` instead of returning 404.

### Windows CLI

- Download `CabelLocalCode-CLI-1.1.0.exe` from the release assets and run it from any console. Without arguments it starts the interactive TUI; pass `models` commands for direct local model management.
- It uses the same local server and Ollama runtime as the desktop app, so models and settings are shared. Pass `--standalone` to start a private local server instead of using the background service.
- `models status [--search <text>] [--loaded] [--json]` - local models, state, size, details, context, memory use and whether each fits this PC.
- `models catalog [--search <text>] [--json]` - curated models available to download, with shell-friendly tables.
- `models search <query> [--sort downloads|recent] [--limit <1-50>] [--json]` - search Hugging Face GGUF repositories.
- `models quants <repo> [--json]` - list a repository's GGUF quantizations with size, required memory, fit and maximum context.
- `models pull <model> [--context <window>]` - download through Ollama with live progress and optionally apply a context window when the download finishes.
- `models context <model> <window>` - set a model's context window and unload it so the next request uses it.
- `models unload <model>` and `models delete <model>` - free memory or disk.
- CLI context windows accept exact token counts and K/M suffixes (for example `131072`, `128K`, `1.5M`, `4M`) from 1 to 4,194,304 tokens and reject invalid values with a clear error.

### Context window presets up to 4M

- The Local AI panel offers 4K, 8K, 16K, 32K, 64K, 128K, 256K, 512K, 1M, 2M and 4M (4,194,304 tokens) context windows in both the Installed and Hugging Face tabs.
- In the Hugging Face tab the context selector is a dropdown so it can hold the full preset range; it drives the memory estimates and the context stored with a downloaded quantization.
- For installed Ollama models, the Installed tab has a Context selector. Changing it applies the value via Ollama's `/api/create` and reloads the model; an existing custom context remains selectable.
- CLC reads the configured `num_ctx` value back from Ollama `/api/show` (including values formatted in scientific notation such as `4.194304e+06`) in core discovery, the Ollama provider plugin, CLI `models status` and core inspect, so a saved 4M context is reported correctly instead of falling back to the GGUF metadata default.
- Context controls appear only for the managed Ollama runtime; other local runtimes stay read-only.

### Hugging Face GGUF browser

- The Local AI panel now has **Installed** and **Hugging Face** tabs.
- Search public Hugging Face GGUF repositories from the panel, sort by downloads or recent updates, and see download and like counts for each result.
- Open a repository to list every published GGUF quantization (for example Q4_K_M, Q5_K_M, Q8_0) with its exact file size.
- Quantizations already present in Ollama are marked as installed; each row can be downloaded straight into Ollama with progress and inline errors.

### Memory and fit estimates

- CLC reads the GGUF header from the repository to find the model's maximum context length and estimate the KV-cache memory per token.
- Each quantization shows its file size, the estimated KV cache at the selected context window, and the combined memory requirement.
- Fit badges compare the requirement with your GPU memory: **VRAM** fits in free VRAM, **Tight VRAM** fits only in total VRAM, **CPU only** does not fit in VRAM, plus **Too large** and **Unknown size**.
- Estimates update when you change the context window, before you start a download.

### Fixed 404 when chatting with local models

- The error `Provider request failed with HTTP 404: 404 page not found` happened because discovery produced a `/v1` chat base URL, but the user config overlay that runs afterwards re-applied a saved value such as `http://127.0.0.1:11434` verbatim. The OpenAI-compatible client appends `/chat/completions`, so the request went to `/chat/completions` instead of `/v1/chat/completions`, and Ollama returned 404.
- Local provider base URLs are now normalized to `/v1` both during discovery and after config overlays, for provider settings and model-level `settings.baseURL` overrides.
- Normalization applies only to local provider IDs (`ollama`, `lmstudio`, `vllm`, `custom`) and only to HTTP(S) URLs; other OpenAI-compatible providers keep their configured URL and any custom path prefix.
- Existing configurations with a bare host and port are fixed automatically; no config edit is needed. Both bare addresses and `/v1` addresses work, and LM Studio's `/api/v1` discovery endpoints keep working.
- Regression tests cover configured bare URLs, model overrides, LM Studio, discovery, and config hot reload.

## v1.0.3 - 2026-12-17

This release adds a quiet update notice and one-click diagnostics, and shows the default Ollama server before the first model is pulled.

### Highlights

- **Update check at startup.** CabelLocalCode asks GitHub for the latest release when the window opens. When it is newer than the running build, a quiet corner banner offers the installer; it never blocks the app and can be dismissed with Later.
- **Copy diagnostics.** The Local AI panel header has a copy button that puts a plain-text report on the clipboard: CLC version, platform, CPU and RAM, each GPU with its total and free VRAM, every local server with its status and URL, and the installed models with their sizes.
- **Default server before the first pull.** The report now includes the managed Ollama endpoint (`http://127.0.0.1:11434` unless configured otherwise) even before the runtime has discovered a model, so the Servers block and diagnostics show it right away.

## v1.0.2 - 2026-12-16

This release polishes local AI for any GPU and makes servers easier to see and move.

### Highlights

- **Any GPU, exact VRAM.** Hardware detection now covers NVIDIA, AMD, Intel and other adapters, including machines with several cards. `nvidia-smi` still provides exact total and free VRAM for NVIDIA; for everything else the app queries Windows WMI and reads `HardwareInformation.qwMemorySize` from the display class registry, falling back to `AdapterRAM` only when Windows stores no size. Virtual display adapters are filtered out, and every real card is listed largest VRAM first.
- **Server status in Local AI.** The panel now lists each local runtime with its address, a green or grey dot, and a `Running` or `Stopped` label. The status comes from the same probes that already read the model lists, so it costs no extra network request.
- **Change the address or port in the app.** Every local runtime has a button that opens a small dialog to edit its URL (validated as a local `http://host:port` address). Saving updates the provider's settings through `config.update`, keeps its other settings, and refreshes the report. Non-local providers and `OLLAMA_HOST` stay untouched.
- **Ollama without its window.** When CabelLocalCode needs to start Ollama, it now launches the server directly with a hidden window instead of opening the Ollama desktop app, so the Ollama window does not appear during installation or when the Local AI panel revives the runtime.

## v1.0.1 - 2026-12-15

This release fixes the terminal windows that flashed when the Local AI panel started Ollama, and ships the model management controls in the build you install.

### Fixes

- **No more console windows.** Opening the Local AI panel no longer opens a burst of command prompt windows. The panel now starts the Ollama desktop app instead of spawning `ollama serve` detached: on Windows a detached console process is given a console window of its own, and `windowsHide` cannot suppress it because `CREATE_NO_WINDOW` is ignored together with `DETACHED_PROCESS`. The desktop app is a GUI process, so it starts silently and keeps running after CabelLocalCode closes.
- **Fallback for installs without the app.** If `ollama app.exe` is missing, the CLI server is started attached and hidden, so it cannot open a window either.

### Local model management

The panel reports what each local runtime holds and lets you act on it:

- **Unload** a loaded model: it leaves memory and stays on disk.
- **Delete** a downloaded model after a confirmation: it is removed from disk and can be downloaded again.
- **Download** any catalog model with percent, a progress bar, and errors inline.
- **Refresh** re-reads the hardware and the models, and starts a stopped Ollama.

## v1.0.0 - 2026-12-14

The first release of CabelLocalCode: a local-first Windows desktop coding assistant that runs entirely on your own machine through Ollama.

### Highlights

- **Local models only**: no cloud providers, no accounts, no upsell screens. CabelLocalCode talks to the Ollama runtime on your PC, or to any OpenAI-compatible server you point it at.
- **Local AI panel**: see CPU, RAM, GPU memory, the models you have downloaded, which ones are loaded, and how well each one fits your hardware. Download new models and delete or unload the ones you no longer need without leaving the app.
- **Starts Ollama for you**: refreshing the model list brings a stopped Ollama back up, so the panel recovers on its own. Downloaded models show up within seconds.
- **Curated model catalog**: 53 ready-to-download models, from small laptop-friendly ones to large coding models, each with size, parameter count, quantization, and a fit verdict for this PC.
- **Windows installer**: per-user install, choose your folder, silent or interactive install of Ollama, and a branded uninstaller.
- **CLC Blue theme**: a blue theme matched to the app icon, applied by default on first run.
- **Automatic updates** from this repository's GitHub releases.
- **Six languages of documentation**: English, Russian, German, Spanish, French, and Simplified Chinese.

### Notes

- Windows 10 and 11 only.
- The installer is unsigned, so Windows SmartScreen may warn you on first launch. Choose "More info" then "Run anyway".
- Screenshots and installer pages in `screenshots/`.
