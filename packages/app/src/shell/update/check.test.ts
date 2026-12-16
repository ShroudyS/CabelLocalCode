import { expect, test } from "bun:test"
import { availableUpdate, isNewerVersion } from "./check"

test.each([
  ["1.0.3", "1.0.2", true],
  ["1.0.2", "1.0.2", false],
  ["1.0.10", "1.0.9", true],
  ["1.1.0", "1.0.9", true],
  ["v1.0.3", "1.0.2", true],
  ["1.0.2", "1.0.3", false],
])("compares %s with %s", (latest, current, expected) => {
  expect(isNewerVersion(latest, current)).toBe(expected)
})

test("uses the attached installer and ignores an older release", () => {
  const release = (tag: string, url: string) =>
    JSON.stringify({
      tag_name: tag,
      html_url: "https://github.com/ShroudyS/CabelLocalCode/releases/tag/" + tag,
      assets: [
        { name: "latest.yml", browser_download_url: "https://example.com/latest.yml" },
        { name: "CabelLocalCode-Setup-" + tag + ".exe", browser_download_url: url },
      ],
    })

  expect(availableUpdate(release("v1.0.3", "https://example.com/setup.exe"), "1.0.2")).toEqual({
    version: "1.0.3",
    url: "https://example.com/setup.exe",
  })
  expect(availableUpdate(release("v1.0.2", "https://example.com/setup.exe"), "1.0.2")).toBeUndefined()
})
