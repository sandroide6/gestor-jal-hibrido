# Formato de validación de datos institucionales (frente 6.3)

**Formato EO-12-06 · versión 1.0 (30-11-2026)** · Lista **todos** los datos institucionales que usa el Gestor JAL, dónde se configuran, de dónde salen hoy y si ya fueron validados. La JAL llena la última columna.

**Fuentes revisadas:** `backend/src/utils/institucion.js`, `controllers/jalConfigController.js`, `services/radicadoService.js`, migraciones de `jals` y `doc_types`, `backend/seeders/`, `backend/config-jal/ejemplo.json`, `scripts/configurar-jal.js`, el texto de las 5 plantillas `backend/plantillas/*.docx` (leído con python-docx), `frontend/src/components/ui/AppLayout.jsx`, `AuthShell.jsx`, `pages/HabeasDataPage.jsx`, `services/clientDocumentGenerator.js`, y los archivos privados `configuracion-real-2026-11-24/configuracion-comuna12.privado.json` y `PENDIENTES_Y_DUDAS.md` (carpeta compartida, fuera del repositorio).

> **Privacidad.** Este formato **no** copia nombres, teléfonos, correos ni direcciones reales. Donde hace falta el valor, dice «ver configuración privada». La columna «Valor confirmado por la JAL» se llena **solo en la copia impresa o interna**, nunca en el repositorio.

Estados: COMPLETADO · PENDIENTE INSTITUCIONAL · REQUIERE VALIDACIÓN JURÍDICA · PENDIENTE TÉCNICO.

---

## 1. Identidad de la JAL

| # | Dato | Dónde se configura | Fuente actual | Estado | Valor confirmado por la JAL |
|---|---|---|---|---|---|
| 1.1 | Nombre de la JAL | **Configuración JAL** › Nombre de la JAL (`jals.name`) | Seeder inicial («JAL Comuna 12 — La América») | PENDIENTE INSTITUCIONAL | ____ |
| 1.2 | Nombre que muestra la interfaz (menú, pantalla de entrada) | Variable `VITE_JAL_NOMBRE` en Cloudflare Pages. Si falta, el código pone «JAL Comuna 12 · La América» (`AppLayout.jsx`, `AuthShell.jsx`) | Cloudflare / valor fijo en el código | PENDIENTE INSTITUCIONAL | ____ |
| 1.3 | Nombre en la política de privacidad | `VITE_JAL_NOMBRE`; si falta, «Junta Administradora Local» (`HabeasDataPage.jsx`) | Igual | PENDIENTE INSTITUCIONAL | ____ |
| 1.4 | Nombre corto (`{jal_nombre_corto}`) | **Configuración JAL** › Datos de contacto › Nombre corto | Ver configuración privada | PENDIENTE INSTITUCIONAL | ____ |
| 1.5 | Ciudad (`{jal_ciudad}`, «Ciudad, fecha») | **Configuración JAL** › Ciudad; sin conexión: `VITE_JAL_CIUDAD`. Si falta: Medellín | Ver configuración privada | PENDIENTE INSTITUCIONAL | ____ |
| 1.6 | Código de dependencia (radicado) | **Configuración JAL** › Código de dependencia (`jals.config.codigo_dependencia`). Si falta, sale «JAL» | Decidido «JALC12» el 26-11-2026 (P-08). El archivo privado anota que no venía en los exportes. **Verificar que esté aplicado en producción** | PENDIENTE INSTITUCIONAL (verificar) | ____ |
| 1.7 | Serie del radicado por tipo (SAL / ENT / INT) | **Tipos de documento** › Tipo de trámite | Todos los tipos sembrados están en «salida» | PENDIENTE INSTITUCIONAL | ____ |
| 1.8 | Zona horaria del año del radicado | Variable `JAL_ZONA_HORARIA` (por defecto America/Bogota) | Código | COMPLETADO | ____ |

## 2. Datos de contacto

Cada uno se configura en **Configuración JAL › Datos de contacto** y, **además**, está escrito a mano dentro de los Word (ver sección 5). Si cambia, hay que cambiar los dos lugares.

