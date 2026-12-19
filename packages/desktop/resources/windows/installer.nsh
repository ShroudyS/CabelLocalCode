; electron-builder names a one-click per-user install directory after the package name, which every
; channel shares, so OpenCode, OpenCode Beta and OpenCode Dev all installed into one "@opencodedesktop"
; directory and each channel's installer and uninstaller replaced or deleted the others' files.
; Each channel now installs into a directory named after its app ID, like its data directory.
; Only the installer moves, and NSIS rejects a variable that the uninstaller build never sets.
!include "LogicLib.nsh"
!include "FileFunc.nsh"
!include "nsDialogs.nsh"

!ifndef BUILD_UNINSTALLER
  Var /GLOBAL sharedInstallDir
  Var clcOllamaPath
  !ifndef ONE_CLICK
    Var clcOllamaMode
    Var clcOllamaAutoRadio
    Var clcOllamaExistingRadio
    Var clcOllamaPathText
    Var clcOllamaBrowseButton
    Var clcOllamaHelp
    Var clcOllamaDialog
  !endif
!endif

; The page list is built while assistedInstaller.nsh is included, before customHeader is
; inserted, so these macros must live at the top level of the custom include.
!ifndef BUILD_UNINSTALLER
  ; The welcome and finish pages draw installerSidebar.bmp, so the app avatar and wordmark
  ; greet the user before the first choice.
  !macro customWelcomePage
    !define MUI_WELCOMEPAGE_TITLE "$(CLC_WELCOME_TITLE)"
    !define MUI_WELCOMEPAGE_TEXT "$(CLC_WELCOME_TEXT)"
    !insertmacro MUI_PAGE_WELCOME
  !macroend

  !macro customPageAfterChangeDir
    Page custom clcOllamaPageCreate clcOllamaPageLeave
  !macroend
!endif

; electron-builder expands this macro after its language files load, so LangString can target
; LCIDs. Only en_US is built (see nsis.installerLanguages).
!ifndef CLC_OLLAMA_URL
  !define CLC_OLLAMA_URL "https://ollama.com/download/OllamaSetup.exe"
!endif
!ifndef CLC_OLLAMA_UNINSTALL_KEY
  !define CLC_OLLAMA_UNINSTALL_KEY "Software\Microsoft\Windows\CurrentVersion\Uninstall"
!endif

