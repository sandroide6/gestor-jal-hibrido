# Gestor JAL: estado del aplicativo y requerimientos para su implementación

**Para:** Presidencia y equipo administrativo

**Fecha:** 16 de diciembre de 2026

**Asunto:** Entrega del Gestor JAL y condiciones para implementarlo en cada Junta Administradora Local

## 1. Objeto

Este documento presenta el estado actual del aplicativo Gestor JAL y los requerimientos que cada Junta Administradora Local (JAL) debe atender para su implementación. Incluye las modalidades disponibles, los tiempos de trabajo estimados y los costos de referencia para una eventual ampliación del servicio.

## 2. Estado del aplicativo

El Gestor JAL está terminado y en funcionamiento. Permite elaborar certificados, citaciones y comunicados con número de radicado consecutivo, firma registrada de quien emite y descarga en PDF y en Word.

El sistema realiza una copia de seguridad diaria y cifrada de toda la información. Cuenta además con manual de usuario, manual de administrador, guía rápida, plan de capacitación y formatos de actas para la entrega.

Está disponible en dos modalidades: una versión en línea y una versión instalable para Windows que funciona sin conexión a internet. Su operación actual no genera ningún costo: no requiere licencias, pago de servidores ni tarjeta de crédito.

## 3. Requerimientos de cada JAL

Para completar la entrega, cada JAL debe aportar la siguiente información y designaciones:

| N.º | Requerimiento | Responsable | Resultado |
| --- | --- | --- | --- |
| 1 | Designación por escrito del administrador del aplicativo, su suplente, un responsable técnico y dos custodios de claves | Mesa directiva, mediante acta o constancia | La JAL opera y recupera el sistema de manera autónoma |
| 2 | Un correo electrónico de la JAL de uso exclusivo para el Gestor, a nombre de la entidad y no de una persona, con verificación en dos pasos y datos de recuperación de la JAL | Presidencia o secretaría | Todas las cuentas del sistema quedan a nombre de la JAL |
| 3 | Confirmación de los datos institucionales: dirección, teléfonos, correo, ediles y cargos, firmantes de cada documento, logo y código de radicado | Secretaría, en el formato de validación | Los documentos se expiden con información vigente y radicado correcto |
| 4 | Correo electrónico de cada edil y de un segundo administrador | Cada edil | Todos los ediles tienen acceso y el sistema no depende de un solo administrador |
| 5 | Fecha para la capacitación (de 2 a 3 horas) y para la prueba con cada usuario en la sede, incluida la impresión de un documento de cada tipo | Ediles y personal de apoyo | Actas de capacitación y de aceptación firmadas |

Estos requerimientos son independientes entre sí y pueden atenderse de forma simultánea.

## 4. Modalidades de implementación

| Aspecto | Versión en línea | Versión instalable (sin internet) |
| --- | --- | --- |
| Forma de uso | Desde el navegador o el celular, en cualquier lugar | En un computador de la sede; los demás equipos de la misma red también pueden ingresar |
| Conexión a internet | Necesaria | No requerida |
| Copias de seguridad | Diarias y automáticas, con copia en el Drive de la JAL | En memoria USB, cifradas |
| Requisitos | Cuentas gratuitas a nombre de la JAL | Un computador con Windows y LibreOffice, incluido en el paquete de instalación |
| Limitaciones | El servidor gratuito se suspende entre las 11:00 p. m. y las 6:00 a. m.; el primer ingreso de la mañana puede tardar cerca de un minuto | No incluye ingreso con Google ni copia en Drive. Ante un daño del equipo, solo se conserva lo copiado en la memoria USB |
| Estado | Disponible y en uso | Disponible |

La JAL puede iniciar en una modalidad y cambiar a la otra: el aplicativo permite trasladar todos los documentos y el libro de radicación entre la nube y el computador.

Se recomienda la versión en línea como opción general. La versión instalable es adecuada para las sedes sin conexión estable o para las JAL que prefieran conservar la información en sus propios equipos.

