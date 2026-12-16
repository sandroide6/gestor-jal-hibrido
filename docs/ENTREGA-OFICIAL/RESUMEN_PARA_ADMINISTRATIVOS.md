# Gestor JAL: qué se necesita para dejarlo listo

Resumen para la presidencia y el equipo administrativo de cualquier JAL · 16-12-2026

Este resumen es la versión vigente que se entrega a la administración. Donde otro documento del repositorio diga algo distinto sobre tiempos, versión de Windows, cuentas o datos personales, vale lo de aquí (ver «Decisiones del 16-12-2026» al final).

## En una frase

El Gestor JAL está listo para cualquier JAL y no cuesta nada. Lo que falta para entregarlo formalmente no es programación: son **datos, un correo, unas firmas y unas decisiones** que solo puede dar cada JAL. Con eso, la entrega queda cerrada en unos 2,5 días hábiles de trabajo por JAL.

## Lo que ya está hecho

- El aplicativo está en línea y se usa desde el navegador o el celular: crea certificados, citaciones y comunicados con radicado automático, firma registrada, PDF y Word.
- Guarda una copia de seguridad diaria, cifrada, de forma automática.
- Hay manuales de usuario y de administrador, guía rápida, plan de capacitación, actas y formatos listos para firmar.
- Existe además una **versión para instalar en un computador** con Windows que funciona sin internet.
- Costo: **cero**. Todo corre en planes gratuitos y no hay tarjeta de crédito registrada.

## Lo que se necesita de cada JAL

| # | Qué se necesita | Quién lo da | Qué queda listo |
|---|---|---|---|
| 1 | Designar por escrito: administrador del aplicativo, suplente, responsable técnico y dos custodios de claves | Mesa directiva (acta o constancia) | La JAL puede operar y recuperar el sistema sin depender del desarrollador |
| 2 | Un correo de la JAL solo para el Gestor (sirve un Gmail a nombre de la JAL, no de una persona), con verificación en dos pasos y teléfono de recuperación de la JAL | Presidencia o secretaría | Todas las cuentas del sistema (código, base de datos, servidor, página y Google) quedan a nombre de la JAL. Se hace en una sesión de trabajo |
| 3 | Confirmar los datos institucionales: dirección, teléfonos, correo, ediles y sus cargos, quién firma cada documento, logo y el código de radicado propio de la JAL | Secretaría, con el [formato de validación](12-Actas-y-Formatos/FORMATO_VALIDACION_DATOS_INSTITUCIONALES.md) | Los documentos salen con datos vigentes y el radicado correcto |
| 4 | El correo de cada edil y de un segundo administrador | Cada edil | Todos los ediles pueden entrar y nunca queda un solo administrador |
| 5 | Una fecha para la capacitación (2 a 3 horas en sesiones cortas) y la prueba con cada usuario en la sede, incluida la impresión de un documento de cada tipo | Ediles y auxiliares | Acta de capacitación y acta de aceptación firmadas |

Los cinco puntos se pueden hacer ya y en paralelo.

## En línea o sin internet: cuál conviene

| | Versión en línea | Versión instalada (sin internet) |
|---|---|---|
| Cómo se usa | Desde el navegador o el celular, en cualquier lugar | En un computador de la sede; otros equipos de la misma red también pueden entrar |
| Internet | Necesaria | No hace falta |
| Copias | Diaria automática y en el Drive de la JAL | En memoria USB, cifradas |
| Qué pide | Las cuentas gratuitas a nombre de la JAL | Un computador con Windows y LibreOffice (va en el kit de instalación) |
| Límites | El servidor gratuito descansa de 11 p. m. a 6 a. m.; el primer ingreso de la mañana puede tardar un minuto | Sin ingreso con Google ni copia a Drive. Si el computador se daña, solo queda lo copiado en la USB |
| Estado hoy | Lista y en uso | **Lista**: instalador de Windows con copias cifradas en memoria USB |

La JAL puede empezar en una y pasarse a la otra: el aplicativo tiene un botón para trasladar todos los documentos y el libro de radicación entre la nube y el computador.

**Recomendación:** la versión en línea por defecto. La instalada, para la JAL que no tenga internet estable en la sede o que no quiera tener sus datos en la nube.

## ¿En cuántas JAL se puede aplicar?

Medellín tiene **21 JAL** (16 comunas y 5 corregimientos). El Gestor sirve para todas, de tres maneras:

