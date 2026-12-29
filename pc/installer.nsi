; Installatieprogramma voor de pc-versie. Voor de gebruiker zelf, dus zonder beheerderswachtwoord.
Unicode true
!include "MUI2.nsh"
!include "x64.nsh"
!define NAME "Sneaky Peek"
!define KEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\SneakyPeekApp"
Name "${NAME}"
OutFile "${OUT}"
RequestExecutionLevel user
InstallDir "$LOCALAPPDATA\Programs\SneakyPeek"
SetCompressor /SOLID lzma
ManifestDPIAware true
VIProductVersion "${VERSION}.0"
VIAddVersionKey "ProductName" "${NAME}"
VIAddVersionKey "FileDescription" "${NAME}"
VIAddVersionKey "FileVersion" "${VERSION}"
VIAddVersionKey "LegalCopyright" "MIT"
!define MUI_ICON "icon.ico"
!define MUI_UNICON "icon.ico"
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_RUN "$INSTDIR\SneakyPeek.exe"
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"
!insertmacro MUI_LANGUAGE "Dutch"

!macro SLUIT
  nsExec::Exec 'taskkill /IM "SneakyPeek.exe"'
  Pop $0
  ${If} $0 == 0
    Sleep 4000
    nsExec::Exec 'taskkill /F /T /IM "SneakyPeek.exe"'
    Pop $0
    Sleep 500
  ${EndIf}
!macroend

Function .onInit
  ${IfNot} ${RunningX64}
    MessageBox MB_ICONSTOP "Sneaky Peek needs 64-bit Windows 10 or 11."
    Abort
  ${EndIf}
FunctionEnd

Section
  !insertmacro SLUIT
  RMDir /r "$INSTDIR\resources"
  SetOutPath "$INSTDIR"
  File /r "${SRC}/*.*"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  CreateShortcut "$SMPROGRAMS\SneakyPeek.lnk" "$INSTDIR\SneakyPeek.exe"
  CreateShortcut "$DESKTOP\SneakyPeek.lnk" "$INSTDIR\SneakyPeek.exe"
  WriteRegStr HKCU "${KEY}" "DisplayName" "${NAME}"
  WriteRegStr HKCU "${KEY}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${KEY}" "DisplayIcon" "$INSTDIR\SneakyPeek.exe"
  WriteRegStr HKCU "${KEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${KEY}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegDWORD HKCU "${KEY}" "NoModify" 1
  WriteRegDWORD HKCU "${KEY}" "NoRepair" 1
SectionEnd

; Bijgewerkt vanuit de app zelf (/S): daarna de app weer openen, ook als het niet lukte
Function .onInstSuccess
  ${If} ${Silent}
    Exec '"$INSTDIR\SneakyPeek.exe"'
  ${EndIf}
FunctionEnd
Function .onInstFailed
  ${If} ${Silent}
    Exec '"$INSTDIR\SneakyPeek.exe"'
  ${EndIf}
FunctionEnd

Section "Uninstall"
  !insertmacro SLUIT
  Delete "$SMPROGRAMS\SneakyPeek.lnk"
  Delete "$DESKTOP\SneakyPeek.lnk"
  RMDir /r "$INSTDIR"
  DeleteRegKey HKCU "${KEY}"
SectionEnd
