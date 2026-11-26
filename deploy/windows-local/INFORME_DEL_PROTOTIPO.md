# Informe del prototipo de versión local — 26-11-2026

> Informe de la primera etapa (prototipo). La versión completa (centro de control, copias a USB, recuperación, LibreOffice incluido, instalador con diseño propio) está descrita en `LEEME.md`.

**Resultado:** el Gestor JAL completo funciona en un solo computador, sin internet, encendido por un lanzador que también apaga y se recupera de un corte de luz. El instalador para Windows se arma (74 MB; 644 MB instalado), pero **todavía no se ha probado en un Windows real**: en el contenedor de pruebas solo se pudo correr el mismo lanzador en Linux.

Evaluación previa: [Gestor JAL: versión local con sincronización](https://claude.ai/artifact/Scj2zhrPxFsmprs5NfxEtn).

## Qué se probó y cómo salió

Pruebas en Linux (Node 22.23.5, PostgreSQL 17 portátil del mismo paquete que lleva el instalador de Windows), con un usuario sin privilegios y una carpeta de datos vacía. Sin datos reales: solo el administrador sembrado y una persona de prueba.

| Qué | Resultado | Evidencia |
| --- | --- | --- |
| Primer arranque: crea la base, claves propias, migraciones (38) y datos iniciales | Funciona, en unos 2 s | Registro del lanzador |
| Ingreso con correo y clave, cambio obligatorio de la clave inicial | Funciona | `e2e/flujo-principal.mjs` pasos 1–4 y 9–10 |
| Crear un Certificado de Residencia con radicado | Funciona: `2026-JAL-SAL-000001` | Pasos 5–6 |
| PDF con LibreOffice instalado | Funciona: PDF de 118 KB hecho por LibreOffice 24.2, con el diseño de la plantilla | Paso 7 y metadatos del PDF |
| PDF sin LibreOffice | Sale un PDF de 3 KB **solo texto**, sin logo ni diseño. No sirve como documento oficial | Captura del PDF simple |
| Mi perfil, firma y reportes | Funciona | Paso 8 |
| Entrar desde otro equipo de la red (`http://<ip>:3001`) | **Fallaba** (página en blanco): la cabecera de seguridad obligaba a https. Corregido con `GESTOR_MODO_LOCAL` y probado | Prueba con navegador real por la IP |
| Respaldo ZIP desde Administración | Funciona: 1,4 MB con documentos, usuarios sin contraseñas, plantillas y Excel | Descarga por la IP de red |
| Respaldo diario automático de la base | Funciona: copia en frío antes de encender, guarda las últimas 7 | Carpeta `respaldos` |
| Apagar con «Detener Gestor JAL» | Funciona: servidor y base se apagan en orden, sin procesos sueltos | Revisión de procesos |
| Corte de luz (se matan todos los procesos de golpe) | Se recupera solo al volver a encender; los datos siguen. El respaldo de ese día se pospone | Registro del lanzador |
| Ingreso con Google | No disponible sin internet ni sin un cliente de Google propio; el botón no aparece | Esperado |
| Copia a Google Drive | Sin internet no sube; los archivos quedan en la base local. No se probó conectar Drive | Pendiente |
| Pruebas del servidor completas contra el PostgreSQL portátil | 594 de 594 pasan; lint sin errores | `npx vitest run` |

## Cambios fuera de `deploy/windows-local`

Dos cambios pequeños en el servidor. En la nube no cambian nada, y las pruebas nuevas lo comprueban:

1. `backend/src/app.js`: con `GESTOR_MODO_LOCAL=true` no se manda `upgrade-insecure-requests` ni HSTS. Sin esa variable, como en Render, las cabeceras quedan iguales.
2. `backend/src/services/libreOfficeConverter.js`: en Windows, la carpeta temporal de LibreOffice se pasa como `file:///C:/…`. En Linux la cadena es idéntica a la de antes. Sin esto, en Windows LibreOffice podía no arrancar y el PDF saldría simple. **No verificado en Windows todavía.**

## Lo que no se pudo comprobar aquí

- **Instalar y abrir el `.exe` en un Windows real.** Wine no funciona en el contenedor. Hay que probarlo en un computador con Windows 10 u 11, ojalá uno que no tenga Node ni PostgreSQL.
- El aviso de Windows SmartScreen («editor desconocido»), el permiso del firewall para los otros equipos y el arranque automático al iniciar Windows.
- PostgreSQL portátil en Windows: es el mismo paquete npm que se usó en Linux, pero su versión para Windows no se ejecutó.

## Lo que falta para una versión completa

| Trabajo | Por qué | Esfuerzo |
| --- | --- | --- |
| Probar en 2 o 3 Windows reales (10 y 11, Home y Pro) y corregir | Nada de Windows se ejecutó todavía | 1–2 días |
| Incluir LibreOffice o instalarlo en silencio desde el instalador | Sin él el PDF no sirve como documento oficial. Suma unos 250–350 MB | 1–2 días |
| Respaldo a disco externo y «restaurar desde respaldo» con un clic | Hoy el respaldo queda en el mismo disco | 1–2 días |
| Subir a Drive cuando vuelva internet | La cola ya existe; falta configurar el regreso de Google a `localhost` | 1 día |
| Actualizar a una versión nueva sin perder datos, con aviso | Las migraciones ya corren solas; falta el aviso y probarlo | 1 día |
| Ventana con ícono junto al reloj en vez de la consola negra | Menos riesgo de que alguien la cierre sin querer | 1 día |
| Quitar peso (por ejemplo, `googleapis` ocupa 203 MB) | Instalador y disco más livianos | medio día |
| Opcional: https en la red de la sede con certificado propio | Hoy las claves viajan sin cifrar por el wifi | 1–2 días |
| Decisión: firma de código | Quita el aviso de SmartScreen; cuesta dinero cada año | Decisión de Albert |

**Total restante estimado: 7 a 12 días** (sin https ni firma), más el botón de trasladar la JAL si se aprueba (5 a 8 días, ver la evaluación).

## Cómo reproducir

```bash
sudo apt-get install nsis          # makensis
deploy/windows-local/construir.sh  # → deploy/windows-local/.build/GestorJAL-Local-Prototipo.exe
```

La prueba de extremo a extremo contra la versión local:

```bash
E2E_BASE_URL=http://localhost:3001 E2E_ADMIN_PASSWORD='<la de PRIMER-INGRESO.txt>' node e2e/flujo-principal.mjs
```
