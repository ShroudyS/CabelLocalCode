import { describe, expect, test } from "bun:test"
import { renderHelp } from "./fixture/help"
import { renderCatalog, renderDownload } from "../src/commands/handlers/models/catalog"
import { renderProgress } from "../src/commands/handlers/models/pull"
import { renderQuants } from "../src/commands/handlers/models/quants"
import { renderSearch } from "../src/commands/handlers/models/search"
import { formatContext, parseContextWindow } from "../src/util/context-window"

describe("local model context window", () => {
  test("parses token counts and K/M suffixes up to 4M", () => {
    expect(parseContextWindow("4096")).toBe(4096)
    expect(parseContextWindow("128K")).toBe(131_072)
    expect(parseContextWindow("1.5M")).toBe(1_572_864)
    expect(parseContextWindow("4M")).toBe(4_194_304)
    expect(parseContextWindow("4_194_304")).toBe(4_194_304)
    expect(() => parseContextWindow("0")).toThrow("between 1 and 4194304")
    expect(() => parseContextWindow("4.1M")).toThrow("between 1 and 4194304")
    expect(() => parseContextWindow("large")).toThrow("token count")
  })

  test("formats context windows compactly", () => {
    expect(formatContext(32768)).toBe("32K")
    expect(formatContext(1_048_576)).toBe("1M")
    expect(formatContext(4_194_304)).toBe("4M")
    expect(formatContext(1_572_864)).toBe("1.5M")
  })
})

describe("local model command output", () => {
  test("shows catalog entries, install state and download progress", () => {
    const output = renderCatalog({
      supported: true,
      starting: false,
      entries: [
        {
          id: "qwen2.5-coder:7b",
          name: "Qwen2.5 Coder",
          description: "Coding model",
          size: 4_683_074_432,
          parameters: "7.6B",
          quantization: "Q4_K_M",
          installed: true,
          fit: "gpu",
        },
      ],
      downloads: [],
    })
    expect(output).toContain("Qwen2.5 Coder")
    expect(output).toContain("installed")
    expect(output).toContain("GPU")
    expect(output).not.toContain("Ollama is not running")

    const unsupported = renderCatalog({ supported: false, starting: false, entries: [], downloads: [] })
    expect(unsupported).toContain("Ollama is not running")

    const starting = renderCatalog({ supported: false, starting: true, entries: [], downloads: [] })
    expect(starting).toContain("Starting Ollama...")
    expect(starting).not.toContain("Ollama is not running")
  })

  test("renders download status and progress", () => {
    expect(
      renderDownload({
        model: "qwen2.5-coder:7b",
        status: "pulling",
        completed: 512,
        total: 1024,
        done: false,
      }),
    ).toBe("qwen2.5-coder:7b  pulling  50%  512 B / 1.0 KB")
    expect(
      renderProgress({
        model: "qwen2.5-coder:7b",
        status: "success",
        completed: 1024,
        total: 1024,
        done: true,
      }),
    ).toBe("qwen2.5-coder:7b: success 100% 1.0 KB / 1.0 KB")
  })

  test("renders Hugging Face search and quant results", () => {
    const search = renderSearch({
      models: [{ id: "unsloth/Qwen3-8B-GGUF", downloads: 1_500_000, likes: 1200, updated: "2026-01-01" }],
    })
    expect(search).toContain("unsloth/Qwen3-8B-GGUF")
    expect(search).toContain("1.5M")
    expect(renderSearch({ models: [], error: "rate limited" })).toContain("rate limited")

    const quants = renderQuants({
      repo: "unsloth/Qwen3-8B-GGUF",
      name: "Qwen3 8B",
      quants: [
        {
          tag: "hf.co/unsloth/Qwen3-8B-GGUF:Q4_K_M",
          quantization: "Q4_K_M",
          size: 5_000_000_000,
          need: 6_000_000_000,
          fit: "cpu",
          contextLength: 131_072,
          kvBytesPerToken: 65_536,
          installed: false,
        },
      ],
    })
    expect(quants).toContain("Qwen3 8B")
    expect(quants).toContain("Q4_K_M")
    expect(quants).toContain("128K")
    expect(quants).toContain("CPU only")
  })

  test("lists local model management commands in help", async () => {
    const help = await renderHelp(["models", "--help"])
    for (const command of ["catalog", "search", "quants", "pull", "delete", "unload", "context"]) {
      expect(help.stdout).toContain(command)
    }
  })
})
