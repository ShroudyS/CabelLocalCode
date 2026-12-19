<div align="center">

<img src="https://img.shields.io/badge/version-1.1.0-2563eb?style=for-the-badge" alt="Version">
<img src="https://img.shields.io/badge/license-MIT-22c55e?style=for-the-badge" alt="License">
<img src="https://img.shields.io/badge/platform-Windows%2010%20%2F%2011-0ea5e9?style=for-the-badge" alt="Platform">
<img src="https://img.shields.io/badge/100%25%20local-22c55e?style=for-the-badge" alt="100% Local">

<br><br>

<img src="screenshots/clc-icon.png" width="120" alt="CabelLocalCode">

<h1>🚀 CabelLocalCode</h1>

<p><strong>A local AI coding assistant — free, private, and fully offline</strong></p>

<p><em><strong>CLC</strong> — the short name for <strong>CabelLocalCode</strong>. Local models only, no cloud, no sign-in, no upsells.</em></p>

<p>
<b>English</b> ·
<a href="README.ru.md">Русский</a> ·
<a href="README.zh-CN.md">中文</a> ·
<a href="README.de.md">Deutsch</a> ·
<a href="README.es.md">Español</a> ·
<a href="README.fr.md">Français</a>
</p>

</div>

---

> **CLC = CabelLocalCode.** Use either name; both mean this app.

> **Release 1.1.0. The Local AI panel now has a Hugging Face tab for browsing public GGUF repositories, comparing exact quantization sizes, and checking VRAM fit with a KV-cache estimate. Choose a context window from 4K up to 4M (4,194,304 tokens) before downloading or for any downloaded Ollama model. CabelLocalCode also ships a standalone Windows CLI with the same local model management, documented in a separate [CLI usage guide](CLI.md). This release fixes a 404 error when chatting with local models, shows when Ollama is starting and live download progress instead of looking broken, and translates every Local AI panel string into all app languages. The Windows installer now downloads and installs Ollama automatically whenever it is missing, including silent installs and updates.**

---

## Screenshots

<div align="center">

| Main page | Local AI panel |
|:---:|:---:|
| <img src="screenshots/main-page.png" width="440" alt="Main page"> | <img src="screenshots/local-ai-panel.png" width="440" alt="Local AI panel"> |
| **Main page** | **Local AI panel** |

| About |
|:---:|
| <img src="screenshots/about.png" width="440" alt="About"> |
| **About** |

</div>

---

## Why CabelLocalCode?

Models run on your own machine, and the app just gives them a great interface. Your code stays with you, and there is nothing to pay for.

| | **CabelLocalCode** |
|---|---|
| Code privacy | **your code never leaves your PC** |
| Cost | **free forever** |
| Internet | **works offline** |
| Limits | **only your hardware** |

---

## Features

- 🧠 **Local models only** — Ollama, LM Studio, vLLM, or any OpenAI-compatible server
- 📚 **Model catalog** — a built-in list of coding models with sizes and requirements: search, compare, and download right from the app through Ollama
- 🤗 **Hugging Face GGUF** — search public GGUF repositories, compare every quantization with its exact size and VRAM fit, and download the tag through Ollama
- 🧠 **Context window control** — pick a context from 4K up to 4M (4,194,304 tokens) for a download or any saved Ollama model, in the desktop app or CLI, with a KV-cache and free-VRAM check
- ✅ **Hardware compatibility check** — every model shows whether it **fits your PC** (CPU, RAM, VRAM)
- 📥 **Model statuses** — what is downloaded, what is currently loaded, and how much load it puts on your system
- 📊 **Local AI panel** — opens from the sidebar and shows live CPU / RAM / VRAM pressure, every model grouped by state, and the same compatibility verdicts as the catalog
- 🗂️ **Model management** — unload a loaded model from memory or delete a downloaded one from disk, right in the Local AI panel
- 🖥️ **Any GPU, every server** — detects NVIDIA, AMD and Intel adapters (and several cards), shows each local runtime's status, and lets you change its address and port right in the panel
- 🆕 **New model badge** — freshly downloaded models are marked in the list so you never lose track of them
- 🔍 **Search** — quick filter by model name, provider, parameter count and quantization
- 🖥️ **Native Windows Desktop App** — clean GUI with zero terminal setup required
- 🎨 **Fully rebranded fork** — its own name, icons, and separate data folders, so CLC and OpenCode can live side by side

