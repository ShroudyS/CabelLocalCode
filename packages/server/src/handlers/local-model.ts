import { huggingFaceQuants, searchHuggingFace } from "@opencode/core/huggingface"
import {
  catalog,
  detectHardware,
  ensureOllama,
  inspect,
  ollamaReady,
  ollamaRoot,
  pull,
  removeModel,
  setContext,
  unloadModel,
} from "@opencode/core/local-model"
import { Model } from "@opencode/core/model"
import { Provider } from "@opencode/core/provider"
import { LocalModel } from "@opencode/schema/local-model"
import { Global } from "@opencode/util/global"
import { Effect, Option, Schema } from "effect"
import { HttpApiBuilder } from "effect/http-api"
import { readFileSync, writeFileSync } from "node:fs"
import path from "node:path"
import { Api } from "../api"

const Seen = Schema.fromJsonString(Schema.Array(Schema.String))

// Pull progress lives in the process that talks to Ollama; the panel reads it back from the catalog.
const downloads = new Map<string, LocalModel.Download>()

export const LocalModelHandler = HttpApiBuilder.group(Api, "server.experimental.local", (handlers) =>
  Effect.gen(function* () {
    const global = yield* Global.Service
    const seenFile = path.join(global.state, "models-seen.json")

    return handlers
      .handle(
        "local.report",
        Effect.fnUntraced(function* () {
          const providers = yield* Provider.Service
          const models = yield* Model.Service
          const [availableProviders, availableModels] = yield* Effect.all([providers.available(), models.available()])
          const seen = readSeen(seenFile)
          const known = new Set(seen ?? [])
          const report = yield* Effect.promise(() => inspect(availableProviders, availableModels, known))

          writeSeen(seenFile, [
            ...new Set([
              ...known,
              ...report.models
                .filter((model) => model.state !== "available")
                .map((model) => `${model.providerID}/${model.id}`),
            ]),
          ])

          // The first report has nothing to compare with, so nothing it finds is new; mark seen from then on.
          if (seen === undefined)
            return { ...report, models: report.models.map((model) => ({ ...model, isNew: false })) }

          return report
        }),
      )
      .handle(
        "local.catalog",
        Effect.fnUntraced(function* () {
          const providers = yield* Provider.Service
          const models = yield* Model.Service
          const availableProviders = yield* providers.available()
          const root = ollamaRoot(availableProviders)
          // Probe without waiting for a cold launch: the panel shows the starting state and polls while it comes up.
          const state =
            root === undefined
              ? { running: false, starting: false }
              : yield* Effect.promise(() => ollamaReady(root))
          const availableModels = yield* models.available()

          return {
            supported: state.running,
            starting: state.starting,
            entries: catalog(
              detectHardware(),
              new Set(availableModels.map((model) => model.id)),
            ),
            downloads: [...downloads.values()],
          }
        }),
      )
      .handle(
        "local.pull",
        Effect.fnUntraced(function* (request) {
          const providers = yield* Provider.Service
          const root = ollamaRoot(yield* providers.available())
          if (root === undefined) {
            return { started: false, error: "No Ollama runtime is configured for this location." }
          }

          const model = request.payload.model
          const context = request.payload.context
          const running = downloads.get(model)
          if (running !== undefined && !running.done) return { started: true }

          downloads.set(model, { model, status: "starting", completed: 0, total: 0, done: false })
          void (async () => {
            try {
              if (!(await ensureOllama(root))) {
                throw new Error("Ollama is not available. Install it or start it, then try again.")
              }
              await pull(root, model, (progress) => {
                downloads.set(model, { model, ...progress, done: false })
              })
              if (context !== undefined) {
                // The model is already downloaded; a failed context update must not report the pull as failed.
                await setContext(root, model, context).catch((error: unknown) => {
                  console.error(`Could not set context on ${model}`, error)
                })
              }
              const total = downloads.get(model)?.total ?? 0
              downloads.set(model, { model, status: "success", completed: total, total, done: true })
            } catch (error: unknown) {
              const current = downloads.get(model)
              downloads.set(model, {
                model,
                status: "error",
                completed: current?.completed ?? 0,
                total: current?.total ?? 0,
                done: true,
                error: error instanceof Error ? error.message : String(error),
              })
            }
          })()

          return { started: true }
        }),
      )
      .handle(
        "local.context",
        Effect.fnUntraced(function* (request) {
          const providers = yield* Provider.Service
          const root = ollamaRoot(yield* providers.available())
          if (root === undefined) return { done: false }

          const { model, context } = request.payload
          const done = yield* Effect.tryPromise(() => setContext(root, model, context)).pipe(
            Effect.as(true),
            Effect.orElseSucceed(() => false),
          )
          return { done }
        }),
      )
      .handle(
        "local.huggingface.search",
        Effect.fnUntraced(function* (request) {
          const result = yield* Effect.promise(() =>
            searchHuggingFace(request.query.query ?? "", request.query.sort ?? "downloads", request.query.limit ?? 12),
          )
          return result
        }),
      )
      .handle(
        "local.huggingface.quants",
        Effect.fnUntraced(function* (request) {
          const models = yield* Model.Service
          const availableModels = yield* models.available()
          const result = yield* Effect.promise(() =>
            huggingFaceQuants(request.query.repo, detectHardware(), new Set(availableModels.map((model) => model.id))),
          )
          return result
        }),
      )
      .handle(
        "local.delete",
        Effect.fnUntraced(function* (request) {
          const providers = yield* Provider.Service
          const root = ollamaRoot(yield* providers.available())
          if (root === undefined) return { done: false }

          const model = request.payload.model
          const done = yield* Effect.tryPromise(() => removeModel(root, model)).pipe(
            Effect.as(true),
            Effect.orElseSucceed(() => false),
          )
          return { done }
        }),
      )
      .handle(
        "local.unload",
        Effect.fnUntraced(function* (request) {
          const providers = yield* Provider.Service
          const root = ollamaRoot(yield* providers.available())
          if (root === undefined) return { done: false }

          const model = request.payload.model
          const done = yield* Effect.tryPromise(() => unloadModel(root, model)).pipe(
            Effect.as(true),
            Effect.orElseSucceed(() => false),
          )
          return { done }
        }),
      )
  }),
)

function readSeen(file: string): ReadonlyArray<string> | undefined {
  try {
    return Option.getOrElse(Schema.decodeUnknownOption(Seen)(readFileSync(file, "utf8")), () => [])
  } catch {
    // The first report runs before the file exists.
    return undefined
  }
}

function writeSeen(file: string, models: ReadonlyArray<string>) {
  try {
    writeFileSync(file, JSON.stringify(models))
  } catch {
    // A read-only state directory only costs the "new" marker.
  }
}
