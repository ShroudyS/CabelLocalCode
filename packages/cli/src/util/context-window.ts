export const MAX_CONTEXT = 4_194_304

const units = {
  k: 1024,
  m: 1024 * 1024,
} as const

/** Parses a context window in tokens, accepting K/M suffixes such as 128K or 4M. */
export function parseContextWindow(input: string) {
  const normalized = input.trim().replaceAll("_", "").replace(/\s+(?=[km])/i, "")
  const match = /^(\d+(?:\.\d+)?)([km])?$/i.exec(normalized)
  if (!match) {
    throw new Error("Context must be a token count, optionally with a K or M suffix (for example 131072, 128K, 4M)")
  }
  const multiplier = match[2]?.toLowerCase() === "m" ? units.m : match[2]?.toLowerCase() === "k" ? units.k : 1
  const tokens = Math.round(Number(match[1]) * multiplier)
  if (!Number.isSafeInteger(tokens) || tokens < 1 || tokens > MAX_CONTEXT) {
    throw new Error(`Context must be between 1 and ${MAX_CONTEXT} tokens (4M)`)
  }
  return tokens
}

export function formatContext(tokens: number) {
  if (tokens >= 1024 * 1024) {
    const millions = tokens / (1024 * 1024)
    return `${Number.isInteger(millions) ? millions : millions.toFixed(1)}M`
  }
  if (tokens >= 1024) {
    const thousands = tokens / 1024
    return `${Number.isInteger(thousands) ? thousands : thousands.toFixed(1)}K`
  }
  return String(tokens)
}
