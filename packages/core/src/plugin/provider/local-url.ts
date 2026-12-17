// OpenAI-compatible chat lives under /v1. Local endpoints are entered as host:port, so normalize them wherever
// they reach the provider: initial discovery and later user config overlays.
export const LOCAL_BASE_URL_SUFFIX = {
  default: /\/v1$/,
  lmstudio: /\/(?:api\/)?v1$/,
  ollama: /\/(?:v1|api)$/,
} as const

export const LOCAL_PROVIDER_BASE_URL_SUFFIX: Readonly<Record<string, RegExp>> = {
  custom: LOCAL_BASE_URL_SUFFIX.default,
  lmstudio: LOCAL_BASE_URL_SUFFIX.lmstudio,
  ollama: LOCAL_BASE_URL_SUFFIX.ollama,
  vllm: LOCAL_BASE_URL_SUFFIX.default,
}

export function normalizeLocalBaseURL(providerID: string, baseURL: string) {
  return normalizeBaseURL(baseURL, LOCAL_PROVIDER_BASE_URL_SUFFIX[providerID])
}

export function normalizeBaseURL(baseURL: string, suffix: RegExp | undefined) {
  if (suffix === undefined || !URL.canParse(baseURL)) return baseURL
  const url = new URL(baseURL)
  if (url.protocol !== "http:" && url.protocol !== "https:") return baseURL
  const prefix = url.pathname.replace(/\/+$/, "").replace(suffix, "")
  const provider = new URL(url)
  provider.pathname = `${prefix}/v1`
  provider.search = ""
  provider.hash = ""
  return provider.toString().replace(/\/+$/, "")
}
