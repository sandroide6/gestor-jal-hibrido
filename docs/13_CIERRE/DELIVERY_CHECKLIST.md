# Lista de entrega institucional — Gestor JAL 2.1.0

> **Vigencia (26-11-2026).** Lista del 17-11-2026. La vigente es la [lista de verificación de entrega](../17_PAQUETE_DE_ENTREGA/12_LISTA_DE_VERIFICACION_DE_ENTREGA.md). Estado vigente y qué leer según quién es usted: [`docs/17_PAQUETE_DE_ENTREGA/14_INDICE_MAESTRO.md`](../17_PAQUETE_DE_ENTREGA/14_INDICE_MAESTRO.md).

**Fecha:** 17-11-2026. Estado actualizado del [inventario de entregables](../12_ENTREGA/INVENTARIO_ENTREGABLES.md) (31-10) y de los [pendientes de entrega](../12_ENTREGA/PENDIENTES_DE_ENTREGA.md).

✅ listo · ⚠️ listo con observación · ❌ falta · 🔒 depende de una decisión

## 1. Qué se entrega

| # | Elemento | Estado | Dónde | Observación |
|---|---|---|---|---|
| 1 | Aplicativo funcionando | ✅ | https://gestor-jal.pages.dev | Verificado el 17-11 |
| 2 | Código fuente, versión etiquetada | ⚠️ | Repositorio, etiqueta `v2.1.0` al aprobar (por crear) | Forma de entrega según el modelo legal (🔒) |
| 3 | Accesos: usuario administrador de la JAL | ⚠️ | En la app | Activar verificación en dos pasos (A-03) |
| 4 | Accesos a servicios (GitHub, Render, Supabase, Cloudflare, Google) | ❌ 🔒 | Cuentas personales | Decidir si se transfieren (DJ-10) |
| 5 | Manual de usuario | ✅ | [Manual funcional](../04_PRODUCTO/MANUAL_FUNCIONAL.md) y Ayuda dentro de la app y en el portal | |
| 6 | Manual de administrador | ✅ | [Guía de administración](../04_PRODUCTO/GUIA_DE_ADMINISTRACION.md) | |
| 7 | Manual de instalación y despliegue | ✅ | [Instalación](../06_DESPLIEGUE/INSTALACION_Y_DESPLIEGUE.md), [Cloudflare Pages](../06_DESPLIEGUE/CLOUDFLARE_PAGES.md) | |
| 8 | Manual de mantenimiento y recuperación | ✅ | [MAINTENANCE_GUIDE.md](MAINTENANCE_GUIDE.md), [Runbook](../07_OPERACION/RUNBOOK_INCIDENTES.md), [Respaldo y restauración](../07_OPERACION/RESPALDO_Y_RESTAURACION.md) | |
| 9 | Arquitectura, modelo de datos, API, decisiones | ✅ | [03_ARQUITECTURA](../03_ARQUITECTURA/) | |
| 10 | Videos demostrativos y tutoriales | ⚠️ | Portal (Tutoriales) y carpeta de entrega del proyecto | Sin voz ni subtítulos (P-12) |
| 11 | Evidencias de funcionamiento | ✅ | [`11_CALIDAD/evidencias/`](../11_CALIDAD/evidencias/) (octubre y 17-11) | |
| 12 | Informes técnicos | ✅ | [AUDIT_REPORT](AUDIT_REPORT.md), [SECURITY_REPORT](SECURITY_REPORT.md), [TEST_REPORT](TEST_REPORT.md), [PRODUCTION_READINESS](PRODUCTION_READINESS.md) | |
| 13 | Condiciones de uso y licencia | ❌ 🔒 | [LEGAL_AND_LICENSING.md](LEGAL_AND_LICENSING.md) | Falta decidir titularidad y licencia |
| 14 | Información de autoría | ✅ | README | Santiago Echeverri (confirmado el 17-11) |
| 15 | Inventario de componentes de terceros | ✅ | [Componentes de terceros](../10_LEGAL_Y_LICENCIAS/COMPONENTES_DE_TERCEROS.md), `dependencias-npm-produccion.csv` | Regenerar si cambian dependencias |
| 16 | Política de privacidad y tratamiento de datos | ❌ 🔒 | [Protección de datos](../09_SEGURIDAD_Y_PRIVACIDAD/PROTECCION_DE_DATOS.md) | Falta responsable del tratamiento (C-01) |
| 17 | Alcance y limitaciones | ✅ | [PROJECT_STATUS.md](PROJECT_STATUS.md) | |
| 18 | Responsabilidades posteriores a la entrega | ⚠️ | [LEGAL_AND_LICENSING.md §7](LEGAL_AND_LICENSING.md#7-responsabilidades-propuesta-para-el-acta) | Propuesta, por acordar |
| 19 | Capacitación con evidencia | ❌ | — | Listas de asistencia (P-13) |
| 20 | Acta de entrega | ❌ 🔒 | Partir del [acta de verificación previa](../12_ENTREGA/ACTA_DE_VERIFICACION_PREVIA.md) | Se firma cuando 4, 13 y 16 estén resueltos |

## 2. Clasificación de la información

| Nivel | Qué incluye | Dónde puede estar |
|---|---|---|
| **Pública** | Portal, manual de usuario, tutoriales con datos ficticios, descripción del producto | Portal (`https://gestor-jal.pages.dev/portal/`) |
| **Interna** (JAL y entidad) | Manual de administración, informes técnicos, arquitectura, guía de mantenimiento, evidencias de prueba | Repositorio (si se vuelve privado) o carpeta de entrega |
| **Confidencial** | Datos de ciudadanos y documentos emitidos, usuarios, auditoría, respaldos cifrados, plantillas con datos de contacto | Solo en la app, Supabase, Drive de la JAL y los respaldos cifrados |
| **Exclusiva del desarrollador** (o de quien asuma la operación) | Contraseñas y claves de los servicios (`JWT_PRIVATE_KEY`, `ENCRYPTION_KEY`, `BACKUP_PASSPHRASE`, `SUPABASE_DB_URL`, `TS_AUTHKEY`, credenciales de Google), acceso a las cuentas, borradores legales y contratos | Gestor de contraseñas; nunca en el repositorio ni en correos |

Hoy la información **interna** está en un repositorio **público** (ver A-04).

## 3. Antes de firmar el acta

1. Resolver titularidad y licencia (LEGAL §3 y §4).
2. Designar responsable del tratamiento y adoptar autorización y aviso (C-01).
3. Decidir sobre las cuentas de servicio (transferir o mantener con contrato de soporte).
4. Confirmar que el respaldo automático corre (A-01) y activar la verificación en dos pasos (A-03).
5. Capacitación con listas de asistencia.
6. Etiquetar la versión final `v2.1.0` sobre el commit aprobado.
