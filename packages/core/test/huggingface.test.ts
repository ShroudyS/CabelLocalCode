import { expect, test } from "bun:test"
import { parseGgufMetadata } from "../src/huggingface.js"

type Value = string | number | ReadonlyArray<number>

class GgufBuilder {
  private readonly bytes: number[] = []
  private readonly view = new DataView(new ArrayBuffer(8))

  u8(value: number) {
    this.bytes.push(value)
    return this
  }

  u32(value: number) {
    this.view.setUint32(0, value, true)
    for (let i = 0; i < 4; i++) this.bytes.push(this.view.getUint8(i))
    return this
  }

  u64(value: number) {
    this.view.setBigUint64(0, BigInt(value), true)
    for (let i = 0; i < 8; i++) this.bytes.push(this.view.getUint8(i))
    return this
  }

  text(value: string) {
    const encoded = new TextEncoder().encode(value)
    this.u64(encoded.length)
    for (const byte of encoded) this.bytes.push(byte)
    return this
  }

  key(name: string, value: Value) {
    this.text(name)
    if (typeof value === "string") return this.u32(8).text(value)
    if (typeof value === "number") return this.u32(4).u32(value)
    this.u32(9).u32(4).u64(value.length)
    for (const item of value) this.u32(item)
    return this
  }

  build() {
    return new Uint8Array(this.bytes)
  }
}

function gguf(architecture: string, entries: ReadonlyArray<readonly [string, Value]>) {
  const builder = new GgufBuilder()
  for (const char of "GGUF") builder.u8(char.charCodeAt(0))
  builder.u32(3).u64(0).u64(entries.length + 1)
  builder.key("general.architecture", architecture)
  for (const [name, value] of entries) builder.key(name, value)
  return builder.build()
}

test("reads context length and per-layer KV cache size from GGUF metadata", () => {
  const data = gguf("qwen3", [
    ["qwen3.context_length", 32768],
    ["qwen3.block_count", 28],
    ["qwen3.attention.head_count", 16],
    ["qwen3.attention.head_count_kv", [4, 4, 4, 2]],
    ["qwen3.attention.key_length", 128],
    ["qwen3.attention.value_length", 128],
  ])

  const metadata = parseGgufMetadata(data)

  expect(metadata.contextLength).toBe(32768)
  // Layers past the array reuse its last entry: 3 * 4 + 25 * 2 = 62 KV heads.
  expect(metadata.kvBytesPerToken).toBe(62 * (128 + 128) * 2)
})

test("derives head dimensions from embedding length when key and value lengths are absent", () => {
  const data = gguf("llama", [
    ["llama.context_length", 8192],
    ["llama.block_count", 32],
    ["llama.attention.head_count", 32],
    ["llama.attention.head_count_kv", 8],
    ["llama.embedding_length", 4096],
  ])

  expect(parseGgufMetadata(data)).toEqual({
    contextLength: 8192,
    kvBytesPerToken: 32 * 8 * (128 + 128) * 2,
  })
})

test("returns no details for non-GGUF or truncated data", () => {
  expect(parseGgufMetadata(new Uint8Array())).toEqual({})
  expect(parseGgufMetadata(new TextEncoder().encode("not a gguf file"))).toEqual({})
  const data = gguf("qwen3", [["qwen3.context_length", 4096]])
  expect(parseGgufMetadata(data.subarray(0, 20))).toEqual({})
})
