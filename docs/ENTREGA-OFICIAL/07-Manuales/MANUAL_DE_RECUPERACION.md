# Manual de recuperación

**Fecha:** 30-11-2026 · **Para:** administrador de la JAL (partes marcadas «usted») y responsable técnico (partes marcadas «técnico»).

Este manual dice **qué hacer** en cada problema y **quién** lo hace. Los pasos técnicos detallados ya existen y se enlazan; no se repiten:

- [Runbook de incidentes](../../07_OPERACION/RUNBOOK_INCIDENTES.md) (nube)
- [Respaldo y restauración](../../07_OPERACION/RESPALDO_Y_RESTAURACION.md)
- [Trasladar o restaurar en otro entorno](../../07_OPERACION/TRASLADO_Y_RESTAURACION_ENTRE_ENTORNOS.md)
- [`deploy/windows-local/LEEME.md`](../../../deploy/windows-local/LEEME.md) (computador)

**Antes de cualquier paso que cambie datos (técnico):** saque un respaldo del estado actual.

---

## Tabla rápida

| Problema | Quién | Sección |
|---|---|---|
| Restaurar copias de la nube | Técnico | 1 |
| Recuperar una copia en el computador | Usted, con apoyo del técnico | 2 |
| Olvidé mi contraseña | Usuario → administrador | 3 |
| «El servidor se está despertando» (Render dormido) | Usted espera; técnico si pasa de 2 min | 4 |
| «La base de datos no responde» (Supabase pausado) | Técnico | 5 |
| Pasar la JAL a otro lugar (traslado) | Usted con el técnico | 6 |
| Nada funciona y hay que seguir atendiendo | Usted | 7 |

---

## 1. Restaurar copias de la nube (técnico)

1. Descargue el último respaldo de GitHub › *Actions* › **Respaldo diario** (archivos `.dump.gpg`, `.conteos`, `.sha256`).
2. **Ensaye primero en una base vacía** con `deploy/backup/restaurar.sh`.
3. Solo si el ensayo sale bien, restaure en producción.
4. Entre al Gestor y abra un PDF para comprobar.

Pasos exactos: [Runbook §4](../../07_OPERACION/RUNBOOK_INCIDENTES.md#4-restaurar-un-respaldo). Sin la frase `BACKUP_PASSPHRASE` ningún respaldo se puede abrir: debe estar guardada con los custodios.

> Los ZIP de **Resumen › Copias y exportación** **no sirven** para restaurar el Gestor. Solo sirven para consultar o para el plan de emergencia (sección 7).

**Si el respaldo es anterior al último radicado** (se perdieron horas): antes de emitir, el técnico ajusta el consecutivo. Ver [Si el respaldo es anterior al último radicado](../../07_OPERACION/TRASLADO_Y_RESTAURACION_ENTRE_ENTORNOS.md#si-el-respaldo-es-anterior-al-último-radicado).

## 2. Recuperar una copia en el computador (Windows)

> REQUIERE PRUEBA PRESENCIAL: esta función solo se probó en Linux.

1. Abra menú Inicio › Gestor JAL › **Centro de control del Gestor JAL**.
2. Vaya a **Recuperar una copia**.
3. En **Buscar copias en**, elija el computador o la memoria USB.
4. Toque **Buscar copias**.
5. Elija la copia.
6. Si es de la memoria, escriba la **Clave de la copia**.
7. Toque **Recuperar esta copia**.

Lo que había antes no se borra: queda en una carpeta `antes-de-restaurar-…`. Si la clave está mal, no se toca nada.

**Para hacer la copia a la memoria** (cada viernes, recomendado): conecte la memoria › en **Copias de seguridad** escriba dos veces la clave (mínimo 12 caracteres) › **Copiar a la memoria**. Anote la clave lejos de la memoria: **sin ella la copia no se puede abrir**.

## 3. Olvidé mi contraseña

El Gestor **no** envía correos para recuperar contraseñas. Así se hace:

**Usuario:**
1. Hable con el administrador de la JAL.

**Administrador:**
1. Entre a **Usuarios**.
2. Toque **Editar** junto a la persona.
3. Escriba una contraseña en **Nueva contraseña temporal (opcional)** (mínimo 10 caracteres).
4. Toque **Guardar cambios**.
5. Entréguela en persona. Sirve 72 horas.

**Si el olvido es del único administrador (técnico):** no hay una función para esto en la pantalla. El técnico debe restablecer la contraseña directamente en la base de datos, con respaldo previo y registro en un acta. Este procedimiento **no está documentado ni probado** todavía (PENDIENTE TÉCNICO). Para evitarlo, tenga siempre **dos administradores activos**.

**Si perdió el celular con la verificación en dos pasos:** el mismo caso que el anterior; hoy no hay códigos de respaldo de la verificación dentro del Gestor (PENDIENTE TÉCNICO).

## 4. «El servidor se está despertando» (Render dormido)

Es normal después de un rato sin uso.

**Usted:**
1. Espere hasta un minuto sin cerrar la página.
2. Si pasan más de 2 minutos, avise al técnico.

**Técnico:** revise Render (*Events*, *Logs*, horas del mes) y, si está detrás de la verificación anti-bots, despiértelo con el Deploy Hook. Pasos: [Runbook §2](../../07_OPERACION/RUNBOOK_INCIDENTES.md#2-render-caído-o-lento).

## 5. «La base de datos no responde» (Supabase pausado)

Supabase gratuito se pausa tras 7 días sin actividad.

**Usted:** avise al técnico. Puede seguir mirando, pero no guardar.

**Técnico:**
1. Entre al panel de Supabase.
2. Si dice *Paused*, toque **Restore project**.
3. Espere unos minutos.
4. Compruebe `/v1/health`.

Detalle: [Runbook §1](../../07_OPERACION/RUNBOOK_INCIDENTES.md#1-supabase-pausado-o-base-caída).

## 6. Pasar la JAL a otro lugar (traslado)

Para mover el Gestor de la nube al computador, del computador a la nube, o a otras cuentas. Se hace con el botón **Trasladar la JAL** (ver [Manual del administrador §9](MANUAL_DE_ADMINISTRADOR.md#9-trasladar-la-jal)).

Antes, lea la **regla de oro**: solo un Gestor emite radicados a la vez. Procedimiento completo y registro del traslado: [Trasladar o restaurar](../../07_OPERACION/TRASLADO_Y_RESTAURACION_ENTRE_ENTORNOS.md).

## 7. Nada funciona y hay que seguir atendiendo

Plan de emergencia con Excel, Word y Drive: [caso D](../../07_OPERACION/TRASLADO_Y_RESTAURACION_ENTRE_ENTORNOS.md#d-plan-de-emergencia-excel-word-y-drive). En resumen:

1. Una sola persona radica a mano.
2. Continúa la numeración desde el último radicado del libro.
3. Anota todo en un libro de contingencia.
4. Cuando el Gestor vuelve, el técnico ajusta el consecutivo **antes** del primer documento nuevo.

> Este procedimiento REQUIERE VALIDACIÓN JURÍDICA y del Archivo del Distrito (decisión D-2).

---

Para la prueba en la JAL de estos escenarios, use los casos de recuperación del [Protocolo presencial](../06-Pruebas-y-Evidencias/PROTOCOLO_PRESENCIAL_WINDOWS.md) y el [Plan de continuidad](../13-Mantenimiento/PLAN_DE_CONTINUIDAD_OPERATIVA.md).
