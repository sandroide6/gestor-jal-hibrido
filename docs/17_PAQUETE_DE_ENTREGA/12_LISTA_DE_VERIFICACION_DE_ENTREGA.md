# Lista de verificación de entrega

**Corte:** 26-11-2026. Reemplaza la lista del 17-11-2026 (`docs/13_CIERRE/DELIVERY_CHECKLIST.md`). Para incorporar una JAL nueva se usa además el formato F-01 del plan maestro (PR #58).

✅ hecho y verificado · ⏳ en curso o depende de otra PR · ❌ falta · 🔒 depende de una decisión o de un tercero

**Tipo:** **B** bloqueante para distribuir a otra institución · **C** condición para firmar el acta · **O** opcional.

## 1. Decisiones institucionales y jurídicas

| # | Punto | Tipo | Estado | Responsable | Cómo se verifica |
|---|---|---|---|---|---|
| 1.1 | Respuesta escrita sobre titularidad (I.U. Pascual Bravo, Distrito) | B | ❌ 🔒 | Autor, Albert | Documento firmado |
| 1.2 | Licencia publicada en `main` (`LICENSE`, `NOTICE`, campo `license`) | B | ❌ 🔒 (PR #46 lista) | Autor | Archivo en `main` |
| 1.3 | Responsable del tratamiento de datos designado; política, aviso y autorización adoptados; decisión sobre servidores fuera del país | B | ❌ 🔒 | Distrito / JAL | Acto de designación |
| 1.4 | Entidad operadora y responsable técnico designados | B | ❌ 🔒 | Albert, Distrito | Comunicación escrita |
| 1.5 | Validación jurídica de las plantillas (competencia para certificar residencia; escudos) | C | ❌ 🔒 | JAL, jurídica | Concepto o plantillas ajustadas |
| 1.6 | Concepto del Archivo sobre radicado propio y retención | C | ❌ 🔒 | Archivo del Distrito | Concepto escrito |
| 1.7 | Aprobación del plan maestro (D-01) y de este paquete | C | ⏳ | Albert | Fusión de las PR #58 y de esta |

## 2. Técnico

| # | Punto | Tipo | Estado | Responsable | Cómo se verifica |
|---|---|---|---|---|---|
| 2.1 | Aplicativo en producción y salud de la base | — | ✅ | — | `/v1/health` 200 el 26-11-2026 |
| 2.2 | Pruebas automáticas en verde | — | ✅ | — | 590 + 154 + 15 el 26-11-2026 |
| 2.3 | Respaldo programado funcionando | — | ✅ | — | 8 ejecuciones con éxito, 22 a 26-11-2026 |
| 2.4 | Copias de documentos en Drive verificadas | — | ✅ | — | Verificado el 17-11-2026 |
| 2.5 | Auditoría de seguridad del 26-11 corregida | — | ✅ salvo A-3 | — | PR #56 |
| 2.6 | Cerrar A-3 (firma enviada al crear) | B | ❌ 🔒 | Autor con decisión de Albert | Prueba automática (N1-01) |
| 2.7 | Rotar la clave del proxy | C | ❌ | Albert | 403 con la clave vieja |
| 2.8 | Activar 2FA del administrador | C | ❌ | Administrador | Perfil |
| 2.9 | Decidir PR abiertas (#42, #45, #46, #47, #58) | C | ⏳ | Albert | Fusionadas o cerradas |
| 2.10 | Cerrar `CHANGELOG.md` y etiquetar `v2.2.0` | B | ❌ | Autor | Etiqueta en GitHub |
| 2.11 | Activar el reporte privado de vulnerabilidades | C | 🔒 pendiente de validación | Albert | *Settings › Code security* |
| 2.12 | Canal de avisos de fallas | O | ❌ (omitido a propósito) | Albert | Aviso de prueba |
| 2.13 | Exigir la aceptación de la política en el servidor (P-19) | O | ❌ | Técnico | Prueba automática |
| 2.14 | Mejoras M-08 a M-13 (M-12 antes de la 2.ª instalación, M-13 antes de la 3.ª) | O | ❌ | Técnico | Criterios de la hoja de ruta |

## 3. Cuentas, accesos y secretos

| # | Punto | Tipo | Estado | Responsable |
|---|---|---|---|---|
| 3.1 | Cuentas de GitHub, Cloudflare, Render, Supabase, Google Cloud y cron-job.org a nombre de la institución, con 2 administradores y sin tarjeta | B | ❌ 🔒 | Operador, autor |
| 3.2 | Secretos regenerados tras la transferencia (JWT, `ENCRYPTION_KEY`, proxy, frase de respaldo, Deploy Hook) | C | ❌ | Responsable técnico |
| 3.3 | Frase de cifrado de respaldos en custodia institucional (sobre cerrado y gestor de contraseñas) | C | ❌ | Operador |
| 3.4 | Cuentas del desarrollador retiradas del aplicativo y de los paneles, si así se acuerda | C | ❌ | Administrador, operador |
| 3.5 | Cuenta de Google de la JAL (no personal) conectada a Drive | C | 🔒 pendiente de validación | JAL |

## 4. Documentación y capacitación

| # | Punto | Tipo | Estado | Responsable |
|---|---|---|---|---|
| 4.1 | Paquete documental completo e índice maestro | C | ✅ (este paquete) | — |
| 4.2 | Versiones institucionales en PDF | C | ✅ | — |
| 4.3 | Corregir el `LEEME-PRIMERO.md` del paquete jurídico (AD-21) y el paso 9 de la PR #58 (AD-22); alinear la PR #58 con una instalación por JAL | C | ✅ (PR #58, commit `2dff19e`) | Autor |
| 4.4 | Capacitación del administrador y del responsable técnico, con listas de asistencia | C | ❌ | Operador, autor |
| 4.5 | Responsable técnico hizo solo un despliegue y una restauración de prueba | C | ❌ | Responsable técnico |
| 4.6 | Tutoriales con voz y subtítulos | O | ❌ | — |
| 4.7 | Prueba de usabilidad y de accesibilidad manual | O | ❌ | — |

## 5. Firma

| # | Punto | Tipo | Estado |
|---|---|---|---|
| 5.1 | Acta de entrega (F-02) con responsabilidades y fecha de fin del acompañamiento | C | ❌ hasta cumplir las secciones 1 a 4 |
| 5.2 | Acta de aceptación (F-03) | C | ❌ |

## Resumen

- **Bloqueantes (B) abiertos:** 1.1, 1.2, 1.3, 1.4, 2.6, 2.10, 3.1. Cinco son decisiones o trámites externos; dos son técnicos y cortos (A-3 y la etiqueta).
- **Hecho y verificado:** funcionamiento, pruebas, respaldos, copias, seguridad salvo A-3 y la documentación.
