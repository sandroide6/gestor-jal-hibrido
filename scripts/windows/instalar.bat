@echo off
rem Instala o actualiza el programa de respaldo. Uso: instalar.bat https://direccion-del-gestor
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0instalar.ps1" -GestorUrl %1
pause
