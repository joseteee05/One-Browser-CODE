Unicode true
!include "MUI2.nsh"

Name "One Browser"
OutFile "${OUTPUT}"
InstallDir "$LOCALAPPDATA\Programs\One Browser"
InstallDirRegKey HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\OneBrowser" "InstallLocation"
RequestExecutionLevel user
SetCompressor /SOLID zlib
BrandingText "One Browser · iOne"
!define MUI_ICON "${ICON}"
!define MUI_UNICON "${ICON}"
!define MUI_WELCOMEFINISHPAGE_BITMAP "${WELCOME}"
!define MUI_HEADERIMAGE
!define MUI_HEADERIMAGE_RIGHT
!define MUI_HEADERIMAGE_BITMAP "${HEADER}"
!define MUI_WELCOMEPAGE_TITLE "Instala One Browser"
!define MUI_WELCOMEPAGE_TEXT "One Browser ${VERSION}$\r$\n$\r$\nElige dónde instalar el navegador. Al abrirlo por primera vez, podrás escoger el tema, el buscador y qué ver al iniciar.$\r$\n$\r$\nPulsa Siguiente para continuar."
!define MUI_FINISHPAGE_TITLE "One Browser está listo"
!define MUI_FINISHPAGE_TEXT "Abre el navegador para personalizar tu experiencia."
!define MUI_FINISHPAGE_RUN "$INSTDIR\One Browser.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Abrir One Browser"

!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Spanish"

Section "One Browser"
  SetOutPath "$INSTDIR"
  File /r "${STAGE}\*"
  WriteUninstaller "$INSTDIR\Desinstalar.exe"
  CreateShortcut "$SMPROGRAMS\One Browser.lnk" "$INSTDIR\One Browser.exe"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\OneBrowser" "DisplayName" "One Browser"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\OneBrowser" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\OneBrowser" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\OneBrowser" "Publisher" "iOne Spain Holding SL"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\OneBrowser" "UninstallString" '"$INSTDIR\Desinstalar.exe"'
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\OneBrowser" "DisplayIcon" "$INSTDIR\One Browser.exe"
  WriteRegStr HKCU "Software\Clients\StartMenuInternet\OneBrowser" "" "One Browser"
  WriteRegStr HKCU "Software\Clients\StartMenuInternet\OneBrowser\DefaultIcon" "" "$INSTDIR\One Browser.exe,0"
  WriteRegStr HKCU "Software\Clients\StartMenuInternet\OneBrowser\shell\open\command" "" '"$INSTDIR\One Browser.exe"'
  WriteRegStr HKCU "Software\Clients\StartMenuInternet\OneBrowser\Capabilities" "ApplicationName" "One Browser"
  WriteRegStr HKCU "Software\Clients\StartMenuInternet\OneBrowser\Capabilities" "ApplicationDescription" "Navegador web de iOne"
  WriteRegStr HKCU "Software\Clients\StartMenuInternet\OneBrowser\Capabilities\URLAssociations" "http" "OneBrowserURL"
  WriteRegStr HKCU "Software\Clients\StartMenuInternet\OneBrowser\Capabilities\URLAssociations" "https" "OneBrowserURL"
  WriteRegStr HKCU "Software\RegisteredApplications" "One Browser" "Software\Clients\StartMenuInternet\OneBrowser\Capabilities"
  WriteRegStr HKCU "Software\Classes\OneBrowserURL" "" "Enlace web de One Browser"
  WriteRegStr HKCU "Software\Classes\OneBrowserURL" "URL Protocol" ""
  WriteRegStr HKCU "Software\Classes\OneBrowserURL\DefaultIcon" "" "$INSTDIR\One Browser.exe,0"
  WriteRegStr HKCU "Software\Classes\OneBrowserURL\shell\open\command" "" '"$INSTDIR\One Browser.exe" "%1"'
SectionEnd

Section "Uninstall"
  Delete "$SMPROGRAMS\One Browser.lnk"
  DeleteRegKey HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\OneBrowser"
  DeleteRegKey HKCU "Software\Clients\StartMenuInternet\OneBrowser"
  DeleteRegValue HKCU "Software\RegisteredApplications" "One Browser"
  DeleteRegKey HKCU "Software\Classes\OneBrowserURL"
  !include "${REMOVE_ITEMS}"
  Delete "$INSTDIR\Desinstalar.exe"
  RMDir "$INSTDIR"
SectionEnd