| Opción | Cuántas JAL | Costo | Qué falta |
|---|---|---|---|
| Cada JAL con su propia copia en línea | Todas las que quieran | Cero, **siempre que cada JAL abra sus propias cuentas gratuitas** con su correo. Las cuentas gratuitas no alcanzan para meter varias JAL en las mismas | Nada técnico. 21 horas (unos 2,5 días hábiles) de trabajo continuo por JAL |
| Una sola instalación compartida para todas | Las 21 | Cabe en lo gratuito (una JAL usa hoy cerca del 4 % del espacio). Para que funcione estable con muchas JAL, unos 32 USD al mes que pagaría la entidad que coordine el servicio | Tres ajustes técnicos que aún no están hechos (dar de alta una JAL, que los radicados de dos JAL no se crucen y reforzar la separación de datos): unos 5 días hábiles de desarrollo, una sola vez para todas |
| Versión instalada sin internet | Cualquier JAL con un computador en la sede | Cero | Nada: está lista. 19 horas (unos 2,5 días hábiles) de trabajo continuo por JAL |

### Tiempo de implementación por JAL

Con la JAL entregando a tiempo su correo, sus plantillas y sus datos, cada implementación toma 21 horas de trabajo continuo en la versión en línea y 19 horas en la versión instalada: unos 2,5 días hábiles en ambos casos.

| Paso | Versión en línea | Versión instalada (local) |
|---|---|---|
| 1. Diagnóstico: recibir formato F-04, plantillas Word, logo y lista de usuarios | 4 h | 4 h |
| 2. Crear las cuentas: correo de la JAL y, con él, las cuentas gratuitas de código (GitHub), base de datos (Supabase), servidor (Render), página (Cloudflare) y Google, todas con verificación en dos pasos | 2 h | No aplica: la versión local no usa cuentas en la nube |
| 3. Montar el sistema. En línea: crear la base de datos, publicar el servidor y la página y conectar las copias diarias. Local: instalar en el computador de la sede con LibreOffice y conectar los equipos de la red | 2 h | 2 h |
| 4. Configurar nombre, logo, plantillas, tipos de documento, código de radicado y usuarios | 4 h | 4 h |
| 5. Verificar que la implementación quede bien: ingresar con cada rol, generar un documento de cada tipo con radicado, revisar PDF y Word, hacer una copia de seguridad y restaurarla de prueba (en la local, copia y recuperación desde la memoria USB) | 2 h | 2 h |
| 6. Capacitación de administradores y usuarios | 3 h | 3 h |
| 7. Prueba con cada usuario, impresión de un documento de cada tipo y firma de actas | 4 h | 4 h |
| **Total** | **21 h (unos 2,5 días hábiles)** | **19 h (unos 2,5 días hábiles)** |

Si se elige la instalación compartida para todas las JAL, se suman una sola vez unos 5 días hábiles de desarrollo; después, dar de alta cada JAL baja a menos de 30 minutos y el resto de pasos se mantiene.

**Recomendación:** un piloto con 2 a 4 JAL en línea, cada una con sus cuentas, y pasar a la instalación compartida si el piloto funciona.

**Antes de llevarlo a otra JAL:** el Gestor y todas sus cuentas quedan a nombre de esa JAL, y cada JAL responde por sus datos personales. Como la ley pide que quien responde por los datos sea una persona natural o jurídica, conviene precisar en una reunión con la administración y el área jurídica cómo asume cada JAL ese papel. Hoy ninguna réplica está aprobada.

### Qué tendría que aportar cada JAL nueva

1. Una decisión escrita de usarlo y el formulario de diagnóstico (formato F-04).
2. Un correo propio de la JAL para abrir sus cuentas gratuitas, sin tarjeta.
3. Un administrador y un suplente.
4. Sus plantillas en Word vigentes y su logo autorizado.
5. Un computador en la sede (con internet para la versión en línea).
6. De 2 a 3 horas para la capacitación.

## Costos, presupuesto y mejoras

La JAL recibe una aplicación completa y funcionando **sin pagar nada**: ni licencia, ni servidores, ni tarjeta de crédito. Los costos de esta sección son **precios aproximados de referencia y aplican solo a la versión en línea**. La versión instalada no tiene costos mensuales. El detalle está en [11-Limitaciones-y-Costos](11-Limitaciones-y-Costos/README.md) y en la [hoja de ruta de mejoras](../17_PAQUETE_DE_ENTREGA/08_HOJA_DE_RUTA_DE_MEJORAS.md).

### Cómo está armada la versión en línea y cuánto cuesta cada parte

