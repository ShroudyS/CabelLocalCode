import { LocalModel } from "@opencode/schema/local-model"
import { HttpApiEndpoint, HttpApiGroup, OpenApi } from "effect/http-api"
import { LocationQuery, locationQueryOpenApi } from "./location.js"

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
            "List the curated models the app can download through Ollama, whether each is already installed and how it fits the machine, together with the pulls in flight. Experimental: may change without compatibility guarantees.",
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
            "Start downloading a model through Ollama. Returns at once; read the catalog for progress. Experimental: may change without compatibility guarantees.",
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
  .annotateMerge(
    OpenApi.annotations({
      title: "local",
      description: "Experimental local-model routes.",
    }),
  )
