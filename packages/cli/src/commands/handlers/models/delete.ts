import { Effect } from "effect"
import { EOL } from "node:os"
import { Commands } from "../../commands"
import { Runtime } from "../../../framework/runtime"
import { request, connection } from "../../../services/local-client"
import { reportFailure } from "./shared"

const handler = Effect.fn("cli.models.delete")(function* (
  input: Runtime.Input<typeof Commands.commands.models.commands.delete>,
) {
  const { client, location } = yield* connection()
  const result = yield* request((signal) =>
    client.experimental.local.delete({ location, model: input.model }, { signal }),
  )
  if (!result.done) return yield* Effect.fail(new Error(`Could not delete ${input.model}. Is Ollama running?`))
  process.stdout.write(`Deleted ${input.model}.` + EOL)
})

export default Runtime.handler(Commands.commands.models.commands.delete, (input) =>
  handler(input).pipe(Effect.catch(reportFailure)),
)
