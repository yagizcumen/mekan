Unicode true
!include MUI2.nsh
!include LogicLib.nsh
Name "Mekan"
OutFile "${OUT}"
InstallDir "$LOCALAPPDATA\Programs\Mekan"
RequestExecutionLevel user
SetCompressor /SOLID lzma
!define MUI_ICON "icon.ico"
!define MUI_FINISHPAGE_RUN "$INSTDIR\Mekan.exe"
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Turkish"
!define UK "Software\Microsoft\Windows\CurrentVersion\Uninstall\Mekan"
Section
  ${If} ${Silent}
    Sleep 2500 ; uygulama kendini kapatsın
  ${EndIf}
  nsExec::Exec 'taskkill /IM Mekan.exe /F'
  Sleep 800
  SetOutPath "$INSTDIR"
  File /r "${SRC}/*.*"
  WriteUninstaller "$INSTDIR\Kaldir.exe"
  CreateShortcut "$SMPROGRAMS\Mekan.lnk" "$INSTDIR\Mekan.exe"
  CreateShortcut "$DESKTOP\Mekan.lnk" "$INSTDIR\Mekan.exe"
  WriteRegStr HKCU "${UK}" "DisplayName" "Mekan"
  WriteRegStr HKCU "${UK}" "DisplayIcon" "$INSTDIR\Mekan.exe"
  WriteRegStr HKCU "${UK}" "DisplayVersion" "${SURUM}"
  WriteRegStr HKCU "${UK}" "UninstallString" '"$INSTDIR\Kaldir.exe"'
  ${If} ${Silent}
    Exec '"$INSTDIR\Mekan.exe"'
  ${EndIf}
SectionEnd
Section "Uninstall"
  nsExec::Exec 'taskkill /IM Mekan.exe /F'
  Delete "$SMPROGRAMS\Mekan.lnk"
  Delete "$DESKTOP\Mekan.lnk"
  RMDir /r "$INSTDIR"
  DeleteRegKey HKCU "${UK}"
SectionEnd
