<div align="center">

<img src="https://img.shields.io/badge/版本-1.1.1-2563eb?style=for-the-badge" alt="版本">
<img src="https://img.shields.io/badge/许可证-MIT-22c55e?style=for-the-badge" alt="许可证">
<img src="https://img.shields.io/badge/平台-Windows%2010%20%2F%2011-0ea5e9?style=for-the-badge" alt="平台">
<img src="https://img.shields.io/badge/100%25%20本地-22c55e?style=for-the-badge" alt="100% 本地">

<br>

<img src="screenshots/clc-icon.png" width="120" alt="CabelLocalCode">

<h1>🚀 CabelLocalCode</h1>

<p><strong>本地 AI 编程助手 — 免费、私密、完全离线</strong></p>

<p><em><strong>CLC</strong> 是 <strong>CabelLocalCode</strong> 的简称。只使用本地模型：没有云端、无需登录、没有推销。</em></p>

<p>
<a href="README.md">English</a> ·
<a href="README.ru.md">Русский</a> ·
<b>中文</b> ·
<a href="README.de.md">Deutsch</a> ·
<a href="README.es.md">Español</a> ·
<a href="README.fr.md">Français</a>
</p>

</div>

---

> **CLC = CabelLocalCode。** 两个名字指的是同一个应用。

> **版本 1.1.1。Local AI 面板新增 Hugging Face 标签页，可浏览公开的 GGUF 仓库、比较各量化的精确大小，并结合 KV 缓存估算检查显存占用。下载前或对任何已下载的 Ollama 模型，都可以选择 4K 至 4M（4,194,304 个 token）的上下文窗口。CabelLocalCode 还提供独立的 Windows CLI，具备相同的本地模型管理能力，详见单独的 [CLI 使用指南](CLI.md)。此版本还修复了与本地模型对话时的 404 错误，显示 Ollama 启动状态和实时下载进度而不再像卡住，并将 Local AI 面板的全部文案翻译为所有应用语言。Windows 安装程序现在会在缺少 Ollama 时自动下载并安装，包括静默安装和更新。**

---

## 截图

<div align="center">

| 主页 | Local AI 面板 |
|:---:|:---:|
| <img src="screenshots/main-page.png" width="440" alt="主页"> | <img src="screenshots/local-ai-panel.png" width="440" alt="Local AI 面板"> |
| **主页** | **Local AI 面板** |

| 关于 |
|:---:|
| <img src="screenshots/about.png" width="440" alt="关于"> |
| **关于** |

</div>

---

## 为什么选择 CabelLocalCode？

模型运行在你自己的电脑上，应用只负责提供优秀的界面。代码留在他处，也无需付费。

| | **CabelLocalCode** |
|---|---|
| 代码隐私 | **代码永不离开你的电脑** |
| 费用 | **永久免费** |
| 网络 | **可离线使用** |
| 限制 | **只受硬件限制** |

---

## 功能

- 🧠 **仅本地模型** — Ollama、LM Studio、vLLM 或任何兼容 OpenAI 的服务器
- 📚 **模型目录** — 内置编程模型列表，含大小与需求：可搜索、比较，并通过 Ollama 直接在应用内下载
- 🤗 **Hugging Face GGUF** — 搜索公开的 GGUF 仓库，比较每个量化的精确大小和显存适配，并通过 Ollama 下载
- 🧠 **上下文窗口控制** — 可在应用或 CLI 中为下载或已保存的 Ollama 模型选择 4K 至 4M（4,194,304 个 token）上下文，并估算 KV 缓存与可用显存
- ✅ **硬件检查** — 每个模型都会显示是否**适合你的电脑**（CPU、内存、显存）
- 📥 **模型状态** — 已下载、当前已加载，以及对系统的负载
- 📊 **Local AI 面板** — 从侧边栏打开，实时显示 CPU / 内存 / 显存压力，按状态分组的所有模型，并给出与目录相同的兼容性结论
- 🗂️ **模型管理** — 直接在 Local AI 面板中从内存卸载已加载的模型，或从磁盘删除已下载的模型
- 🖥️ **任意显卡、所有服务器** — 识别 NVIDIA、AMD 和 Intel 适配器（包括多块显卡），显示每个本地运行时的状态，并可在面板中直接修改其地址和端口
- 🆕 **新模型标记** — 刚下载的模型会在列表中标记
- 🔍 **搜索** — 按名称、提供商、参数量和量化方式快速筛选
- 🖥️ **原生 Windows 应用** — 干净的界面，无需配置终端
- 🎨 **完全自有品牌** — 独立的名称、图标和数据目录，CLC 与 OpenCode 可以并存