!macro customHeader
  LangString CLC_WELCOME_TITLE 1033 "Welcome to CabelLocalCode"
  LangString CLC_WELCOME_TEXT 1033 "CabelLocalCode is a local AI coding app for Windows.$\r$\n$\r$\nThis installer sets up the app, lets you choose the install folder, and offers to install Ollama so local models work right away."
  LangString CLC_OLLAMA_TITLE 1033 "Ollama - the local model engine"
  LangString CLC_OLLAMA_SUBTITLE 1033 "CabelLocalCode runs models through Ollama. Set it up now, or point the installer at an existing copy."
  LangString CLC_OLLAMA_AUTO 1033 "Download and install Ollama automatically (recommended)"
  LangString CLC_OLLAMA_EXISTING 1033 "Use an existing Ollama installation"
  LangString CLC_OLLAMA_FOLDER 1033 "Ollama folder:"
  LangString CLC_OLLAMA_BROWSE 1033 "Browse..."
  LangString CLC_OLLAMA_PICK 1033 "Select the folder that contains ollama.exe"
  LangString CLC_OLLAMA_FOUND 1033 "Ollama is already installed. CabelLocalCode will use it right away."
  LangString CLC_OLLAMA_MISSING 1033 "Ollama was not found. The installer will download it from ollama.com and set it up for you."
  LangString CLC_OLLAMA_INVALID 1033 "The selected folder does not contain ollama.exe. Choose the folder where Ollama is installed, or leave automatic installation selected."
  LangString CLC_OLLAMA_DOWNLOADING 1033 "Downloading Ollama..."
  LangString CLC_OLLAMA_INSTALLING 1033 "Installing Ollama..."
  LangString CLC_OLLAMA_FAILED 1033 "Ollama could not be installed automatically. Install it later from ollama.com - CabelLocalCode will find it on the next launch."

  !ifndef BUILD_UNINSTALLER
    ; Ollama installs per-user by default (see docs.ollama.com/windows) and registers itself
    ; under HKCU. Anything else is found through the browse field on the page.
    Function clcDetectOllama
      StrCpy $clcOllamaPath ""
      ${If} ${FileExists} "$LOCALAPPDATA\Programs\Ollama\ollama.exe"
        StrCpy $clcOllamaPath "$LOCALAPPDATA\Programs\Ollama"
        Return
      ${EndIf}
      ${If} ${FileExists} "$PROGRAMFILES64\Ollama\ollama.exe"
        StrCpy $clcOllamaPath "$PROGRAMFILES64\Ollama"
        Return
      ${EndIf}
      ${If} ${FileExists} "$PROGRAMFILES\Ollama\ollama.exe"
        StrCpy $clcOllamaPath "$PROGRAMFILES\Ollama"
        Return
      ${EndIf}

      ; Inno Setup writes "Inno Setup: App Path" next to its uninstall entry. Enumerate the key
      ; because the entry name is a generated identifier, not "Ollama". The display name is
      ; "Ollama version <version>" in current releases, so match the product-name prefix.
      StrCpy $0 0
      ${Do}
        EnumRegKey $1 HKCU "${CLC_OLLAMA_UNINSTALL_KEY}" $0
        ${If} $1 == ""
          ${ExitDo}
        ${EndIf}
        ReadRegStr $2 HKCU "${CLC_OLLAMA_UNINSTALL_KEY}\$1" "DisplayName"
        StrCpy $4 $2 6
        ${If} $4 == "Ollama"
          ReadRegStr $3 HKCU "${CLC_OLLAMA_UNINSTALL_KEY}\$1" "Inno Setup: App Path"
          ${If} $3 == ""
            ReadRegStr $3 HKCU "${CLC_OLLAMA_UNINSTALL_KEY}\$1" "InstallLocation"
          ${EndIf}
          ${If} $3 != ""
          ${AndIf} ${FileExists} "$3\ollama.exe"
            StrCpy $clcOllamaPath "$3"
            ${ExitDo}
          ${EndIf}
        ${EndIf}
        IntOp $0 $0 + 1
      ${Loop}
    FunctionEnd

    !ifndef ONE_CLICK
    Function clcOllamaAutoSelected
      EnableWindow $clcOllamaPathText 0
      EnableWindow $clcOllamaBrowseButton 0
    FunctionEnd

    Function clcOllamaExistingSelected
      EnableWindow $clcOllamaPathText 1
      EnableWindow $clcOllamaBrowseButton 1
    FunctionEnd

    Function clcOllamaBrowse
      ${NSD_GetText} $clcOllamaPathText $0
      nsDialogs::SelectFolderDialog "$(CLC_OLLAMA_PICK)" "$0"
      Pop $0
      ${If} $0 != "error"
        ${NSD_SetText} $clcOllamaPathText "$0"
      ${EndIf}
    FunctionEnd

    Function clcOllamaPageCreate
      !insertmacro MUI_HEADER_TEXT "$(CLC_OLLAMA_TITLE)" "$(CLC_OLLAMA_SUBTITLE)"
      nsDialogs::Create 1018
      Pop $clcOllamaDialog
      ${If} $clcOllamaDialog == "error"
        Abort
      ${EndIf}

      Call clcDetectOllama

      ${NSD_CreateRadioButton} 0 0 100% 12u "$(CLC_OLLAMA_AUTO)"
      Pop $clcOllamaAutoRadio
      ${NSD_CreateRadioButton} 0 16u 100% 12u "$(CLC_OLLAMA_EXISTING)"
      Pop $clcOllamaExistingRadio
      ${NSD_CreateDirRequest} 0 36u 78% 14u ""
      Pop $clcOllamaPathText
      ${NSD_CreateButton} 80% 36u 20% 14u "$(CLC_OLLAMA_BROWSE)"
      Pop $clcOllamaBrowseButton
      ${NSD_CreateLabel} 0 56u 100% 30u ""
      Pop $clcOllamaHelp

      ${NSD_OnClick} $clcOllamaAutoRadio clcOllamaAutoSelected
      ${NSD_OnClick} $clcOllamaExistingRadio clcOllamaExistingSelected
      ${NSD_OnClick} $clcOllamaBrowseButton clcOllamaBrowse

      ${If} $clcOllamaPath != ""
        ${NSD_Check} $clcOllamaExistingRadio
        ${NSD_SetText} $clcOllamaPathText "$clcOllamaPath"
        ${NSD_SetText} $clcOllamaHelp "$(CLC_OLLAMA_FOUND)"
        EnableWindow $clcOllamaPathText 1
        EnableWindow $clcOllamaBrowseButton 1
      ${Else}
        ${NSD_Check} $clcOllamaAutoRadio
        ${NSD_SetText} $clcOllamaHelp "$(CLC_OLLAMA_MISSING)"
        EnableWindow $clcOllamaPathText 0
        EnableWindow $clcOllamaBrowseButton 0
      ${EndIf}

      nsDialogs::Show
    FunctionEnd

    Function clcOllamaPageLeave
      ${NSD_GetState} $clcOllamaAutoRadio $0
      ${If} $0 == 1
        StrCpy $clcOllamaMode "auto"
        ${NSD_GetText} $clcOllamaPathText $clcOllamaPath
        Return
      ${EndIf}

      StrCpy $clcOllamaMode "existing"
      ${NSD_GetText} $clcOllamaPathText $clcOllamaPath
      ${IfNot} ${FileExists} "$clcOllamaPath\ollama.exe"
        MessageBox MB_ICONEXCLAMATION|MB_OK "$(CLC_OLLAMA_INVALID)"
        Abort
      ${EndIf}
    FunctionEnd
    !endif

    Function clcInstallOllama
      !ifndef ONE_CLICK
      ${If} $clcOllamaMode == "existing"
        Return
      ${EndIf}
      ; Silent installs and updates skip the page, so an empty mode means the default: install
      ; Ollama automatically when it is not already present.
      ${If} $clcOllamaMode != "auto"
      ${AndIf} $clcOllamaMode != ""
        Return
      ${EndIf}
      !endif
      ; The page detected the standard locations already, but a permission change or a manual
      ; install can happen between the page and this section.
      Call clcDetectOllama
      ${If} $clcOllamaPath != ""
        Return
      ${EndIf}

      !ifmacrodef setInstallStatus
        !insertmacro setInstallStatus "$(CLC_OLLAMA_DOWNLOADING)"
      !endif
      DetailPrint "$(CLC_OLLAMA_DOWNLOADING)"
      Delete "$TEMP\OllamaSetup.exe"

      ; curl.exe ships with Windows 10 1803+ and downloads at line speed without showing a console.
      nsExec::ExecToStack '"$SYSDIR\curl.exe" -L --fail --silent --show-error --retry 5 --retry-delay 2 --connect-timeout 30 --max-time 900 -o "$TEMP\OllamaSetup.exe" "${CLC_OLLAMA_URL}"'
      Pop $0
      Pop $1

      ${If} $0 != 0
      ${OrIfNot} ${FileExists} "$TEMP\OllamaSetup.exe"
        ; Fall back to PowerShell with progress rendering disabled; Invoke-WebRequest's progress bar
        ; is what makes its large downloads crawl.
        Delete "$TEMP\OllamaSetup.exe"
        StrCpy $0 "powershell.exe -NoProfile -ExecutionPolicy Bypass -Command $\"$$ProgressPreference = 'SilentlyContinue'; [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; Invoke-WebRequest -UseBasicParsing -Uri '${CLC_OLLAMA_URL}' -OutFile '$TEMP\OllamaSetup.exe'$\""
        nsExec::ExecToStack "$0"
        Pop $0
        Pop $1
      ${EndIf}

      ; Reject an incomplete file or an HTML error page saved under the installer's name.
      ; FileFunc's GetSize only measures directory contents, so read the file length directly.
      ${If} ${FileExists} "$TEMP\OllamaSetup.exe"
        ClearErrors
        FileOpen $0 "$TEMP\OllamaSetup.exe" r
        ${If} $0 == ""
          Delete "$TEMP\OllamaSetup.exe"
        ${Else}
          FileSeek $0 0 END $1
          FileClose $0
          ${If} $1 < 1048576
            Delete "$TEMP\OllamaSetup.exe"
          ${EndIf}
        ${EndIf}
      ${EndIf}
      ${IfNot} ${FileExists} "$TEMP\OllamaSetup.exe"
        ${IfNot} ${Silent}
          MessageBox MB_ICONEXCLAMATION|MB_OK "$(CLC_OLLAMA_FAILED)"
        ${EndIf}
        Return
      ${EndIf}

      !ifmacrodef setInstallStatus
        !insertmacro setInstallStatus "$(CLC_OLLAMA_INSTALLING)"
      !endif
      DetailPrint "$(CLC_OLLAMA_INSTALLING)"
      ExecWait '"$TEMP\OllamaSetup.exe" /VERYSILENT /SUPPRESSMSGBOXES /NORESTART /SP-' $0
      Delete "$TEMP\OllamaSetup.exe"

      ${If} $0 != 0
        ${IfNot} ${Silent}
          MessageBox MB_ICONEXCLAMATION|MB_OK "$(CLC_OLLAMA_FAILED)"
        ${EndIf}
        Return
      ${EndIf}

      ; Start the server hidden so the catalog is ready on the app's first launch without opening the Ollama app window.
      Call clcDetectOllama
      ${If} $clcOllamaPath != ""
        ExecShell "open" '"$clcOllamaPath\ollama.exe"' 'serve' SW_HIDE
      ${EndIf}
    FunctionEnd
  !endif
