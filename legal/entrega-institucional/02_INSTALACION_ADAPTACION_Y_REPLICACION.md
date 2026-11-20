# 02. Instalación, uso institucional, adaptación y replicación

**Cubre:** instalación y utilización institucional (2), adaptación y modificación (3), replicación en otras JAL (4).

> **Propuesta.** Este documento explica **cómo** se ejercen los permisos de la licencia sin crear riesgos nuevos. Los permisos mismos los da la autorización del titular ([`01_AUTORIZACION_DE_USO_Y_LICENCIA.md`](01_AUTORIZACION_DE_USO_Y_LICENCIA.md)), que **todavía no existe**.

## 1. Qué permite la licencia y qué no resuelve

| Asunto | ¿Lo resuelve la licencia MIT? | Qué más hace falta |
|---|---|---|
| Copiar, instalar y usar el código | Sí | Nada más en cuanto a derechos de autor |
| Modificarlo y adaptarlo | Sí | Nada más en cuanto a derechos de autor |
| Replicarlo en otra JAL | Sí, el código | Plantillas propias de la JAL, sin escudos ni datos ajenos |
| Usar escudos, logos o plantillas de la JAL Comuna 12 | **No** | Autorización de cada titular (C-4) |
| Tratar datos de ciudadanos | **No** | Responsable designado, política, aviso y, si aplica, autorización de los titulares de los datos (documento 05) |
| Expedir documentos con valor oficial | **No** | Que la JAL tenga competencia para el tipo de documento (C-1) y reglas internas de firma (C-3) |
| Cuentas en Supabase, Render, Cloudflare, Google y GitHub | **No** | Cuentas institucionales y contratos con los proveedores a nombre de la entidad |

## 2. Instalación y uso en la JAL Comuna 12

1. **Responsable del tratamiento designado** por escrito (B-1) y política y aviso adoptados (B-3).
2. **Cuentas institucionales**: pasar a nombre de la entidad las cuentas hoy personales (ver [`../../docs/12_ENTREGA/GUIA_DE_TRANSFERENCIA_TECNICA.md`](../../docs/12_ENTREGA/GUIA_DE_TRANSFERENCIA_TECNICA.md)).
3. **Regenerar secretos** después de la transferencia.
4. **Revisar las plantillas** (C-1, C-2): nombre del certificado de residencia y citas normativas.
5. **Repositorio privado** mientras no exista la autorización de licencia (E-2).
6. **Acta de entrega y aceptación** firmada ([`07_ACTA_DE_ENTREGA_Y_ACEPTACION.md`](07_ACTA_DE_ENTREGA_Y_ACEPTACION.md)).

## 3. Adaptación y modificación

- Quien modifique el código conserva el archivo `LICENSE` y el aviso de copyright originales. Puede añadir su propio aviso para sus cambios.
- Las modificaciones las hace por su cuenta y riesgo: el autor no responde por cambios de terceros (documento 06).
- Si la entidad contrata a un tercero para adaptarlo, conviene que el contrato diga a quién quedan los derechos sobre las mejoras y bajo qué licencia se publican. Así las mejoras pueden volver a las demás JAL **[Recomendación]**.
- Las mejoras que afecten datos personales (nuevos campos, nuevos proveedores, nuevas copias) deben reflejarse en la política y en el registro de bases de datos.

## 4. Replicación en otras JAL

Procedimiento técnico: [`../../docs/08_REPLICACION/ESTRATEGIA_MULTIJAL.md`](../../docs/08_REPLICACION/ESTRATEGIA_MULTIJAL.md) (se recomienda una instalación independiente por JAL).

Requisitos jurídicos mínimos para cada JAL nueva:

| # | Requisito | Quién |
|---|---|---|
| 1 | Licencia vigente del código (documento 01 firmado y `LICENSE` publicado) | Titular o titulares |
| 2 | Plantillas propias, sin escudos, textos, datos de contacto ni firmas de la Comuna 12 | JAL receptora |
| 3 | Autorización para usar escudos o símbolos que quiera incluir | JAL receptora ante su titular |
| 4 | Responsable del tratamiento designado y aviso de privacidad propio | Distrito o entidad que corresponda |
| 5 | Cuentas y claves propias; nunca compartir la base de otra JAL | Responsable técnico de la JAL receptora |
| 6 | Quién da soporte y mantenimiento (documento 04) | Entidad que promueva la replicación (E-3) |
| 7 | Acta de entrega propia | JAL receptora y quien instale |

**No se debe replicar** copiando la base de datos, los respaldos o las plantillas de la Comuna 12.
