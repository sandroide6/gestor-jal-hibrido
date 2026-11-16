@echo off
rem Verifica la copia manual en un disco externo. Uso: verificar_disco_externo.bat E:\GestorJAL
powershell -NoProfile -ExecutionPolicy Bypass -File "%LOCALAPPDATA%\GestorJAL\agente\ejecutar.ps1" -VerificarExterno "%~1"
pause