!macroend

!macro customInit
  StrCpy $sharedInstallDir ""
  ${StdUtils.GetParentPath} $R0 $INSTDIR
  ${If} $INSTDIR == "$R0\${APP_FILENAME}"
    ${If} ${FileExists} "$INSTDIR\${APP_EXECUTABLE_FILENAME}"
      StrCpy $sharedInstallDir $INSTDIR
      ; The old uninstaller would delete every channel's files from the shared directory, so the
      ; install skips it and removes only this channel's files afterwards. The install writes the
      ; uninstall entry again for the new directory.
      DeleteRegValue SHELL_CONTEXT "${UNINSTALL_REGISTRY_KEY}" UninstallString
      !ifdef UNINSTALL_REGISTRY_KEY_2
        DeleteRegValue SHELL_CONTEXT "${UNINSTALL_REGISTRY_KEY_2}" UninstallString
      !endif
    ${EndIf}
    StrCpy $INSTDIR "$R0\${APP_ID}"
  ${EndIf}
!macroend

!macro customInstall
  ; Ollama is optional for CabelLocalCode, so a failed or skipped install never blocks this one.
  Call clcInstallOllama

  ; Chromium's sandbox needs read/execute access to the installed runtime files.
  ; https://github.com/electron/electron/issues/49143#issuecomment-3618354787
  nsExec::ExecToLog '"$SYSDIR\icacls.exe" "$INSTDIR" /grant "*S-1-15-2-2:(OI)(CI)(RX)"'
  Pop $0
  !insertmacro leaveSharedInstall
