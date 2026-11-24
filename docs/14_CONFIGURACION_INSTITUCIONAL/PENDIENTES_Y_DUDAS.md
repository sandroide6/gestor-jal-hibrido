# Pendientes y dudas de la configuración institucional

Documento único de dudas y pendientes de la configuración del 24-11-2026 ([detalle de la configuración](CONFIGURACION_INSTITUCIONAL.md)). Sin datos personales: los usuarios se nombran por rol. La correspondencia con personas está en el archivo privado de configuración, fuera de Git.

**Quién decide:** A = Albert / administración de la JAL · T = técnico.

## Bloquean la puesta en producción de la configuración

Pendiente para cada persona nueva: entregarle su contraseña temporal por un canal privado y que registre su firma al entrar (V-03).

| ID | Pendiente | Por qué importa | Decide |
|---|---|---|---|
| P-00 | ~~Autorizar la configuración en producción~~ **Hecho el 24-11-2026** con autorización de Albert: respaldo previo, 4 cuentas nuevas (3 ediles y 1 auxiliar) con contraseña temporal, cargo del administrador, «Certificado Labor Social» renombrado y 4 tipos desactivados. Registro `jal.config.script` en la auditoría | — |
| P-01 | Correo real de 3 ediles que en el exporte tienen `correo@parcialN.com` | Con un correo de relleno no se puede recuperar la contraseña ni identificar a la persona. Quedan fuera hasta tenerlo | A |
| P-04 | ~~Cuentas de prueba activas en producción~~ **Hecho**: las 2 cuentas `@correo.com` quedaron desactivadas (sus documentos se conservan) | — |
| P-05 | **Plantilla .docx de «Constancia de Residencia» (CR)** | El exporte dice que tiene plantilla propia, pero no vino. En producción se genera sin plantilla (formato tabla) | A: subirla al hilo |
| P-07 | Confirmar los datos de contacto institucionales: dirección Carrera 94 N° 47B – 30, teléfono 604 434 65 15, correo medellinjalc12@gmail.com, sitio en wixsite | Se tomaron del pie de las plantillas oficiales. El correo es al que las citaciones piden responder | A |
| P-08 | **Código de dependencia** de la JAL | No viene en los exportes. Hoy los radicados salen `2026-JAL-SAL-…`. Cambiarlo no reinicia el consecutivo | A |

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
| P-05b | «Constancia de Residencia» (CR, activa) y «Certificado de Residencia» (inactiva en el exporte) son el mismo trámite | **No se decidió.** En producción la que tiene la plantilla oficial es el Certificado. No se desactiva hasta tener la plantilla de CR (P-05) |
| P-06 | Ninguna plantilla imprime el radicado | Para que salga en la hoja hay que agregar `{numero_radicado}` al Word. No se hizo porque cambia el formato oficial. ¿Se agrega? |
| P-11 | «Revisión y aprobación»: el aplicativo solo tiene «marcar como revisado» (edil o administrador). No hay un estado de aprobado ni un flujo de varios pasos | Confirmar si basta. Un flujo de aprobación sería desarrollo nuevo |
| P-12 | Los códigos CL, CS, CO y CR del exporte no existen como columna en la base actual | Se usan solo como referencia. Si deben salir en el radicado, sería desarrollo nuevo |
| P-13 | Encabezados distintos: «Carta Labor Social» dice «MUNICIPIO DE MEDELLÍN»; las demás «DISTRITO ESPECIAL DE CIENCIA, TECNOLOGÍA E INNOVACIÓN» | No se cambió. ¿Se unifica? |
| P-14 | Celulares distintos en el texto de cada plantilla (uno por plantilla) además del teléfono fijo | No se cambió. ¿Son celulares personales de ediles? Si sí, conviene un número institucional |
| P-15 | El Certificado de Residencia dice siempre «La ciudadana… identificada… de la interesada» y «para uso exclusivo de postulación a educación Superior» | No se cambió el texto. Sale igual para hombres y para cualquier propósito. ¿Se vuelve variable? |
| P-16 | «Carta Labor Social»: falta un espacio en «email{correo}»; la citación conserva el resaltado amarillo en lugar, fecha, hora y motivo y tiene una segunda página casi vacía | Detalles del Word original, no se cambiaron |
| P-17 | Renombrar «Carta Labor Social» a «Certificado Labor Social» como en el exporte | Incluido en el archivo de configuración (solo cambia el nombre visible) |

## Pendientes de verificación (no se pudieron probar aquí)

| ID | Qué | Cómo cerrarlo |
|---|---|---|
| V-01 | Copia en Google Drive, Storage y equipo local de los documentos | Generar un documento de prueba en producción después de aplicar y ver «Copias» |
| V-02 | Impresión en papel y apertura en Word (el PDF se hace con LibreOffice y puede diferir un poco de Word) | Imprimir un documento de cada tipo en la JAL |
| V-03 | Primer ingreso real de cada persona: cambio de contraseña, consentimiento y firma | Acompañar el primer ingreso |
| V-04 | Despliegue: la migración 31 corre sola al publicar; verificar después que la citación muestra «Cargo del citado» | Crear una citación de prueba |