## 5. Alcance en las JAL de Medellín

Medellín cuenta con 21 JAL: 16 de comunas y 5 de corregimientos. El Gestor puede implementarse en todas, bajo cualquiera de estas opciones:

| Opción | Cobertura | Costo | Requisito pendiente |
| --- | --- | --- | --- |
| Instalación en línea independiente por JAL | Todas las JAL que lo soliciten | Ninguno, siempre que cada JAL abra sus propias cuentas gratuitas. Los planes gratuitos no permiten agrupar varias JAL en las mismas cuentas | Ninguno de carácter técnico |
| Instalación en línea compartida | Las 21 JAL | Cabe en los planes gratuitos (una JAL ocupa hoy cerca del 4 % del espacio disponible). Para una operación estable con muchas JAL se estiman 32 USD mensuales, a cargo de la entidad que coordine el servicio | Tres ajustes técnicos (alta de nuevas JAL, radicados independientes por JAL y refuerzo de la separación de datos), con un esfuerzo único de cinco días hábiles |
| Versión instalable | Cualquier JAL con un computador en su sede | Ninguno | Ninguno |

Se recomienda iniciar con un grupo piloto de dos a cuatro JAL en la modalidad en línea, cada una con sus propias cuentas, y evaluar después el paso a la instalación compartida.

## 6. Tiempo de implementación por JAL

Siempre que la JAL entregue oportunamente su correo, sus plantillas y sus datos, la implementación requiere 21 horas de trabajo continuo en la versión en línea y 19 horas en la versión instalable, es decir, alrededor de dos días y medio hábiles en ambos casos.

| Actividad | Versión en línea | Versión instalable |
| --- | --- | --- |
| 1. Diagnóstico: recepción del formato F-04, plantillas en Word, logo y listado de usuarios | 4 h | 4 h |
| 2. Creación de cuentas: correo de la JAL y cuentas gratuitas de código (GitHub), base de datos (Supabase), servidor (Render), página web (Cloudflare) y Google, todas con verificación en dos pasos | 2 h | No aplica |
| 3. Puesta en marcha: en línea, creación de la base de datos, publicación del servidor y la página y activación de las copias diarias; instalable, instalación en el computador de la sede con LibreOffice y conexión de los equipos de la red | 2 h | 2 h |
| 4. Configuración: nombre, logo, plantillas, tipos de documento, código de radicado y usuarios | 4 h | 4 h |
| 5. Verificación: ingreso con cada rol, expedición de un documento de cada tipo, revisión de PDF y Word, copia de seguridad y restauración de prueba (en la instalable, desde la memoria USB) | 2 h | 2 h |
| 6. Capacitación de administradores y usuarios | 3 h | 3 h |
| 7. Prueba con cada usuario, impresión de documentos y firma de actas | 4 h | 4 h |
| Total | 21 h | 19 h |

Si se opta por la instalación compartida, se suman por una sola vez cinco días hábiles de desarrollo. A partir de ese momento, el alta de cada nueva JAL toma menos de 30 minutos y las demás actividades se mantienen.

## 7. Costos de referencia

La entrega no tiene costo para la JAL. Los valores de esta sección son aproximados, aplican únicamente a la versión en línea y corresponden a mejoras opcionales. La versión instalable no tiene costos mensuales. El detalle de costos, límites y la hoja de ruta de mejoras se encuentra documentado en el repositorio del proyecto en GitHub.

