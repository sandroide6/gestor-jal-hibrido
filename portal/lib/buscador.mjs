// Núcleo del buscador. Lo usan el generador (para armar el índice) y el navegador (para
// buscar), así que no depende de Node ni del DOM. Búsqueda local, sin servicios externos:
// lo que escribe la persona nunca sale de su equipo.

// Palabras que no ayudan a encontrar nada.
const VACIAS = new Set(('a al algo algun alguna ante aqui asi como con cual cuando de del desde donde dos el ella ' +
  'en entre era es esa ese eso esta estan este esto estoy fue ha hace hacen hay la las le lo los me mi mis muy ' +
  'necesito no nos o otra otro para pero poder por puedo que quiero se segun ser si sin sobre son su sus tambien ' +
  'te tengo ti tu tus un una uno unos y ya yo debo hago hacer favor ayuda cual cuales quien').split(' '));

// Formas distintas de decir lo mismo → una sola palabra. Así «¿dónde subo mi firma?» encuentra
// «Registrar tu firma» y «clave» encuentra «contraseña». Agregar aquí cuando la gente use otra palabra.
const SINONIMOS = {
  certificado: 'documento', certificados: 'documento', constancia: 'documento', constancias: 'documento',
  carta: 'documento', cartas: 'documento', citacion: 'documento', comunicado: 'documento', documentos: 'documento',
  hago: 'crear', hacer: 'crear', creo: 'crear', genero: 'crear', generar: 'crear', elaborar: 'crear', expedir: 'crear',
  emitir: 'crear', redactar: 'crear', nuevo: 'crear', nueva: 'crear', crea: 'crear', sacar: 'crear', saco: 'crear',
  encuentro: 'buscar', encontrar: 'buscar', busco: 'buscar', consultar: 'buscar', localizar: 'buscar', hallar: 'buscar',
  antiguo: 'buscar', anterior: 'buscar', viejo: 'buscar',
  subo: 'firma', subir: 'firma', firmar: 'firma', firmas: 'firma', rubrica: 'firma',
  clave: 'contrasena', password: 'contrasena', contrasenas: 'contrasena', claves: 'contrasena',
  entrar: 'ingresar', entro: 'ingresar', ingreso: 'ingresar', iniciar: 'ingresar', login: 'ingresar',
  acceder: 'ingresar', acceso: 'ingresar', abrir: 'ingresar', sesion: 'ingresar',
  vence: 'vencida', vencio: 'vencida', expira: 'vencida', expiro: 'vencida', caduca: 'vencida', cerro: 'vencida',
  internet: 'conexion', red: 'conexion', offline: 'conexion', wifi: 'conexion', datos_moviles: 'conexion', conectado: 'conexion',
  celular: 'movil', telefono: 'movil', tablet: 'movil', tableta: 'movil',
  usuario: 'usuarios', cuenta: 'usuarios', cuentas: 'usuarios', funcionario: 'usuarios',
  descargo: 'descargar', bajar: 'descargar', imprimir: 'descargar', imprimo: 'descargar', pdf: 'descargar', word: 'descargar',
  numero: 'radicado', consecutivo: 'radicado', radicar: 'radicado',
  copia: 'respaldo', copias: 'respaldo', backup: 'respaldo', respaldos: 'respaldo',
  plantilla: 'plantillas', formato: 'plantillas', formatos: 'plantillas',
  error: 'problema', errores: 'problema', falla: 'problema', funciona: 'problema', sirve: 'problema', deja: 'problema',
  olvide: 'olvido', olvidaste: 'olvido', recuperar: 'olvido',
  bloqueada: 'bloqueo', bloqueado: 'bloqueo', bloquea: 'bloqueo',
  lento: 'despertando', demora: 'despertando', tarda: 'despertando', carga: 'despertando', cargando: 'despertando',
  revisar: 'revision', reviso: 'revision', revisado: 'revision', aprobar: 'revision', pendientes: 'revision',
  informe: 'reportes', reporte: 'reportes', estadisticas: 'reportes', excel: 'reportes',
  edil: 'ediles', permiso: 'permisos', rol: 'roles',
};

export function normalizar(texto) {
  return String(texto || '')
    .toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9ñ\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Raíz muy simple: quita plurales. Suficiente para documentación corta en español.
function raiz(palabra) {
  if (palabra.length > 4 && palabra.endsWith('es') && !/[aeiou]es$/.test(palabra)) return palabra.slice(0, -2);
  if (palabra.length > 3 && palabra.endsWith('s')) return palabra.slice(0, -1);
  return palabra;
}

export function terminos(texto) {
  const out = [];
  for (const p of normalizar(texto).split(' ')) {
    if (!p || p.length < 2 || VACIAS.has(p)) continue;
    const canon = SINONIMOS[p] || SINONIMOS[raiz(p)] || raiz(p);
    out.push(canon);
  }
  return out;
}

// Pesos por zona del documento: una coincidencia en las preguntas que responde la página o
// en su título pesa más que una en el cuerpo.
const PESOS = { preguntas: 6, titulo: 5, seccion: 3, descripcion: 2, cuerpo: 1 };

// Convierte una entrada del índice (texto) en conteos por término y zona.
export function prepararEntrada(entrada) {
  const zonas = {};
  for (const zona of Object.keys(PESOS)) {
    const conteo = {};
    for (const t of terminos(entrada[zona] || '')) conteo[t] = (conteo[t] || 0) + 1;
    zonas[zona] = conteo;
  }
  return zonas;
}

export function buscar(indice, consulta, { limite = 8, rol = '' } = {}) {
  const q = [...new Set(terminos(consulta))];
  if (q.length === 0) return [];
  const n = indice.length;
  // Frecuencia de documento para restar peso a términos que aparecen en todas partes.
  const df = {};
  for (const e of indice) {
    const vistos = new Set();
    for (const zona of Object.values(e.z)) for (const t of Object.keys(zona)) vistos.add(t);
    for (const t of vistos) df[t] = (df[t] || 0) + 1;
  }
  const consultaNorm = normalizar(consulta);
  const resultados = [];
  for (const e of indice) {
    let puntos = 0;
    let encontrados = 0;
    for (const t of q) {
      let pt = 0;
      for (const [zona, peso] of Object.entries(PESOS)) {
        const c = e.z[zona]?.[t];
        if (c) pt += peso * Math.min(c, 3);
      }
      if (pt > 0) {
        encontrados += 1;
        puntos += pt * Math.log(1 + n / (df[t] || 1));
      }
    }
    if (!encontrados) continue;
    // Premia que estén todas las palabras de la pregunta y las frases casi exactas.
    puntos *= 0.4 + 0.6 * (encontrados / q.length);
    if (consultaNorm.length > 6 && (e.pn || []).some((p) => p.includes(consultaNorm) || consultaNorm.includes(p))) puntos *= 1.8;
    if (rol && e.roles?.length && !e.roles.includes(rol)) puntos *= 0.5;
    resultados.push({ e, puntos, encontrados });
  }
  resultados.sort((a, b) => b.puntos - a.puntos);
  // Una sola entrada por página: la sección con más puntos.
  const porPagina = new Set();
  const out = [];
  for (const r of resultados) {
    if (porPagina.has(r.e.pagina)) continue;
    porPagina.add(r.e.pagina);
    out.push(r);
    if (out.length >= limite) break;
  }
  return out;
}
