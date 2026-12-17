# Changelog

Release notes for CabelLocalCode, newest first.

## v1.1.0 - 2026-12-17

This release adds a Hugging Face GGUF browser and context window control, and fixes the 404 error when chatting with local models.

### Highlights

- **Hugging Face GGUF tab.** The Local AI panel now has Installed and Hugging Face tabs. Search public GGUF repositories, sort by downloads or recent updates, and open a repository to see every quantization with its exact file size.
- **VRAM and KV-cache estimates.** Each quantization shows whether the weights plus the chosen context fit in free VRAM, fit tightly in total VRAM, run on CPU RAM, or are too large. CLC reads the GGUF header to estimate the KV cache per token and the model's maximum context length.
- **Context window presets.** Choose a 4K, 8K, 16K, or 32K context window (8192 tokens by default) before downloading or for any downloaded Ollama model. CLC saves the setting through Ollama's `/api/create` and reloads the model.
- **Fixed 404 when chatting.** OpenAI-compatible local providers now normalize their chat base URL to `/v1`, so requests reach Ollama instead of failing with 404.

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
