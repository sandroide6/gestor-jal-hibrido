#!/usr/bin/env bash
# Arma el instalador de la versión local del Gestor JAL para Windows.
#
# Corre en Linux (o en WSL) con Node 20+, npm 10+, curl, unzip, makensis (paquete nsis)
# y Python 3 con Pillow, fontTools y brotli (para las imágenes del instalador).
# No necesita Windows ni cuentas de nada: descarga Node para Windows de nodejs.org y
# PostgreSQL para Windows del paquete npm @embedded-postgres/windows-x64.
#
# Uso:   deploy/windows-local/construir.sh
# Sale:  deploy/windows-local/.build/GestorJAL-Instalador.exe
set -euo pipefail

NODE_VERSION="${NODE_VERSION:-v22.23.5}"
AQUI="$(cd "$(dirname "$0")" && pwd)"
RAIZ="$(cd "$AQUI/../.." && pwd)"
BUILD="$AQUI/.build"
APP="$BUILD/GestorJAL"
CACHE="$BUILD/cache"

command -v makensis >/dev/null || { echo "Falta makensis (sudo apt-get install nsis)"; exit 1; }
rm -rf "$APP"; mkdir -p "$APP" "$CACHE"

echo "[1/6] Node $NODE_VERSION para Windows (con verificación de huella)"
ZIP="node-$NODE_VERSION-win-x64.zip"
if [ ! -f "$CACHE/$ZIP" ]; then
  curl -fsSL -o "$CACHE/$ZIP" "https://nodejs.org/dist/$NODE_VERSION/$ZIP"
fi
curl -fsSL "https://nodejs.org/dist/$NODE_VERSION/SHASUMS256.txt" | grep " $ZIP\$" > "$CACHE/$ZIP.sha256"
(cd "$CACHE" && sha256sum -c "$ZIP.sha256")
unzip -q -o "$CACHE/$ZIP" "node-$NODE_VERSION-win-x64/node.exe" -d "$CACHE"
mkdir -p "$APP/node"
cp "$CACHE/node-$NODE_VERSION-win-x64/node.exe" "$APP/node/"
cp "$RAIZ/deploy/windows-local/LICENCIAS-DE-TERCEROS.txt" "$APP/" 2>/dev/null || true

echo "[2/6] Servidor (solo dependencias de producción, para Windows x64)"
mkdir -p "$APP/backend"
for f in src config migrations seeders plantillas package.json package-lock.json .sequelizerc; do
  cp -r "$RAIZ/backend/$f" "$APP/backend/"
done
rm -rf "$APP/backend/src/__tests__"
(cd "$APP/backend" && npm ci --omit=dev --ignore-scripts --os=win32 --cpu=x64 --no-audit --no-fund --loglevel=error)

echo "[3/6] Página del Gestor (compilada)"
(cd "$RAIZ/frontend" && { [ -d node_modules ] || npm ci --no-audit --no-fund --loglevel=error; } && npm run build >/dev/null 2>&1)
mkdir -p "$APP/frontend"
cp -r "$RAIZ/frontend/dist" "$APP/frontend/dist"

echo "[4/6] Lanzador y PostgreSQL portátil para Windows"
mkdir -p "$APP/lanzador"
cp -r "$AQUI/lanzador/iniciar.mjs" "$AQUI/lanzador/lib" "$AQUI/lanzador/package.json" "$AQUI/lanzador/package-lock.json" "$APP/lanzador/"
(cd "$APP/lanzador" && npm ci --omit=dev --os=win32 --cpu=x64 --no-audit --no-fund --loglevel=error)
test -f "$APP/lanzador/node_modules/@embedded-postgres/windows-x64/native/bin/postgres.exe" \
  || { echo "No llegó PostgreSQL para Windows"; exit 1; }

echo "[5/6] Accesos directos, LibreOffice e imágenes del instalador"
cp "$AQUI/windows/"*.cmd "$AQUI/windows/Gestor JAL.vbs" "$AQUI/windows/instalar-libreoffice.ps1" "$APP/"
python3 "$AQUI/windows/generar-imagenes.py" "$RAIZ/frontend/dist" "$BUILD/imagenes"
cp "$AQUI/LEEME.md" "$APP/LEEME.txt"

echo "[6/6] Instalador"
VERSION="$(node -p "require('$RAIZ/backend/package.json').version")"
makensis -V2 -DAPP_DIR="$APP" -DSALIDA="$BUILD/GestorJAL-Instalador.exe" -DVERSION="$VERSION" \
  -DICONO="$AQUI/windows/gestor.ico" -DIMAGENES="$BUILD/imagenes" "$AQUI/windows/instalador.nsi"

du -sh "$APP" | awk '{print "Instalado ocupa: " $1}'
ls -lh "$BUILD/GestorJAL-Instalador.exe" | awk '{print "Instalador: " $5 "  " $9}'
sha256sum "$BUILD/GestorJAL-Instalador.exe"
