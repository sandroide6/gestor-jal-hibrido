---
titulo: Arquitectura
descripcion: Las piezas del Gestor JAL, cómo se comunican y por dónde pasa un documento.
orden: 1
roles: [administrador]
actualizado: 2026-11-16
estado: verificado
fuente: docs/03_ARQUITECTURA/ARQUITECTURA_GENERAL.md, docs/06_DESPLIEGUE/CLOUDFLARE_PAGES.md
relacionados:
  - /documentacion/tecnica/tecnologias/
  - /documentacion/tecnica/instalacion-y-despliegue/
preguntas:
  - cómo está construido el gestor
  - arquitectura del sistema
  - dónde está la base de datos
---

## Piezas

| Pieza | Qué hace | Dónde está en el repositorio |
|---|---|---|
| Interfaz (app web instalable) | Pantallas, modo sin conexión y generación local de documentos | `frontend/` |
| API | Reglas del negocio, permisos, radicados y generación de Word y PDF | `backend/src/` |
| Base de datos PostgreSQL | Usuarios, documentos, auditoría, estados de copias | `backend/migrations/` |
| Almacenamiento de archivos | Google Drive principal, depósito temporal y equipo de la JAL | `backend/src/services/` |
| Portal público (este sitio) | Presentación, documentación y ayuda | `portal/` |

En la nube, el navegador habla solo con el dominio de la interfaz; ese dominio reenvía `/v1` y `/health` al servidor de la API. Así las cookies de sesión quedan en un solo origen.

## Capas del backend

**Rutas** (validación y permisos) → **controladores** → **servicios** (lógica) → **modelos** (acceso a datos).

## Flujo de un documento

1. La interfaz envía los datos a la API.
2. La API valida el tipo y los campos, resuelve la firma, reserva el consecutivo del radicado y llena la plantilla.
3. Se produce el Word y el PDF, se registra la auditoría y se intenta guardar el archivo en Drive antes de responder.
4. Una cola persistente completa las copias que falten.

Sin conexión, el navegador genera el documento, lo guarda localmente y lo envía al volver internet; el servidor asigna el radicado y no lo duplica.

## Límites conocidos

- Un solo proceso de backend; no se probó con varias instancias.
- El aislamiento entre JAL lo hace la aplicación filtrando por JAL.
- No existe todavía una pantalla para dar de alta otra JAL.
