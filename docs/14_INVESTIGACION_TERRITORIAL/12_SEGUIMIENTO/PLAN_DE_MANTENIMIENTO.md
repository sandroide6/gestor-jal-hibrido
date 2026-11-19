# Plan de mantenimiento para la operación multi-JAL

Amplía la [Guía de mantenimiento](../../13_CIERRE/MAINTENANCE_GUIDE.md) y [Operación y mantenimiento](../../07_OPERACION/OPERACION_Y_MANTENIMIENTO.md) para varias JAL. No las repite: solo agrega lo que cambia al pasar de una JAL a muchas.

## 1. Roles

| Rol | Quién [Propuesta] | Dedicación estimada [Hipótesis] |
|---|---|---|
| Responsable técnico | Operador designado por el Distrito (el autor durante la transición) | 4–8 h/semana en olas; 2–4 h/semana en operación estable |
| Suplente técnico | Segunda persona formada (p. ej. de la universidad aliada) | 1–2 h/semana + guardia en incidentes |
| Administrador de cada JAL | Persona designada por la JAL | Usuarios, plantillas, revisión de auditoría |
| Mesa de ayuda de primer nivel | Administrador de la JAL o formador | Dudas de uso |

## 2. Niveles de soporte

| Nivel | Quién | Qué atiende | Tiempo objetivo de respuesta |
|---|---|---|---|
| 1 | Administrador de la JAL | Claves, dudas de uso, plantillas | Mismo día |
| 2 | Responsable técnico | Errores, lentitud, documentos que no se generan | 1 día hábil |
| 3 | Responsable técnico + suplente | Caída del servicio, sospecha de datos mezclados, pérdida de datos | 4 horas, en horario hábil |

## 3. Rutinas adicionales por operar varias JAL

| Frecuencia | Tarea |
|---|---|
| Diaria (automática) | Respaldo cifrado; monitor de salud; alerta si un respaldo falla |
| Semanal | Revisar errores 5xx y tiempos de generación por JAL; revisar que ninguna JAL haya superado su consecutivo esperado |
| Mensual | Exportación de cada JAL a su Drive; revisar usuarios inactivos con cada administrador; actualizar dependencias con parches de seguridad |
| Trimestral | Simulacro de restauración completa y de una JAL; revisión de la tabla de [límites gratuitos](../08_DISTRIBUCION/LIMITES_DE_SERVICIOS_GRATUITOS.md); informe a la Secretaría |
| Anual | Rotar claves; revisar licencias de dependencias; revisar el plan con las JAL; preparar el cambio de periodo de ediles |

## 4. Gestión de versiones

- Versionado semántico; cada versión desplegada con etiqueta y notas en lenguaje sencillo.
- Ventana de despliegue fuera del horario de atención de las JAL (ninguna atiende antes de las 8 a. m. según los horarios publicados [Verificado en las 17 JAL con horario]).
- Cambios visibles anunciados a los administradores con una semana de antelación.
- Una sola versión en producción para todas las JAL de la instalación compartida.

## 5. Copias de seguridad y recuperación

| Elemento | Frecuencia | Retención | Dónde |
|---|---|---|---|
| Base completa cifrada | Diaria | 30 días | Fuera de un repositorio público (H-3) |
| Exportación por JAL | Mensual | 12 meses | Drive institucional de cada JAL |
| Documentos definitivos | Al emitir | Según la TRD de la JAL o del Distrito | Drive institucional de cada JAL |

Objetivos propuestos: pérdida máxima de datos (RPO) 24 horas; tiempo máximo de recuperación (RTO) 1 día hábil.

## 6. Sostenibilidad

| Riesgo de largo plazo | Medida |
|---|---|
| Dependencia de una persona | Suplente formado y documentación al día; licencia que permita contratar a terceros |
| Cuentas personales | Todas las cuentas a nombre institucional con dos administradores |
| Cambio de condiciones de los planes gratuitos | Revisión trimestral; presupuesto de respaldo (≈ 384 USD/año) |
| Obsolescencia de dependencias | Dependabot y CI activos; actualización mensual |
| Fin del contrato que financia el soporte | Transferencia (etapa 11) antes del cierre del contrato; operador institucional designado |
