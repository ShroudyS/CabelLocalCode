import { LocalModel } from "@opencode/schema/local-model"
import { PositiveInt } from "@opencode/schema/schema"
import { Schema } from "effect"
import { HttpApiEndpoint, HttpApiGroup, OpenApi } from "effect/http-api"
import { LocationQuery, locationQueryOpenApi } from "./location.js"

const HuggingFaceSearchQuery = Schema.Struct({
  ...LocationQuery.fields,
  query: Schema.optional(Schema.String).annotateKey({
    description: "Text to search for in Hugging Face GGUF repository names.",
  }),
  sort: Schema.optional(LocalModel.HuggingFaceSort).annotateKey({
    description: "Order results by downloads (default) or most recently updated.",
  }),
  limit: Schema.NumberFromString.pipe(Schema.decodeTo(PositiveInt), Schema.optional),
})

const HuggingFaceQuantsQuery = Schema.Struct({
  ...LocationQuery.fields,
  repo: Schema.String.annotateKey({
    description: "Hugging Face repository id, for example unsloth/Qwen3-8B-GGUF.",
  }),
})

/**
 * CabelLocalCode runs local models only, so this group describes the machine's limits and what each local runtime
 * holds. It is location-scoped because Provider and Model are, even though the panel opens from anywhere.
 */
export const LocalModelGroup = HttpApiGroup.make("server.experimental.local")
  .add(
    HttpApiEndpoint.get("local.report", "/api/experimental/local/report", {
      query: LocationQuery,
      success: LocalModel.Report,
    })
      .annotateMerge(locationQueryOpenApi)
      .annotateMerge(
        OpenApi.annotations({
          identifier: "experimental.local.report",
          summary: "Inspect local models",
          description:
            "Describe the machine's CPU, RAM and GPUs, every local runtime and whether it answers, and every local model with its state, size and whether it fits. Downloading a model marks it seen, so it is new only until the next report. Experimental: may change without compatibility guarantees.",
          transform: (operation) => ({ ...operation, tags: ["experimental"] }),
        }),
      ),
  )
  .add(
    HttpApiEndpoint.get("local.catalog", "/api/experimental/local/catalog", {
      query: LocationQuery,
      success: LocalModel.Catalog,
    })
      .annotateMerge(locationQueryOpenApi)
      .annotateMerge(
        OpenApi.annotations({
          identifier: "experimental.local.catalog",
          summary: "List downloadable local models",
          description:
            "List the curated models the app can download through Ollama, whether each is already installed and how it fits the machine, together with the pulls in flight and whether a stopped runtime is starting. Experimental: may change without compatibility guarantees.",
          transform: (operation) => ({ ...operation, tags: ["experimental"] }),
        }),
      ),
  )
  .add(
    HttpApiEndpoint.post("local.pull", "/api/experimental/local/pull", {
      query: LocationQuery,
      payload: LocalModel.PullInput,
      success: LocalModel.PullResult,
    })
      .annotateMerge(locationQueryOpenApi)
      .annotateMerge(
        OpenApi.annotations({
          identifier: "experimental.local.pull",
          summary: "Download a local model",
          description:
            "Start downloading a model through Ollama, launching the runtime first when it is installed but stopped. Returns at once; read the catalog for progress and errors. Experimental: may change without compatibility guarantees.",
          transform: (operation) => ({ ...operation, tags: ["experimental"] }),
        }),
      ),
  )
  .add(
    HttpApiEndpoint.post("local.delete", "/api/experimental/local/delete", {
      query: LocationQuery,
      payload: LocalModel.ActionInput,
      success: LocalModel.ActionResult,
    })
      .annotateMerge(locationQueryOpenApi)
      .annotateMerge(
        OpenApi.annotations({
          identifier: "experimental.local.delete",
          summary: "Delete a local model",
          description:
            "Delete a downloaded model from the local runtime. Experimental: may change without compatibility guarantees.",
          transform: (operation) => ({ ...operation, tags: ["experimental"] }),
        }),
      ),
  )
  .add(
    HttpApiEndpoint.post("local.unload", "/api/experimental/local/unload", {
      query: LocationQuery,
      payload: LocalModel.ActionInput,
      success: LocalModel.ActionResult,
    })
      .annotateMerge(locationQueryOpenApi)
      .annotateMerge(
        OpenApi.annotations({
          identifier: "experimental.local.unload",
          summary: "Unload a local model",
          description:
            "Unload a model from memory while keeping it on disk. Experimental: may change without compatibility guarantees.",
          transform: (operation) => ({ ...operation, tags: ["experimental"] }),
        }),
      ),
  )
  .add(
    HttpApiEndpoint.get("local.huggingface.search", "/api/experimental/local/huggingface/search", {
      query: HuggingFaceSearchQuery,
      success: LocalModel.HuggingFaceSearch,
    })
      .annotateMerge(locationQueryOpenApi)
      .annotateMerge(
        OpenApi.annotations({
          identifier: "experimental.local.huggingface.search",
          summary: "Search Hugging Face GGUF models",
          description:
            "Search public GGUF repositories on Hugging Face, sorted by downloads or update time. Experimental: may change without compatibility guarantees.",
          transform: (operation) => ({ ...operation, tags: ["experimental"] }),
        }),
      ),
  )
  .add(
    HttpApiEndpoint.get("local.huggingface.quants", "/api/experimental/local/huggingface/quants", {
      query: HuggingFaceQuantsQuery,
      success: LocalModel.HuggingFaceQuants,
    })
      .annotateMerge(locationQueryOpenApi)
      .annotateMerge(
        OpenApi.annotations({
          identifier: "experimental.local.huggingface.quants",
          summary: "List Hugging Face GGUF quantizations",
          description:
            "List the GGUF quantization files of a Hugging Face repository with their exact sizes, load estimates and GGUF context metadata. Experimental: may change without compatibility guarantees.",
          transform: (operation) => ({ ...operation, tags: ["experimental"] }),
        }),
      ),
  )
  .add(
    HttpApiEndpoint.post("local.context", "/api/experimental/local/context", {
      query: LocationQuery,
      payload: LocalModel.ContextInput,
      success: LocalModel.ActionResult,
    })
      .annotateMerge(locationQueryOpenApi)
      .annotateMerge(
        OpenApi.annotations({
          identifier: "experimental.local.context",
          summary: "Set model context length",
          description:
            "Set the Ollama num_ctx parameter for an installed model and unload it so the next request uses the new context window. Experimental: may change without compatibility guarantees.",
          transform: (operation) => ({ ...operation, tags: ["experimental"] }),
        }),
      ),
  )
  .annotateMerge(
    OpenApi.annotations({
      title: "local",
      description: "Experimental local-model routes.",
    }),
  )
