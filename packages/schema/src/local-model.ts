export * as LocalModel from "./local-model.js"

import { Schema } from "effect"
import { Provider } from "./provider.js"
import { optional } from "./schema.js"

/** Where a model's estimated load fits: its GPU's VRAM, the machine's RAM, or nowhere. */
export const Fit = Schema.Literals(["gpu", "cpu", "too-large", "unknown"]).annotate({ identifier: "LocalModel.Fit" })
export type Fit = typeof Fit.Type

export interface Gpu extends Schema.Schema.Type<typeof Gpu> {}
export const Gpu = Schema.Struct({
  name: Schema.String,
  /** Bytes of VRAM the GPU has in total. */
  total: Schema.Finite,
  /** Bytes of VRAM free when the report was taken. */
  free: Schema.Finite,
}).annotate({ identifier: "LocalModel.Gpu" })

export interface Hardware extends Schema.Schema.Type<typeof Hardware> {}
export const Hardware = Schema.Struct({
  cpu: Schema.String,
  ramTotal: Schema.Finite,
  ramFree: Schema.Finite,
  gpus: Schema.Array(Gpu),
}).annotate({ identifier: "LocalModel.Hardware" })

/** A downloaded model is `ready`; `available` means the runtime knows it but has not downloaded it. */
export const State = Schema.Literals(["loaded", "ready", "available", "remote"]).annotate({
  identifier: "LocalModel.State",
})
export type State = typeof State.Type

export interface Info extends Schema.Schema.Type<typeof Info> {}
export const Info = Schema.Struct({
  providerID: Provider.ID,
  id: Schema.String,
  name: Schema.String,
  state: State,
  /** Bytes on disk, when the runtime reports them. */
  size: Schema.Finite.pipe(optional),
  parameters: Schema.String.pipe(optional),
  quantization: Schema.String.pipe(optional),
  context: Schema.Finite.pipe(optional),
  /** Bytes the runtime reports for a loaded model, and whether it sits in VRAM. */
  loadedMemory: Schema.Finite.pipe(optional),
  loadedOnGpu: Schema.Boolean.pipe(optional),
  /** Estimated bytes needed to load the model, used for the fit verdict. */
  need: Schema.Finite.pipe(optional),
  fit: Fit,
  /** Downloaded since the previous check. */
  isNew: Schema.Boolean,
}).annotate({ identifier: "LocalModel.Info" })

/** A local runtime the panel can inspect and point at another address. */
export const RuntimeKind = Schema.Literals(["ollama", "lmstudio", "openai"]).annotate({
  identifier: "LocalModel.RuntimeKind",
})
export type RuntimeKind = typeof RuntimeKind.Type

export interface Runtime extends Schema.Schema.Type<typeof Runtime> {}
export const Runtime = Schema.Struct({
  providerID: Provider.ID,
  kind: RuntimeKind,
  /** Root URL the panel probes, for example http://127.0.0.1:11434. */
  url: Schema.String,
  /** True when the runtime answered the last probe. */
  online: Schema.Boolean,
}).annotate({ identifier: "LocalModel.Runtime" })

export interface Report extends Schema.Schema.Type<typeof Report> {}
export const Report = Schema.Struct({
  hardware: Hardware,
  models: Schema.Array(Info),
  runtimes: Schema.Array(Runtime),
}).annotate({ identifier: "LocalModel.Report" })

/** A model the app offers to download, kept separate from what a runtime already holds. */
export interface CatalogEntry extends Schema.Schema.Type<typeof CatalogEntry> {}
export const CatalogEntry = Schema.Struct({
  id: Schema.String,
  name: Schema.String,
  description: Schema.String,
  /** Approximate bytes to download. */
  size: Schema.Finite,
  parameters: Schema.String,
  quantization: Schema.String,
  /** A runtime already holds this model. */
  installed: Schema.Boolean,
  fit: Fit,
}).annotate({ identifier: "LocalModel.CatalogEntry" })

/** One pull in flight, or the result it finished with. */
export interface Download extends Schema.Schema.Type<typeof Download> {}
export const Download = Schema.Struct({
  model: Schema.String,
  status: Schema.String,
  completed: Schema.Finite,
  total: Schema.Finite,
  done: Schema.Boolean,
  error: Schema.String.pipe(optional),
}).annotate({ identifier: "LocalModel.Download" })

