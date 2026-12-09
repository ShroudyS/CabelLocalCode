<p align="center">
  <img src="https://img.shields.io/badge/version-1.0.0--local-blue.svg" alt="Version">
  <img src="https://img.shields.io/badge/license-MIT-green.svg" alt="License">
  <img src="https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-lightgrey.svg" alt="Platform">
</p>

<h1 align="center">🚀 CabelLocalCode</h1>

<p align="center">
  <strong>Local AI Assistant for Developers</strong><br>
  <em>A fork of OpenCode with local LLM support only</em>
</p>

<p align="center">
  <a href="#-features">Features</a> •
  <a href="#-installation">Installation</a> •
  <a href="#-supported-providers">Providers</a> •
  <a href="#-requirements">Requirements</a> •
  <a href="#-license">License</a>
</p>

---

## 🎯 Features

- ✅ **100% Local** — all models run on your machine
- ✅ **No Cloud** — no subscriptions, no payments, full privacy
- ✅ **GPU Support** — acceleration on NVIDIA, AMD, and Intel
- ✅ **Auto-Check** — shows if a model fits your PC
- ✅ **Easy Setup** — download and start coding

## 📦 Supported Providers

| Provider | Description | Website |
|----------|-------------|---------|
| **Ollama** | Easiest way to run local models | [ollama.ai](https://ollama.ai) |
| **LM Studio** | Convenient GUI for model management | [lmstudio.ai](https://lmstudio.ai) |
| **vLLM** | High-performance inference server | [github.com/vllm-project/vllm](https://github.com/vllm-project/vllm) |

## 🖥️ Requirements

### Minimum:
- **CPU**: 4+ cores
- **RAM**: 8 GB
- **Disk**: 10 GB free space
- **GPU**: optional (Intel HD Graphics 530+)

### Recommended:
- **CPU**: 8+ cores
- **RAM**: 16+ GB
- **GPU**: NVIDIA RTX 3060+ (6+ GB VRAM) or AMD/Intel equivalents

### For large models (7B+ parameters):
- **RAM**: 32+ GB
- **GPU**: NVIDIA RTX 4070+ (12+ GB VRAM)

## 📥 Installation

### 1. Install a Model Provider

**Ollama (recommended):**
```bash
# Windows/macOS/Linux
curl -fsSL https://ollama.ai/install.sh | sh

# Download a model
ollama pull qwen2.5-coder:7b
```

**LM Studio:**
1. Download from [lmstudio.ai](https://lmstudio.ai)
2. Install and launch
3. Download a model via the interface

### 2. Install CabelLocalCode

Download the latest version for your OS:
- **Windows**: `CabelLocalCode-Setup-x.x.x.exe`
- **macOS**: `CabelLocalCode-x.x.x.dmg`
- **Linux**: `CabelLocalCode-x.x.x.AppImage`

### 3. Launch and Code!

On first launch, CabelLocalCode will automatically detect installed providers.

## 🔧 CLI Commands

```bash
# Show model status
cabellocalcode models status

# Show only loaded models
cabellocalcode models status --loaded

# Search for a model
cabellocalcode models status --search qwen

# JSON output
cabellocalcode models status --json
```

## 🎨 Recommended Models

| Model | Size | RAM/VRAM | Best For |
|-------|------|----------|----------|
| `qwen2.5-coder:1.5b` | ~1 GB | 4 GB | Fast responses, low-end PC |
| `qwen2.5-coder:7b` | ~4.5 GB | 8 GB | Optimal balance |
| `deepseek-coder:6.7b` | ~4 GB | 8 GB | Excellent coding |
| `codellama:7b` | ~4 GB | 8 GB | General coding |
| `qwen2.5-coder:14b` | ~9 GB | 16 GB | Powerful coding |

## 🌟 About

**CabelLocalCode** is a fork of [OpenCode](https://github.com/anomalyco/opencode) focused on local AI usage.

We removed all cloud providers and kept only local solutions, so you can:
- 💰 Avoid subscription fees
- 🔒 Keep your code private
- 🚀 Work without internet

## 📋 Roadmap

- [x] Basic functionality
- [x] Support for Ollama, LM Studio, vLLM
- [x] Model compatibility check
- [ ] Hooks system for customization
- [ ] Hugging Face integration
- [ ] Model download from UI
- [ ] GPU/CPU usage metrics

## 🤝 Contributing

Contributions are welcome!

1. Fork the repository
2. Create a branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'feat: add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

MIT License — use freely!

---

<p align="center">
  Made with ❤️ for developers who value privacy
</p>

<p align="center">
  <sub>Based on <a href="https://github.com/anomalyco/opencode">OpenCode</a> by Anomaly</sub>
</p>
