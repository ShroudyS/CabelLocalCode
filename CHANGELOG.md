# Changelog

Release notes for CabelLocalCode, newest first.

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