export interface Catalog extends Schema.Schema.Type<typeof Catalog> {}
export const Catalog = Schema.Struct({
  /** True when an Ollama runtime is reachable, so the panel can offer downloads. */
  supported: Schema.Boolean,
  /** True while an installed Ollama that was not answering is being launched. */
  starting: Schema.Boolean,
  entries: Schema.Array(CatalogEntry),
  downloads: Schema.Array(Download),
}).annotate({ identifier: "LocalModel.Catalog" })

export interface PullInput extends Schema.Schema.Type<typeof PullInput> {}
export const PullInput = Schema.Struct({
  model: Schema.String,
  /** Context window to apply through Ollama after the download finishes. */
  context: Schema.Int.pipe(optional),
}).annotate({ identifier: "LocalModel.PullInput" })

export interface PullResult extends Schema.Schema.Type<typeof PullResult> {}
export const PullResult = Schema.Struct({
  started: Schema.Boolean,
  /** Why the pull could not be started, when `started` is false. */
  error: Schema.String.pipe(optional),
}).annotate({ identifier: "LocalModel.PullResult" })

/** A model the panel acts on: it deletes it from disk or unloads it from memory. */
export interface ActionInput extends Schema.Schema.Type<typeof ActionInput> {}
export const ActionInput = Schema.Struct({
  model: Schema.String,
}).annotate({ identifier: "LocalModel.ActionInput" })

export interface ActionResult extends Schema.Schema.Type<typeof ActionResult> {}
export const ActionResult = Schema.Struct({
  done: Schema.Boolean,
}).annotate({ identifier: "LocalModel.ActionResult" })

/** Sort order for Hugging Face GGUF model search. */
export const HuggingFaceSort = Schema.Literals(["downloads", "recent"]).annotate({
  identifier: "LocalModel.HuggingFaceSort",
})
export type HuggingFaceSort = typeof HuggingFaceSort.Type

/** A public GGUF repository found on Hugging Face. */
export interface HuggingFaceModel extends Schema.Schema.Type<typeof HuggingFaceModel> {}
export const HuggingFaceModel = Schema.Struct({
  id: Schema.String,
  downloads: Schema.Finite,
  likes: Schema.Finite,
  updated: Schema.String,
}).annotate({ identifier: "LocalModel.HuggingFaceModel" })

export interface HuggingFaceSearch extends Schema.Schema.Type<typeof HuggingFaceSearch> {}
export const HuggingFaceSearch = Schema.Struct({
  models: Schema.Array(HuggingFaceModel),
  /** Present when Hugging Face could not be reached. */
  error: Schema.String.pipe(optional),
}).annotate({ identifier: "LocalModel.HuggingFaceSearch" })

/** One quantization available in a Hugging Face repository. */
export interface HuggingFaceQuant extends Schema.Schema.Type<typeof HuggingFaceQuant> {}
export const HuggingFaceQuant = Schema.Struct({
  /** Ollama tag, hf.co/{repo}:{quantization}. */
  tag: Schema.String,
  quantization: Schema.String,
  /** Exact download size across all shards, in bytes. */
  size: Schema.Finite,
  /** Estimated memory needed for the weights, in bytes. */
  need: Schema.Finite,
  fit: Fit,
  /** Maximum context length reported by the GGUF metadata. */
  contextLength: Schema.Finite.pipe(optional),
  /** KV cache bytes per token (f16) estimated from the GGUF metadata. */
  kvBytesPerToken: Schema.Finite.pipe(optional),
  installed: Schema.Boolean,
}).annotate({ identifier: "LocalModel.HuggingFaceQuant" })

export interface HuggingFaceQuants extends Schema.Schema.Type<typeof HuggingFaceQuants> {}
export const HuggingFaceQuants = Schema.Struct({
  repo: Schema.String,
  name: Schema.String,
  quants: Schema.Array(HuggingFaceQuant),
  /** Present when Hugging Face could not be reached or the repository has no GGUF files. */
  error: Schema.String.pipe(optional),
}).annotate({ identifier: "LocalModel.HuggingFaceQuants" })

export interface ContextInput extends Schema.Schema.Type<typeof ContextInput> {}
export const ContextInput = Schema.Struct({
  model: Schema.String,
  context: Schema.Int,
}).annotate({ identifier: "LocalModel.ContextInput" })
