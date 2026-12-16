# Plan de capacitación

**Corte:** 26-11-2026. El contenido pedagógico ya está diseñado en dos documentos y no se repite: [Inventario y capacitación](../05_TUTORIALES/INVENTARIO_Y_CAPACITACION.md) (sesiones y guion de videos) y el plan de capacitación y adopción de la PR #45 (`11_CAPACITACION/PLAN_DE_CAPACITACION_Y_ADOPCION.md`: perfiles, pruebas de salida, ajustes de accesibilidad). Este documento fija **cómo se aplica en cada JAL que se incorpora**.

## 1. Principios para funcionarios, ediles y personas mayores

1. Aprender haciendo: cada sesión termina con la persona emitiendo sola un documento con datos ficticios.
2. Una tarea por sesión. Nadie toca el mouse de otra persona.
3. Palabras de la JAL («crear un certificado»), no de sistemas.
4. Material impreso de una página por tarea, letra de 14 pt o más.
5. Ritmo de la persona: sin límite de tiempo en la práctica.
6. Al final, cada JAL tiene **dos personas** capaces de enseñar a una tercera (multiplicadores).

## 2. Ruta por JAL incorporada (etapa 14 del protocolo)

| Sesión | Público | Duración | Contenido | Prueba de salida | Quién la da |
|---|---|---|---|---|---|
| S1 | Todos | 60 min | Qué es, quién hace qué, entrar por primera vez, cambiar contraseña, registrar firma | Entrar y registrar la firma | CI |
| S2 | Auxiliares y quien emite | 60 min | Crear los 3 documentos más usados, descargar e imprimir, persona ya atendida | Emitir un certificado ficticio en < 5 min sin ayuda | CI |
| S3 | Ediles | 45 min | Revisar, buscar, reportes; cuidado de los datos del Excel | Marcar un documento como revisado | CI |
| S4 | Administrador funcional y suplente | 2 × 60 min | Usuarios y roles, tipos y plantillas, 2FA, copias, exportación, auditoría, qué hacer ante un problema | Crear un usuario y un tipo de prueba; conectar Drive | CI con RT |
| S5 | Multiplicadores | 45 min | Cómo enseñar a una persona nueva con la guía impresa | Enseñar S2 a un compañero | CI |
| Refuerzo | Quien lo necesite | 30 min, semanas 2 y 4 del piloto | Dudas reales del uso | — | AF |

**Total por JAL:** 2 a 3 horas de capacitación por persona (decisión del 16-12-2026; ver el [resumen para administrativos](../ENTREGA-OFICIAL/RESUMEN_PARA_ADMINISTRATIVOS.md)). Las sesiones de esta tabla se reparten entre los roles; nadie las toma todas.

## 3. Capacitación del responsable técnico

Sesión de transferencia de 3 horas ([guía](../12_ENTREGA/GUIA_DE_TRANSFERENCIA_TECNICA.md) §5) más práctica supervisada: desplegar una versión, restaurar un respaldo, crear una JAL de prueba, atender un incidente simulado del runbook. Prueba de salida: restaurar un respaldo en una base vacía sin ayuda.

## 4. Materiales y su estado

| Material | Estado | Acción antes de distribuir |
|---|---|---|
| Portal con ayuda, tutoriales y documentación (`/portal/`) | Existe | Quitar menciones exclusivas a la Comuna 12 donde aplique a todas |
| Tráiler de 45 s en el portal | Existe (PR #57) | — |
| Ayuda dentro de la aplicación | Existe | Actualizar imágenes de `frontend/public/ayuda/` a la interfaz actual |
| 12 videos cortos sin voz | Interfaz anterior | Regrabar con voz y subtítulos (guion ya escrito) |
| [Manual de usuario](manuales/MANUAL_DE_USUARIO.md) en lenguaje sencillo | **Nuevo** en esta carpeta | Imprimir para cada JAL |
| Tarjeta «qué hacer si…» | Incluida en el manual de usuario | — |
| Caso ficticio estándar de práctica | Definido en el instrumento I-04 (PR #45) | — |

## 5. Evaluación

Medidas por persona: éxito en la tarea, tiempo, ayudas pedidas, errores. Por JAL: escala SUS (instrumento I-09) al final del piloto. Meta: ≥ 80 % de las personas completan las tareas básicas sin ayuda.
