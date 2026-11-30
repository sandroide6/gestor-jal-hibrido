# Protocolo de incidentes de seguridad con datos personales

> **BORRADOR — sujeto a aprobación de ______________________________** (responsable del tratamiento).
> Versión 1.0 · 30-11-2026. Complementa el [Runbook de incidentes](../../07_OPERACION/RUNBOOK_INCIDENTES.md) (parte técnica) y la sección 5 de `SECURITY-POLICY.md` del paquete jurídico.

## 1. Qué es un incidente

Cualquier hecho que comprometa la confidencialidad, integridad o disponibilidad de datos personales. Ejemplos en el Gestor JAL:

- alguien entra con una cuenta ajena o una contraseña filtrada;
- se pierde o roban un computador, una memoria USB o un disco con copias;
- se publica por error un respaldo, una exportación o una clave (por ejemplo, en el repositorio o en una captura);
- se usa la firma escaneada de un edil sin permiso;
- se borra o altera un documento emitido;
- un proveedor (Supabase, Render, Cloudflare, Google, GitHub) informa una brecha.

## 2. Obligación de reportar (verificada)

| Punto | Regla | Fuente |
|---|---|---|
| Quién | El **responsable** informa a la SIC. El **encargado** también debe informar las violaciones a los códigos de seguridad | Ley 1581, art. 17 lit. n) y art. 18 lit. k) |
| Plazo | **15 días hábiles** siguientes a la detección y a que se ponga en conocimiento de la persona o área encargada de atenderlo | SIC, Circular Externa 003 de 2018, num. 2.1 lit. f) ii) (Título V de la Circular Única); concepto SIC 21-17773 de 2021 |
| Canal si el responsable está obligado a inscribir bases | Módulo de reporte de incidentes del **RNBD** | Ídem |
| Canal si el responsable **no** está obligado, o para encargados | Aplicativo "Reporte de incidentes de seguridad" del sitio web de la SIC | Concepto SIC 21-17773 de 2021 |

Enlaces consultados el 30-11-2026:

- Circular Externa 003 de 2018 (normograma de la JEP): https://jurinfo.jep.gov.co/Normograma/Compilacion/docs/circular_superindustria_0003_2018.htm
- Concepto SIC sobre el reporte de incidentes (sede electrónica): https://sedeelectronica.sic.gov.co/publicaciones/boletin-juridico/concepto/cumplimiento-de-la-obligacion-del-reporte-de-incidentes-de-seguridad
- Ley 1581 de 2012: https://normograma.dian.gov.co/dian/compilacion/docs/ley_1581_2012.htm

**No se pudo abrir** la "Guía de gestión de incidentes" de la SIC (2020) en www.sic.gov.co (el sitio no respondió a la lectura automática). Antes de adoptar el protocolo, el responsable debe revisarla y confirmar en la Circular Única vigente que el plazo no cambió. **REQUIERE VALIDACIÓN JURÍDICA.**

Si el Distrito es el responsable, el reporte lo hace el Distrito, porque es la persona jurídica obligada a inscribir sus bases ([Análisis RNBD](ANALISIS_RNBD_Y_TRANSFERENCIAS.md)).

## 3. Pasos

| Paso | Qué hacer | Quién (rol, sin designar) | Cuándo |
|---|---|---|---|
| 1. Detectar y avisar | Quien lo note avisa al administrador funcional de la JAL y al responsable técnico | Cualquier usuario | De inmediato |
| 2. Contener | Cambiar contraseñas; desactivar la cuenta afectada (cierra sus sesiones); revocar el token del agente local; rotar claves expuestas (`JWT_*`, `ENCRYPTION_KEY`, `BACKUP_PASSPHRASE`, `PROXY_SHARED_SECRET`, tokens de Drive); pasar a privado lo publicado por error | Responsable técnico | Primeras horas |
| 3. Registrar | Llenar el formato de la sección 4. Guardar evidencia: exportar la auditoría del periodo, capturas, avisos del proveedor | Responsable técnico | Día 0–1 |
| 4. Informar al responsable | Enviar el formato al responsable del tratamiento (y al oficial de protección de datos si existe) | Encargado / responsable técnico | Día 0–1 |
| 5. Evaluar | ¿Hay datos personales? ¿Cuántos titulares? ¿Qué datos (cédula, firma, dirección)? ¿Riesgo para ellos? | Responsable, con jurídica | Día 1–5 |
| 6. Reportar a la SIC | Por el canal de la sección 2 | Responsable (y el encargado, si aplica) | **Antes del día hábil 15** |
| 7. Informar a los titulares | Si hay riesgo para ellos, avisarles qué pasó y qué pueden hacer | Responsable | Lo antes posible |
| 8. Corregir y cerrar | Corregir la causa; actualizar la [matriz de riesgos](MATRIZ_DE_RIESGOS_DE_DATOS.md); lección aprendida | Responsable técnico; responsable | Al cerrar |

## 4. Formato de registro de incidente

| Campo | Valor |
|---|---|
| No. del incidente | ________ |
| Fecha y hora en que ocurrió (si se sabe) | ________ |
| Fecha y hora de detección | ________ |
| Fecha y hora en que lo supo el área que lo atiende | ________ |
| Fecha límite para reportar a la SIC (15 días hábiles) | ________ |
| Quién lo detectó | ________ |
| Qué pasó | ________ |
| Sistemas afectados | ☐ Aplicativo web ☐ Supabase ☐ Render ☐ Cloudflare ☐ Drive ☐ GitHub ☐ Equipo de la sede ☐ Instalador local ☐ USB ☐ Otro: ________ |
| Datos afectados | ☐ Identificación ☐ Dirección/contacto ☐ Firma escaneada ☐ Credenciales ☐ Documentos completos ☐ Otro: ________ |
| Número aproximado de titulares | ________ |
| ¿Hay menores o datos sensibles? | ☐ Sí ☐ No ☐ No se sabe |
| Medidas de contención | ________ |
| ¿Se reportó a la SIC? | ☐ Sí, fecha ________ canal ________ No. de reporte ________ ☐ No, motivo ________ |
| ¿Se informó a los titulares? | ☐ Sí, fecha y medio ________ ☐ No, motivo ________ |
| Causa y corrección | ________ |
| Registró: | Nombre ________ Cargo ________ Firma ________ |
| Revisó el responsable: | Nombre ________ Cargo ________ Firma ________ |

## 5. Contactos (llenar al adoptar)

| Rol | Nombre | Teléfono | Correo |
|---|---|---|---|
| Administrador funcional de la JAL | | | |
| Responsable técnico | | | |
| Responsable del tratamiento | | | |
| Oficial de protección de datos | | | |
| Soporte de cada proveedor | | | |