| # | Dato | Variable | Fuente actual | Estado | Valor confirmado por la JAL |
|---|---|---|---|---|---|
| 2.1 | Dirección de la sede | `{jal_direccion}` | Tomada del pie de las plantillas oficiales (P-07). Ver configuración privada | PENDIENTE INSTITUCIONAL | ____ |
| 2.2 | Teléfono institucional | `{jal_telefono}` | Igual. Las plantillas lo escriben de **dos formas distintas** (con y sin indicativo) | PENDIENTE INSTITUCIONAL | ____ |
| 2.3 | Correo institucional | `{jal_correo}` (lo usa la Citación a Sesión para pedir respuesta) | Igual. Ver configuración privada | PENDIENTE INSTITUCIONAL | ____ |
| 2.4 | Sitio web | `{jal_sitio_web}` | Igual | PENDIENTE INSTITUCIONAL | ____ |
| 2.5 | Números de celular escritos en el texto del Certificado Labor Social y del Certificado de Liderazgo | No se configuran: están dentro del Word | Plantillas entregadas por la JAL (P-14: dejar como están). **Son dos celulares distintos y no se sabe si son institucionales o personales** | PENDIENTE INSTITUCIONAL | ____ |
| 2.6 | Correo para ejercer derechos de datos personales | Texto fijo en `HabeasDataPage.jsx`: remite a «la secretaría de la JAL o al correo institucional indicado en la plataforma» | Código | REQUIERE VALIDACIÓN JURÍDICA | ____ |

## 3. Personas, cargos y firmantes

| # | Dato | Dónde se configura | Fuente actual | Estado | Valor confirmado por la JAL |
|---|---|---|---|---|---|
| 3.1 | Número de ediles de la JAL en el periodo | No es un dato del sistema: es la cantidad de cuentas con rol Edil | Exporte de la base anterior (6 ediles); hoy 3 activos y 3 por agregar con su correo real (P-01). Ver configuración privada | PENDIENTE INSTITUCIONAL | ____ |
| 3.2 | Nombres de las personas usuarias | **Usuarios** › Nombre completo | Ver configuración privada | PENDIENTE INSTITUCIONAL | ____ |
| 3.3 | Cargo de cada persona (sale bajo la firma, `{cargo}`) | **Usuarios** › Cargo, o cada persona en **Mi perfil** | Exporte: cargos con escrituras distintas y 5 vacíos (P-10). Ver configuración privada | PENDIENTE INSTITUCIONAL | ____ |
| 3.4 | Quién firma cada tipo de documento | No se configura por tipo: firma **quien emite** (o el edil elegido por el auxiliar) con su firma registrada | Diseño del aplicativo | PENDIENTE INSTITUCIONAL (confirmar que es lo correcto para cada tipo) | ____ |
| 3.5 | Cuenta administradora institucional | **Usuarios** | Lleva el nombre de una persona (P-09). El seeder crea `admin@jal.gov.co` en instalaciones nuevas | PENDIENTE INSTITUCIONAL | ____ |
| 3.6 | Administradores titular y suplente | **Usuarios** › rol Administrador | Hoy 1 administrador activo | PENDIENTE INSTITUCIONAL | ____ |
| 3.7 | Responsable del tratamiento de datos | Fuera del sistema | Sin definir | REQUIERE VALIDACIÓN JURÍDICA | ____ |
| 3.8 | Cuenta de Google de la JAL (Drive) | **Copias de seguridad** › Conectar con Google Drive | Ver [Traspaso de cuentas](../../12_ENTREGA/TRASPASO_DE_CUENTAS_A_LA_JAL.md) | PENDIENTE INSTITUCIONAL | ____ |

## 4. Imagen institucional

