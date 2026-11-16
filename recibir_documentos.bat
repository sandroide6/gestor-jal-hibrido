@echo off
title Gestor JAL - Respaldo local de documentos
cd /d "%~dp0"

:: ============================================================
::  Guarda en este PC una copia verificada de cada documento
::  emitido. El agente llama al servidor (no abre puertos).
::  Si el PC estuvo apagado, al encenderlo retoma lo pendiente.
::  GESTOR_URL: direccion de la app (por ejemplo la de Cloudflare)
::  LOCAL_AGENT_TOKEN: el mismo valor configurado en Render.
::  Mejor definirlas como variables de entorno del usuario
::  que escribirlas aqui.
:: ============================================================
if "%GESTOR_URL%"=="" set GESTOR_URL=https://gestor-jal.pages.dev
if "%LOCAL_DOC_OUTPUT_PATH%"=="" set LOCAL_DOC_OUTPUT_PATH=%~dp0documentos_locales

echo.
echo  Guardando en: %LOCAL_DOC_OUTPUT_PATH%
echo  Deja esta ventana abierta (o programa este archivo al iniciar sesion).
echo.

node scripts\agente_respaldo_local.js
pause
