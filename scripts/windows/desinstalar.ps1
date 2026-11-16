# Quita el programa de respaldo de este equipo: la tarea programada, el programa y la
# credencial. NO borra los documentos respaldados (quedan en su carpeta).
# Recuerde revocar también la credencial en Configuración > Copias de seguridad.
$ErrorActionPreference = 'Stop'
$Destino = Join-Path $env:LOCALAPPDATA 'GestorJAL\agente'
$carpeta = $null
if (Test-Path (Join-Path $Destino 'config.json')) { $carpeta = (Get-Content -Raw (Join-Path $Destino 'config.json') | ConvertFrom-Json).LOCAL_DOC_OUTPUT_PATH }
Unregister-ScheduledTask -TaskName 'GestorJAL-Respaldo' -Confirm:$false -ErrorAction SilentlyContinue
if (Test-Path $Destino) { Remove-Item $Destino -Recurse -Force }
Write-Host 'Programa de respaldo desinstalado.'
if ($carpeta) { Write-Host "Los documentos siguen en: $carpeta" }
