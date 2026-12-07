# Acta de transferencia tecnológica

**Formato EO-12-02 · versión 1.0 (30-11-2026)** · Borrador. REQUIERE VALIDACIÓN JURÍDICA antes de firmarse.

Deja constancia de que el **responsable técnico** que recibe puede operar, mantener y recuperar el Gestor JAL **sin ayuda** de quien entrega. Procedimiento de referencia: [Guía de transferencia técnica](../../12_ENTREGA/GUIA_DE_TRANSFERENCIA_TECNICA.md) y [Traspaso de cuentas a la JAL](../../12_ENTREGA/TRASPASO_DE_CUENTAS_A_LA_JAL.md).

Esta acta **no** transfiere titularidad de derechos (ver [Acta de entrega y recepción §5](ACTA_DE_ENTREGA_Y_RECEPCION.md#5-parte-c-titularidad-de-derechos)). **No** escriba contraseñas, claves ni tokens en esta acta.

**Acta No.** ____ · **Fecha:** ____ · **Lugar:** ____ · **Acta de entrega relacionada:** ____

## 1. Participantes

| | Entrega | Recibe (responsable técnico) | Por la JAL |
|---|---|---|---|
| Nombre | ____ | ____ | ____ |
| Cargo | ____ | ____ | ____ |

## 2. Conocimiento transferido

| # | Tema | Documento | Explicado | Practicado por quien recibe |
|---|---|---|---|---|
| 1 | Arquitectura y repositorios | [Manual técnico](../07-Manuales/MANUAL_TECNICO.md) | ☐ | ☐ |
| 2 | Correr el proyecto y las pruebas | README del repositorio | ☐ | ☐ |
| 3 | Publicar un cambio y volver atrás | [Guía de mantenimiento](../../13_CIERRE/MAINTENANCE_GUIDE.md) §3–4 | ☐ | ☐ |
| 4 | Respaldo diario y restauración | [Respaldo y restauración](../../07_OPERACION/RESPALDO_Y_RESTAURACION.md) | ☐ | ☐ |
| 5 | Incidentes (Render, Supabase, tamaño, secretos) | [Runbook](../../07_OPERACION/RUNBOOK_INCIDENTES.md) | ☐ | ☐ |
| 6 | Traslado entre entornos y plan de emergencia | [Traslado](../../07_OPERACION/TRASLADO_Y_RESTAURACION_ENTRE_ENTORNOS.md) | ☐ | ☐ |
| 7 | Configuración institucional y radicado | [Configuración](../../14_CONFIGURACION_INSTITUCIONAL/CONFIGURACION_INSTITUCIONAL.md), [Radicados](../../14_CONFIGURACION_INSTITUCIONAL/RADICADOS.md) | ☐ | ☐ |
| 8 | Instalador de Windows (si aplica) | `deploy/windows-local/LEEME.md` | ☐ | ☐ ☐ No aplica |
| 9 | Plan de mantenimiento y continuidad | [13-Mantenimiento](../13-Mantenimiento/README.md) | ☐ | ☐ |

## 3. Pruebas de salida (las hace quien recibe, sin ayuda)

| # | Prueba | Resultado | Evidencia |
|---|---|---|---|
| 1 | Restaurar el último respaldo en una base vacía y ver «todos los conteos coinciden» | ☐ Pasa ☐ Falla | ____ |
| 2 | Lanzar a mano «Respaldo diario» y verlo en verde | ☐ Pasa ☐ Falla | ____ |
| 3 | Comprobar `/v1/health` en `ok` | ☐ Pasa ☐ Falla | ____ |
| 4 | Despertar Render con el Deploy Hook | ☐ Pasa ☐ Falla | ____ |
| 5 | Resolver un incidente simulado del runbook (cuál: ____) | ☐ Pasa ☐ Falla | ____ |
| 6 | Volver a una versión anterior en un entorno de prueba | ☐ Pasa ☐ Falla ☐ No aplica | ____ |

## 4. Accesos recibidos (sin contraseñas)

| Servicio | Cuenta dueña | Acceso de quien recibe confirmado | Dos pasos activos | Desarrollador retirado o con rol limitado y fecha de fin |
|---|---|---|---|---|
| Correo titular de la JAL | ____ | ☐ | ☐ | ____ |
| GitHub (organización) | ____ | ☐ | ☐ | ____ |
| Supabase | ____ | ☐ | ☐ | ____ |
| Render | ____ | ☐ | ☐ | ____ |
| Cloudflare | ____ | ☐ | ☐ | ____ |
| Google Cloud / Drive | ____ | ☐ | ☐ | ____ |
| cron-job.org y otros | ____ | ☐ | ☐ | ____ |

Frase `BACKUP_PASSPHRASE` y frases anteriores: guardadas por ____ en ____ (sin escribir la frase).

## 5. Pendientes técnicos que recibe

| Pendiente | Estado | Responsable | Fecha meta |
|---|---|---|---|
| Prueba del instalador en Windows real | REQUIERE PRUEBA PRESENCIAL | ____ | ____ |
| Procedimiento para recuperar al único administrador | PENDIENTE TÉCNICO | ____ | ____ |
| ____ | ____ | ____ | ____ |

## 6. Firmas

| | Entrega | Recibe | Por la JAL |
|---|---|---|---|
| Nombre | ____ | ____ | ____ |
| Firma | ____ | ____ | ____ |
| Fecha | ____ | ____ | ____ |