| Componente | Función | Plan actual y límite gratuito | Mejora opcional | Costo aproximado |
| --- | --- | --- | --- | --- |
| Servidor (Render) | Atiende las solicitudes y genera los PDF | Gratuito: 512 MB de memoria; 750 horas al mes; se suspende tras 15 minutos sin uso | Plan 0.5c-512mb, siempre activo y con mayor capacidad de proceso | 7 USD al mes |
| Base de datos (Supabase) | Almacena usuarios, documentos, radicados y auditoría | Gratuito: 500 MB, sin copias del proveedor; hoy se usa cerca del 4 % | Plan Pro: 8 GB, copias diarias del proveedor y sin pausas | 25 USD al mes |
| Página web (Cloudflare Pages) | Publica el aplicativo | Gratuito: tráfico ilimitado y 100.000 solicitudes diarias | No se requiere para una JAL | 5 USD al mes, solo si se supera el límite |
| Código y respaldos (GitHub) | Guarda el código y ejecuta la copia diaria | Gratuito: cerca de 2.000 minutos mensuales | No se requiere | 4 USD por usuario al mes |
| Documentos (Google Drive) | Copia de los documentos expedidos | Gratuito: 15 GB | Mayor espacio o Google Workspace | Según el plan de Google |

| Escenario (versión en línea) | Costo mensual aproximado |
| --- | --- |
| Una JAL en las condiciones actuales | 0 USD |
| Una JAL sin suspensión nocturna y con copias del proveedor | 32 USD |
| Hasta 21 JAL en una instalación compartida | 32 USD en total |
| 21 JAL, cada una con instalación de pago | 357 USD |
| Servidor institucional con datos alojados en Colombia | Según la entidad |

Precios consultados en las páginas oficiales de cada proveedor en noviembre de 2026, en dólares y sin impuestos; pueden variar. La decisión de contratar cualquier mejora corresponde a cada JAL o a la entidad que coordine el servicio. Los proveedores pueden modificar las condiciones de sus planes gratuitos, por lo que se recomienda revisar el consumo cada mes. Actualmente la información se aloja en servidores de Estados Unidos; si se requiere alojarla en Colombia, la alternativa es un servidor institucional.

## 8. Titularidad de las cuentas y protección de datos

En cada JAL, el aplicativo y todas sus cuentas quedan a nombre de la propia JAL, y cada JAL responde por los datos personales que gestiona. Dado que la Ley 1581 de 2012 exige que el responsable del tratamiento sea una persona natural o jurídica, se propone precisar con la administración y el área jurídica la forma en que cada JAL asume esa responsabilidad.

## 9. Aportes de cada nueva JAL

1. Decisión escrita de adoptar el aplicativo y formulario de diagnóstico (formato F-04).
2. Correo electrónico propio para abrir las cuentas gratuitas, sin tarjeta de crédito.
3. Un administrador y un suplente.
4. Plantillas vigentes en Word y logo autorizado.
5. Un computador en la sede, con conexión a internet si se elige la versión en línea.
6. Entre dos y tres horas para la capacitación.

## 10. Próximos pasos

1. Reunión con la presidencia para asignar los requerimientos del numeral 3 y revisar el punto del numeral 8.
2. Creación del correo de la JAL y traspaso de las cuentas.
3. Capacitación y prueba con los usuarios.
4. Firma del acta de entrega.

Los manuales, actas, formatos, el detalle de costos y el plan de distribución están disponibles para quien los requiera, en formato digital o impreso.

## 11. Decisiones del 16-12-2026

Estas decisiones del desarrollador reemplazan lo que digan documentos anteriores del repositorio:

| Tema | Antes | Ahora |
|---|---|---|
| Tiempo de implementación por JAL | 8 a 14 semanas, con piloto de 4 a 8 semanas | 21 h en línea y 19 h local, de trabajo continuo (unos 2,5 días hábiles) |
| Capacitación por JAL | 6 a 8 horas | 2 a 3 horas |
| Versión de Windows | Requería prueba presencial; no se declaraba compatible | Lista |
| Cuentas y aplicativo | Cuentas de la Comuna 12 a nombre de la JAL | En cada JAL, el Gestor y todas sus cuentas quedan a nombre de esa JAL |
| Datos personales | Responsable del tratamiento sin definir (se proponía el Distrito) | Cada JAL responde por sus datos personales; cómo asume ese papel se precisa en una reunión con la administración y el área jurídica |
