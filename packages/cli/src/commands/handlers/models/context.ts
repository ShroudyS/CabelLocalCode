import { Effect } from "effect"
import { EOL } from "node:os"
import { Commands } from "../../commands"
import { Runtime } from "../../../framework/runtime"
import { request, connection } from "../../../services/local-client"
import { formatContext } from "../../../util/context-window"
import { reportFailure } from "./shared"

const handler = Effect.fn("cli.models.context")(function* (
  input: Runtime.Input<typeof Commands.commands.models.commands.context>,
) {
  const { client, location } = yield* connection()
  const result = yield* request((signal) =>
    client.experimental.local.context(
      { location, model: input.model, context: input.context },
      { signal },
    ),
  )
  if (!result.done) return yield* Effect.fail(new Error(`Could not set context for ${input.model}. Is Ollama running?`))
  process.stdout.write(
    `Context for ${input.model} set to ${formatContext(input.context)} (${input.context} tokens).` + EOL,
  )
})

export default Runtime.handler(Commands.commands.models.commands.context, (input) =>
  handler(input).pipe(Effect.catch(reportFailure)),
)
