@echo off
rem Enciende la base de datos y el servidor del Gestor JAL en este computador.
rem No cierre esta ventana mientras usen el Gestor.
title Gestor JAL (version local) - no cierre esta ventana
cd /d "%~dp0"
"%~dp0node\node.exe" "%~dp0lanzador\iniciar.mjs" %*
if errorlevel 1 (
  echo.
  echo Algo fallo. Revise la carpeta de registros: %LOCALAPPDATA%\GestorJAL\registros
  pause
)
