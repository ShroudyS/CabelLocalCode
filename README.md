<div align="center">

<img src="https://img.shields.io/badge/version-1.0.0--local-4f46e5?style=for-the-badge" alt="Version">
<img src="https://img.shields.io/badge/license-MIT-22c55e?style=for-the-badge" alt="License">
<img src="https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-0ea5e9?style=for-the-badge" alt="Platform">
<img src="https://img.shields.io/badge/cloud-0%25%20local-ef4444?style=for-the-badge" alt="100% Local">

<br><br>

<h1>🚀 CabelLocalCode</h1>

<p><strong>A local AI coding assistant — no cloud, no subscriptions, no telemetry</strong></p>

<p><em>An OpenCode fork that keeps only local models</em></p>

</div>

---

## Why CabelLocalCode?

Most AI editors send your code to someone else's servers and charge a monthly fee. **CabelLocalCode works differently**: models run on your own machine, and the app just gives them a great interface.

| | Cloud assistants | **CabelLocalCode** |
|---|---|---|
| Code privacy | code leaves your PC | **code never leaves your PC** |
| Cost | subscription | **free** |
| Internet | required | **works offline** |
| Limits | tokens and quotas | **only your hardware** |

---

## Features

- 🧠 **Local models only** — Ollama, LM Studio, vLLM, or any OpenAI-compatible server
- ⚙️ **Smart Ollama setup** — if Ollama is missing, the app **offers to install it for you** and only does so with your consent
- 📚 **Model catalog** — a built-in list of models with sizes and requirements: search, compare, and download right from the app
- ✅ **Hardware compatibility check** — every model shows whether it **fits your PC** (CPU, RAM, VRAM)
- 📥 **Model statuses** — what is downloaded, what is currently loaded, and how much load it puts on your system
- 🆕 **New model badge** — freshly downloaded models are marked in the list so you never lose track of them
- 🔍 **Search** — quick filter by model name
- 🖥️ **Cross-platform** — Windows, macOS, and Linux
- 🎨 **Fully rebranded fork** — its own name, icons, and separate data folders, so it never conflicts with an installed OpenCode

---

## How it works

```
1. Launch CabelLocalCode
        ↓
2. The app looks for Ollama / LM Studio / vLLM
        ↓
   ├── found      → connects and lists your models
   └── not found  → offers to install Ollama (with your consent)
        ↓
3. Open the model catalog
        ↓
4. The catalog shows which models fit your PC
        ↓
5. Download a model and start coding
```

> 💡 **Nothing is installed without permission.** The Ollama auto-install is an offer, not a default action.

---

## Supported providers

| Provider | What it is | Auto-install | Website |
|---|---|:---:|---|
| **Ollama** | The easiest way to run local models | ✅ offered | [ollama.com](https://ollama.com) |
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
| **GPU** | optional | NVIDIA RTX 3060+ / AMD RX 6600+ / Apple Silicon |
| **OS** | Windows 10, macOS 12, Linux | latest versions |

> 🖥️ **No GPU? Still works** — models just respond slower. The compatibility check accounts for both cases.

---

## Installation

### 1. Download CabelLocalCode

| OS | File |
|---|---|
| **Windows** | `CabelLocalCode-Setup-x.x.x.exe` |
| **macOS** | `CabelLocalCode-x.x.x.dmg` |
| **Linux** | `CabelLocalCode-x.x.x.AppImage` |

### 2. Launch and follow the prompts

On first start, the app:

1. checks for local providers;
2. if **Ollama is not installed**, offers to install it automatically;
3. opens the **model catalog**, showing what fits your PC.

### 3. Download a model and start coding

Pick a model with a green compatibility badge — you're ready to go.

---

## Model catalog

The built-in catalog shows, for every model:

| Column | Meaning |
|---|---|
| **Name** | model name and provider |
| **Size** | disk space it needs |
| **RAM / VRAM** | memory required to run |
| **Compatibility** | ✅ fits · ⚠️ tight · ❌ too heavy |
| **Status** | downloaded · loaded · 🆕 new |

### Recommended coding models

| Model | Size | RAM/VRAM | Best for |
|---|---|---|---|
| `qwen2.5-coder:1.5b` | ~1 GB | 4 GB | fast answers, low-end PC |
| `qwen2.5-coder:7b` | ~4.5 GB | 8 GB | the sweet spot |
| `deepseek-coder:6.7b` | ~4 GB | 8 GB | excellent coding |
| `codellama:7b` | ~4 GB | 8 GB | general coding |
| `qwen2.5-coder:14b` | ~9 GB | 16 GB | heavy-duty coding |

---

## CLI commands

```bash
# Status of all models (downloaded, loaded, compatibility)
cabellocalcode models status

# Only models loaded right now
cabellocalcode models status --loaded

# Search by name
cabellocalcode models status --search qwen

# Machine-readable output
cabellocalcode models status --json
```

---

## FAQ

<details>
<summary><b>Do I need internet?</b></summary>

Only to download a model and install Ollama. After that, the app works fully offline.
</details>

<details>
<summary><b>What if I don't have Ollama?</b></summary>

CabelLocalCode offers to install it automatically. You can accept or decline — nothing is installed without your permission. You can also connect an existing LM Studio or vLLM server.
</details>

<details>
<summary><b>Where are models stored?</b></summary>

Models live in your provider's directory (for example `~/.ollama/models` for Ollama). CabelLocalCode keeps its settings and history in a separate `cabellocalcode` folder, so it never conflicts with an installed OpenCode.
</details>

<details>
<summary><b>Can I use it without a GPU?</b></summary>

Yes. The model catalog shows which options work on CPU and flags the ones that are too heavy.
</details>

<details>
<summary><b>How do I remove a model?</b></summary>

```bash
ollama rm qwen2.5-coder:7b
```
The list refreshes automatically.
</details>

---

## Roadmap

- [x] Local providers only
- [x] Hardware compatibility check
- [x] Statuses: downloaded / loaded / new
- [x] Model search
- [ ] Ollama auto-install with user consent
- [ ] Built-in model catalog with in-app downloads
- [ ] Hugging Face integration
- [ ] Live GPU / CPU load metrics
- [ ] Hooks system for customization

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

<sub>Based on <a href="https://github.com/anomalyco/opencode">OpenCode</a> · made with ❤️ for people who value privacy</sub>

</div>