---

## 工作原理

```
1. 启动 CabelLocalCode
        ↓
2. 应用查找 Ollama / LM Studio / vLLM
        ↓
   ├── 已找到   → 连接并列出你的模型
   └── 未找到   → 显示简短提示，并继续检查
        ↓
3. 打开模型目录
        ↓
4. 目录显示哪些模型适合你的电脑
        ↓
5. 下载模型，开始编程
```

> 💡 **Windows 安装程序会帮你安装 Ollama。** 如果缺少 Ollama，它会自动下载并安装；如果已经安装，也可以直接指向它的目录。CabelLocalCode 本身只连接本地运行时。

---

## 支持的提供商

| 提供商 | 说明 | 应用内下载 | 网站 |
|---|---|:---:|---|
| **Ollama** | 运行本地模型最简单的方式 | ✅ | [ollama.com](https://ollama.com) |
| **LM Studio** | 图形化管理模型 | — | [lmstudio.ai](https://lmstudio.ai) |
| **vLLM** | 高性能推理服务器 | — | [docs.vllm.ai](https://docs.vllm.ai) |
| **兼容 OpenAI** | 任何提供 `/v1` API 的服务器 | — | — |

---

## 系统需求

| | 最低 | 推荐 |
|---|---|---|
| **CPU** | 4 核 | 8 核以上 |
| **内存** | 8 GB | 16 GB 以上 |
| **磁盘** | 10 GB 可用 | 30 GB 以上（多个模型） |
| **GPU** | 可选 | NVIDIA RTX 3060+ / AMD RX 6600+ |
| **系统** | Windows 10 / 11 | Windows 11（最新） |

> 🍏 **macOS 和 Linux** 版本已列入计划。首个版本面向 Windows 10 和 11。

> 🖥️ **没有 GPU 也能用** — 只是响应会慢一些。兼容性检查会同时考虑两种情况。

---

## 安装

### 1. 运行安装程序

| 系统 | 文件 | 状态 |
|---|---|---|
| **Windows 10 / 11** | `CabelLocalCode-Setup-1.1.1.exe` | ✅ 当前版本 |
| **Windows CLI** | `CabelLocalCode-CLI-1.1.1.exe` | ✅ 当前版本 |
| **macOS** | `CabelLocalCode-1.1.1.dmg` | 🚧 计划中 |
| **Linux** | `CabelLocalCode-1.1.1.AppImage` | 🚧 计划中 |

> 🪟 本版本仅支持 Windows（x64）。macOS 和 Linux 见[路线图](#路线图)。

> 💻 `CabelLocalCode-CLI-1.1.1.exe` 是可选的独立控制台版本。它与桌面应用共享本地模型和设置；详见 [CLI 使用指南](CLI.md) 以及 [CLI 命令](#cli-命令) 下的快速参考。

> 🛡️ **暂未签名。** SmartScreen 可能提示“Windows 已保护你的电脑”。选择 **更多信息 → 仍要运行** — 构建来自本仓库。

### 2. 选择安装目录

安装程序是普通的安装向导，而不是静默一键安装：

- 为 CabelLocalCode 选择任意目录；
- 选择自动安装 **Ollama**，或指向**已安装的 Ollama 目录**（会自动检测已有安装）；
- 在最后一页保留或修改桌面快捷方式。

<div align="center">

| 安装向导 |
|:---:|
| <img src="screenshots/installer-01-welcome.png" width="400" alt="安装向导"> |
| **安装向导** |

</div>

> 🧠 **为什么需要 Ollama？** Ollama 是存储并运行模型的本地引擎。缺少 Ollama 时，安装程序会自动从 [ollama.com](https://ollama.com) 下载并安装它（包括静默/无人值守安装和更新），复用已有安装，并在后台隐藏启动 Ollama 服务器，让首次启动即可使用。没有网络也能完成安装 — 稍后安装 Ollama，CabelLocalCode 会在下次启动时找到它。

### 3. 启动并下载模型

首次启动时，应用会：

1. 检查本地提供商；
2. 连接本机的 Ollama（或 LM Studio / vLLM）；
3. 打开 **Local AI** 面板，下方是**模型目录**。

选择一个带绿色兼容标记的模型，点击**下载**。即使 Ollama 仍在启动，下载也会立即排队；目录会显示实时状态、百分比以及已完成/总大小。运行环境启动时，面板会显示**正在启动…**而不是报错，并持续轮询直到 Ollama 响应。

---

## 模型目录

目录为每个模型显示：

| 列 | 含义 |
|---|---|
| **名称** | 模型名称和一行说明 |
| **大小** | 下载需要的磁盘空间 |
| **参数 · 量化** | 例如 `7B · Q4_K_M` |
| **兼容性** | 🟢 显存 · ⚪ 仅 CPU · 🔴 太大 |
| **操作** | 通过 Ollama **下载**、实时进度，或**已安装** |

> 🔎 **Windows 检查方式** — 应用从系统读取 CPU 和内存，通过 `nvidia-smi` 获取 NVIDIA 显卡的精确显存，并从 Windows WMI 和显示注册表读取 AMD、Intel 及其他适配器（Windows 记录时使用精确显存，否则使用 AdapterRAM）。无需终端或额外工具。

### Local AI 面板

侧边栏的 **Local AI** 打开的是实时概览，而不是静态列表：

| 区块 | 显示内容 |
|---|---|
| **本机** | CPU 名称、已用 / 总内存、每块 GPU 的显存 |
| **服务器** | 每个本地服务器的地址和 Running / Stopped 状态，以及修改 URL 的按钮 |
| **负载** | 当前已加载模型占用的内存 |
| **新增** | 自上次打开面板以来下载的模型 |
| **已加载** | 提供商当前保存在内存中的模型 |
| **已下载** | 磁盘上可加载的模型 |
| **可用** | 服务器可拉取但你尚未下载的模型 |

每一行都保留大小、参数量、量化和**是否适合本机**的结论，搜索框会同时筛选所有分组。

面板有两个标签页：

- **已安装** — 上方的实时概览，每个已下载的 Ollama 模型都有**上下文**选择器（4K 至 4M，4,194,304 个 token）。
- **Hugging Face** — 搜索公开的 GGUF 仓库，可按下载量或最近更新排序；打开仓库可查看每个量化的精确文件大小。标记会显示权重加上下文是否能放入**可用显存**、**显存紧张**、CPU 内存，或过大。下载前先选择上下文预设（4K 至 4M），面板会估算 KV 缓存以及权重加上下文所需的总内存。

Ollama 停止时，面板会在后台启动它并显示**正在启动…**而不是报错，待其响应后自动刷新。活动下载会显示状态、百分比和大小，失败时会在行内和弹出提示中显示错误。

> 🔄 **模型列表为空？** 启动 Ollama，然后重新打开 **Local AI**。如果目录仍为空，请重启 CabelLocalCode — 启动时会重新询问提供商。

### 推荐的编程模型

| 模型 | 大小 | 需求 | 适用场景 |
|---|---|---|---|
| `qwen2.5-coder:0.5b` | ~0.4 GB | 2 GB | 低配电脑、小改动 |
| `qwen2.5-coder:1.5b` | ~1 GB | 4 GB | 笔记本上的快速回答 |
| `qwen2.5-coder:7b` | ~4.7 GB | 8 GB | 最佳平衡 |
| `qwen3:8b` | ~5.2 GB | 8 GB | 通用推理 |
| `deepseek-coder:6.7b` | ~3.8 GB | 8 GB | 稳定的编程能力 |
| `qwen2.5-coder:14b` | ~9 GB | 12 GB | 高强度编程任务 |

---

## CLI 命令

> 📖 **完整 CLI 使用指南：** [CLI.md](CLI.md) — 安装、连接模式、所有命令与参数、JSON 输出、退出码、上下文窗口语法和示例。

`CabelLocalCode-CLI-1.1.1.exe` 是独立的 Windows 控制台版本，具备与桌面应用相同的本地模型管理能力。不带参数运行会启动交互式 TUI；也可以直接传入 `models` 命令。使用 `--standalone` 会为该命令启动私有本地服务器；使用 `--server <url>` 会连接现有服务器，而不是后台服务。`models pull` 每秒输出下载状态和进度。

```bash
# 所有模型的状态（已下载、已加载、上下文、兼容性）
CabelLocalCode-CLI-1.1.1.exe models status

# 仅当前已加载的模型
CabelLocalCode-CLI-1.1.1.exe models status --loaded

# 按名称搜索并输出机器可读结果
CabelLocalCode-CLI-1.1.1.exe models status --search qwen --json

# 内置模型目录
CabelLocalCode-CLI-1.1.1.exe models catalog

# 搜索 Hugging Face GGUF 仓库并列出量化版本
CabelLocalCode-CLI-1.1.1.exe models search qwen2.5-coder --limit 10
CabelLocalCode-CLI-1.1.1.exe models quants unsloth/Qwen3-8B-GGUF

# 下载模型并设置上下文窗口（最高 4M）
CabelLocalCode-CLI-1.1.1.exe models pull qwen2.5-coder:7b --context 128K

# 修改已安装模型的上下文窗口（例如 128K 或 4M）
CabelLocalCode-CLI-1.1.1.exe models context qwen2.5-coder:7b 4M

# 从内存卸载或从磁盘删除
CabelLocalCode-CLI-1.1.1.exe models unload qwen2.5-coder:7b
CabelLocalCode-CLI-1.1.1.exe models delete qwen2.5-coder:7b
```

> 🧠 **上下文最高 4M。** Local AI 面板和 `models context` 都接受精确 token 数以及 K/M 后缀（`128K`、`1.5M`、`4M`），范围为 1 至 4,194,304 个 token。修改上下文后会卸载模型，使下一次请求使用新值。

> 📦 **进度与退出码。** `models pull` 每秒打印 Ollama 状态、百分比和大小，失败时以非零退出码结束；`models search` 和 `models quants` 遇到 Hugging Face 错误时也会以退出码 1 结束。

---

## 常见问题

<details>
<summary><b>需要联网吗？</b></summary>

仅在下载模型时需要。之后应用完全离线运行。
</details>

<details>
<summary><b>没有 Ollama 怎么办？</b></summary>

Windows 安装程序可以自动下载并配置。如果失败（例如没有网络），请从 [ollama.com](https://ollama.com) 安装 — CabelLocalCode 会在下次启动时找到它。你也可以连接已有的 LM Studio 或 vLLM 服务器。
</details>

<details>
<summary><b>可以保留现有的 Ollama 安装吗？</b></summary>

可以。在安装程序的 Ollama 页面选择**使用已安装的 Ollama**，并浏览到包含 `ollama.exe` 的目录。不会下载任何内容，模型保持原位。
</details>

<details>
<summary><b>模型保存在哪里？</b></summary>

模型位于提供商的目录中（例如 Ollama 的 `~/.ollama/models`）。CabelLocalCode 的设置和历史记录保存在独立的 `cabellocalcode` 目录，因此 CLC 不会与已安装的 OpenCode 冲突。
</details>

<details>
<summary><b>模型列表是空的，怎么办？</b></summary>

只有在 Ollama 运行时，面板才会显示模型。启动 Ollama 并重新打开 **Local AI**。如果列表仍为空，请重启 CabelLocalCode：启动时会重新询问提供商并填充目录。
</details>

<details>
<summary><b>没有 GPU 能用吗？</b></summary>

可以。目录会显示哪些模型能在 CPU 上运行，并标记过重的模型。
</details>

<details>
<summary><b>如何删除或卸载模型？</b></summary>

打开 **Local AI**，找到该模型：点 **Delete** 可释放磁盘空间，点 **Unload** 只释放内存并保留磁盘上的文件。
</details>

---

## 路线图

- [x] 仅本地提供商
- [x] 硬件兼容性检查
- [x] 状态：已下载 / 已加载 / 新增
- [x] 模型搜索
- [x] GPU / CPU 实时指标（Local AI 面板）
- [x] 内置模型目录与应用内下载
- [x] 支持选择目录并自动安装 Ollama 的 Windows 安装程序
- [x] Hugging Face GGUF 集成
- [x] 带 KV 缓存估算的上下文预设（4K 至 4M）
- [x] 带本地模型命令的独立 Windows CLI
- [ ] 用于自定义的 Hooks 系统
- [ ] macOS 版本
- [ ] Linux 版本

---

## 社区

欢迎加入 CabelLocalCode 的 Reddit 社区，获取最新动态、使用技巧并参与讨论：

- [r/CabelLocalCode](https://www.reddit.com/r/CabelLocalCode/) — 新闻、问题和模型推荐
- [u/CLC_Owner](https://www.reddit.com/user/CLC_Owner/) — 项目作者在 Reddit 的主页

---

## 参与贡献

1. Fork 本仓库
2. 创建分支：`git checkout -b model-catalog`
3. 提交：`git commit -m "feat: add model catalog"`
4. 推送：`git push origin model-catalog`
5. 提交 Pull Request

---

## 许可证

[MIT](LICENSE) — 可自由使用、修改和分发。

---

<div align="center">

<sub>CLC · CabelLocalCode · 基于 <a href="https://github.com/anomalyco/opencode">OpenCode</a> · 为重视隐私的人而做 ❤️</sub>

</div>
