; Instalador de la versión local del Gestor JAL.
; Lo arma deploy/windows-local/construir.sh con makensis; el .exe no se edita a mano.
;
; - Se instala para el usuario actual, sin pedir permisos de administrador
;   (PostgreSQL no arranca como administrador de Windows).
; - Programa en %LOCALAPPDATA%\Programs\GestorJAL; datos en %LOCALAPPDATA%\GestorJAL.
; - LibreOffice (para los PDF con el diseño oficial) se toma del instalador oficial que
;   esté junto a este .exe, o se descarga; ver instalar-libreoffice.ps1.
; - Desinstalar borra el programa y CONSERVA los datos, salvo que se pida lo contrario.
Unicode true
SetCompressor /SOLID lzma
RequestExecutionLevel user
ManifestDPIAware true

!include "MUI2.nsh"

!ifndef VERSION
  !define VERSION "0.0.0"
!endif
!define AUTOR "Santiago Andrés Echeverri"
!define NOMBRE "Gestor JAL (versión local)"
!define CLAVE_DESINSTALAR "Software\Microsoft\Windows\CurrentVersion\Uninstall\GestorJAL-Local"
!define LANZAR '"$SYSDIR\wscript.exe"'

Name "Gestor JAL"
Caption "Instalar el Gestor JAL ${VERSION}"
OutFile "${SALIDA}"
InstallDir "$LOCALAPPDATA\Programs\GestorJAL"
InstallDirRegKey HKCU "Software\GestorJAL-Local" "Carpeta"
BrandingText "Gestor JAL ${VERSION}  ·  Desarrollado por ${AUTOR}"
ShowInstDetails show

; Propiedades del .exe (clic derecho > Propiedades > Detalles)
VIProductVersion "${VERSION}.0"
VIFileVersion "${VERSION}.0"
VIAddVersionKey /LANG=1034 "ProductName" "${NOMBRE}"
VIAddVersionKey /LANG=1034 "ProductVersion" "${VERSION}"
VIAddVersionKey /LANG=1034 "FileVersion" "${VERSION}"
VIAddVersionKey /LANG=1034 "FileDescription" "Instalador del Gestor JAL (versión local)"
VIAddVersionKey /LANG=1034 "CompanyName" "${AUTOR}"
VIAddVersionKey /LANG=1034 "LegalCopyright" "© 2026 ${AUTOR}"
VIAddVersionKey /LANG=1034 "Comments" "Desarrollado por ${AUTOR}"

; Diseño: colores y emblema del Gestor
!define MUI_ICON "${ICONO}"
!define MUI_UNICON "${ICONO}"
!define MUI_WELCOMEFINISHPAGE_BITMAP "${IMAGENES}\bienvenida.bmp"
!define MUI_UNWELCOMEFINISHPAGE_BITMAP "${IMAGENES}\bienvenida.bmp"
!define MUI_HEADERIMAGE
!define MUI_HEADERIMAGE_RIGHT
!define MUI_HEADERIMAGE_BITMAP "${IMAGENES}\cabecera.bmp"
!define MUI_HEADERIMAGE_UNBITMAP "${IMAGENES}\cabecera.bmp"
!define MUI_BGCOLOR "FFFFFF"
!define MUI_TEXTCOLOR "222A27"
!define MUI_ABORTWARNING
!define MUI_ABORTWARNING_TEXT "¿Seguro que quiere cancelar la instalación del Gestor JAL?"

