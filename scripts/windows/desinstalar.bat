@echo off
rem Quita el programa de respaldo. Los documentos NO se borran.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0desinstalar.ps1"
pause
