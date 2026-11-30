# Instala LibreOffice para que el Gestor JAL haga los PDF con el diseño oficial.
#
# Orden:
#   1. Si LibreOffice ya está instalado en el equipo, no hace nada.
#   2. Busca el instalador oficial (LibreOffice_*_Win_x86-64.msi) junto al instalador del
#      Gestor (por ejemplo en la memoria USB), en la carpeta del programa o en Descargas.
#   3. Si no lo encuentra y hay internet, lo descarga de download.documentfoundation.org.
#   4. Comprueba que el archivo esté firmado por The Document Foundation.
#   5. Lo extrae dentro de la carpeta del Gestor, sin permisos de administrador
#      (msiexec /a). Si eso no funciona, hace la instalación normal (pide administrador).
#   6. Anota en libreoffice\ruta.txt la carpeta de soffice.exe para el lanzador.
param(
  [Parameter(Mandatory = $true)][string]$App,
  [string]$Junto = ''
)
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

function Decir($t) { Write-Output "[LibreOffice] $t" }

$destino = Join-Path $App 'libreoffice'
$anotacion = Join-Path $destino 'ruta.txt'

function Anotar($carpeta) {
  New-Item -ItemType Directory -Force -Path $destino | Out-Null
  [IO.File]::WriteAllText($anotacion, $carpeta, (New-Object Text.UTF8Encoding $false))
}

# 1. Ya instalado (propio o del equipo)
if (Test-Path $anotacion) {
  $previa = (Get-Content $anotacion -Raw).Trim()
  if ($previa -and (Test-Path (Join-Path $previa 'soffice.exe'))) { Decir "Ya está listo en $previa"; exit 0 }
}
foreach ($pf in @($env:ProgramFiles, ${env:ProgramFiles(x86)})) {
  if ($pf -and (Test-Path (Join-Path $pf 'LibreOffice\program\soffice.exe'))) { Decir "Ya está instalado en el equipo ($pf)."; exit 0 }
}

# 2. Instalador junto al del Gestor, en la carpeta del programa o en Descargas
$lugares = @($Junto, $App, (Join-Path $env:USERPROFILE 'Downloads'), (Join-Path $env:USERPROFILE 'Desktop')) | Where-Object { $_ -and (Test-Path $_) }
$msi = $null
foreach ($l in $lugares) {
  $msi = Get-ChildItem -Path $l -Filter 'LibreOffice_*_Win_x86-64.msi' -File -ErrorAction SilentlyContinue | Sort-Object Name -Descending | Select-Object -First 1
  if ($msi) { $msi = $msi.FullName; Decir "Instalador encontrado: $msi"; break }
}

# 3. Descarga del sitio oficial
if (-not $msi) {
  try {
    Decir 'Buscando la versión estable en download.documentfoundation.org…'
    $raiz = 'https://download.documentfoundation.org/libreoffice/stable/'
    $lista = (Invoke-WebRequest -UseBasicParsing -Uri $raiz -TimeoutSec 30).Content
    $versiones = [regex]::Matches($lista, 'href="(\d+\.\d+\.\d+)/"') | ForEach-Object { $_.Groups[1].Value } | Sort-Object { [version]$_ } -Descending
    if (-not $versiones) { throw 'No se encontró ninguna versión en la página de descargas.' }
    $v = $versiones[0]
    $nombre = "LibreOffice_${v}_Win_x86-64.msi"
    $url = "$raiz$v/win/x86_64/$nombre"
    $msi = Join-Path $env:TEMP $nombre
    Decir "Descargando LibreOffice $v (unos 350 MB, puede tardar)…"
    Invoke-WebRequest -UseBasicParsing -Uri $url -OutFile $msi -TimeoutSec 3600
  } catch {
    Decir "No se pudo descargar: $($_.Exception.Message)"
    Decir 'Sin LibreOffice el Gestor funciona, pero los PDF salen en formato simple.'
    Decir 'Para instalarlo sin internet: ponga el archivo LibreOffice_..._Win_x86-64.msi junto al instalador del Gestor y vuelva a ejecutar «Instalar LibreOffice».'
    exit 2
  }
}