!macroend

; Removes this channel's files from the shared directory, and the directory with the files every
; channel shared once no other channel's uninstaller is left in it. A taskbar pin still starts the
; old executable, so it is pointed at the new one.
!macro leaveSharedInstall
  ${If} $sharedInstallDir != ""
    Delete "$sharedInstallDir\${APP_EXECUTABLE_FILENAME}"
    Delete "$sharedInstallDir\${UNINSTALL_FILENAME}"
    !insertmacro removeStagedUpdates $sharedInstallDir
    FindFirst $R0 $R1 "$sharedInstallDir\Uninstall *.exe"
    FindClose $R0
    ${If} $R1 == ""
      RMDir /r $sharedInstallDir
    ${EndIf}
    ${If} ${FileExists} "$QUICKLAUNCH\User Pinned\TaskBar\${SHORTCUT_NAME}.lnk"
      CreateShortCut "$QUICKLAUNCH\User Pinned\TaskBar\${SHORTCUT_NAME}.lnk" "$INSTDIR\${APP_EXECUTABLE_FILENAME}" "" "$INSTDIR\${APP_EXECUTABLE_FILENAME}" 0
      WinShell::SetLnkAUMI "$QUICKLAUNCH\User Pinned\TaskBar\${SHORTCUT_NAME}.lnk" "${APP_ID}"
    ${EndIf}
  ${EndIf}
!macroend

!macro customUnInstall
  ${IfNot} ${isUpdated}
    !insertmacro removeStagedUpdates $INSTDIR
  ${EndIf}
!macroend