---

## How it works

```
1. Launch CabelLocalCode
        ↓
2. The app looks for Ollama / LM Studio / vLLM
        ↓
   ├── found      → connects and lists your models
   └── not found  → shows a short setup hint, then keeps checking
        ↓
3. Open the model catalog
        ↓
4. The catalog shows which models fit your PC
        ↓
5. Download a model and start coding
```

> 💡 **The Windows installer sets up Ollama for you.** If Ollama is missing, setup downloads and installs it automatically; if it is already installed, you can point setup at its folder instead. CabelLocalCode itself only talks to local runtimes.

---

## Supported providers

| Provider | What it is | In-app downloads | Website |
|---|---|:---:|---|
| **Ollama** | The easiest way to run local models | ✅ | [ollama.com](https://ollama.com) |
| **LM Studio** | A GUI for managing models | — | [lmstudio.ai](https://lmstudio.ai) |
| **vLLM** | High-performance inference server | — | [docs.vllm.ai](https://docs.vllm.ai) |
| **OpenAI-compatible** | Any server exposing a `/v1` API | — | — |

---

## Requirements

| | Minimum | Recommended |
|---|---|---|
| **CPU** | 4 cores | 8+ cores |
| **RAM** | 8 GB | 16+ GB |
| **Disk** | 10 GB free | 30+ GB (several models) |
| **GPU** | optional | NVIDIA RTX 3060+ / AMD RX 6600+ |
| **OS** | Windows 10 / 11 | Windows 11 (latest) |

> 🍏 **macOS and Linux** builds are planned. The first release targets Windows 10 and 11.

> 🖥️ **No GPU? Still works** — models just respond slower. The compatibility check accounts for both cases.

---

## Installation

### 1. Run the installer

| OS | File | Status |
|---|---|---|
| **Windows 10 / 11** | `CabelLocalCode-Setup-1.1.0.exe` | ✅ Current release |
| **Windows CLI** | `CabelLocalCode-CLI-1.1.0.exe` | ✅ Current release |
| **macOS** | `CabelLocalCode-1.1.0.dmg` | 🚧 Planned |
| **Linux** | `CabelLocalCode-1.1.0.AppImage` | 🚧 Planned |

> 💻 `CabelLocalCode-CLI-1.1.0.exe` is an optional standalone console build. It shares local models and settings with the desktop app; see the [CLI usage guide](CLI.md) and the quick reference under [CLI commands](#cli-commands).

> 🪟 This release is Windows-only (x64). macOS and Linux are on the [roadmap](#roadmap).

> 🛡️ **Unsigned for now.** Windows SmartScreen may show “Windows protected your PC”. Choose **More info → Run anyway** — the build is made from this repository.

### 2. Choose where CabelLocalCode is installed

The installer is a normal setup wizard, not a silent one-click app:

- pick any folder for CabelLocalCode;
- choose whether the installer sets up **Ollama** automatically, or point it at an **existing Ollama folder** (already installed copies are detected automatically);
- keep or change the desktop shortcut on the final page.

<div align="center">

| Installer |
|:---:|
| <img src="screenshots/installer-01-welcome.png" width="400" alt="Setup welcome"> |
| **Welcome** |

</div>

> 🧠 **Why Ollama?** Ollama is the local engine that stores and runs the models. The installer automatically downloads and installs it from [ollama.com](https://ollama.com) whenever it is missing — including silent/unattended installs and updates — reuses an existing installation, and starts the Ollama server hidden so the first launch is ready. If you are offline, setup still finishes — install Ollama later and CabelLocalCode will find it on the next launch.

### 3. Launch and download a model

On first start the app:

1. checks for local providers;
2. connects to Ollama (or LM Studio / vLLM) on this PC;
3. opens the **Local AI** panel, with the **Model catalog** below it.

Pick a model with a green compatibility badge and press **Download**. The download is queued immediately even while Ollama is waking up, and the catalog shows its live status, percentage, and completed/total size; if the runtime is starting, the panel shows **Starting** instead of an error and polls until Ollama answers.

---

## Model catalog

The built-in catalog shows, for every model:

| Column | Meaning |
|---|---|
| **Name** | model name and a one-line description |
| **Size** | disk space the download needs |
| **Parameters · quantization** | e.g. `7B · Q4_K_M` |
| **Compatibility** | 🟢 VRAM · ⚪ CPU only · 🔴 too large |
| **Action** | **Download** through Ollama, live progress, or **Installed** |

> 🔎 **How the Windows check works** — the app reads CPU and RAM from the operating system, asks `nvidia-smi` for exact VRAM on NVIDIA cards, and reads AMD, Intel, and other adapters from Windows WMI and the display registry (exact VRAM where Windows records it, AdapterRAM otherwise). No terminal or extra tools needed.

### Local AI panel

The sidebar's **Local AI** entry opens a live overview instead of a static list:

| Block | Shows |
|---|---|
| **This PC** | CPU name, RAM used / total, each GPU's VRAM used / total |
| **Servers** | each local server's address and whether it is Running or Stopped, with a button to change the URL |
| **Load** | memory taken by the models that are loaded right now |
| **New** | models downloaded since you last opened the panel |
| **Loaded** | models a provider has in memory now |
| **Downloaded** | models on disk, ready to load |
| **Available** | models the server can pull but you have not downloaded yet |

Every row keeps the size, parameter count, quantization and the **fits your PC** verdict, and the search field filters all groups at once.

The panel has two tabs:

- **Installed** — the live overview above, with a **Context** selector on every downloaded Ollama model (4K up to 4M, 4,194,304 tokens).
- **Hugging Face** — search public GGUF repositories, sort by downloads or recent updates, and open a repository to see each quantization with its exact file size. Fit badges show whether the weights and context fit in **free VRAM**, **tight VRAM**, CPU RAM, or are too large. Before downloading, pick the context window preset (4K to 4M); the panel estimates the KV cache and the total memory needed for weights plus context.

When Ollama is stopped, the panel starts it in the background and shows **Starting** instead of an error, then refreshes the view when it answers. Active downloads show status, percentage, and size, and failed downloads show the error inline and as a notification.

### Recommended coding models

| Model | Size | Needs | Best for |
|---|---|---|---|
| `qwen2.5-coder:0.5b` | ~0.4 GB | 2 GB | weak machines, tiny edits |
| `qwen2.5-coder:1.5b` | ~1 GB | 4 GB | fast answers on a laptop |
| `qwen2.5-coder:7b` | ~4.7 GB | 8 GB | the sweet spot |
| `qwen3:8b` | ~5.2 GB | 8 GB | general reasoning |
| `deepseek-coder:6.7b` | ~3.8 GB | 8 GB | solid coding |
| `qwen2.5-coder:14b` | ~9 GB | 12 GB | heavy-duty coding |

---

## CLI commands

> 📖 **Full CLI usage guide:** [CLI.md](CLI.md) — installation, connection modes, every command and flag, JSON output, exit codes, context window syntax, and examples.

`CabelLocalCode-CLI-1.1.0.exe` is a standalone Windows console build with the same local model management as the desktop app. Run it with no arguments for the interactive TUI, or pass `models` commands. Pass `--standalone` to start a private local server for that command, or `--server <url>` to connect to an existing server instead of using the background service. `models pull` streams download status and progress every second.

```bash
# Status of all models (downloaded, loaded, context, compatibility)
CabelLocalCode-CLI-1.1.0.exe models status

# Only models loaded right now
CabelLocalCode-CLI-1.1.0.exe models status --loaded

# Search by name or print machine-readable output
CabelLocalCode-CLI-1.1.0.exe models status --search qwen --json

# Curated model catalog
CabelLocalCode-CLI-1.1.0.exe models catalog

# Search Hugging Face GGUF repositories and list quantizations
CabelLocalCode-CLI-1.1.0.exe models search qwen2.5-coder --limit 10
CabelLocalCode-CLI-1.1.0.exe models quants unsloth/Qwen3-8B-GGUF

# Download a model and set its context window (up to 4M)
CabelLocalCode-CLI-1.1.0.exe models pull qwen2.5-coder:7b --context 128K

# Change the context window of an installed model (for example 128K or 4M)
CabelLocalCode-CLI-1.1.0.exe models context qwen2.5-coder:7b 4M

# Unload from memory or delete from disk
CabelLocalCode-CLI-1.1.0.exe models unload qwen2.5-coder:7b
CabelLocalCode-CLI-1.1.0.exe models delete qwen2.5-coder:7b
```

> 🧠 **Context windows up to 4M.** Both the desktop Local AI panel and `models context` accept exact token counts and K/M suffixes (`128K`, `1.5M`, `4M`) from 1 to 4,194,304 tokens. Changing the context unloads the model so the next request uses the new value.

> 📦 **Progress and exit codes.** `models pull` prints Ollama status, percentage, and size every second and ends with a non-zero exit code on failure; `models search` and `models quants` also exit with code 1 on Hugging Face errors.

---

## FAQ

<details>
<summary><b>Do I need internet?</b></summary>

Only to download a model. After that, the app works fully offline.
</details>

<details>
<summary><b>What if I don't have Ollama?</b></summary>

The Windows installer can download and set it up for you. If setup could not do that (for example, no internet), install Ollama from [ollama.com](https://ollama.com) — CabelLocalCode finds it automatically on the next launch. You can also connect an existing LM Studio or vLLM server instead.
</details>

<details>
<summary><b>Can I keep my existing Ollama installation?</b></summary>

Yes. On the Ollama page of the installer, choose **Use an existing Ollama installation** and browse to the folder that contains `ollama.exe`. Nothing is downloaded, and your models stay where they are.
</details>

<details>
<summary><b>Where are models stored?</b></summary>

Models live in your provider's directory (for example `~/.ollama/models` for Ollama). CabelLocalCode keeps its settings and history in a separate `cabellocalcode` folder, so CLC never conflicts with an installed OpenCode.
</details>

<details>
<summary><b>Can I use it without a GPU?</b></summary>

Yes. The model catalog shows which options work on CPU and flags the ones that are too heavy.
</details>

<details>
<summary><b>How do I remove or unload a model?</b></summary>

Open **Local AI**, find the model, and choose **Delete** to free its disk space or **Unload** to free memory while keeping the file on disk.
</details>

<details>
<summary><b>The model list is empty. What do I do?</b></summary>

Open **Local AI** and press **Refresh**. If Ollama is installed, CLC starts it for you. If nothing appears after a few seconds, quit CLC and start it again - models show up as soon as Ollama answers.
</details>

---

## Roadmap

- [x] Local providers only
- [x] Hardware compatibility check
- [x] Statuses: downloaded / loaded / new
- [x] Model search
- [x] Live GPU / CPU load metrics (Local AI panel)
- [x] Built-in model catalog with in-app downloads
- [x] Windows installer with install-folder choice and automatic Ollama setup
- [x] Hugging Face GGUF integration
- [x] Context window presets with KV-cache estimate (4K to 4M)
- [x] Standalone Windows CLI with local model commands
- [ ] Hooks system for customization
- [ ] macOS build
- [ ] Linux build

---

## Community

Join the CabelLocalCode community on Reddit for updates, tips, and discussions:

- [r/CabelLocalCode](https://www.reddit.com/r/CabelLocalCode/) — news, questions, and model recommendations
- [u/CLC_Owner](https://www.reddit.com/user/CLC_Owner/) — the project maintainer on Reddit

---

## Contributing

1. Fork the repository
2. Create a branch: `git checkout -b model-catalog`
3. Commit: `git commit -m "feat: add model catalog"`
4. Push: `git push origin model-catalog`
5. Open a Pull Request

---

## License

[MIT](LICENSE) — use, modify, and share freely.

---

<div align="center">

<sub>CLC · CabelLocalCode · Based on <a href="https://github.com/anomalyco/opencode">OpenCode</a> · made with ❤️ for people who value privacy</sub>

</div>
