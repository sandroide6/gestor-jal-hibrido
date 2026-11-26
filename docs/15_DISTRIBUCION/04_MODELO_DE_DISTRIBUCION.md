# Modelo de distribución seleccionado

**Corte:** 26-11-2026 · **Estado:** [Propuesta] pendiente de aprobación de Albert.

Antecedentes que este documento actualiza: [Estrategia multi-JAL](../08_REPLICACION/ESTRATEGIA_MULTIJAL.md) (octubre, recomendaba instalación independiente por JAL) y el plan estratégico de la PR #45 (19-11-2026, recomendaba una instalación compartida). Desde entonces cambiaron dos cosas: el radicado ya es único por JAL (MJ-02 cerrado el 26-11-2026) y se verificó que los límites gratuitos son **por cuenta** (Render por workspace, Supabase 2 proyectos por Owner). Esto lleva a un punto intermedio.

## 1. Los cuatro modelos aplicados al Gestor JAL real

| Modelo | Cómo sería con la arquitectura actual |
|---|---|
| **A. Plataforma centralizada** | Un solo frontend, un solo backend en Render y una sola base en Supabase para las 21 JAL, separadas por `jal_id` |
| **B. Instancias independientes** | Un juego completo (Cloudflare + Render + Supabase + GitHub) por cada JAL, con sus cuentas |
| **C. Híbrido por nodos** | Un código único; las JAL se agrupan en «nodos» de hasta 5–7 JAL; cada nodo tiene su juego de cuentas institucionales; cada JAL conserva su Drive, sus usuarios, su administrador y su radicado |
| **D. Autogestionado** | La institución recibe un paquete documentado y despliega por su cuenta (en la nube gratuita o en un servidor propio) |

## 2. Matriz de decisión

Puntaje de 1 (malo) a 5 (bueno). Pesos según las condiciones obligatorias del encargo: la gratuidad pesa más que todo lo demás.

| Criterio | Peso | A. Centralizada | B. Independientes | C. Híbrido por nodos | D. Autogestionado |
|---|---|---|---|---|---|
| Gratuidad dentro de la capacidad validada | 20 % | 2 — un nodo no aguanta 21 JAL de volumen medio ([capacidad](06_CAPACIDAD_Y_ESCALABILIDAD.md)) | 4 — gratis si cada JAL tiene sus cuentas | **5** — cada nodo se dimensiona dentro de los límites | 4 — gratis si la entidad sigue la guía |
| Riesgo de superar los límites | 10 % | 1 | 5 | 4 | 4 |
| Seguridad | 10 % | 3 — una falla expone a todas | 5 | 4 — una falla expone a las JAL del nodo | 3 — depende de quién lo opere |
| Privacidad y separación | 10 % | 3 — lógica (`jal_id`) | 5 — física | 4 — lógica dentro del nodo, física entre nodos | 5 |
| Facilidad de implementación | 10 % | 4 — una vez cerrado MJ-01 | 2 — 21 configuraciones de 5 servicios | 4 | 2 |
| Mantenimiento y actualizaciones | 10 % | 5 — un despliegue | 1 — 21 despliegues | 4 — 3 a 5 despliegues automáticos | 2 — cada entidad actualiza |
| Independencia institucional | 10 % | 2 | 5 | 3 — independencia administrativa, no de infraestructura | 5 |
| Recuperación ante fallos | 5 % | 2 — restaurar afecta a todas (MJ-06) | 5 | 3 | 3 |
| Complejidad técnica | 5 % | 3 | 2 | 3 | 2 |
| Dependencia del desarrollador | 5 % | 3 | 2 | 4 — procedimiento único y repetible | 4 |
| Escalabilidad a otros municipios | 5 % | 2 | 3 | **5** — cada municipio abre sus nodos | 4 |
| **Total ponderado** | 100 % | **2,75** | **3,80** | **4,15** | **3,55** |

## 3. Selección: Modelo C, híbrido por nodos, con D como vía de salida

**Elección [Propuesta]:** un **código único** y una **instalación por nodo**. Cada nodo agrupa de 1 a 7 JAL según su volumen, con cuentas institucionales sin tarjeta. El paquete de instalación que se usa para abrir un nodo es el mismo que recibe una entidad que prefiera autogestionarse (Modelo D). Una JAL que exija separación total queda sola en su nodo (equivale al Modelo B).