; The stock check starts Windows PowerShell up to five times per installer and again in the old
; uninstaller, about 1.2 s each. This walks the process list in-process instead and keeps the stock
; behaviour: stop every process whose image lives under $INSTDIR. An update gives the quitting app
; 10 s to exit on its own; a manual install asks first, then stops it at once.
!macro customCheckAppRunning
  System::Call "kernel32::GetCurrentProcessId() i .R9"
  ; $R8 is the tick count after which processes still running are terminated.
  System::Call "kernel32::GetTickCount() i .R8"
  IntOp $R8 $R8 + 10000
  StrCpy $0 ""

  ${Do}
    System::Call "kernel32::GetTickCount() i .r1"
    IntOp $1 $1 - $R8
    StrCpy $R7 0
    System::Call "kernel32::CreateToolhelp32Snapshot(i 2, i 0) p .R0"
    ${If} $R0 <> -1
      ; PROCESSENTRY32W for the 32-bit installer: nine 4-byte fields, then WCHAR szExeFile[260].
      System::Alloc 556
      Pop $R1
      System::Call "*$R1(i 556)"
      System::Call "kernel32::Process32FirstW(p R0, p R1) i .R2"
      ${DoWhile} $R2 != 0
        System::Call "*$R1(i, i, i .R3)"
        ${If} $R3 != $R9
          System::Call "kernel32::OpenProcess(i 0x1000, i 0, i R3) p .R4"
          ${If} $R4 != 0
            System::Call "kernel32::QueryFullProcessImageNameW(p R4, i 0, w .R5, *i ${NSIS_MAX_STRLEN}) i .R6"
            System::Call "kernel32::CloseHandle(p R4)"
            ${If} $R6 != 0
              ; A channel leaving the shared directory stops its own app there, but not the others'.
              StrCpy $2 0
              !ifndef BUILD_UNINSTALLER
                ${If} $sharedInstallDir != ""
                ${AndIf} $R5 == "$sharedInstallDir\${APP_EXECUTABLE_FILENAME}"
                  StrCpy $2 1
                ${EndIf}
              !endif
              StrLen $R6 "$INSTDIR\"
              StrCpy $R5 $R5 $R6
              ${If} $R5 == "$INSTDIR\"
                StrCpy $2 1
              ${EndIf}
              ${If} $2 == 1
                IntOp $R7 $R7 + 1
                ${If} $1 >= 0
                  System::Call "kernel32::OpenProcess(i 1, i 0, i R3) p .R4"
                  ${If} $R4 != 0
                    System::Call "kernel32::TerminateProcess(p R4, i 1)"
                    System::Call "kernel32::CloseHandle(p R4)"
                  ${EndIf}
                ${EndIf}
              ${EndIf}
            ${EndIf}
          ${EndIf}
        ${EndIf}
        System::Call "kernel32::Process32NextW(p R0, p R1) i .R2"
      ${Loop}
      System::Free $R1
      System::Call "kernel32::CloseHandle(p R0)"
    ${EndIf}

    ${If} $R7 == 0
      ${ExitDo}
    ${EndIf}

    ${If} $0 == ""
      StrCpy $0 "running"
      ${IfNot} ${isUpdated}
        ${If} ${Cmd} `MessageBox MB_OKCANCEL|MB_ICONEXCLAMATION "$(appRunning)" /SD IDOK IDCANCEL`
          Quit
        ${EndIf}
        System::Call "kernel32::GetTickCount() i .R8"
      ${EndIf}
      DetailPrint "$(appClosing)"
      !ifmacrodef setInstallStatus
        !insertmacro setInstallStatus "$(appClosing)"
      !endif
    ${ElseIf} $1 >= 2000
      ${If} ${Cmd} `MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "$(appCannotBeClosed)" /SD IDCANCEL IDCANCEL`
        Quit
      ${EndIf}
      System::Call "kernel32::GetTickCount() i .R8"
    ${EndIf}

    !ifmacrodef advanceInstallProgress
      !insertmacro advanceInstallProgress 300 5400
    !endif
    Sleep 100
  ${Loop}
!macroend

; Staged updates. Once an update has downloaded, the running app starts its installer with --stage.
; That unpacks the app next to the install directory, as "<install dir>.update-<payload hash>",
; while the user keeps working. After the restart, the install renames that directory into place
; instead of decompressing 700 MB. Anything unexpected falls back to the normal extraction.
!macro removeStagedUpdates DIR
  RMDir /r "${DIR}.staging"
  ${StdUtils.GetParentPath} $R8 "${DIR}"
  FindFirst $R9 $R7 "${DIR}.update-*"
  ${DoWhile} $R7 != ""
    RMDir /r "$R8\$R7"
    FindNext $R9 $R7
  ${Loop}
  FindClose $R9
