# Plan de capacitación, accesibilidad y adopción

Parte del material existente ([Inventario y capacitación](../../05_TUTORIALES/INVENTARIO_Y_CAPACITACION.md), [Accesibilidad y usabilidad](../../04_PRODUCTO/ACCESIBILIDAD_Y_USABILIDAD.md), portal de ayuda y tutoriales) y lo adapta a varias JAL y a personas mayores o con poca experiencia digital. Mantiene el [sistema de diseño](../../design/02-sistema-de-diseno.md) del Gestor JAL: no propone cambios visuales nuevos.

## 1. Principios

1. **Aprender haciendo:** cada sesión termina con la persona emitiendo un documento ficticio sola.
2. **Una tarea por vez:** primero emitir, luego buscar, luego administrar.
3. **Lenguaje de la JAL, no de sistemas:** "crear un certificado", no "generar un registro".
4. **Material para llevar:** guía impresa de una página por tarea, letra de 14 pt o más, con capturas grandes.
5. **Ritmo de la persona:** sin límite de tiempo para la práctica; nadie toca el mouse de otra persona.
6. **Autonomía:** al final del plan cada JAL tiene al menos dos personas que pueden enseñar a una tercera.

## 2. Perfiles y rutas

| Perfil | Duración | Contenido | Prueba de salida |
|---|---|---|---|
| **Auxiliar o quien emite** | 2 sesiones de 60 min | Entrar y cambiar la clave; crear los 3 documentos más usados; descargar e imprimir; buscar un documento anterior; qué hacer si no hay internet | Emitir un certificado ficticio y recuperarlo en < 5 min sin ayuda |
| **Edil** | 1 sesión de 45 min | Entrar; cargar la firma; revisar documentos emitidos a su nombre; buscar | Marcar un documento como revisado |
| **Administrador de la JAL** | 2 sesiones de 60 min | Usuarios y roles; tipos de documento y plantillas; activar la verificación en dos pasos; reportes y auditoría; exportar copia | Crear un usuario y un tipo de documento de prueba |
| **Suplente técnico** | 16 h | Despliegue, respaldos, restauración, alta de JAL, incidentes ([MAINTENANCE_GUIDE](../../13_CIERRE/MAINTENANCE_GUIDE.md)) | Restaurar un respaldo en una base de prueba |

## 3. Materiales

| Material | Estado | Acción |
|---|---|---|
| Portal público de ayuda con preguntas frecuentes | Existe | Revisar que no mencione solo a la Comuna 12 |
| Tutoriales en video y capturas | Existen (con datos ficticios) | Agregar subtítulos (brecha conocida) y versión genérica |
| Ayuda dentro de la aplicación | Existe | — |
| Guía de una página por tarea (imprimible) | **Por crear** | 5 guías: entrar, crear documento, buscar, firma, sin conexión |
| Tarjeta "qué hacer si…" | **Por crear** | No puedo entrar · el servidor está despertando · no hay internet · olvidé la clave |
| Caso ficticio estándar para práctica | Definido en [I-04](../05_INSTRUMENTOS/I04_GUIA_DE_OBSERVACION.md) | Usar en todas las sesiones |

## 4. Accesibilidad y facilidad de uso

| Aspecto | Base actual (verificada) | Ajuste recomendado antes de ampliar |
|---|---|---|
| Tamaño de letra | 17 px base, mínimo 15 px | Enseñar el zoom del navegador (Ctrl +) en la primera sesión |
| Contraste | Texto 13,27:1; estados ≥ 6,4:1 | Hacer visible el anillo de foco sobre el verde de la barra lateral (H-11) |
| Formularios | Por pasos, con "Paso 2 de 4" y revisión antes de emitir | El resumen de errores debe nombrar los campos (H-11) |
| Botones | Mayoría ≥ 44 px | Llevar `.btn-sm` (40 px) y el interruptor (28 px) a 44 px (H-11) |
| Mensajes | "Documento creado y guardado" con radicado | Mensaje claro cuando el servidor despierta en vez de "HTTP 502" (H-9) |
| Navegación con teclado | Salto al contenido | Devolver el foco al cerrar diálogos (H-11) |
| Lectores de pantalla | Sin prueba | Probar con NVDA en el piloto |

Estos ajustes son cambios de software: se listan para el plan, **no** se han hecho.

## 5. Prueba con personas usuarias (en el piloto)

Protocolo del [documento de accesibilidad](../../04_PRODUCTO/ACCESIBILIDAD_Y_USABILIDAD.md#4-protocolo-propuesto-de-prueba-con-usuarios-propuesta), aplicado con al menos 5 personas por JAL piloto, incluidas personas de 60 años o más si la JAL las tiene. Medidas: éxito en la tarea, tiempo, errores, ayudas pedidas y SUS ([I-09](../05_INSTRUMENTOS/I09_EVALUACION_DE_RESULTADOS.md)).

## 6. Estrategia de adopción

| Momento | Acción |
|---|---|
| Antes | La JAL elige quién aprende primero; se respeta su horario de sede |
| Semana 1 | Uso acompañado: la persona emite documentos reales con el formador al lado (presencial o por llamada) |
| Semana 2 a 4 | Uso autónomo con canal de soporte; seguimiento a los 7 días |
| Mes 1 | Evaluación I-09 a 30 días; refuerzo si hace falta |
| Cambio de periodo de ediles (2027) | Sesión de inducción para ediles nuevos; el administrador de la JAL transfiere las cuentas |

## 7. Indicadores de la capacitación

- Personas capacitadas que completan la prueba de salida / personas capacitadas (meta ≥ 90 %).
- Tiempo para emitir el certificado ficticio después de la capacitación (comparar con la línea base I-04).
- SUS ≥ 70.
- Personas que pueden enseñar a otra en cada JAL (meta ≥ 2).
