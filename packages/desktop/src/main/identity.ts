import path from "node:path"

export type Channel = "local" | "dev" | "beta" | "prod"

const appNames: Record<Channel, string> = {
  local: "CabelLocalCode Dev",
  dev: "CabelLocalCode Dev",
  beta: "CabelLocalCode Beta",
  prod: "CabelLocalCode",
}

const appIDs: Record<Channel, string> = {
  local: "com.cabellocalcode.desktop.dev",
  dev: "com.cabellocalcode.desktop.dev",
  beta: "com.cabellocalcode.desktop.beta",
  prod: "com.cabellocalcode.desktop",
}

// Unpackaged dev runs keep the dev profile directory (`appID`), but use a separate Windows
// AppUserModelID: Electron writes a Start Menu `Electron.lnk` with the active AUMID on the first
// toast, which would otherwise shadow the installed CabelLocalCode Dev shortcut and route its toast
// clicks to bare `electron.exe`.
const LOCAL_APP_USER_MODEL_ID = "com.cabellocalcode.desktop.local"

export function resolveIdentity(channel: Channel, packaged: boolean) {
  return {
    appName: packaged ? appNames[channel] : "CabelLocalCode Dev",
    appID: packaged ? appIDs[channel] : "com.cabellocalcode.desktop.dev",
    appUserModelID: packaged ? appIDs[channel] : LOCAL_APP_USER_MODEL_ID,
  }
}

export function isCollidingDevShortcut(
  shortcut: { readonly appUserModelId?: string; readonly target: string },
  appUserModelID: string,
  execPath: string,
) {
  if (!shortcut.appUserModelId) return false

  if (shortcut.appUserModelId.toLowerCase() !== appUserModelID.toLowerCase()) return false

  return path.win32.normalize(shortcut.target).toLowerCase() !== path.win32.normalize(execPath).toLowerCase()
}
