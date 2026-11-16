# Lo ejecuta la tarea programada. Descifra la credencial (DPAPI), corre un ciclo del
# programa y termina. Con -VerificarExterno <carpeta> verifica la copia en un disco externo.
param([string]$VerificarExterno)
$ErrorActionPreference = 'Stop'
$Dir = Split-Path -Parent $MyInvocation.MyCommand.Path
$cfg = Get-Content -Raw (Join-Path $Dir 'config.json') | ConvertFrom-Json
$sec = Get-Content (Join-Path $Dir 'credencial.dpapi') | ConvertTo-SecureString
$bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($sec)
try {
  $env:LOCAL_AGENT_TOKEN = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr)
} finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr) }
$env:GESTOR_URL = $cfg.GESTOR_URL
$env:LOCAL_DOC_OUTPUT_PATH = $cfg.LOCAL_DOC_OUTPUT_PATH
$programa = Join-Path $Dir 'agente_respaldo_local.js'

if ($VerificarExterno) {
  & node $programa --verificar-externo $VerificarExterno
  exit $LASTEXITCODE
}

# Registro con rotación simple (1 MB). No contiene la credencial.
$log = Join-Path $Dir 'registro.log'
if ((Test-Path $log) -and (Get-Item $log).Length -gt 1MB) { Move-Item $log "$log.1" -Force }
& node $programa --una-vez *>> $log
exit $LASTEXITCODE
