; Instalador de la versión local del Gestor JAL (PROTOTIPO).
; Lo arma deploy/windows-local/construir.sh con makensis; no se edita a mano el .exe.
;
; - Se instala para el usuario actual, sin pedir permisos de administrador
;   (PostgreSQL no arranca como administrador de Windows).
; - Programa en %LOCALAPPDATA%\Programs\GestorJAL; datos en %LOCALAPPDATA%\GestorJAL.
; - Desinstalar borra el programa y CONSERVA los datos, salvo que se pida lo contrario.
Unicode true
SetCompressor /SOLID lzma
RequestExecutionLevel user

!include "MUI2.nsh"

!ifndef VERSION
  !define VERSION "0.0.0"
!endif
!define NOMBRE "Gestor JAL (versión local, prototipo)"
!define CLAVE_DESINSTALAR "Software\Microsoft\Windows\CurrentVersion\Uninstall\GestorJAL-Local"

Name "${NOMBRE}"
OutFile "${SALIDA}"
InstallDir "$LOCALAPPDATA\Programs\GestorJAL"
InstallDirRegKey HKCU "Software\GestorJAL-Local" "Carpeta"
BrandingText "Gestor JAL ${VERSION}"

!define MUI_ICON "${ICONO}"
!define MUI_UNICON "${ICONO}"
!define MUI_ABORTWARNING
!define MUI_WELCOMEPAGE_TITLE "Gestor JAL en este computador"
!define MUI_WELCOMEPAGE_TEXT "Este programa instala el Gestor JAL para usarlo sin internet.$\r$\n$\r$\nAl abrirlo se encienden la base de datos y el servidor en este equipo, y el Gestor se usa desde el navegador en http://localhost:3001.$\r$\n$\r$\nEs un PROTOTIPO para pruebas: no lo use todavía con datos reales de la comunidad.$\r$\n$\r$\nNo necesita permisos de administrador."
!define MUI_FINISHPAGE_RUN
!define MUI_FINISHPAGE_RUN_TEXT "Abrir el Gestor JAL ahora"
!define MUI_FINISHPAGE_RUN_FUNCTION AbrirAhora
!define MUI_FINISHPAGE_SHOWREADME "$INSTDIR\LEEME.txt"
!define MUI_FINISHPAGE_SHOWREADME_TEXT "Ver instrucciones"
!define MUI_FINISHPAGE_SHOWREADME_NOTCHECKED

!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_COMPONENTS
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Spanish"

Section "Gestor JAL" SecPrograma
  SectionIn RO
  ; Si hay una versión encendida, se apaga antes de reemplazar archivos
  IfFileExists "$INSTDIR\lanzador\iniciar.mjs" 0 +2
    nsExec::Exec '"$INSTDIR\node\node.exe" "$INSTDIR\lanzador\iniciar.mjs" --detener'

  SetOutPath "$INSTDIR"
  File /r "${APP_DIR}\*.*"
  File "/oname=gestor.ico" "${ICONO}"

  CreateDirectory "$SMPROGRAMS\Gestor JAL"
  CreateShortcut "$SMPROGRAMS\Gestor JAL\Gestor JAL.lnk" "$INSTDIR\Iniciar Gestor JAL.cmd" "" "$INSTDIR\gestor.ico" 0 SW_SHOWMINIMIZED
  CreateShortcut "$SMPROGRAMS\Gestor JAL\Detener Gestor JAL.lnk" "$INSTDIR\Detener Gestor JAL.cmd" "" "$INSTDIR\gestor.ico" 0 SW_SHOWMINIMIZED
  CreateShortcut "$SMPROGRAMS\Gestor JAL\Carpeta de datos y respaldos.lnk" "$LOCALAPPDATA\GestorJAL"
  CreateShortcut "$SMPROGRAMS\Gestor JAL\Desinstalar.lnk" "$INSTDIR\Desinstalar.exe"
  CreateShortcut "$DESKTOP\Gestor JAL.lnk" "$INSTDIR\Iniciar Gestor JAL.cmd" "" "$INSTDIR\gestor.ico" 0 SW_SHOWMINIMIZED

  WriteRegStr HKCU "Software\GestorJAL-Local" "Carpeta" "$INSTDIR"
  WriteUninstaller "$INSTDIR\Desinstalar.exe"
  WriteRegStr HKCU "${CLAVE_DESINSTALAR}" "DisplayName" "${NOMBRE}"
  WriteRegStr HKCU "${CLAVE_DESINSTALAR}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${CLAVE_DESINSTALAR}" "DisplayIcon" "$INSTDIR\gestor.ico"
  WriteRegStr HKCU "${CLAVE_DESINSTALAR}" "UninstallString" '"$INSTDIR\Desinstalar.exe"'
  WriteRegDWORD HKCU "${CLAVE_DESINSTALAR}" "NoModify" 1
  WriteRegDWORD HKCU "${CLAVE_DESINSTALAR}" "NoRepair" 1
