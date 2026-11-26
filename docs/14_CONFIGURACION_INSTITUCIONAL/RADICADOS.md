# Cómo funciona el radicado

Cada documento que emite el Gestor JAL recibe un **número de radicado** único dentro de su JAL. Sale impreso en el documento, en el nombre del archivo (Drive, Storage y equipo local) y en el registro de documentos, donde se puede buscar.

Revisado y ajustado el 26-11-2026 para que el mismo esquema sirva a cualquier comuna sin tocar el código.

## 1. Formato

```
2026 - JALC12 - SAL - 000001
 │       │       │      └─ Consecutivo de 6 dígitos
 │       │       └──────── Serie según el tipo de trámite
 │       └──────────────── Código de dependencia de la JAL
 └──────────────────────── Año (hora de Colombia)
```

| Parte | De dónde sale | Cómo se cambia |
|---|---|---|
| Año | Fecha de emisión en la zona horaria de la JAL (`America/Bogota` por defecto) | Variable de entorno `JAL_ZONA_HORARIA` (solo para una instalación fuera de Colombia) |
| Código de dependencia | `jals.config.codigo_dependencia`. Solo letras y números, máximo 20, se guarda en mayúsculas. Si está vacío sale `JAL` | «Configuración JAL» en el aplicativo (administrador), o el archivo de `scripts/configurar-jal.js` |
| Serie | Tipo de trámite del tipo de documento: `salida` → `SAL`, `entrada` → `ENT`, `interno` → `INT` | «Tipos de documento» (administrador) |
| Consecutivo | Contador por JAL + año + serie, en la tabla `radicado_counters` | No se edita a mano (ver sección 5) |

**Convención para replicar:** cada comuna usa `JALC` más su número: `JALC1`, `JALC2`, …, `JALC12`, `JALC16`. Así un radicado dice de qué JAL es aunque se mire fuera del sistema. La Comuna 12 usa `JALC12` (decisión de Albert, 26-11-2026).

## 2. Reglas

- **Consecutivo propio por JAL, por año y por serie.** Una comuna nueva empieza en `000001`. Las series `SAL`, `ENT` e `INT` cuentan por separado.
- **Se reinicia el 1 de enero** en hora de Colombia. Un documento emitido el 31 de diciembre a las 11 p. m. sale con el año que termina. Antes el servidor usaba la hora UTC y desde las 7 p. m. de ese día ya asignaba el año siguiente; quedó corregido.
- **Sin huecos ni repetidos.** El número se reclama dentro de la misma transacción que arma el documento y lo guarda. Si algo falla, todo se revierte y el número queda libre para el siguiente. El contador avanza con una sola instrucción atómica (`INSERT … ON CONFLICT … last_value + 1`), así que dos personas emitiendo a la vez nunca reciben el mismo número.
- **Único dentro de la JAL** (índice `idx_documents_jal_numero_radicado_unique` sobre `jal_id` + `numero_radicado`, migración 33). Antes era único en toda la base y una segunda JAL con el código por defecto no podía emitir su primer documento (MJ-02, cerrado).
- **Dos JAL de la misma base no pueden usar el mismo código.** «Configuración JAL» lo rechaza con un mensaje claro y el script de configuración lo marca como error.
- **Cambiar el código no reinicia el consecutivo.** Si la JAL va en `000057` y cambia de código, el siguiente sale con el código nuevo y `000058`. Los documentos ya emitidos conservan su radicado.
- **Un documento borrado no libera su número.** El consecutivo no retrocede.
- **Sin conexión:** el documento se prepara en el equipo pero el radicado lo asigna el servidor al sincronizar. Si el mismo documento se reenvía, el servidor devuelve el que ya tenía, no uno nuevo.

## 3. Dónde aparece

| Lugar | Cómo |
|---|---|
| Documento impreso | Línea «Radicado No. …» bajo la fecha en las 5 plantillas oficiales (Certificado de Residencia, Certificado Labor Social, Certificado de Liderazgo, Citación a Sesión y Comunicado Oficial). Los tipos sin plantilla también la llevan |
| Plantillas nuevas | Escribir `{numero_radicado}` donde deba salir. El aplicativo la llena solo; no hay que crearla como campo |
| Nombre del archivo | Copias en Drive, Storage y equipo local: `<radicado>.docx` y `.pdf` |
| Aplicativo | Pantalla de resultado al emitir, registro de documentos y búsqueda por radicado |

El script `configurar-jal.js` avisa qué plantillas no imprimen `{numero_radicado}`.

## 4. Configurar el radicado de una comuna nueva

1. Instalar el aplicativo para la nueva JAL ([Estrategia multi-JAL](../08_REPLICACION/ESTRATEGIA_MULTIJAL.md)).
2. En el archivo de configuración (`backend/config-jal/<comuna>.json`) poner `"codigo_dependencia": "JALC<n>"`, o escribirlo en «Configuración JAL».
3. Revisar en «Tipos de documento» que cada tipo tenga el trámite correcto (casi todos son `salida`).
4. Emitir un documento de prueba y comprobar que sale `AÑO-JALC<n>-SAL-000001`. Si debe arrancar limpio, hacer el reinicio de la sección 5.

## 5. Reiniciar el consecutivo (solo antes de emitir documentos reales)

Se hizo una vez en la Comuna 12, el 25-11-2026, para borrar los documentos de prueba (P-18 en [Pendientes](PENDIENTES_Y_DUDAS.md)). Pasos:

1. Respaldo completo de `documents`, `document_copies` y `radicado_counters`.
2. Borrar los documentos de prueba y sus registros de copias.
3. Poner `last_value = 0` en `radicado_counters` para esa JAL.
4. Registrar el cambio en `audit_logs`.

Con documentos reales emitidos **no se reinicia**: rompería la secuencia oficial.

## 6. Archivos

| Archivo | Qué hace |
|---|---|
| `backend/src/services/radicadoService.js` | Arma el número y avanza el contador |
| `backend/src/utils/zonaHoraria.js` | Año y fecha en hora de Colombia (`JAL_ZONA_HORARIA`) |
| `backend/src/services/documentService.js` | Reclama el radicado dentro de la transacción del documento |
| `backend/src/controllers/jalConfigController.js` | Guarda el código y evita que dos JAL usen el mismo |
| `backend/migrations/20260101000024-…`, `…000033-radicado-unico-por-jal.js` | Columna, contador e índice único por JAL |
| `backend/tests/integration/radicado-multijal.integration.test.js` | Dos JAL en la misma base: códigos, consecutivos y unicidad |
| `backend/src/__tests__/radicadoService.test.js`, `zonaHoraria.test.js` | Formato, relleno con ceros y cambio de año |