# 4. Firma de The Document Foundation
$firma = Get-AuthenticodeSignature -FilePath $msi
if ($firma.Status -ne 'Valid' -or $firma.SignerCertificate.Subject -notmatch 'Document Foundation') {
  Decir "El archivo no tiene la firma válida de The Document Foundation ($($firma.Status)). No se instala."
  exit 3
}
Decir 'Firma de The Document Foundation verificada.'

function BuscarSoffice($raiz) {
  Get-ChildItem -Path $raiz -Filter 'soffice.exe' -Recurse -File -ErrorAction SilentlyContinue |
    Where-Object { $_.DirectoryName -match '\\program$' } | Select-Object -First 1
}

# 5a. Extracción dentro del Gestor (sin administrador)
Decir 'Preparando LibreOffice para el Gestor (unos minutos)…'
$extraccion = Join-Path $destino 'archivos'
if (Test-Path $extraccion) { Remove-Item -Recurse -Force $extraccion }
New-Item -ItemType Directory -Force -Path $extraccion | Out-Null
$p = Start-Process msiexec.exe -ArgumentList @('/a', "`"$msi`"", '/qn', "TARGETDIR=`"$extraccion`"") -Wait -PassThru
$soffice = BuscarSoffice $extraccion
if ($p.ExitCode -eq 0 -and $soffice) {
  # Prueba real: convertir un documento vacío
  $prueba = Join-Path $env:TEMP ('gjal-lo-' + [guid]::NewGuid())
  New-Item -ItemType Directory -Force -Path $prueba | Out-Null
  Set-Content -Path (Join-Path $prueba 'prueba.txt') -Value 'Gestor JAL'
  $perfil = 'file:///' + ($prueba -replace '\\', '/') + '/perfil'
  $c = Start-Process $soffice.FullName -ArgumentList @('--headless', '--norestore', "-env:UserInstallation=$perfil", '--convert-to', 'pdf', '--outdir', "`"$prueba`"", "`"$(Join-Path $prueba 'prueba.txt')`"") -Wait -PassThru -WindowStyle Hidden
  $ok = Test-Path (Join-Path $prueba 'prueba.pdf')
  Remove-Item -Recurse -Force $prueba -ErrorAction SilentlyContinue
  if ($ok) {
    Anotar $soffice.DirectoryName
    Decir "Listo: LibreOffice quedó en $($soffice.DirectoryName) y convirtió un PDF de prueba."
    exit 0
  }
  Decir 'La copia propia no convirtió el PDF de prueba; se intenta la instalación normal.'
} else {
  Decir "La extracción no funcionó (código $($p.ExitCode)); se intenta la instalación normal."
}

# 5b. Instalación normal del equipo (Windows pedirá permiso de administrador)
$p = Start-Process msiexec.exe -ArgumentList @('/i', "`"$msi`"", '/passive', '/norestart', 'REGISTER_ALL_MSO_TYPES=0', 'UI_LANGS=es', 'ISCHECKFORPRODUCTUPDATES=0', 'QUICKSTARTERLAUNCH=0') -Verb RunAs -Wait -PassThru
foreach ($pf in @($env:ProgramFiles, ${env:ProgramFiles(x86)})) {
  if ($pf -and (Test-Path (Join-Path $pf 'LibreOffice\program\soffice.exe'))) {
    Remove-Item -Recurse -Force $extraccion -ErrorAction SilentlyContinue
    Decir 'Listo: LibreOffice quedó instalado en el equipo.'
    exit 0
  }
}
Decir "No se pudo instalar LibreOffice (código $($p.ExitCode)). El Gestor funciona con PDF simple."
exit 4