!define MUI_WELCOMEPAGE_TITLE "Bienvenido al Gestor JAL"
!define MUI_WELCOMEPAGE_TEXT "Este asistente instala el Gestor JAL en este computador para usarlo sin internet.$\r$\n$\r$\nAl abrirlo se encienden solos la base de datos y el servidor, y el Gestor se usa desde el navegador. Los demás equipos de la oficina pueden entrar por la red local.$\r$\n$\r$\nIncluye copias de seguridad automáticas, copia a memoria USB y recuperación de copias.$\r$\n$\r$\nNo necesita permisos de administrador.$\r$\n$\r$\nDesarrollado por ${AUTOR}."
!define MUI_COMPONENTSPAGE_SMALLDESC
!define MUI_FINISHPAGE_TITLE "El Gestor JAL quedó instalado"
!define MUI_FINISHPAGE_TEXT "En el Escritorio y en el menú Inicio está el acceso «Gestor JAL».$\r$\n$\r$\nLa primera vez se crea la base de datos (tarda un minuto) y se abre una página con la clave del administrador.$\r$\n$\r$\nPara copias de seguridad, memoria USB y apagar el Gestor, use «Centro de control del Gestor JAL» en el menú Inicio."
!define MUI_FINISHPAGE_RUN
!define MUI_FINISHPAGE_RUN_TEXT "Abrir el Gestor JAL ahora"
!define MUI_FINISHPAGE_RUN_FUNCTION AbrirAhora
!define MUI_FINISHPAGE_SHOWREADME "$INSTDIR\LEEME.txt"
!define MUI_FINISHPAGE_SHOWREADME_TEXT "Ver instrucciones"
!define MUI_FINISHPAGE_SHOWREADME_NOTCHECKED
!define MUI_FINISHPAGE_NOREBOOTSUPPORT

!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_COMPONENTS
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_WELCOME
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Spanish"

Section "Gestor JAL" SecPrograma
  SectionIn RO
  ; Si hay una versión encendida, se apaga en orden antes de reemplazar archivos
  IfFileExists "$INSTDIR\lanzador\iniciar.mjs" 0 +3
    DetailPrint "Apagando la versión anterior…"
    nsExec::Exec '"$INSTDIR\node\node.exe" "$INSTDIR\lanzador\iniciar.mjs" --detener'

  ; Al instalar encima se borran las carpetas del programa (no los datos, que están en
  ; %LOCALAPPDATA%\GestorJAL, ni LibreOffice): así no quedan archivos de la versión anterior.
  ; Antes de tocar la base, el lanzador hace una copia obligatoria al encender.
  ; Solo si la carpeta elegida ya es una instalación del Gestor (tiene su lanzador).
  IfFileExists "$INSTDIR\lanzador\iniciar.mjs" 0 limpio
    RMDir /r "$INSTDIR\backend"
    RMDir /r "$INSTDIR\frontend"
    RMDir /r "$INSTDIR\lanzador"
    RMDir /r "$INSTDIR\node"
  limpio:

  SetOutPath "$INSTDIR"
  File /r "${APP_DIR}\*.*"
  File "/oname=gestor.ico" "${ICONO}"

  CreateDirectory "$SMPROGRAMS\Gestor JAL"
  CreateShortcut "$SMPROGRAMS\Gestor JAL\Gestor JAL.lnk" ${LANZAR} '"$INSTDIR\Gestor JAL.vbs"' "$INSTDIR\gestor.ico" 0 SW_SHOWNORMAL "" "Abre el Gestor JAL (lo enciende si hace falta)"
  CreateShortcut "$SMPROGRAMS\Gestor JAL\Centro de control del Gestor JAL.lnk" ${LANZAR} '"$INSTDIR\Gestor JAL.vbs" --panel' "$INSTDIR\gestor.ico" 0 SW_SHOWNORMAL "" "Copias de seguridad, memoria USB, recuperar y apagar"
  CreateShortcut "$SMPROGRAMS\Gestor JAL\Apagar Gestor JAL.lnk" "$INSTDIR\Detener Gestor JAL.cmd" "" "$INSTDIR\gestor.ico" 0 SW_SHOWMINIMIZED
  CreateShortcut "$SMPROGRAMS\Gestor JAL\Instalar LibreOffice (PDF con diseño).lnk" "$INSTDIR\Instalar LibreOffice.cmd" "" "$INSTDIR\gestor.ico" 0
  CreateShortcut "$SMPROGRAMS\Gestor JAL\Carpeta de datos y respaldos.lnk" "$LOCALAPPDATA\GestorJAL"
  CreateShortcut "$SMPROGRAMS\Gestor JAL\Desinstalar.lnk" "$INSTDIR\Desinstalar.exe"
  CreateShortcut "$DESKTOP\Gestor JAL.lnk" ${LANZAR} '"$INSTDIR\Gestor JAL.vbs"' "$INSTDIR\gestor.ico" 0 SW_SHOWNORMAL "" "Abre el Gestor JAL (lo enciende si hace falta)"

  WriteRegStr HKCU "Software\GestorJAL-Local" "Carpeta" "$INSTDIR"
  WriteUninstaller "$INSTDIR\Desinstalar.exe"
  WriteRegStr HKCU "${CLAVE_DESINSTALAR}" "DisplayName" "${NOMBRE}"
  WriteRegStr HKCU "${CLAVE_DESINSTALAR}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${CLAVE_DESINSTALAR}" "Publisher" "${AUTOR}"
  WriteRegStr HKCU "${CLAVE_DESINSTALAR}" "Comments" "Desarrollado por ${AUTOR}"
  WriteRegStr HKCU "${CLAVE_DESINSTALAR}" "DisplayIcon" "$INSTDIR\gestor.ico"
  WriteRegStr HKCU "${CLAVE_DESINSTALAR}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${CLAVE_DESINSTALAR}" "UninstallString" '"$INSTDIR\Desinstalar.exe"'
  WriteRegDWORD HKCU "${CLAVE_DESINSTALAR}" "NoModify" 1
  WriteRegDWORD HKCU "${CLAVE_DESINSTALAR}" "NoRepair" 1