| # | Dato | Dónde se configura | Fuente actual | Estado | Valor confirmado por la JAL |
|---|---|---|---|---|---|
| 4.1 | Logo institucional (URL) | **Configuración JAL** › Dirección (URL) del logo institucional | Se guarda y se ve en la vista previa, pero **no se usa en los documentos** (revisado en el código) | PENDIENTE TÉCNICO / INSTITUCIONAL | ____ |
| 4.2 | Escudos e imágenes de encabezado y pie | Dentro de cada Word (4 imágenes por plantilla) | Plantillas entregadas por la JAL | REQUIERE VALIDACIÓN JURÍDICA (autorización de uso de escudos; punto 14 de la [Lista de verificación previa](../../12_ENTREGA/ACTA_DE_VERIFICACION_PREVIA.md)) | ____ |
| 4.3 | Encabezado de entidad | Dentro de cada Word | Tres versiones: «MUNICIPIO DE MEDELLÍN» (Labor Social), «DISTRITO ESPECIAL DE CIENCIA, TECNOLOGÍA E INNOVACIÓN» (Citación, Comunicado, Liderazgo) y «ALCALDÍA DE MEDELLÍN DISTRITO ESPECIAL…» (Residencia) (P-13) | PENDIENTE INSTITUCIONAL | ____ |
| 4.4 | Lema | Dentro de cada Word | «La América PosicionanDOCE hacia el Futuro» (igual en las 5) | PENDIENTE INSTITUCIONAL | ____ |
| 4.5 | Identificación en el pie | Dentro de cada Word | «Junta Administradora Local – Comuna 12 La América» + dirección, teléfono, correo y sitio | PENDIENTE INSTITUCIONAL | ____ |
| 4.6 | Encabezado de documentos hechos **sin conexión** | Fijo en `clientDocumentGenerator.js` («JUNTA ADMINISTRADORA LOCAL — MEDELLÍN», «Firma del(la) Edil(a)») | Código | PENDIENTE TÉCNICO (no usa los datos de Configuración) | ____ |

## 5. Tipos de documento y textos de plantillas

| # | Dato | Dónde se configura | Fuente actual | Estado | Valor confirmado por la JAL |
|---|---|---|---|---|---|
| 5.1 | Tipos activos | **Tipos de documento** › Activar / Desactivar | Producción: Certificado de Residencia, Carta Labor Social, Citación a Sesión, Comunicado Oficial. Inactivos: Certificado de Liderazgo, Constancia de Residencia y los sembrados sin plantilla | PENDIENTE INSTITUCIONAL | ____ |
| 5.2 | Nombre visible de la labor social | **Tipos de documento** › Nombre del tipo | «Carta Labor Social» (seeder) o «Certificado Labor Social» (archivo de configuración, P-17). Confirmar cuál ve hoy la JAL | PENDIENTE INSTITUCIONAL | ____ |
| 5.3 | Texto legal del Certificado de Residencia (normas citadas, juramento, «a petición de la interesada», «para postulación a educación superior») | Dentro del Word | Plantilla entregada (P-15: dejar como está) | REQUIERE VALIDACIÓN JURÍDICA | ____ |
| 5.4 | Texto legal de la Citación a Sesión (Acuerdo 025 de 1991, Ley 136 de 1994, Ley 2086 de 2021, advertencia disciplinaria) | Dentro del Word | Plantilla entregada | REQUIERE VALIDACIÓN JURÍDICA | ____ |
| 5.5 | Texto del Certificado Labor Social y del de Liderazgo | Dentro del Word | Plantillas entregadas | PENDIENTE INSTITUCIONAL | ____ |
| 5.6 | Resaltados amarillos y segunda página casi vacía de la Citación | Dentro del Word | P-16 | PENDIENTE INSTITUCIONAL | ____ |
| 5.7 | «Radicado No. {numero_radicado}» bajo la fecha | Dentro del Word | Agregado en las 5 plantillas (P-06) | COMPLETADO | ____ |
| 5.8 | Formato de fechas (en letras) | Código, igual para todos | P-06 / §4 de Configuración institucional | PENDIENTE INSTITUCIONAL | ____ |
| 5.9 | Texto de la política de privacidad del personal | Fijo en `HabeasDataPage.jsx` | Código | REQUIERE VALIDACIÓN JURÍDICA | ____ |
| 5.10 | Módulos activos (copias, reportes, notificaciones, tipos, auditoría) | **Configuración JAL** › Módulos activos | Configuración actual | PENDIENTE INSTITUCIONAL | ____ |

---

## Hallazgos para la JAL

1. Dirección, teléfono, correo y sitio web están **duplicados**: en Configuración y escritos dentro de los Word. Solo la Citación usa la variable del correo. Recomendación: cambiar las plantillas para usar `{jal_direccion}`, `{jal_telefono}`, `{jal_correo}` y `{jal_sitio_web}` (PENDIENTE TÉCNICO).
2. El logo de Configuración no aparece en ningún documento.
3. Los documentos hechos sin conexión usan un encabezado fijo, distinto del de las plantillas.

## Firmas

| | Por la JAL | Quien revisa (técnico) |
|---|---|---|
| Nombre | ____ | ____ |
| Cargo | ____ | ____ |
| Firma | ____ | ____ |
| Fecha | ____ | ____ |
