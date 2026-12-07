# Modelo de distribución seleccionado

**Corte:** 26-11-2026 · **Estado:** modelo **decidido por Albert el 26-11-2026: Modelo B, cada JAL con su propia instalación** (sección 3). El resto del plan sigue siendo propuesta.

Antecedentes que este documento actualiza: [Estrategia multi-JAL](../08_REPLICACION/ESTRATEGIA_MULTIJAL.md) (octubre, recomendaba instalación independiente por JAL) y el plan estratégico de la PR #45 (19-11-2026, recomendaba una instalación compartida). Desde entonces cambiaron dos cosas: el radicado ya es único por JAL (MJ-02 cerrado el 26-11-2026) y se verificó que los límites gratuitos son **por cuenta** (Render por workspace, Supabase 2 proyectos por Owner). Con esos límites, una JAL por instalación queda muy por debajo de todos ellos.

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

## 3. Selección: Modelo B, cada JAL con su propia instalación

**Decisión de Albert (26-11-2026):** cada JAL tiene **su propia instalación y sus propias cuentas gratuitas**, sin nodos ni grupos de JAL. El código es único y lo controla el repositorio oficial. Esta decisión reemplaza la propuesta inicial de este documento (Modelo C, híbrido por nodos), que había ganado la matriz de la sección 2 por facilidad de mantenimiento. La matriz se conserva como registro de la comparación.

**Por qué el Modelo B es el que se adopta:**

1. **Una JAL sola gasta muy poco.** Con una JAL por instalación ningún límite gratuito se acerca al aviso (columna «1 JAL» de la [capacidad](06_CAPACIDAD_Y_ESCALABILIDAD.md)). Desaparecen los riesgos de egress, cuota diaria de Cloudflare y crecimiento de la base que obligaban a agrupar.
2. **Funciona hoy, sin programar.** Es lo que ya corre en la Comuna 12. No necesita las mejoras M-01 a M-04 (alta de JAL, nombre en tiempo de ejecución, aislamiento por RLS, restauración de una sola JAL), que solo hacían falta para tener varias JAL en una misma base.
3. **Separación física total.** Ningún error de consulta puede mezclar datos de dos JAL, porque no comparten base. Una falla o una suspensión afecta a una sola JAL.
4. **Independencia institucional.** Cada JAL es dueña de sus cuentas, su base, su Drive y su radicado. Si se retira, se lleva todo sin afectar a nadie.
5. **El mismo procedimiento sirve para cualquier municipio.** Instalar una JAL es repetir el [manual de instalación](manuales/MANUAL_DE_INSTALACION.md) con las cuentas de esa JAL.

**Lo que cuesta el Modelo B** (la razón por la que había quedado segundo en la matriz): 21 JAL son 21 instalaciones que actualizar y vigilar, y unos 21 juegos de cuentas. La sección 4 explica cómo se controla eso sin ser dueño de las cuentas.

## 4. Cómo se controla sin ser dueño de las cuentas

| Mecanismo | Cómo funciona | Qué falta |
|---|---|---|
| **Código único** | Hay un solo repositorio oficial. Las instalaciones usan versiones etiquetadas (`v2.2.0`, `v2.3.0`…) que publica el responsable del código. Ninguna JAL cambia el repositorio oficial | Etiquetar la primera versión estable |
| **Cuentas de la JAL, no de una persona** | Cada JAL abre sus cuentas con **el correo de la JAL** (no el de un edil, porque los ediles cambian cada 4 años), con verificación en dos pasos y **sin tarjeta** | Que cada JAL tenga un correo propio (hoy 2 de 21, PR #45) |
| **Coordinación invitada** | La JAL invita a la coordinación del programa (hoy Albert) como **miembro** de su organización en GitHub, Render, Cloudflare y Supabase. Ve, actualiza y da soporte sin pedir contraseñas. **En Supabase la JAL es Owner y la coordinación entra como Developer**: el cupo de 2 proyectos gratuitos activos cuenta en todas las organizaciones donde la persona sea Owner o Administrador, así que con un rol de administración la coordinación se quedaría sin cupo [Verificado en la documentación de Supabase, 26-11-2026; que Developer no cuente es inferencia, a confirmar en la primera instalación] | Confirmar los roles mínimos en Render y Cloudflare en la primera instalación [Pendiente] |
| **Actualizaciones** | La copia del repositorio de cada JAL toma la etiqueta estable; Render y Cloudflare publican solos al moverla. La coordinación publica una vez y aplica en cada instalación con su acceso de miembro | Documentar la sincronización de la copia en el piloto ([versiones](09_SISTEMA_DE_CONFIGURACION_Y_VERSIONES.md) §4) |
| **Vigilancia central** | Cada instalación responde `/v1/health`. Una página o lista de la coordinación que consulte las direcciones de todas mostraría cuáles están en `ok` y cuáles caídas. La versión no sale en `/v1/health` (se quitó a propósito el 26-11-2026, B-10): se lee en el commit desplegado del panel de Render o en la etiqueta de la copia | Mejora M-13 (lista de estado), sin hacer |
| **Registro escrito** | Cada instalación queda en el [acta de entrega](formatos/ACTA_DE_ENTREGA.md): JAL, cuentas (sin contraseñas), responsables, versión y fecha | — |

**Riesgos propios del modelo:** una JAL que pierde el acceso a su correo pierde el control de su instalación (por eso dos administradores por cuenta); el esfuerzo de actualizar crece con el número de JAL; cada JAL necesita a alguien que reciba los avisos. Están en la [matriz de riesgos](15_MATRIZ_DE_RIESGOS.md) (RD-05, RD-21, RD-22).

## 5. Quién hace qué

| Actor | Responde por |
|---|---|
| **Cada JAL** | Es dueña de sus cuentas, su base, su Drive y sus datos; designa un administrador funcional y un suplente; recibe los avisos de su instalación |
| **Coordinación del programa** (hoy Albert; después, la entidad que se designe, D-05) | Repositorio oficial y versiones; acompañamiento de la instalación; miembro invitado en las cuentas de cada JAL; vigilancia central; soporte de segundo nivel |
| **Entidad de apoyo** (preferida: Distrito, Secretaría de Participación Ciudadana; alternativa: universidad en convenio) | Asumir la coordinación cuando el autor salga; probable responsable del tratamiento |
| **Desarrollador original con cuentas personales** | **Descartado** como operador permanente, salvo la instalación actual de la Comuna 12 hasta su transferencia |

## 6. Distribución inicial propuesta

| Instalación | Cuándo |
|---|---|
| Comuna 12 – La América (hoy, cuentas personales) | Ya en producción |
| Comuna 12 pasada a cuentas de la JAL | Fase 4 |
| 1 o 2 JAL piloto, cada una con su instalación | Fase 2 |
| El resto de Medellín, por olas de 4–6 instalaciones | Fases 5 y 6 |

Ninguna implementación queda aprobada por este documento. Cada JAL entra solo por solicitud propia y con el protocolo completo.

**Vía de salida (Modelo D):** el mismo paquete de instalación sirve a una entidad que prefiera alojarlo en un servidor propio. **Modelo C (nodos):** queda como alternativa documentada si algún día se quisiera agrupar JAL; exigiría antes las mejoras M-01 a M-04.
