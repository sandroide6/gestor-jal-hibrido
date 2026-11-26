# Gestor JAL: resumen ejecutivo institucional

**Para:** instituciones receptoras, ediles y responsables administrativos · **Fecha:** 26-11-2026 · **Autor del software:** Santiago Andrés Echeverri Montoya

## Qué es

El Gestor JAL es un aplicativo web con el que una Junta Administradora Local emite sus documentos oficiales (certificados, constancias, citaciones y comunicados) con número de radicado, la firma registrada del edil y copia en PDF y Word, y deja registro de quién hizo cada cosa. Funciona en computador y celular.

## Qué problema resuelve

| Antes | Con el Gestor JAL |
|---|---|
| Cada documento se armaba a mano en Word, copiando el anterior | Se llena un formulario y el documento sale en el formato oficial |
| Numeración a mano, con riesgo de repetir o saltar números | Radicado automático, sin duplicados, con libro de radicación anual |
| Copias dispersas en computadores personales | Cada documento queda en el Google Drive de la JAL, verificado |
| No se sabía quién emitió qué | Registro de actividades y revisión por los ediles |

## Qué ofrece hoy

Ingreso seguro (contraseña, verificación en dos pasos opcional, ingreso con Google para cuentas existentes); creación de documentos por pasos con revisión antes de emitir; radicado por JAL y año en hora de Colombia; anulación con motivo en lugar de borrado y libro de radicación, según el Acuerdo AGN 001 de 2024; búsqueda, revisión y reportes en Excel; plantillas y usuarios administrables por la propia JAL; copias verificadas; respaldo cifrado de la base de datos; trabajo sin conexión; portal público de ayuda con tutoriales.

## Estado actual

- **En uso** en la JAL Comuna 12 – La América, de Medellín, desde `https://gestor-jal.pages.dev`.
- **Verificado el 26-11-2026:** 759 pruebas automáticas en verde, servicio y base de datos respondiendo, respaldos automáticos funcionando y portal sin enlaces rotos.
- **Seguridad:** auditoría del 26-11-2026 con 21 hallazgos, corregidos todos menos uno de gravedad media, que se cierra en una o dos horas antes de entregarlo a otra JAL.
- **Veredicto:** listo para implementación piloto. Para distribuirlo a otras instituciones faltan decisiones jurídicas e institucionales, no desarrollo ([informe final](13_INFORME_FINAL_DE_PREPARACION.md)).

## Propósito social

Nació con vocación de servicio: que una corporación pública local, sin presupuesto de tecnología, tenga una herramienta moderna, ordenada y transparente para atender a la comunidad.

## Modelo de distribución

Un solo código para todas las JAL, y **cada JAL con su propia instalación**: sus propias cuentas gratuitas, su base de datos, su Drive, sus usuarios, su administrador y su propio radicado. Ninguna JAL comparte servidor ni datos con otra. El detalle está en el plan de distribución (`docs/15_DISTRIBUCION/`).

## Filosofía Open Source

El proyecto **se propone** distribuirse como código abierto (la licencia MIT ya está preparada), para que cualquier entidad pueda usarlo, estudiarlo, mejorarlo y compartirlo, conservando siempre la autoría original. **Hoy todavía no es código abierto:** la licencia se publicará cuando se aclare la titularidad del software frente a la I.U. Pascual Bravo ([informe de licenciamiento](06_LICENCIAMIENTO_OPEN_SOURCE.md)).

## Condiciones de gratuidad

Hoy opera con **$0 COP** en pagos a proveedores, usando planes gratuitos de servicios en la nube y software abierto. Esto es una decisión consciente, coherente con su propósito social. Se mantiene si: ninguna cuenta tiene tarjeta registrada, las cuentas son exclusivas del Gestor, cada JAL tiene su propia instalación y sus propias cuentas y alguien revisa los consumos cada mes. **No es gratis para siempre ni sin esfuerzo:** los proveedores pueden cambiar sus planes, y operarlo requiere horas de personas ([gratuidad y sostenibilidad](05_GRATUIDAD_Y_SOSTENIBILIDAD.md)).

## Limitaciones actuales

- Los servicios gratuitos no garantizan disponibilidad; el servidor tarda hasta un minuto en despertar tras un rato sin uso.
- No incluye firma digital certificada, ventanilla para ciudadanos ni integración con otros sistemas.
- Crear una JAL nueva todavía requiere un técnico.
- Los servidores están fuera de Colombia, algo que debe autorizar el responsable de los datos.

Detalle completo, con evidencia: [alcance y limitaciones](04_ALCANCE_Y_LIMITACIONES.md).

## Responsabilidades de la institución

Designar un administrador y un suplente en cada JAL y un responsable técnico; definir quién responde por los datos personales; usar cuentas institucionales, no personales; mantener sus plantillas y usuarios; asignar unas 2 a 4 horas al mes de mantenimiento. El desarrollador entrega el software, la documentación y un acompañamiento con fecha de fin; no presta soporte indefinido ([responsabilidades](10_RESPONSABILIDADES.md)).

## Posibilidades de evolución

Sin reescribirlo, puede instalarse en cada una de las 21 JAL de Medellín y en otros municipios manteniendo el costo cero, con mejoras ya identificadas y estimadas. Con inversión opcional, podría tener mayor disponibilidad, datos en Colombia y firma digital ([hoja de ruta](08_HOJA_DE_RUTA_DE_MEJORAS.md)).

## Sostenibilidad

El aplicativo seguirá funcionando sin su autor si antes se cumplen cuatro condiciones: cuentas institucionales, un responsable técnico capacitado, la licencia publicada y la documentación entregada. Esta última ya está lista.
