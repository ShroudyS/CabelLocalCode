import { Effect } from "effect"
import { EOL } from "node:os"
import { Commands } from "../../commands"
import { Runtime } from "../../../framework/runtime"
import { request, connection } from "../../../services/local-client"
import { reportFailure } from "./shared"

const handler = Effect.fn("cli.models.unload")(function* (
  input: Runtime.Input<typeof Commands.commands.models.commands.unload>,
) {
  const { client, location } = yield* connection()
  const result = yield* request((signal) =>
    client.experimental.local.unload({ location, model: input.model }, { signal }),
  )
  if (!result.done) return yield* Effect.fail(new Error(`Could not unload ${input.model}. Is Ollama running?`))
  process.stdout.write(`Unloaded ${input.model}.` + EOL)
})

export default Runtime.handler(Commands.commands.models.commands.unload, (input) =>
  handler(input).pipe(Effect.catch(reportFailure)),
)
