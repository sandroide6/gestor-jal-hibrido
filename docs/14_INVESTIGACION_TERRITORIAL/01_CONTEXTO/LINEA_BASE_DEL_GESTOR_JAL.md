# Línea base del Gestor JAL para la expansión territorial

**Fecha de corte:** 19-11-2026 · **Versión del software analizada:** 2.1.0, rama `main`, commit `93316ff` · **Alcance:** síntesis del estado real del aplicativo como punto de partida de la investigación. No repite la documentación existente: enlaza la fuente de verdad de cada tema.

## 1. Propósito original

El Gestor JAL nació para resolver un problema concreto de la Junta Administradora Local (JAL) de la Comuna 12 – La América: cada documento oficial (certificados de residencia, constancias de liderazgo, cartas de labor social, citaciones y comunicados) se elaboraba copiando una plantilla de Word, llenándola a mano y guardándola en una carpeta. El resultado eran plantillas desactualizadas, documentos sin radicado consecutivo, archivos difíciles de recuperar y ningún registro de quién emitió qué ([Contexto y alcance](../../01_GESTION/CONTEXTO_Y_ALCANCE.md#3-problema-que-resuelve)).

El aplicativo convierte ese trabajo en un flujo único: elegir el tipo de documento, diligenciar un formulario guiado, revisar, emitir con radicado y firma, y conservar Word y PDF con trazabilidad.

**Limitación de partida:** no existen mediciones previas de tiempos, errores ni volumen de documentos en la Comuna 12. Los beneficios están descritos, pero **no cuantificados**. Esta investigación propone cómo medirlos (ver [Indicadores de impacto](../12_SEGUIMIENTO/INDICADORES_DE_IMPACTO.md)).

## 2. Marco institucional en que se desarrolló

| Hecho | Fuente | Estado |
|---|---|---|
| El desarrollo y soporte se reportan en el contrato de prestación de servicios PS 2779 con la I. U. Pascual Bravo, derivado del contrato interadministrativo 4600108028 de 2026 con el Distrito de Medellín | Actas `AcC12_220926_*` y `AcC12_251026_*` (formato FO-FOCI-104 de la Secretaría de Participación Ciudadana – Subsecretaría de Organización Social) | Corroborado en actas; contrato firmado no disponible |
| Parte del software es anterior al contrato (versión 2.0.0 del 14-05-2026) | `CHANGELOG.md` | Relevante para la titularidad |
| Beneficiario: "Junta Administradora Local (JAL) — Comuna 12", barrio La América | Actas de septiembre y octubre de 2026 | Corroborado |

## 3. Funcionalidades implementadas

Fuente de verdad: [Manual funcional](../../04_PRODUCTO/MANUAL_FUNCIONAL.md) y [Matriz de requisitos](../../01_GESTION/MATRIZ_REQUISITOS.md).

| Módulo | Estado | Relevancia para otras JAL |
|---|---|---|
| Crear documento por pasos, con revisión previa | Verificado | Transversal |
| Radicado consecutivo `AAAA-CÓDIGO-ENT/SAL/INT-000001` por JAL, año y tipo de trámite | Verificado en una JAL | Transversal; el código es configurable |
| Plantillas `.docx` con 10 tipos de campo, configurables desde el panel | Verificado | Configurable por JAL |
| Firma escaneada del edil o del firmante | Verificado | Validar en cada JAL |
| Usuarios y roles (administrador, edil, auxiliar), cambio de clave obligatorio, verificación en dos pasos opcional | Verificado | Transversal |
| Búsqueda, revisión por edil, reportes con exportación a Excel | Verificado | Transversal |
| Auditoría de acciones | Verificado | Transversal |
| Copias de documentos en Google Drive de la JAL y depósito temporal | Implementado | Configurable por JAL |
| Respaldo diario cifrado de la base con restauración de prueba | Verificado (4 corridas exitosas, 18 y 19-11-2026) | Por instalación |
| Modo sin conexión (PWA) con sincronización sin duplicar radicados | Implementado, verificado con pruebas unitarias | Transversal; útil donde la conectividad es irregular |
| Alta de nuevas JAL desde la aplicación | **No existe** | Brecha MJ-01 |
| Rol de supervisión (solo lectura) | **No existe** | Útil para la Subsecretaría |

## 4. Arquitectura e infraestructura

Fuente de verdad: [Arquitectura general](../../03_ARQUITECTURA/ARQUITECTURA_GENERAL.md) y [Modelo de datos](../../03_ARQUITECTURA/MODELO_DE_DATOS.md).

```
Navegador (React 18 + Vite, PWA con IndexedDB)
   └─HTTPS─> Cloudflare Pages (frontend y proxy /v1)
                └─> Render, plan gratuito (Node 24 + Express + LibreOffice en Docker)
                       ├─> Supabase PostgreSQL y Storage (plan gratuito)
                       └─> Google Drive de la JAL (documentos definitivos)
GitHub Actions: integración continua, respaldo diario cifrado, monitor, portal en GitHub Pages
```

**Hallazgo clave para la expansión:** el modelo de datos ya es multi-JAL. La tabla `jals` y la columna `jal_id` están en usuarios, tipos de documento, documentos, auditoría, colas, copias y consecutivos, y el aislamiento entre dos JAL **pasó las pruebas** (S27–S34). Lo que falta está identificado en la [Estrategia multi-JAL](../../08_REPLICACION/ESTRATEGIA_MULTIJAL.md): alta de JAL (MJ-01), radicado único global que choca entre JAL con el mismo código (MJ-02, reproducido), aislamiento impuesto solo por la aplicación (MJ-04) e integraciones compartidas (MJ-05). En el frontend, el nombre de la JAL se toma de `VITE_JAL_NOMBRE` con "JAL Comuna 12 · La América" como valor por defecto, es decir, depende de cada compilación (`frontend/src/components/ui/AppLayout.jsx:16`).

## 5. Identidad visual

Fuente de verdad: [Sistema de diseño](../../design/02-sistema-de-diseno.md). Papel `#F6F3EC`, verde institucional `#193B35`, terracota `#9B4133` para radicado y foco, tipografía base de 17 px, títulos con serifa, contrastes medidos (texto 13,27:1). Es una identidad neutra del Gestor JAL, no de la Comuna 12: puede mantenerse para todas las JAL. Lo propio de cada JAL va en el nombre, el logo y las plantillas.

## 6. Modelo de almacenamiento

- Datos estructurados en PostgreSQL (Supabase): 20 MB en uso frente a un límite gratuito de 500 MB ([Preparación para producción](../../13_CIERRE/PRODUCTION_READINESS.md#4-costos-y-límites-de-los-planes-gratuitos)).
- Documentos definitivos en Google Drive de la JAL (~0,5 MB por documento); depósito temporal en Supabase Storage.
- Respaldo cifrado diario como artefacto de GitHub Actions (30 días). **Riesgo:** en un repositorio público, cualquiera puede descargar el archivo cifrado (hallazgo H-3 de la auditoría del 19-11-2026).

## 7. Costos de operación

Hoy el costo monetario directo es **cero**: todos los servicios están en planes gratuitos y a nombre de cuentas personales. El costo real está en otra parte:

| Costo | Situación |
|---|---|
| Horas de desarrollo y soporte | Cubiertas por el contrato PS 2779 (hasta diciembre de 2026, fecha por confirmar) |
| Dependencia de cuentas personales | GitHub, Render, Supabase, Cloudflare y Google Drive son personales (hallazgo de la auditoría final) |
| Riesgo de los planes gratuitos | Render se duerme a los 15 minutos sin uso; Supabase pausa tras 7 días sin actividad. Límites detallados en [Límites de servicios gratuitos](../08_DISTRIBUCION/LIMITES_DE_SERVICIOS_GRATUITOS.md) |

## 8. Licenciamiento y propiedad intelectual

Fuente de verdad: [Análisis de licencias y PI](../../10_LEGAL_Y_LICENCIAS/ANALISIS_DE_LICENCIAS_Y_PI.md) y [Decisiones jurídicas pendientes](../../10_LEGAL_Y_LICENCIAS/DECISIONES_JURIDICAS_PENDIENTES.md). No hay archivo `LICENSE`; el README declara derechos reservados a nombre del desarrollador; la titularidad patrimonial **no está resuelta** (DJ-01) porque no se tuvo el contrato. Esta investigación propone un modelo de licenciamiento en [Modelo de licenciamiento y transferencia](../10_NORMATIVA/MODELO_DE_LICENCIAMIENTO_Y_TRANSFERENCIA.md).

## 9. Estado de madurez para la expansión

La auditoría final del 19-11-2026 (carpeta compartida del proyecto, `auditoria-final-2026-11-19/INFORME_AUDITORIA_FINAL.md`; no está en el repositorio) concluye:

| Modalidad | Veredicto |
|---|---|
| Seguir usando la app en la Comuna 12 | Sí, con condiciones (radicado en el certificado, verificación en dos pasos, responsable del tratamiento de datos) |
| Compartir el código tal como está | No: plantillas con datos de contacto en repositorio público, sin licencia, titularidad sin resolver |
| Entregar una instalación a otra JAL | No todavía: plantillas de la Comuna 12, cuentas personales, documentación de entrega desactualizada |

Estas condiciones son los **prerrequisitos** del plan de expansión (fase 0 del [Plan de implementación](../09_IMPLEMENTACION/PLAN_DE_IMPLEMENTACION.md)).