SectionEnd

Section "LibreOffice (PDF con el diseño oficial)" SecLibreOffice
  ; Usa el instalador oficial que esté junto a este .exe (memoria USB) o lo descarga.
  ; Si no se puede, el Gestor igual funciona y avisa al terminar.
  DetailPrint "Preparando LibreOffice (puede tardar varios minutos)…"
  nsExec::ExecToLog 'powershell.exe -NoProfile -NonInteractive -ExecutionPolicy Bypass -File "$INSTDIR\instalar-libreoffice.ps1" -App "$INSTDIR" -Junto "$EXEDIR"'
  Pop $0
  StrCmp $0 "0" +2
    DetailPrint "LibreOffice no quedó listo (código $0). Se puede instalar después desde el menú Inicio."
SectionEnd

Section /o "Encender al iniciar Windows" SecInicio
  ; Sin abrir el navegador: queda listo para que los demás equipos entren
  CreateShortcut "$SMSTARTUP\Gestor JAL.lnk" ${LANZAR} '"$INSTDIR\Gestor JAL.vbs" --sin-navegador' "$INSTDIR\gestor.ico" 0
SectionEnd

!insertmacro MUI_FUNCTION_DESCRIPTION_BEGIN
  !insertmacro MUI_DESCRIPTION_TEXT ${SecPrograma} "El servidor, la base de datos portátil, la página del Gestor y el centro de control (obligatorio)."
  !insertmacro MUI_DESCRIPTION_TEXT ${SecLibreOffice} "Para que los PDF salgan con el diseño de la plantilla. Usa el instalador oficial de LibreOffice si está junto a este programa; si no, lo descarga (unos 350 MB)."
  !insertmacro MUI_DESCRIPTION_TEXT ${SecInicio} "Al prender el computador el Gestor se enciende solo, sin abrir ventanas. Útil si otros equipos entran por la red."
!insertmacro MUI_FUNCTION_DESCRIPTION_END

Function .onInstSuccess
  IfFileExists "$INSTDIR\libreoffice\ruta.txt" listo 0
  IfFileExists "$PROGRAMFILES64\LibreOffice\program\soffice.exe" listo 0
  IfFileExists "$PROGRAMFILES\LibreOffice\program\soffice.exe" listo 0
    MessageBox MB_OK|MB_ICONINFORMATION "LibreOffice no quedó instalado.$\r$\n$\r$\nEl Gestor funciona igual, pero los PDF salen en un formato simple, sin el diseño de la plantilla.$\r$\n$\r$\nPara instalarlo después: menú Inicio > Gestor JAL > «Instalar LibreOffice (PDF con diseño)». Si no hay internet, copie el instalador oficial de LibreOffice (archivo .msi) junto al instalador del Gestor o en Descargas."
  listo:
FunctionEnd

Function AbrirAhora
  Exec '${LANZAR} "$INSTDIR\Gestor JAL.vbs"'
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