| Componente | Para qué sirve | Plan actual | Límite del plan gratuito | Mejora opcional | Costo aproximado de la mejora |
|---|---|---|---|---|---|
| Servidor de la aplicación (Render) | Procesa las solicitudes y genera los PDF con LibreOffice | Gratuito: 512 MB de memoria y 0,1 CPU | 750 horas al mes por cuenta; se duerme tras 15 minutos sin uso y tarda cerca de 1 minuto en despertar | Plan 0.5c-512mb: siempre encendido y 5 veces más CPU | 7 USD al mes |
| Base de datos (Supabase) | Guarda usuarios, documentos, radicados y auditoría | Gratuito | 500 MB de base, 1 GB de archivos, sin copias automáticas del proveedor, se pausa tras 7 días sin actividad. Hoy se usan unos 20 MB (4 %) | Plan Pro: 8 GB de base, 100 GB de archivos, copias diarias guardadas 7 días y sin pausas | 25 USD al mes (cada base adicional, unos 10 USD más) |
| Página web (Cloudflare Pages) | Publica la aplicación y el portal | Gratuito | Tráfico ilimitado para la página; 100.000 solicitudes al día al servidor | No hace falta para una JAL | 5 USD al mes si se superaran las solicitudes |
| Código y copias (GitHub) | Guarda el código, ejecuta las pruebas y la copia de seguridad diaria cifrada | Gratuito, repositorio privado | Unos 2.000 minutos de ejecución al mes | No hace falta | 4 USD por usuario al mes (plan Team) |
| Documentos (Google Drive) | Copia de los documentos emitidos | Cuenta gratuita | 15 GB compartidos con el correo | Más espacio o Google Workspace | Según el plan de Google |

### Cuánto costaría en total según el escenario

| Escenario (versión en línea) | Infraestructura | Costo mensual aproximado |
|---|---|---|
| 1 JAL, como hoy | Todo en planes gratuitos | 0 USD |
| 1 JAL sin pausas y con copias del proveedor | Servidor de pago + base Pro | Unos 32 USD |
| Hasta 21 JAL en una sola instalación compartida | Servidor de pago + base Pro, con los ajustes técnicos para varias JAL | Unos 32 USD en total |
| 21 JAL, cada una con su instalación de pago | 21 servidores + 21 bases | Unos 357 USD (21 × 17 USD) |
| Servidor propio del Distrito, con datos en Colombia | Según la infraestructura de la entidad | Según la entidad |

Precios consultados en las páginas oficiales de cada proveedor en noviembre de 2026, en dólares y sin impuestos. Pueden cambiar.

**Lo que hay que tener en cuenta:**

- Todo lo que tiene costo es **opcional**. La versión actual funciona sin esas mejoras, y la decisión de pagarlas sería de cada JAL o de la entidad que coordine el servicio.
- La mejora que más se nota es el servidor de 7 USD: elimina la pausa nocturna y la espera de 1 minuto.
- La base Pro conviene cuando haya datos de varias JAL o cuando la base pase de unos 350 MB.
- Los planes gratuitos dependen de cada proveedor, que puede cambiar sus condiciones. Alguien de la JAL debe revisar cada mes que no se acerquen los límites. Hay alternativas gratuitas documentadas si un proveedor cambia.
- Ningún proveedor guarda los datos en Colombia: están en Estados Unidos. Si una JAL o el Distrito exige datos en el país, la opción es un servidor institucional.

## Próximos pasos

1. Reunión corta con la presidencia para repartir los cinco puntos.
2. Crear el correo de la JAL y hacer el traspaso de cuentas.
3. Capacitación y prueba con los usuarios.
4. Firma del acta de entrega.

## Decisiones del 16-12-2026

Estas decisiones del desarrollador reemplazan lo que digan documentos anteriores del repositorio:

| Tema | Antes | Ahora |
|---|---|---|
| Tiempo de implementación por JAL | 8 a 14 semanas, con piloto de 4 a 8 semanas | 21 h en línea y 19 h local, de trabajo continuo (unos 2,5 días hábiles) |
| Capacitación por JAL | 6 a 8 horas | 2 a 3 horas |
| Versión de Windows | Requería prueba presencial; no se declaraba compatible | Lista |
| Cuentas y aplicativo | Cuentas de la Comuna 12 a nombre de la JAL | En cada JAL, el Gestor y todas sus cuentas quedan a nombre de esa JAL |
| Datos personales | Responsable del tratamiento sin definir (se proponía el Distrito) | Cada JAL responde por sus datos personales; cómo asume ese papel se precisa en una reunión con la administración y el área jurídica |
