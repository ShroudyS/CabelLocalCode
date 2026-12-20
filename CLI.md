# CabelLocalCode CLI usage guide

`CabelLocalCode-CLI-1.1.2.exe` is the standalone Windows console build of CabelLocalCode (CLC). It has no installer and no window of its own. Run it from any console to start the normal interactive TUI, or pass `models` commands to inspect and manage local models directly.

The CLI uses the same local server, Ollama runtime, models, and settings as the CabelLocalCode desktop app. A model you download in the CLI is immediately available in the desktop app, and the other way around.

> 📖 This guide covers the CLI. For the desktop app, installer, and screenshots, see the [English README](README.md) or one of the other [documentation languages](#documentation-languages).

## Contents

- [Install and run](#install-and-run)
- [Interactive TUI vs. local model commands](#interactive-tui-vs-local-model-commands)
- [Connecting to a server](#connecting-to-a-server)
- [Global flags](#global-flags)
- [Local model commands](#local-model-commands)
- [Context windows up to 4M](#context-windows-up-to-4m)
- [Output, JSON, and exit codes](#output-json-and-exit-codes)
- [Runtime and download status](#runtime-and-download-status)
- [Examples](#examples)
- [Troubleshooting](#troubleshooting)

## Install and run

1. Download `CabelLocalCode-CLI-1.1.2.exe` from the [latest GitHub release](https://github.com/ShroudyS/CabelLocalCode/releases/latest).
2. Put it in any folder. For convenience, add that folder to `PATH`, or copy or rename the executable to a folder already on `PATH` (for example as `clc.exe`).
3. Run it from PowerShell, Windows Terminal, or Command Prompt:

```powershell
CabelLocalCode-CLI-1.1.2.exe --version
CabelLocalCode-CLI-1.1.2.exe --help
CabelLocalCode-CLI-1.1.2.exe models --help
```

The executable is unsigned for now. Windows SmartScreen may show **Windows protected your PC** on first launch: choose **More info**, then **Run anyway**.

The CLI is x64 Windows only, matching the desktop release. It needs Windows 10 or 11 and, for downloading and running models, Ollama. The desktop installer sets up Ollama automatically when it is missing (including silent installs and updates); if you used only the CLI, install Ollama from [ollama.com](https://ollama.com). An existing Ollama installation, including its models, is reused.

## Interactive TUI vs. local model commands

- **No arguments** — `CabelLocalCode-CLI-1.1.2.exe` starts the normal interactive terminal UI. Its usual TUI flags apply; run `--help` for the full list.
- **`models` commands** — `CabelLocalCode-CLI-1.1.2.exe models ...` prints results and exits. This is the script-friendly mode: add `--json` where supported for machine-readable output.

Both modes share the same configuration and local models.

## Connecting to a server

By default, CLI commands connect to the CabelLocalCode background service on this PC. If the service is not running, the CLI starts it first.

You can choose a different connection for a single invocation:

| Flag | What it does |
|---|---|
| `--standalone` | Starts a private local server for this invocation instead of using the background service. |
| `--server <url>` | Connects to an existing CabelLocalCode server at the given HTTP(S) URL or host. |
| `--print-logs` | Prints diagnostic logs to stderr. Server logs require `--standalone`. |

`--server` and `--standalone` cannot be combined. If the remote server reports a different version than the CLI, the CLI prints a warning and continues. If the server requires a password, set `OPENCODE_PASSWORD`.

```powershell
# Use a private server for one command
CabelLocalCode-CLI-1.1.2.exe models status --standalone

# Connect to a specific server
CabelLocalCode-CLI-1.1.2.exe models catalog --server http://127.0.0.1:4096
```

`--standalone` changes the CabelLocalCode server used by the command. It does not install Ollama and does not start a second Ollama runtime; local model downloads still use the Ollama runtime on this PC.

## Global flags

These flags are available on the root command and on the `models` command:

| Flag | Description |
|---|---|
| `--help`, `-h` | Show help for the current command. |
| `--version`, `-v` | Show the CLI version. |
| `--standalone` | Run with a private server instead of the background service. |
| `--server <url>` | Connect to a server URL (or host) instead of the background service. |
| `--print-logs` | Print logs to stderr. Server logs require `--standalone`. |
| `--log-level <level>` | Set log level: `all`, `trace`, `debug`, `info`, `warn`, `warning`, `error`, `fatal`, or `none`. |
| `--completions <shell>` | Print shell completions for `bash`, `zsh`, `fish`, `powershell`, `pwsh`, or `sh`. |
| `--wizard` | Start wizard mode for a command. |

## Local model commands

| Command | Purpose |
|---|---|
| `models` | List configured models as `provider/model`. |
| `models status [--search <text>] [--loaded] [--json]` | Show local models, state, size, context, memory use, and whether each fits this PC. |
| `models catalog [--search <text>] [--json]` | Show curated models available to download and current download progress. |
| `models search <query> [--sort downloads\|recent] [--limit <1-50>] [--json]` | Search Hugging Face for public GGUF repositories. |
| `models quants <repo> [--json]` | List GGUF quantizations in a Hugging Face repository. |
| `models pull <model> [--context <window>]` | Download a model through Ollama and stream progress. |
| `models context <model> <window>` | Set a model's context window and unload it so the next request uses the new value. |
| `models unload <model>` | Unload a model from memory, keeping it on disk. |
| `models delete <model>` | Delete a downloaded model from disk. |

### `models`

With no subcommand, prints the configured models, one `provider/model` per line, sorted alphabetically. If no models are configured, it prints nothing.

```powershell
CabelLocalCode-CLI-1.1.2.exe models
```

### `models status`

Reads the local providers and models, detects this PC's CPU, RAM, and GPU memory, and prints a table with these columns:

| Column | Meaning |
|---|---|
| `MODEL` | `provider/model`. |
| `STATE` | `loaded`, `ready` (downloaded), `available` (not downloaded), or `remote`. |
| `SIZE` | Model size on disk, when known. |
| `DETAILS` | Parameter count and quantization, for example `7B · Q4_K_M`. |
| `CONTEXT` | Configured or maximum context window, shortened as `128K`, `4M`, and so on. |
| `MEMORY` | Memory used by a loaded model (`VRAM` or `RAM`), an estimate when not loaded, or `-`. |
| `FIT` | `GPU ✓` (fits in total VRAM), `CPU only` (fits in system RAM), `too big ✗`, or `?` when size is unknown. |

The table also has a leading `*` marker column. The header prints CPU, RAM (total and free), and each detected GPU with total and free VRAM. Models downloaded since the previous check are marked with `*` and listed in the footer.

Flags:

- `--search <text>` — only show models whose full name or display name contains the text (case-insensitive).
- `--loaded` — only show models currently loaded in memory.
- `--json` — print JSON instead of the table. The shape is `{ "hardware": ..., "models": [...] }`.

```powershell
CabelLocalCode-CLI-1.1.2.exe models status
CabelLocalCode-CLI-1.1.2.exe models status --loaded
CabelLocalCode-CLI-1.1.2.exe models status --search qwen --json
```

### `models catalog`

Shows the curated catalog of models available to download, with columns for `MODEL`, `ID`, `PARAMETERS`, `QUANT`, `SIZE`, `FIT`, and `STATE` (`installed` or empty).

If Ollama is stopped but installed, the catalog starts it in the background and shows `Starting Ollama...` while it comes up. Downloads in progress or finished are listed under `Downloads:` with their status, percentage, completed/total size, and any error.

Flags:

- `--search <text>` — filter by model name, ID, parameters, or quantization.
- `--json` — print the full catalog response as JSON, including entries, downloads, and `supported` / `starting` state.

```powershell
CabelLocalCode-CLI-1.1.2.exe models catalog
CabelLocalCode-CLI-1.1.2.exe models catalog --search coder --json
```

### `models search`

Searches Hugging Face for public GGUF repositories. Results show `MODEL` (repository ID), `DOWNLOADS`, `LIKES`, and `UPDATED`.

Flags:

- `--sort downloads|recent` — sort by downloads or most recently updated. Default: `downloads`.
- `--limit <1-50>` — maximum number of results. Default: `20`.
- `--json` — print the response as JSON.

If Hugging Face returns an error, the CLI prints `Hugging Face: <error>` (or the JSON response with its `error` field) and exits with code `1`.

```powershell
CabelLocalCode-CLI-1.1.2.exe models search qwen2.5-coder
CabelLocalCode-CLI-1.1.2.exe models search qwen3 --sort recent --limit 10 --json
```

### `models quants`

Lists the GGUF quantizations in a Hugging Face repository. Columns are `TAG`, `QUANT`, `SIZE`, `NEED` (estimated memory with context), `FIT`, `MAX CONTEXT`, and `STATE` (`installed` or empty).

```powershell
CabelLocalCode-CLI-1.1.2.exe models quants unsloth/Qwen3-8B-GGUF
CabelLocalCode-CLI-1.1.2.exe models quants unsloth/Qwen3-8B-GGUF --json
```

If Hugging Face or the repository cannot be read, the CLI prints the error (or returns JSON with an `error` field) and exits with code `1`.

### `models pull`

Starts downloading `<model>` through Ollama and waits for completion. Give a model name such as `qwen2.5-coder:7b` or a Hugging Face tag shown by `models quants`.

```powershell
CabelLocalCode-CLI-1.1.2.exe models pull qwen2.5-coder:7b
CabelLocalCode-CLI-1.1.2.exe models pull qwen2.5-coder:7b --context 128K
```

The CLI prints `Downloading <model>` and then streams a progress line every second while the download runs, for example:

```text
qwen2.5-coder:7b: pulling 42% 1.9 GB / 4.7 GB
```

The status line includes the current Ollama status, the percentage when a total is known, and completed/total bytes. Identical consecutive lines are not repeated. When the download finishes, the CLI prints `Downloaded <model>.` (or `Downloaded <model> with 128K context.`).

If Ollama is installed but stopped, the download entry is queued immediately as `starting` while CabelLocalCode brings Ollama up in the background. If Ollama is missing or cannot be reached, the command fails and exits with a non-zero code. If `--context` is given, the context is applied after the download completes; a context-update failure is logged and does not undo or fail the downloaded model.

### `models context`

Sets the context window for an installed model and unloads it from memory so the next request loads it with the new value.

```powershell
CabelLocalCode-CLI-1.1.2.exe models context qwen2.5-coder:7b 128K
CabelLocalCode-CLI-1.1.2.exe models context qwen2.5-coder:7b 4M
```

On success it prints, for example:

```text
Context for qwen2.5-coder:7b set to 4M (4194304 tokens).
```

Ollama must be reachable; otherwise the command fails with exit code `1`.

### `models unload` and `models delete`

`unload` frees memory while keeping the model on disk. `delete` removes the downloaded model from disk after the server accepts the request.

```powershell
CabelLocalCode-CLI-1.1.2.exe models unload qwen2.5-coder:7b
CabelLocalCode-CLI-1.1.2.exe models delete qwen2.5-coder:7b
```

Both print a one-line confirmation on success (`Unloaded <model>.` / `Deleted <model>.`) and fail with a non-zero exit code if Ollama cannot complete the request.

## Context windows up to 4M

Both the desktop Local AI panel and the CLI support context windows from **1 to 4,194,304 tokens (4M)**.

The CLI accepts:

- an exact token count, such as `4096` or `131072` (no thousands separators), or
- a number with a `K` or `M` suffix, case-insensitive, including decimals: `4K`, `32K`, `128K`, `1.5M`, `4M`.

`K` is 1024 tokens and `M` is 1024 × 1024 = 1,048,576 tokens. Underscores are ignored and spaces before a suffix are allowed, so `128K`, `131072`, and `131_072` are all equivalent. Values below 1 or above 4,194,304 (4M) are rejected with a clear error before the command connects to Ollama.

The desktop panel offers the presets 4K, 8K, 16K, 32K, 64K, 128K, 256K, 512K, 1M, 2M, and 4M. Changing a context applies it through Ollama and unloads the model so the next request uses it. Context controls are available for the managed Ollama runtime; other local runtimes are read-only.

## Output, JSON, and exit codes

- Human-readable commands render aligned text tables. `models status` prints a hardware header before its table.
- `models status`, `models catalog`, `models search`, and `models quants` support `--json`, printing formatted JSON followed by a newline.
- `models pull` and `models context` do not have a JSON mode; they print progress or confirmation lines.
- Exit code `0` means the command completed successfully.
- Exit code `1` means the command failed: invalid context or argument, connection failure, Ollama unavailable, download error, or a Hugging Face error from `search` / `quants`. For `search` and `quants`, `--json` still prints the response, and the process exits with code `1` when the response contains an `error`.
- Diagnostic logs are off stdout; use `--print-logs` to send logs to stderr. Add `--standalone` if you also want the private server's logs.

Example PowerShell script usage:

```powershell
$report = & .\CabelLocalCode-CLI-1.1.2.exe models status --json | ConvertFrom-Json
$report.hardware
$report.models | Where-Object state -eq 'loaded' | Select-Object providerID, id, loadedMemory
```

## Runtime and download status

Local AI now reports what the runtime is doing instead of looking broken while it starts:

- When Ollama is stopped, the app and CLI start it in the background. The desktop panel shows **Starting** on the Ollama server row and an animated starting row in the model catalog; command-line `models catalog` prints `Starting Ollama...`. The panel polls every second while the runtime starts, then refreshes the model list.
- Starting a download queues a `starting` entry immediately, so the download appears right away while Ollama wakes up. Once Ollama is answering, progress updates include status, percentage, and completed/total size, and the desktop panel keeps polling until the download finishes.
- Download errors appear inline in the panel and in `models catalog` under `Downloads:`. In the app, a download that cannot start shows a toast with the runtime's error.
- The CLI shares this same server-side download state, so `models pull` streams the same status and progress, and `models catalog` shows downloads started from either the desktop app or another CLI invocation.
- If applying `--context` after a download fails, the download still counts as successful; the model remains installed and you can retry `models context` later.

Ollama itself remains optional for the desktop installer: if downloading Ollama fails (for example, offline), setup still finishes, and CabelLocalCode starts or finds Ollama on the next launch once it is installed.

## Examples

```powershell
# Show everything on this PC and which models fit
CabelLocalCode-CLI-1.1.2.exe models status

# Find a small coding model on Hugging Face, inspect its quants, then download one
CabelLocalCode-CLI-1.1.2.exe models search qwen2.5-coder --limit 5
CabelLocalCode-CLI-1.1.2.exe models quants unsloth/Qwen2.5-Coder-7B-Instruct-GGUF
CabelLocalCode-CLI-1.1.2.exe models pull hf.co/unsloth/Qwen2.5-Coder-7B-Instruct-GGUF:Q4_K_M --context 128K

# Raise an installed model to the maximum 4M context and unload it
CabelLocalCode-CLI-1.1.2.exe models context qwen2.5-coder:7b 4M

# See active downloads in the built-in catalog (also works while starting)
CabelLocalCode-CLI-1.1.2.exe models catalog

# Free memory, then remove a model from disk
CabelLocalCode-CLI-1.1.2.exe models unload qwen2.5-coder:7b
CabelLocalCode-CLI-1.1.2.exe models delete qwen2.5-coder:7b

# Run the interactive TUI instead
CabelLocalCode-CLI-1.1.2.exe
```

## Troubleshooting

- **`Ollama is not available. Install it or start it, then try again.`** — Install Ollama from [ollama.com](https://ollama.com) (or run the desktop installer, which downloads and sets it up automatically when missing), then rerun the command. If Ollama is installed but stopped, CabelLocalCode starts it in the background; wait a few seconds and retry.
- **`--server` and `--standalone` cannot be combined** — choose one connection mode per command.
- **Invalid context error** — pass a value from `1` to `4194304`, either as tokens (`131072`) or with a K/M suffix (`128K`, `1.5M`, `4M`). Do not use thousands separators.
- **`Could not set context/unload/delete... Is Ollama running?`** — make sure Ollama is installed and reachable at its configured address (`http://127.0.0.1:11434` by default), then retry.
- **Hugging Face errors from `models search` / `models quants`** — check your internet connection and retry; the command exits with code `1` on failure.
- **SmartScreen warning** — the executable is unsigned; choose **More info → Run anyway**.
- **Where models live** — models are stored by Ollama in its models directory, shared with the desktop app. CabelLocalCode's settings and sessions live in its own `cabellocalcode` data folder.

## Documentation languages

- [English](README.md)
- [Русский](README.ru.md)
- [中文](README.zh-CN.md)
- [Deutsch](README.de.md)
- [Español](README.es.md)
- [Français](README.fr.md)
