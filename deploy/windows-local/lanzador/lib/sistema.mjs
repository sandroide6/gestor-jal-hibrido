// Lo que depende del sistema operativo: LibreOffice, memorias USB y el navegador.
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

export const ES_WINDOWS = process.platform === 'win32';

function leerRuta(archivo) {
  try { return fs.readFileSync(archivo, 'utf8').replace(/^\uFEFF/, '').trim() || null; } catch { return null; }
}

// Orden: el LibreOffice propio del Gestor (instalado junto al programa, sin permisos de
// administrador) y después uno instalado en el equipo.
export function carpetasLibreOffice({ app, env = process.env, windows = ES_WINDOWS, leer = leerRuta }) {
  // instalar-libreoffice.ps1 deja en libreoffice/ruta.txt la carpeta donde quedó soffice.exe
  const anotada = leer(path.join(app, 'libreoffice', 'ruta.txt'));
  const propias = [anotada, path.join(app, 'libreoffice', 'program'), path.join(app, 'libreoffice', 'LibreOffice', 'program')].filter(Boolean);
  if (env.GESTOR_LIBREOFFICE) propias.unshift(env.GESTOR_LIBREOFFICE);
  const sistema = windows
    ? [env.ProgramFiles, env['ProgramFiles(x86)'], 'C:\\Program Files'].filter(Boolean).map((p) => path.join(p, 'LibreOffice', 'program'))
    : ['/usr/bin', '/usr/local/bin', '/opt/libreoffice/program', '/Applications/LibreOffice.app/Contents/MacOS'];
  return [...propias, ...sistema];
}

export function buscarLibreOffice({ app, env = process.env, windows = ES_WINDOWS, existe = fs.existsSync, leer = leerRuta }) {
  if (env.GESTOR_LIBREOFFICE === 'no') return null; // para probar el PDF simple
  const exe = windows ? 'soffice.exe' : 'soffice';
  const dir = carpetasLibreOffice({ app, env, windows, leer }).find((d) => existe(path.join(d, exe)));
  return dir ? { dir, propio: dir.startsWith(path.join(app, 'libreoffice')) } : null;
}

// Salida de PowerShell «Get-CimInstance Win32_LogicalDisk -Filter DriveType=2» en CSV.
export function interpretarUnidades(csv) {
  const lineas = String(csv || '').trim().split(/\r?\n/).filter(Boolean);
  if (lineas.length < 2) return [];
  const quitar = (s) => s.replace(/^"|"$/g, '');
  const cab = lineas[0].split(',').map(quitar);
  return lineas.slice(1).map((l) => {
    const v = l.split(',').map(quitar);
    const o = Object.fromEntries(cab.map((c, i) => [c, v[i]]));
    return {
      letra: o.DeviceID,
      nombre: o.VolumeName || 'Memoria USB',
      libreGB: o.FreeSpace ? Math.round((Number(o.FreeSpace) / 1e9) * 10) / 10 : null,
    };
  }).filter((u) => /^[A-Z]:$/.test(u.letra || ''));
}

// Memorias USB y discos externos conectados (solo Windows). En otros sistemas, la variable
// GESTOR_UNIDADES_PRUEBA (rutas separadas por «;») permite probar el flujo.
export function unidadesExtraibles(env = process.env) {
  if (env.GESTOR_UNIDADES_PRUEBA) {
    return env.GESTOR_UNIDADES_PRUEBA.split(';').filter(Boolean).map((ruta) => ({ letra: ruta, nombre: path.basename(ruta), libreGB: null, ruta }));
  }
  if (!ES_WINDOWS) return [];
  const r = spawnSync('powershell.exe', [
    '-NoProfile', '-NonInteractive', '-Command',
    'Get-CimInstance Win32_LogicalDisk | Where-Object { $_.DriveType -eq 2 -or ($_.DriveType -eq 3 -and $_.DeviceID -ne $env:SystemDrive) } | Select-Object DeviceID,VolumeName,FreeSpace | ConvertTo-Csv -NoTypeInformation',
  ], { encoding: 'utf8', windowsHide: true, timeout: 15000 });
  return interpretarUnidades(r.stdout).map((u) => ({ ...u, ruta: `${u.letra}\\` }));
}

export function abrirEnNavegador(url) {
  try {
    if (ES_WINDOWS) spawn('explorer.exe', [url], { detached: true, stdio: 'ignore' }).unref();
    else if (process.platform === 'darwin') spawn('open', [url], { detached: true, stdio: 'ignore' }).unref();
    else if (process.env.DISPLAY) spawn('xdg-open', [url], { detached: true, stdio: 'ignore' }).unref();
  } catch { /* sin navegador: la dirección queda en el registro */ }
}

export function abrirCarpeta(ruta) {
  try {
    if (ES_WINDOWS) spawn('explorer.exe', [ruta], { detached: true, stdio: 'ignore' }).unref();
    else if (process.env.DISPLAY) spawn('xdg-open', [ruta], { detached: true, stdio: 'ignore' }).unref();
  } catch { /* nada */ }
}

export function matar(pid) {
  if (!pid) return;
  try {
    if (ES_WINDOWS) spawnSync('taskkill', ['/pid', String(pid), '/t', '/f'], { stdio: 'ignore', windowsHide: true });
    else process.kill(pid, 'SIGTERM');
  } catch { /* ya no existe */ }
}
