# Contributing to CabelLocalCode

Thanks for helping out. CabelLocalCode (CLC) is a Windows desktop app that runs local models only. It is built on top of [OpenCode](https://github.com/anomalyco/opencode) and keeps that project's MIT license.

## Requirements

- Windows 10 or 11, x64
- [Bun](https://bun.sh) 1.4.4
- [Ollama](https://ollama.com) for running the models

## Development

Install dependencies once from the repository root:

```bash
bun install
```

Then start the desktop app in development mode:

```bash
bun run dev:desktop
```

Other useful commands:

| Command | What it does |
|---|---|
| `bun run dev:web` | Runs the renderer in a browser |
| `bun run check` | Lint and type-check the whole workspace |
| `bun run typecheck` | Type-check only |
| `bun run lint:changed` | Lint the files changed since the previous commit |

Tests live next to each package. Run them from the package directory, never from the repository root:

```bash
cd packages/core
bun test
```

## Packages

| Path | Contents |
|---|---|
| `packages/desktop` | Electron shell, installer configuration and Windows resources |
| `packages/app` | Renderer UI, including the Local AI panel and the model catalog |
| `packages/core` | Ollama runtime management, model actions and shared services |
| `packages/server` | HTTP API used by the app and the CLI |
| `packages/cli` | `cabellocalcode` command line and bundled server binary |
| `packages/protocol`, `packages/schema` | API definitions and shared data schemas |

## Pull requests

- Keep each pull request focused on one change.
- Write a short description of the problem and why the change fixes it.
- Describe how you verified the change. Screenshots help for UI work.
- Use a conventional title such as `fix(app): keep the model list after refresh`.

## Issues

Use the issue templates. For bugs, include the CLC version, your Windows version, the Ollama version and the model you were running. Questions about a specific model's output belong in that model's own project.
