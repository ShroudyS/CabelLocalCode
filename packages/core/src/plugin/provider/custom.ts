import { Effect, Schema } from "effect"
import { createLocalProviderPlugin } from "./local.js"

const Response = Schema.Struct({
  data: Schema.Array(Schema.Struct({ id: Schema.String })),
})

// One configurable slot for any server exposing an OpenAI-compatible `/v1` API.
// The provider only appears once `providers.custom` is written to the config.
export const make = createLocalProviderPlugin<string>({
  id: "opencode.provider.custom",
  providerID: "custom",
  name: "OpenAI-compatible",
  // There is no default endpoint: the provider stays dormant until `providers.custom.settings.baseURL` is set.
  origin: "",
  discover: (client) =>
    Effect.gen(function* () {
      const response = yield* client.getJson("/v1/models", Response)
      return response.data
        .filter((model) => model.id.length > 0)
        .map((model) => model.id)
        .toSorted((a, b) => a.localeCompare(b))
    }),
  model: (id) => ({
    id,
    name: id,
    tools: true,
  }),
})

export const CustomPlugin = make()
