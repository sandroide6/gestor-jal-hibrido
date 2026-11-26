#!/usr/bin/env python3
"""Dibuja las imágenes del instalador con los colores y letras del Gestor JAL.

Uso: python3 generar-imagenes.py <carpeta frontend/dist> <carpeta de salida>
Necesita Pillow, fontTools y brotli (pip install pillow fonttools brotli).
Sale: bienvenida.bmp (164x314, páginas de bienvenida y final) y cabecera.bmp (150x57).
"""
import glob, io, os, sys
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont

DIST, SALIDA = sys.argv[1], sys.argv[2]
os.makedirs(SALIDA, exist_ok=True)
MARCA, MARCA_OSC, FONDO, TINTE, ACENTO, TINTA = '#193B35', '#12302A', '#FAF8F3', '#EEF3F0', '#9B4133', '#222A27'
AUTOR = 'Santiago Andrés Echeverri'

def letra(patron, tam, peso):
    archivo = glob.glob(os.path.join(DIST, 'assets', patron))[0]
    f = TTFont(archivo); f.flavor = None
    buf = io.BytesIO(); f.save(buf); buf.seek(0)
    fuente = ImageFont.truetype(buf, tam)
    try: fuente.set_variation_by_axes([peso])
    except Exception: pass
    return fuente

serif = lambda t, p=600: letra('source-serif-4-latin-wght-normal-*.woff2', t, p)
sans = lambda t, p=400: letra('public-sans-latin-wght-normal-*.woff2', t, p)
icono = Image.open(os.path.join(DIST, 'icons', 'icon-512x512.png')).convert('RGBA')

def redondeado(img, lado, radio):
    img = img.resize((lado, lado), Image.LANCZOS)
    mascara = Image.new('L', (lado, lado), 0)
    ImageDraw.Draw(mascara).rounded_rectangle([0, 0, lado - 1, lado - 1], radio, fill=255)
    img.putalpha(mascara)
    return img

def centrado(d, y, texto, fuente, color, ancho):
    w = d.textlength(texto, font=fuente)
    d.text(((ancho - w) / 2, y), texto, font=fuente, fill=color)

# Bienvenida: franja vertical en el verde de la marca (se dibuja al doble y se reduce)
E = 2
W, H = 164 * E, 314 * E
im = Image.new('RGB', (W, H), MARCA)
d = ImageDraw.Draw(im)
for i in range(H):  # degradado suave hacia abajo
    t = i / H
    a, b = (0x19, 0x3B, 0x35), (0x12, 0x30, 0x2A)
    d.line([(0, i), (W, i)], fill=tuple(round(a[k] + (b[k] - a[k]) * t) for k in range(3)))
# emblema con marco claro
cx, cy, r = W // 2, 92 * E, 40 * E
d.rounded_rectangle([cx - r, cy - r, cx + r, cy + r], 16 * E, fill=FONDO)
em = redondeado(icono, 72 * E, 13 * E)
im.paste(em, (cx - em.width // 2, cy - em.height // 2), em)
centrado(d, 152 * E, 'Gestor JAL', serif(24 * E, 650), FONDO, W)
centrado(d, 184 * E, 'Versión local', sans(11 * E, 500), TINTE, W)
d.rectangle([W // 2 - 18 * E, 206 * E, W // 2 + 18 * E, 208 * E], fill=ACENTO)
centrado(d, 222 * E, 'Funciona sin internet', sans(9 * E, 400), TINTE, W)
centrado(d, 236 * E, 'en este computador', sans(9 * E, 400), TINTE, W)
centrado(d, 278 * E, 'Desarrollado por', sans(8 * E, 400), '#B9CBC4', W)
centrado(d, 290 * E, AUTOR, sans(8 * E, 600), FONDO, W)
im.resize((164, 314), Image.LANCZOS).save(os.path.join(SALIDA, 'bienvenida.bmp'))

# Cabecera de las páginas interiores (fondo blanco, emblema y nombre)
W, H = 150 * E, 57 * E
im = Image.new('RGB', (W, H), '#FFFFFF')
d = ImageDraw.Draw(im)
em = redondeado(icono, 38 * E, 7 * E)
im.paste(em, (8 * E, (H - em.height) // 2), em)
d.text((52 * E, 13 * E), 'Gestor JAL', font=serif(16 * E, 650), fill=MARCA)
d.text((53 * E, 33 * E), 'versión local', font=sans(9 * E, 500), fill=ACENTO)
im.resize((150, 57), Image.LANCZOS).save(os.path.join(SALIDA, 'cabecera.bmp'))
print('imágenes listas en', SALIDA)
