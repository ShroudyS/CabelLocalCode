# Changelog

Release notes for CabelLocalCode, newest first.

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