SectionEnd

Section "Encender al iniciar Windows" SecInicio
  ; Minimizado y sin abrir el navegador: queda listo para que los demás entren
  CreateShortcut "$SMSTARTUP\Gestor JAL.lnk" "$INSTDIR\Iniciar Gestor JAL.cmd" "--sin-navegador" "$INSTDIR\gestor.ico" 0 SW_SHOWMINIMIZED
SectionEnd

!insertmacro MUI_FUNCTION_DESCRIPTION_BEGIN
  !insertmacro MUI_DESCRIPTION_TEXT ${SecPrograma} "El servidor, la base de datos portátil y la página del Gestor (obligatorio)."
  !insertmacro MUI_DESCRIPTION_TEXT ${SecInicio} "Al prender el computador, el Gestor se enciende solo, minimizado."
!insertmacro MUI_FUNCTION_DESCRIPTION_END

Function .onInstSuccess
  ; LibreOffice no viene incluido: sin él los PDF salen en formato simple
  IfFileExists "$PROGRAMFILES64\LibreOffice\program\soffice.exe" listo 0
  IfFileExists "$PROGRAMFILES\LibreOffice\program\soffice.exe" listo 0
    MessageBox MB_YESNO|MB_ICONINFORMATION "Falta LibreOffice (gratuito).$\r$\n$\r$\nSin LibreOffice el Gestor funciona, pero los PDF salen en un formato simple, sin el diseño de la plantilla.$\r$\n$\r$\n¿Abrir la página de descarga de LibreOffice?" IDNO listo
    ExecShell "open" "https://es.libreoffice.org/descarga/"
  listo:
FunctionEnd

Function AbrirAhora
  ExecShell "open" "$INSTDIR\Iniciar Gestor JAL.cmd" "" SW_SHOWMINIMIZED
FunctionEnd

Section "Uninstall"
  nsExec::Exec '"$INSTDIR\node\node.exe" "$INSTDIR\lanzador\iniciar.mjs" --detener'
  Delete "$SMSTARTUP\Gestor JAL.lnk"
  Delete "$DESKTOP\Gestor JAL.lnk"
  RMDir /r "$SMPROGRAMS\Gestor JAL"
  RMDir /r "$INSTDIR"
  DeleteRegKey HKCU "${CLAVE_DESINSTALAR}"
  DeleteRegKey HKCU "Software\GestorJAL-Local"
  MessageBox MB_YESNO|MB_ICONEXCLAMATION|MB_DEFBUTTON2 "¿Borrar también la base de datos, los documentos y los respaldos de este equipo?$\r$\n$\r$\nCarpeta: $LOCALAPPDATA\GestorJAL$\r$\n$\r$\nEsto no se puede deshacer. Si duda, responda No." IDNO conservar
    RMDir /r "$LOCALAPPDATA\GestorJAL"
  conservar:
SectionEnd
