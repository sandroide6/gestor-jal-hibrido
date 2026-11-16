# Instala (o actualiza) el programa de respaldo de Gestor JAL en este equipo Windows.
#
#   powershell -ExecutionPolicy Bypass -File instalar.ps1 -GestorUrl https://gestor-jal.pages.dev
#   (opcional) -Carpeta "D:\GestorJAL"   -NuevaCredencial
#
# Qué hace:
#   - Copia el programa a %LOCALAPPDATA%\GestorJAL\agente (solo para este usuario).
#   - Pide la credencial del equipo (se crea en Configuración > Copias de seguridad) y la
#     guarda cifrada con DPAPI de Windows: solo este usuario en este equipo puede leerla.
#   - Registra la tarea programada "GestorJAL-Respaldo": al iniciar sesión y cada 5 minutos,
#     en segundo plano, sin abrir el navegador y sin ejecuciones simultáneas.
# Volver a ejecutarlo ACTUALIZA el programa y conserva la credencial y los documentos.
# No abre puertos: el programa solo hace conexiones salientes HTTPS.
param(
  [Parameter(Mandatory = $true)][string]$GestorUrl,
  [string]$Carpeta = (Join-Path ([Environment]::GetFolderPath('MyDocuments')) 'GestorJAL'),
  [switch]$NuevaCredencial
)
$ErrorActionPreference = 'Stop'
$Tarea = 'GestorJAL-Respaldo'
$Origen = Split-Path -Parent $MyInvocation.MyCommand.Path
$Destino = Join-Path $env:LOCALAPPDATA 'GestorJAL\agente'

# Node 18.15 o superior
$node = Get-Command node -ErrorAction SilentlyContinue
if (-not $node) { throw 'Falta Node.js (18.15 o superior). Instálelo desde https://nodejs.org y vuelva a ejecutar este instalador.' }
$v = [version]((& node -v).TrimStart('v'))
if ($v -lt [version]'18.15.0') { throw "Node.js $v es muy antiguo; se necesita 18.15 o superior." }
if ($GestorUrl -notmatch '^https://') { throw 'La dirección debe empezar por https://' }

New-Item -ItemType Directory -Force -Path $Destino | Out-Null
New-Item -ItemType Directory -Force -Path $Carpeta | Out-Null
Copy-Item (Join-Path $Origen '..\agente_respaldo_local.js') $Destino -Force
foreach ($f in 'ejecutar.ps1', 'desinstalar.ps1', 'desinstalar.bat', 'verificar_disco_externo.bat') { Copy-Item (Join-Path $Origen $f) $Destino -Force }
@{ GESTOR_URL = $GestorUrl.TrimEnd('/'); LOCAL_DOC_OUTPUT_PATH = (Resolve-Path $Carpeta).Path } |
  ConvertTo-Json | Set-Content -Encoding UTF8 (Join-Path $Destino 'config.json')

# Credencial: cifrada con DPAPI (usuario actual). Nunca la contraseña del administrador.
$Cred = Join-Path $Destino 'credencial.dpapi'
if ($NuevaCredencial -or -not (Test-Path $Cred)) {
  $sec = Read-Host -AsSecureString 'Pegue la credencial del equipo (no se muestra)'
  if ($sec.Length -lt 32) { throw 'La credencial es demasiado corta.' }
  ConvertFrom-SecureString $sec | Set-Content -Encoding ASCII $Cred
}
# Solo este usuario puede leer la carpeta del programa
& icacls $Destino /inheritance:r /grant:r "$($env:USERNAME):(OI)(CI)F" "SYSTEM:(OI)(CI)F" | Out-Null

$usuario = "$env:USERDOMAIN\$env:USERNAME"
$accion = New-ScheduledTaskAction -Execute 'powershell.exe' `
  -Argument "-NoProfile -NonInteractive -WindowStyle Hidden -ExecutionPolicy Bypass -File `"$Destino\ejecutar.ps1`""
$alIniciar = New-ScheduledTaskTrigger -AtLogOn -User $usuario
$cada5 = New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(1) -RepetitionInterval (New-TimeSpan -Minutes 5)
$ajustes = New-ScheduledTaskSettingsSet -MultipleInstances IgnoreNew -StartWhenAvailable `
  -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -ExecutionTimeLimit (New-TimeSpan -Hours 2)
$quien = New-ScheduledTaskPrincipal -UserId $usuario -LogonType Interactive -RunLevel Limited
Register-ScheduledTask -TaskName $Tarea -Action $accion -Trigger $alIniciar, $cada5 -Settings $ajustes -Principal $quien -Force | Out-Null
Start-ScheduledTask -TaskName $Tarea

Write-Host "Listo. Los documentos se guardan en: $Carpeta"
Write-Host "Registro del programa: $Destino\registro.log"
Write-Host "La tarea '$Tarea' corre al iniciar sesión y cada 5 minutos."
