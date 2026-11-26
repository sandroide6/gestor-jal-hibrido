@echo off
rem Apaga en orden el servidor y la base de datos del Gestor JAL.
cd /d "%~dp0"
"%~dp0node\node.exe" "%~dp0lanzador\iniciar.mjs" --detener
timeout /t 3 >nul
