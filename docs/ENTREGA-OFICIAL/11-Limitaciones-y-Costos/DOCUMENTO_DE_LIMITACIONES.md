# Limitaciones del Gestor JAL en su modalidad gratuita

**Fecha:** 30-11-2026 · **Para:** la mesa directiva de la JAL, el administrador funcional y quien firme el acta de entrega.

El Gestor JAL funciona hoy sin pagar a ningún proveedor. Para lograrlo usa planes gratuitos de empresas externas. Esos planes tienen límites y condiciones que la JAL debe conocer y aceptar. **No se garantiza que el servicio sea gratuito ni que esté disponible siempre.**

Cifras y fuentes oficiales: [Auditoría de costo cero](AUDITORIA_COSTO_CERO.md).

## 1. Lo que la JAL debe saber

### El servicio puede estar lento al empezar el día
El servidor se duerme de noche (11 p. m. a 6 a. m.) para ahorrar horas gratuitas. Un despertador lo enciende a las 6 a. m. Si el despertador falla, la primera persona del día espera 1 a 2 minutos.

### El servicio puede detenerse días enteros
- Si se acaban las **750 horas gratuitas del mes** del servidor, el proveedor lo apaga hasta el mes siguiente. Hoy esas horas se comparten con otros dos servicios del desarrollador; al pasar las cuentas a la JAL deja de pasar.
- Si la base de datos tiene **poca actividad durante una semana**, el proveedor la pausa. Se reactiva desde el panel en minutos.
- Si se supera alguna cuota mensual (salida de datos, espacio), el proveedor puede suspender o dejar la base en solo lectura hasta el mes siguiente.

Mientras tanto la JAL puede seguir atendiendo con el [plan de emergencia en Excel, Word y Drive](../../07_OPERACION/TRASLADO_Y_RESTAURACION_ENTRE_ENTORNOS.md#d-plan-de-emergencia-excel-word-y-drive).

### Nadie garantiza la disponibilidad
Ningún plan gratuito trae compromiso de disponibilidad ni soporte directo. Uno de los proveedores (Render) dice en su documentación que su plan gratuito no es para producción. El proyecto lo usa sabiendo ese riesgo.

### Los proveedores pueden cambiar las reglas
Cualquiera puede reducir límites, cobrar o cerrar su plan gratuito. Si pasa, el Gestor se puede trasladar a otras cuentas, a otro proveedor o al **computador de la JAL** con el instalador de Windows ([Traslado y restauración](../../07_OPERACION/TRASLADO_Y_RESTAURACION_ENTRE_ENTORNOS.md)). Eso exige trabajo técnico.

### Espacio limitado
- Base de datos: 500 MB. Alcanza para muchos años de una JAL, porque los documentos van a Drive.
- Google Drive de una cuenta gratuita: 15 GB, compartidos con el correo y las fotos de esa cuenta. Use una cuenta **solo** para el Gestor.

### La conexión con Google se puede caer
Si la configuración de Google queda en modo de prueba («Testing»), la conexión con Drive vence cada 7 días. Debe quedar «En producción». El ingreso con contraseña funciona siempre, aunque Google falle.

### No hay copias automáticas del proveedor de base de datos
El plan gratuito no las trae. El Gestor hace su propio respaldo cifrado dos veces al día y lo guarda 30 días. Alguien debe revisar que siga en verde y guardar una copia mensual fuera de la nube.

### Los datos están fuera de Colombia
La base y el servidor están en Estados Unidos. Eso es una **transferencia internacional de datos personales** que debe autorizar el responsable del tratamiento.

### El instalador de Windows muestra un aviso
No tiene un certificado de firma comprado. Windows advierte al instalar; la huella SHA-256 publicada permite comprobar que es el original.

## 2. Lo que la JAL **no** debe hacer

1. **No registrar una tarjeta** en ninguna cuenta. Sin tarjeta, lo peor que pasa es una suspensión; con tarjeta, los proveedores cobran el exceso.
2. No activar planes de pago sin un acta firmada por quien va a pagar.
3. No poner otros proyectos en las cuentas del Gestor: los límites gratuitos se comparten.
4. No usar las mismas cuentas para dos JAL.
5. No dejar las cuentas a nombre de una persona.

## 3. Lo que sí cuesta: tiempo de personas

| Rol | Tiempo aproximado |
|---|---|
| Administrador funcional de la JAL | 1 a 2 h al mes |
| Responsable técnico | 2 a 4 h al mes, más incidentes |
| Custodios de las cuentas | Leer el correo titular cada semana (10 min) |

[Estimación] de [Gratuidad y sostenibilidad §3](../../17_PAQUETE_DE_ENTREGA/05_GRATUIDAD_Y_SOSTENIBILIDAD.md#3-lo-que-no-es-gratis). Sin esas horas asignadas por escrito, la gratuidad no se sostiene.

## 4. Limitaciones de funcionamiento ya conocidas

Las limitaciones del aplicativo mismo (alcance, firma, radicado, modo sin conexión) están en [Alcance y limitaciones](../../17_PAQUETE_DE_ENTREGA/04_ALCANCE_Y_LIMITACIONES.md) y en las [limitaciones del traslado](../../07_OPERACION/TRASLADO_Y_RESTAURACION_ENTRE_ENTORNOS.md#limitaciones-conocidas). No se repiten aquí.

## 5. Declaración para el acta

> La JAL ________________ conoce que el Gestor JAL funciona sobre planes gratuitos de terceros (Cloudflare, Render, Supabase, GitHub, Google y cron-job.org), que esos planes tienen los límites descritos en este documento, que no garantizan disponibilidad ni gratuidad permanente y que pueden cambiar sin acuerdo con la JAL. La JAL se compromete a no registrar medios de pago sin acta, a asignar las personas descritas en la sección 3 y a revisar este documento cada seis meses.
>
> Firma: ________________ · Cargo: ________________ · Fecha: ________
