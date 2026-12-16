import { Option, Schema } from "effect"

/** Where a newer installer can be downloaded, and which version it is. */
export type AvailableUpdate = {
  readonly version: string
  readonly url: string
}

const Release = Schema.Struct({
  tag_name: Schema.String,
  html_url: Schema.String,
  assets: Schema.Array(
    Schema.Struct({
      name: Schema.String,
      browser_download_url: Schema.String,
    }),
  ),
})

const decodeRelease = Schema.decodeUnknownOption(Schema.fromJsonString(Release))

/**
 * Compares dotted numeric versions, ignoring a leading `v`. Anything after a hyphen is ignored, so a prerelease of the
 * next version does not look newer than the release it precedes.
 */
export function isNewerVersion(latest: string, current: string) {
  const parse = (value: string) =>
    (value.replace(/^v/i, "").split("-")[0] ?? "")
      .split(".")
      .map((part) => {
        const number = Number.parseInt(part, 10)

        return Number.isNaN(number) ? 0 : number
      })

  const left = parse(latest)
  const right = parse(current)

  for (let index = 0; index < Math.max(left.length, right.length); index++) {
    const difference = (left[index] ?? 0) - (right[index] ?? 0)

    if (difference !== 0) return difference > 0
  }

  return false
}

/** Reads the latest release payload and returns the installer when it is newer than the running version. */
export function availableUpdate(payload: string, current: string): AvailableUpdate | undefined {
  const release = Option.getOrUndefined(decodeRelease(payload))

  if (!release) return

  const version = release.tag_name.replace(/^v/i, "")

  if (!isNewerVersion(version, current)) return

  const installer = release.assets.find((asset) => /\.exe$/i.test(asset.name))

  return { version, url: installer?.browser_download_url ?? release.html_url }
}
