import { OpenCode } from "@opencode/client"
import { Service } from "@opencode/client/effect/service"
import { Effect } from "effect"
import { ServerConnection } from "./server-connection"
import { waitForPlugins } from "./plugin-startup"

export const location = () => ({ directory: process.cwd() })

export const connection = Effect.fn("cli.local.connection")(function* () {
  const server = yield* ServerConnection.resolve()
  const client = OpenCode.make({ baseUrl: server.endpoint.url, headers: Service.headers(server.endpoint) })
  yield* waitForPlugins(client, process.cwd())
  return { client, location: location() }
})

export function request<A>(run: (signal: AbortSignal) => Promise<A>) {
  return Effect.tryPromise({ try: run, catch: (cause) => cause })
}
