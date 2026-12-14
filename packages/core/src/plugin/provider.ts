import { CustomPlugin } from "./provider/custom.js"
import { LMStudioPlugin } from "./provider/lmstudio.js"
import { OllamaPlugin } from "./provider/ollama.js"
import { VLLMPlugin } from "./provider/vllm.js"
import type { PluginInternal } from "./internal.js"

// CabelLocalCode is local-only: cloud providers are not registered at all.
export const ProviderPlugins: PluginInternal.InternalPlugin[] = [CustomPlugin, LMStudioPlugin, OllamaPlugin, VLLMPlugin]