!macroend

!ifndef BUILD_UNINSTALLER
!ifdef APP_64 | APP_ARM64
  !ifdef APP_64 & APP_ARM64
    !error "Staged updates expect one architecture per installer"
  !endif
  !ifdef APP_ARM64
    !define STAGED_PACKAGE "${APP_ARM64}"
    !define STAGED_PACKAGE_HASH "${APP_ARM64_HASH}"
    !define STAGED_PACKAGE_SIZE "${APP_ARM64_UNPACKED_SIZE}"
  !else
    !define STAGED_PACKAGE "${APP_64}"
    !define STAGED_PACKAGE_HASH "${APP_64_HASH}"
    !define STAGED_PACKAGE_SIZE "${APP_64_UNPACKED_SIZE}"
  !endif

  ; Runs first in .onInit, before the single-instance check, and exits 0 only when this payload is staged.
  !macro preInit
    ${StdUtils.TestParameter} $R0 "stage"
    ${If} $R0 == "true"
      SetErrorLevel 2
      ReadRegStr $R1 HKCU "${INSTALL_REGISTRY_KEY}" InstallLocation
      ${If} $R1 != ""
      ${AndIf} ${FileExists} "$R1\${APP_EXECUTABLE_FILENAME}"
        ; Leave room for the staged copy and as much again, in MB.
        ${DriveSpace} "$R1" "/D=F /S=M" $R2
        IntOp $R3 ${STAGED_PACKAGE_SIZE} / 512
        ; Stage beside the directory the install will use, which customInit moves out of the shared one.
        ${StdUtils.GetParentPath} $R5 $R1
        ${If} $R1 == "$R5\${APP_FILENAME}"
          !insertmacro removeStagedUpdates $R1
          StrCpy $R1 "$R5\${APP_ID}"
        ${EndIf}
        StrCpy $R4 "${STAGED_PACKAGE_HASH}" 16
        ; The app stages its downloaded update again on every start until it installs. Staging renames the
        ; directory into place only once it is complete, so a copy of this payload is kept instead of unpacked again.
        ${If} ${FileExists} "$R1.update-$R4\${APP_EXECUTABLE_FILENAME}"
          SetErrorLevel 0
        ${ElseIf} $R2 > $R3
          !insertmacro removeStagedUpdates $R1
          InitPluginsDir
          ; Stored like the template's copy, so the installer keeps one copy of the payload.
          !ifdef COMPRESS
            SetCompress off
          !endif
          File /oname=$PLUGINSDIR\staged.7z "${STAGED_PACKAGE}"
          !ifdef COMPRESS
            SetCompress "${COMPRESS}"
          !endif
          ClearErrors
          SetOutPath "$R1.staging"
          ${IfNot} ${Errors}
            Nsis7z::Extract "$PLUGINSDIR\staged.7z"
            SetOutPath $PLUGINSDIR
            ClearErrors
            Rename "$R1.staging" "$R1.update-$R4"
            ${IfNot} ${Errors}
              SetErrorLevel 0
            ${EndIf}
          ${EndIf}
        ${EndIf}
      ${EndIf}
      Quit
    ${EndIf}
  !macroend

  ; Called by the patched app-builder-lib template in place of extraction. Sets $R0 to "installed"
  ; when it moved the staged app into the empty install directory.
  !macro customInstallStagedApp
    StrCpy $R0 ""
    StrCpy $R1 "${STAGED_PACKAGE_HASH}" 16
    ${If} ${FileExists} "$INSTDIR.update-$R1\${APP_EXECUTABLE_FILENAME}"
      !ifmacrodef setInstallStatus
        !insertmacro setInstallStatus "$(applyingStaged)"
      !endif
      SetOutPath $PLUGINSDIR
      ; Removes the directory only while it is empty, so the rename never mixes two versions.
      RMDir $INSTDIR
      ClearErrors
      Rename "$INSTDIR.update-$R1" $INSTDIR
      ${IfNot} ${Errors}
        StrCpy $R0 "installed"
        !ifmacrodef setInstallProgress
          !insertmacro setInstallProgress 22500
        !endif
      ${EndIf}
      SetOutPath $INSTDIR
    ${EndIf}
    !insertmacro removeStagedUpdates $INSTDIR
  !macroend
!endif
!endif
