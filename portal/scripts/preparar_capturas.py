"""Prepara las capturas del portal a partir de los originales (datos de prueba).

Los originales están en la carpeta compartida del proyecto (no en el repositorio):
  rediseno-v2/                          capturas del rediseño v2 (29-10-2026), API simulada
  auditoria/.../14-e2e-capturas/        prueba E2E del 05-11-2026, base de prueba
  depuracion-2026-11/despues/           depuración visual (19-11-2026), stack local real con
                                        base de prueba (docs/design/12-depuracion-visual.md)

Uso:  python3 scripts/preparar_capturas.py /ruta/a/project-files
Escribe WebP en static/img/capturas/ y el manifiesto static/img/capturas/capturas.json
(ancho, alto, fuente y fecha), que el generador usa para poner width/height en <img>.

Para cambiar una captura: reemplaza el original, ajusta su línea en CAPTURAS y vuelve a
correr el script. Antes de agregar una nueva, revisa que solo tenga datos de prueba.
"""
import json
import sys
from pathlib import Path
from PIL import Image

E2E = 'auditoria/correcciones-2026-11/evidencias/14-e2e-capturas/'
V2 = 'rediseno-v2/'
D = 'depuracion-2026-11/despues/'

# nombre: (archivo de origen, recorte (x0, y0, x1, y1) o None, ancho final, fecha, descripción)
CAPTURAS = {
    'login':            (D + '01-login-1440.png', None, 1200, '2026-11-19', 'Pantalla para iniciar sesión'),
    'login-movil':      (D + '01-login-390.png', (0, 0, 390, 844), 390, '2026-11-19', 'Iniciar sesión en el celular'),
    'login-error':      (E2E + '08.png', (640, 320, 1150, 600), 510, '2026-11-05', 'Aviso de correo o contraseña incorrectos'),
    'privacidad':       (E2E + '01.png', None, 1200, '2026-11-05', 'Política de privacidad que se acepta la primera vez'),
    'cambio-clave':     (E2E + '02.png', (380, 70, 900, 650), 520, '2026-11-05', 'Ventana para elegir una contraseña propia'),
    'inicio':           (D + '02-inicio-1440.png', (0, 0, 1440, 900), 1200, '2026-11-19', 'Inicio: fichas de documentos y documentos recientes'),
    'inicio-completo':  (D + '02-inicio-1440.png', None, 1200, '2026-11-19', 'Inicio completo con Mis documentos recientes'),
    'inicio-movil':     (D + '02-inicio-390.png', (0, 0, 390, 844), 390, '2026-11-19', 'Inicio en el celular'),
    'inicio-sin-firma': (E2E + '04.png', (0, 0, 1280, 760), 1200, '2026-11-05', 'Aviso para registrar la firma antes del primer documento'),
    'crear-elegir':     (D + '03-crear-elegir-1440.png', (0, 0, 1440, 900), 1200, '2026-11-19', 'Crear documento: elegir el tipo'),
    'crear-datos':      (D + '04-crear-datos-1440.png', (0, 0, 1440, 1100), 1200, '2026-11-19', 'Crear documento: escribir los datos'),
    'crear-datos-movil':(D + '04-crear-datos-390.png', (0, 0, 390, 844), 390, '2026-11-19', 'Formulario en el celular'),
    'crear-revision':   (D + '05a-crear-revision-1440.png', (0, 0, 1440, 900), 1200, '2026-11-19', 'Crear documento: revisión antes de crear'),
    'crear-listo':      (D + '05b-crear-listo-1440.png', None, 1200, '2026-11-19', 'Documento creado con radicado y descargas'),
    'buscar':           (D + '06-buscar-1440.png', (0, 0, 1440, 1000), 1200, '2026-11-19', 'Buscar documentos con filtros y revisión'),
    'buscar-movil':     (D + '06-buscar-390.png', (0, 0, 390, 844), 390, '2026-11-19', 'Buscar documentos en el celular'),
    'resumen':          (D + '07-resumen-1440.png', (0, 0, 1440, 1000), 1200, '2026-11-19', 'Resumen para administración'),
    'usuarios':         (D + '08-usuarios-1440.png', (0, 0, 1440, 700), 1200, '2026-11-19', 'Usuarios de la JAL'),
    'tipos':            (D + '09-tipos-1440.png', (0, 0, 1440, 800), 1200, '2026-11-19', 'Tipos de documento'),
    'reportes':         (D + '10-reportes-1440.png', (0, 0, 1440, 1000), 1200, '2026-11-19', 'Reportes con gráficas y descarga en Excel'),
    'auditoria':        (D + '11-auditoria-1440.png', (0, 0, 1440, 800), 1200, '2026-11-19', 'Registro de auditoría'),
    'configuracion':    (D + '12-configuracion-1440.png', (0, 0, 1440, 1000), 1200, '2026-11-19', 'Configuración de la JAL'),
    'perfil':           (D + '14-perfil-1440.png', (0, 0, 1440, 1000), 1200, '2026-11-19', 'Mi perfil, firma y verificación en dos pasos'),
    'ayuda-app':        (D + '15-ayuda-1440.png', (0, 0, 1440, 900), 1200, '2026-11-19', 'Página Ayuda dentro del aplicativo'),
    'menu-movil':       (D + '16-menu-movil-390.png', (0, 0, 390, 844), 390, '2026-11-19', 'Menú del celular'),
    'notificaciones':   (D + '17-notificaciones-1440.png', (0, 0, 1440, 700), 1200, '2026-11-19', 'Panel de notificaciones'),
}


def main(origen: Path, destino: Path) -> None:
    destino.mkdir(parents=True, exist_ok=True)
    manifiesto = {}
    for nombre, (archivo, recorte, ancho, fecha, descripcion) in CAPTURAS.items():
        im = Image.open(origen / archivo).convert('RGB')
        if recorte:
            x0, y0, x1, y1 = recorte
            im = im.crop((x0, y0, min(x1, im.width), min(y1, im.height)))
        if im.width > ancho:
            im = im.resize((ancho, round(im.height * ancho / im.width)), Image.LANCZOS)
        salida = destino / f'{nombre}.webp'
        im.save(salida, 'WEBP', quality=82, method=6)
        manifiesto[nombre] = {
            'ancho': im.width, 'alto': im.height, 'fuente': archivo,
            'fecha': fecha, 'descripcion': descripcion,
        }
        print(f'{nombre:18} {im.width}x{im.height}  {salida.stat().st_size // 1024} KB')
    (destino / 'capturas.json').write_text(json.dumps(manifiesto, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')


if __name__ == '__main__':
    raiz = Path(sys.argv[1] if len(sys.argv) > 1 else '/mnt/project-files')
    main(raiz, Path(__file__).resolve().parent.parent / 'static' / 'img' / 'capturas')
