@echo off
rem Instala LibreOffice para que el Gestor JAL haga los PDF con el diseño oficial.
rem Si no hay internet, ponga el instalador oficial (LibreOffice_..._Win_x86-64.msi)
rem en Descargas o en el Escritorio y vuelva a abrir este acceso.
chcp 65001 >nul
cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0instalar-libreoffice.ps1" -App "%~dp0." -Junto "%USERPROFILE%\Downloads"
echo.
echo Si el Gestor estaba encendido, apaguelo y vuelva a abrirlo para usar LibreOffice.
pause