### Justificación técnica

1. **El código ya es multi-JAL.** Tabla `jals`, `jal_id` en todas las tablas, aislamiento verificado en ejecución (S27–S34) y radicado único por JAL (migración 33). No hay que reescribir nada.
2. **Los límites gratuitos son por cuenta, no por aplicativo.** 750 h de Render por workspace y 2 proyectos de Supabase por Owner hacen inviable meter muchas instalaciones en una cuenta (B en una sola cuenta) y una sola base para todas (A). Los nodos respetan ambos límites.
3. **El documento definitivo vive en el Drive de cada JAL.** La base solo guarda metadatos, así que un nodo pequeño crece despacio y cada JAL conserva sus archivos aunque cambie de nodo o se retire.
4. **Una falla no afecta a toda la ciudad.** Si un nodo se suspende (por ejemplo, horas de Render agotadas), solo lo sienten sus JAL, y la PWA sigue preparando documentos sin conexión.
5. **El mismo procedimiento sirve para Medellín y para otro municipio.** Abrir un nodo es repetir el manual de instalación con otras cuentas.
6. **Evita la sobreingeniería.** No hay microservicios, ni un subdominio por JAL, ni copias del repositorio por JAL (forks).

### Lo que el modelo exige antes de tener varias JAL en un nodo

| ID | Cambio | Por qué | Esfuerzo [Estimación] |
|---|---|---|---|
| M-01 | Alta de JAL (comando y, después, pantalla de superadministrador) | Hoy crear una JAL es SQL manual (MJ-01) | 6–10 h |
| M-02 | Nombre, ciudad y logo de la JAL desde la base en el frontend (no desde `VITE_JAL_NOMBRE`) | Un mismo frontend debe mostrar el nombre de cada JAL | 4–8 h |
| M-03 | Aislamiento impuesto por la base (políticas RLS con un rol de aplicación) o pruebas de aislamiento obligatorias en la CI | MJ-04 | 8–16 h |
| M-04 | Restauración de una sola JAL desde su exportación | MJ-06 | 8–12 h |
| M-05 | Proyecto OAuth de Google por nodo, con la pantalla de consentimiento a nombre institucional | MJ-05 | 1–2 h de configuración |

Mientras esos cambios no estén aprobados y hechos, **la regla es una JAL por nodo**, que ya funciona hoy con el software actual. Detalle de los cambios: [09_SISTEMA_DE_CONFIGURACION_Y_VERSIONES.md](09_SISTEMA_DE_CONFIGURACION_Y_VERSIONES.md).

## 4. Quién opera cada nodo

| Opción | Ventaja | Desventaja | Recomendación |
|---|---|---|---|
| El Distrito (Secretaría de Participación Ciudadana) opera todos los nodos de Medellín | Responsable de datos y operador coinciden; continuidad | Depende de que el Distrito asigne un técnico | **Preferida** |
| La I.U. Pascual Bravo (u otra universidad) como operador en convenio | Capacidad técnica y estudiantes de práctica | Rotación semestral; exige contrato de encargo de datos | Alternativa o apoyo |
| Cada JAL opera su nodo | Máxima independencia | Las JAL no tienen personal técnico ni correo institucional (2 de 21) | Solo por excepción (Modelo D) |
| El desarrollador original con sus cuentas personales | Ninguna a largo plazo | Viola la condición de no depender de cuentas personales | **Descartada**, salvo el piloto actual hasta la transferencia |

## 5. Distribución inicial propuesta

| Nodo | JAL | Cuándo |
|---|---|---|
| Nodo 1 (hoy, cuentas personales) | Comuna 12 – La América | Ya en producción |
| Nodo 1 transferido a cuentas institucionales | Comuna 12 | Fase 4 |
| Nodo 2 (piloto) | 1 o 2 JAL piloto, solas o junto con la Comuna 12 si M-01 a M-03 ya están hechos | Fase 2 |
| Nodos 3 a 5 | El resto de Medellín, por olas de 4–6 JAL | Fases 5 y 6 |

Ninguna implementación queda aprobada por este documento. Cada JAL entra solo por solicitud propia y con el protocolo completo.
