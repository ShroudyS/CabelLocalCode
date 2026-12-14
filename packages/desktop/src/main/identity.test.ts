import { expect, test } from "bun:test"
import { isCollidingDevShortcut, resolveIdentity } from "./identity"

test.each([
  {
    channel: "dev",
    packaged: true,
    appName: "CabelLocalCode Dev",
    appID: "com.cabellocalcode.desktop.dev",
    appUserModelID: "com.cabellocalcode.desktop.dev",
  },
  {
    channel: "beta",
    packaged: true,
    appName: "CabelLocalCode Beta",
    appID: "com.cabellocalcode.desktop.beta",
    appUserModelID: "com.cabellocalcode.desktop.beta",
  },
  {
    channel: "prod",
    packaged: true,
    appName: "CabelLocalCode",
    appID: "com.cabellocalcode.desktop",
    appUserModelID: "com.cabellocalcode.desktop",
  },
  {
    channel: "local",
    packaged: false,
    appName: "CabelLocalCode Dev",
    appID: "com.cabellocalcode.desktop.dev",
    appUserModelID: "com.cabellocalcode.desktop.local",
  },
  {
    channel: "dev",
    packaged: false,
    appName: "CabelLocalCode Dev",
    appID: "com.cabellocalcode.desktop.dev",
    appUserModelID: "com.cabellocalcode.desktop.local",
  },
] as const)(
  "identity for $channel (packaged=$packaged) isolates unpackaged AUMID from installed channels",
  ({ channel, packaged, appName, appID, appUserModelID }) => {
    expect(resolveIdentity(channel, packaged)).toEqual({ appName, appID, appUserModelID })
  },
)

const installedExe = "C:\\Users\\user\\AppData\\Local\\Programs\\com.cabellocalcode.desktop.dev\\CabelLocalCode Dev.exe"

const devElectron = "D:\\repo\\node_modules\\electron\\dist\\electron.exe"

test.each([
  {
    name: "unpackaged Electron.lnk claiming the installed dev AUMID",
    shortcut: { appUserModelId: "com.cabellocalcode.desktop.dev", target: devElectron },
    expected: true,
  },
  {
    name: "case-insensitive AUMID match",
    shortcut: { appUserModelId: "COM.CABELLOCALCODE.DESKTOP.DEV", target: devElectron },
    expected: true,
  },
  {
    name: "unpackaged Electron.lnk with the isolated local AUMID",
    shortcut: { appUserModelId: "com.cabellocalcode.desktop.local", target: devElectron },
    expected: false,
  },
  {
    name: "unrelated app shortcut",
    shortcut: { appUserModelId: "com.example.other", target: devElectron },
    expected: false,
  },
  {
    name: "shortcut without an AUMID",
    shortcut: { target: devElectron },
    expected: false,
  },
  {
    name: "shortcut targeting the installed executable itself",
    shortcut: { appUserModelId: "com.cabellocalcode.desktop.dev", target: installedExe.toLowerCase() },
    expected: false,
  },
])("isCollidingDevShortcut returns $expected for $name", ({ shortcut, expected }) => {
  expect(isCollidingDevShortcut(shortcut, "com.cabellocalcode.desktop.dev", installedExe)).toBe(expected)
})
