# Pendientes y dudas de la configuración institucional

Documento único de dudas y pendientes de la configuración del 24-11-2026 ([detalle de la configuración](CONFIGURACION_INSTITUCIONAL.md)). Sin datos personales: los usuarios se nombran por rol. La correspondencia con personas está en el archivo privado de configuración, fuera de Git.

**Quién decide:** A = Albert / administración de la JAL · T = técnico.

## Bloquean la puesta en producción de la configuración

Pendiente para cada persona nueva: entregarle su contraseña temporal por un canal privado y que registre su firma al entrar (V-03).

| ID | Pendiente | Por qué importa | Decide |
|---|---|---|---|
| P-00 | ~~Autorizar la configuración en producción~~ **Hecho el 24-11-2026** con autorización de Albert: respaldo previo, 4 cuentas nuevas (3 ediles y 1 auxiliar) con contraseña temporal, cargo del administrador, «Certificado Labor Social» renombrado y 4 tipos desactivados. Registro `jal.config.script` en la auditoría | — |
| P-18 | ~~Borrar los documentos de prueba y reiniciar el radicado~~ **Hecho el 25-11-2026** (hora de Colombia) por Albert con el script preparado: respaldo completo en el esquema privado `respaldo_20261124`, 33 documentos de prueba y 30 registros de copias eliminados, consecutivo en 0 (el próximo radicado es `2026-JAL-SAL-000001`). Registro `documents.purge_test_data` en la auditoría. Quedan sueltos 10 archivos en Google Drive y 10 en Supabase Storage de esos documentos: se pueden borrar a mano | A |
| P-19 | ~~Contraseña temporal de las cuentas nuevas~~ **Hecho**: las 3 ediles y la auxiliar nuevas tienen la contraseña temporal que definió Albert (entregada por canal privado), con cambio obligatorio al primer ingreso | — |
| P-01 | Agregar más adelante a 3 ediles que en el exporte tienen correo de relleno (`correo@parcialN.com`), cuando se tenga su correo real | Decisión de Albert (24-11-2026): se agregan después; no bloquea | A |
| P-04 | ~~Cuentas de prueba activas en producción~~ **Hecho**: las 2 cuentas `@correo.com` quedaron desactivadas (sus documentos se conservan) | — |
| P-07 | Confirmar los datos de contacto institucionales: dirección Carrera 94 N° 47B – 30, teléfono 604 434 65 15, correo medellinjalc12@gmail.com, sitio en wixsite | Se tomaron del pie de las plantillas oficiales. El correo es al que las citaciones piden responder | A |
| P-08 | ~~Código de dependencia de la JAL~~ **Decidido el 26-11-2026**: `JALC12` (Albert). Los radicados salen `2026-JALC12-SAL-000001`. Convención para otras comunas: `JALC<n>`. Ver [Cómo funciona el radicado](RADICADOS.md) | — |

## Dudas sobre usuarios

| ID | Duda | Propuesta |
|---|---|---|
| P-02 | Una cuenta auxiliar con nombre de dos letras y correo genérico | Es de prueba: no crearla |
| P-03 | La cuenta del desarrollador tiene rol administrador y no aceptó el tratamiento de datos | No crearla en producción; si necesita acceso para soporte, cuenta temporal y desactivarla al terminar |
| P-09 | La cuenta administradora institucional (`admin@…`) lleva el nombre de una persona y el cargo «Presidente Jal» | Confirmar quién la usa y si es la presidencia actual; idealmente cada persona con su cuenta |
| P-10 | Cargos: «Edil c12», «Edil», «Edil secretaria», «Auxiliar», y 5 vacíos | Se aplican tal como vienen (sin espacios sobrantes); conviene unificar la forma en que sale bajo la firma |
| — | ¿Están todos los ediles? El exporte trae 6 | Confirmar el número de ediles de la Comuna 12 en el periodo |
| — | Un edil tenía verificación en dos pasos | Debe activarla de nuevo; los secretos no se migran |
| — | Ninguna cuenta del exporte trae contraseña ni firma | Se crean con contraseña temporal (cambio obligatorio) y cada persona registra su firma al entrar |

## Dudas sobre tipos y plantillas

| ID | Duda | Estado |
|---|---|---|
| P-05 | «Constancia de Residencia» (CR) | **Resuelto**: Albert indicó que ya no se usa; quedó desactivada en producción (no se borró). El trámite de residencia se hace con el «Certificado de Residencia», que tiene la plantilla oficial |
| P-06 | Ninguna plantilla imprimía el radicado | **Resuelto el 26-11-2026**: Albert pidió que saliera en los documentos. Las 5 plantillas oficiales llevan «Radicado No. {numero_radicado}» bajo la fecha |
| P-11 | «Revisión y aprobación»: el aplicativo solo tiene «marcar como revisado» (edil o administrador). No hay un estado de aprobado ni un flujo de varios pasos | Confirmar si basta. Un flujo de aprobación sería desarrollo nuevo |
| P-12 | Los códigos CL, CS, CO y CR del exporte no existen como columna en la base actual | Se usan solo como referencia. El radicado distingue por serie (SAL, ENT, INT), no por tipo de documento. Si deben salir en el radicado, sería desarrollo nuevo |
| P-13 | Encabezados distintos: «Certificado Labor Social» dice «MUNICIPIO DE MEDELLÍN»; las demás «DISTRITO ESPECIAL…» (el Certificado de Residencia, «ALCALDIA DE MEDELLÍN DISTRITO ESPECIAL…») | Sigue así en las plantillas vigentes que entregó Albert el 24-11-2026. ¿Se unifica? |
| P-14 | El Certificado Labor Social trae en el texto un celular además del teléfono fijo | **Resuelto**: Albert indicó dejar la plantilla tal como la entregó (25-11-2026) |
| P-15 | La plantilla del Certificado de Residencia dice siempre «El ciudadano… identificado», «a petición de la interesada» y «para uso exclusivo de postulación a educación Superior» | **Resuelto**: Albert indicó dejarla tal como la entregó (25-11-2026); el texto no cambia según la persona ni el propósito |
| P-16 | La citación conserva el resaltado amarillo en lugar, fecha, hora y motivo y tiene una segunda página casi vacía | Detalles del Word original, no se cambiaron. (El «email{correo}» sin espacio de la carta anterior desapareció con la plantilla nueva) |
| P-17 | Renombrar «Carta Labor Social» a «Certificado Labor Social» como en el exporte | Incluido en el archivo de configuración (solo cambia el nombre visible) |

## Pendientes de verificación (no se pudieron probar aquí)

| ID | Qué | Cómo cerrarlo |
|---|---|---|
| V-01 | Copia en Google Drive, Storage y equipo local de los documentos | Generar un documento de prueba en producción después de aplicar y ver «Copias» |
| V-02 | Impresión en papel y apertura en Word (el PDF se hace con LibreOffice y puede diferir un poco de Word) | Imprimir un documento de cada tipo en la JAL |
| V-03 | Primer ingreso real de cada persona: cambio de contraseña, consentimiento y firma | Acompañar el primer ingreso |
| V-04 | Despliegue: la migración 31 corre sola al publicar; verificar después que la citación muestra «Cargo del citado» | Crear una citación de prueba |
