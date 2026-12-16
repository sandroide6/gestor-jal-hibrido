# Plan maestro de distribución e implementación del Gestor JAL

**Corte:** 26-11-2026 · **Código revisado:** `main` en `f983d77` · **Estado:** propuesta para revisión y aprobación de Albert. **Modelo decidido por Albert el 26-11-2026: cada JAL con su propia instalación y sus propias cuentas (D-04).** Nada de este plan se ha ejecutado: no se cambió el aplicativo, la arquitectura, la licencia ni producción, no se crearon cuentas ni recursos y no se contactó a ninguna institución.

## 1. En una página

El Gestor JAL **está técnicamente maduro** para la Comuna 12 y sirve de base para otras JAL sin reescribirlo. Lo que **impide distribuirlo hoy no es técnico**: la licencia está preparada pero sin publicar (PR #46), la titularidad frente a la I.U. Pascual Bravo y el Distrito está sin aclarar, no hay responsable del tratamiento de datos designado y todas las cuentas de servicio son personales.

**Modelo decidido:** **cada JAL con su propia instalación**. Un solo código, en el repositorio oficial; cada JAL tiene su propio juego de cuentas gratuitas (Render, Supabase, Cloudflare, GitHub, Google Drive), abiertas con el correo de la JAL y sin tarjeta, con su base, sus usuarios, su administrador y su radicado. La coordinación del programa entra como miembro invitado en esas cuentas para actualizar y dar soporte. Las 21 JAL de Medellín son 21 instalaciones, a costo monetario cero, con un costo real en horas de personas.

**Siguiente paso:** que Albert apruebe este plan y tome las decisiones de la sección 4.

## 2. Informe consolidado

### 1. ¿Está listo el Gestor JAL para ser distribuido?

**No todavía, por cuatro bloqueos no técnicos.** Técnicamente sí: una JAL por instalación es lo que ya funciona en la Comuna 12. Clasificación de 34 componentes en el [diagnóstico](02_DIAGNOSTICO_TECNICO.md): 12 listos, 5 por configurar, 7 por mejorar (la mayoría solo haría falta si se agruparan JAL), 7 con riesgo y 4 que impiden: licencia sin publicar, titularidad indeterminada, responsable de datos sin designar y cuentas personales. Antes de otra JAL también debe cerrarse A-3 (firma enviada al crear un documento).

### 2. ¿Cuál es el mejor modelo de distribución?

El **Modelo B, cada JAL con su propia instalación**, decidido por Albert el 26-11-2026, con el D (autogestionado en servidor propio) como vía de salida ([modelo](04_MODELO_DE_DISTRIBUCION.md)). Razones: los límites gratuitos son **por cuenta** (750 h de Render por workspace, 2 proyectos de Supabase por persona Owner o Administrador), y una JAL sola queda muy por debajo de todos ellos; funciona hoy sin programar; separa físicamente los datos de cada JAL. Su costo es tener 21 instalaciones que actualizar y vigilar, y eso se resuelve con un código único, versiones etiquetadas y la coordinación como miembro invitado en las cuentas de cada JAL. La matriz de decisión, que antes favorecía agrupar JAL en nodos por facilidad de mantenimiento, se conserva como registro.

### 3. ¿Cómo puede funcionar gratuitamente?

Con la misma infraestructura de hoy (Cloudflare Pages, Render, Supabase, Google Drive, GitHub), sin cambiar de proveedor, y con cinco reglas ([infraestructura](05_INFRAESTRUCTURA_GRATUITA.md)): (1) ninguna tarjeta en ninguna cuenta, así lo peor es una suspensión y nunca un cobro; (2) una JAL por instalación, con cuentas distintas para cada JAL; (3) los documentos en el Drive de cada JAL, no en la base; (4) alertas verde, amarillo y rojo revisadas cada mes; (5) una salida gratuita documentada por componente. No hay APIs de pago, ni IA, ni suscripciones personales en el funcionamiento.

### 4. ¿Cuántas instituciones puede soportar bajo los límites gratuitos actuales?

**[Estimación, a confirmar en el piloto]** Con una instalación por JAL, **no hay un tope por capacidad**: cada instalación gratuita sostiene su JAL con mucho margen, incluso con volumen alto (≈ 400 documentos al mes) ([capacidad](06_CAPACIDAD_Y_ESCALABILIDAD.md)). Lo más cercano a un límite son las horas de Render (≈ 70 % del mes) y los minutos de GitHub Actions. El tope real es **de personas**: cada JAL necesita un administrador funcional, y la coordinación necesita tiempo para vigilar y actualizar las instalaciones. Medellín completa: 21 instalaciones.

### 5. ¿Qué necesita cada JAL para adoptarlo?

Una decisión escrita, un administrador funcional y un suplente, sus plantillas vigentes, una cuenta de Google propia de la JAL (no de una persona), un computador en la sede (con internet para la versión en línea) y 2 a 3 horas de capacitación. No necesita dinero ni personal técnico ([formulario F-04](formatos/FORMULARIO_DE_DIAGNOSTICO_INSTITUCIONAL.md)).

### 6. ¿Cómo se realizará la implementación?

Por el [protocolo de 18 etapas](07_PROTOCOLO_DE_INCORPORACION.md), en unos 2,5 días hábiles de trabajo continuo por JAL (21 h en línea, 19 h local; actualizado el 16-12-2026), dentro de una [hoja de ruta de 8 fases](08_PLAN_DE_IMPLEMENTACION_Y_CRONOGRAMA.md): diagnóstico, preparación, piloto con 1 o 2 JAL, validación, transferencia, distribución por olas, expansión a otros municipios y sostenibilidad.

### 7. ¿Quién administrará el aplicativo?

Tres niveles: el **administrador funcional** de cada JAL (usuarios, plantillas, copias), la **JAL como dueña de sus cuentas** (con dos administradores en cada una) y la **coordinación del programa**, hoy Albert, como miembro invitado de las cuentas de cada JAL (código, versiones, actualizaciones, vigilancia y soporte técnico). Cuando el autor salga, la coordinación debería pasar a una entidad: la preferida es el Distrito, a través de la Secretaría de Participación Ciudadana, que además es el probable responsable del tratamiento de los datos; la alternativa es una universidad en convenio.

### 8. ¿Cómo se mantendrá después de mi salida?

Si se cumple la fase 4 antes de la salida: la instalación de la Comuna 12 en cuentas de la JAL con dos administradores, el repositorio oficial y la coordinación en manos de una entidad, secretos regenerados, un responsable técnico que ya desplegó y restauró solo, código publicado con licencia y manuales completos ([transferencia](13_TRANSFERENCIA_TECNOLOGICA.md)). Si la salida llega antes de que haya entidad coordinadora, el acceso se entrega con acta y en sobre cerrado a la Secretaría para que cambie la titularidad de las cuentas, y no se incorporan JAL nuevas hasta tener responsable. El mantenimiento cuesta 0 en dinero y, en horas, cerca de 1 hora al mes por JAL más el tiempo de la coordinación ([continuidad](11_CONTINUIDAD_Y_RESPALDOS.md)).

### 9. ¿Qué aspectos técnicos, legales o institucionales faltan?

| Tipo | Falta |
|---|---|
| Legal | Aclarar la titularidad (contrato PS 2779); publicar la licencia (PR #46) y el `NOTICE`; designar al responsable del tratamiento; adoptar la política de datos; decidir la transferencia internacional (servidores en EE. UU.); validar la competencia de la JAL para cada documento; autorización de escudos |
| Institucional | Designar la entidad que asumirá la coordinación; que cada JAL tenga un correo propio y abra sus cuentas; autorizar el contacto con las JAL; concepto del Archivo del Distrito sobre radicado y retención; acuerdo de mantenimiento con horas asignadas |
| Técnico | Cerrar A-3; etiquetar `v2.2.0`; decidir las PR #42, #45, #47; M-12 (dirección del backend por instalación) y M-13 (lista de estado); M-07 a M-10 recomendadas ([detalle](09_SISTEMA_DE_CONFIGURACION_Y_VERSIONES.md)); medir la capacidad real; rotar la clave del proxy |

### 10. ¿Cuál es el orden exacto de ejecución?

1. Albert revisa y aprueba este plan.
2. Decidir las PR abiertas (#46 licencia, #47 privacidad, #45 investigación, #42 visual).
3. Cerrar A-3.
4. Etiquetar la versión estable.
5. Enviar las preguntas de titularidad y de datos a la I.U. Pascual Bravo y al Distrito.
6. Publicar la licencia y adoptar la política de datos, con la respuesta.
7. Designar la entidad que asumirá la coordinación.
8. Pasar la instalación de la Comuna 12 a cuentas de la JAL y regenerar secretos.
9. Aprobar o no las mejoras M-07 a M-13.
10. Invitar a 1 o 2 JAL piloto, que abran sus cuentas, y aplicar el protocolo.
11. Validar, ajustar y firmar actas.
12. Distribuir por olas en Medellín y después a otros municipios.

## 3. Hoja de ruta priorizada

| Prioridad | Acción | Bloquea | Responsable | Esfuerzo |
|---|---|---|---|---|
| P0 | Aprobar el plan | Todo | Albert | Lectura |
| P0 | Pedir y obtener respuesta sobre titularidad (A-1 a A-3) | Licencia y replicación | Autor, Albert, Pascual Bravo | Semanas (externo) |
| P0 | Designar responsable del tratamiento (B-1) | Datos reales en otras JAL | Distrito | Semanas (externo) |
| P0 | Definir la entidad que asumirá la coordinación y el plan de transferencia antes de la salida del autor | Continuidad | Albert, Distrito | Semanas (externo) |
| P1 | Cerrar A-3 | Otra JAL | Autor | 1–2 h |
| P1 | Decidir PR #46, #47, #45, #42 y etiquetar `v2.2.0` | Versiones distribuibles | Albert | 1–3 h |
| P1 | Rotar la clave del proxy | Seguridad | Albert | 15 min |
| P2 | M-12 (dirección del backend por instalación) | Segunda instalación | Autor o RT | ≈ 1 h |
| P2 | M-13 (lista de estado de todas las instalaciones) | Vigilar varias JAL | Autor o RT | ≈ 3–6 h |
| P3 | M-08, M-09, M-10 (sondeo, respaldo, despertador) | Margen de consumo | Autor o RT | ≈ 5 h |
| P3 | M-05, M-06, M-11 | Comodidad y orden | RT | ≈ 10–15 h |
| P3 | Regrabar tutoriales con voz y subtítulos | Capacitación | Autor o equipo | ≈ 8–12 h |

## 4. Decisiones que requieren la aprobación de Albert

| ID | Decisión | Opciones | Recomendación |
|---|---|---|---|
| D-01 | Aprobar este plan maestro | Aprobar · pedir cambios | Aprobar, con los cambios que considere |
| D-02 | Cuándo fusionar la licencia MIT (PR #46) | Ahora · después de la respuesta del Pascual Bravo · cambiar a Apache 2.0 | **Después de la respuesta escrita** sobre titularidad. MIT, como preparó el autor; la PR #45 sugería Apache 2.0, que hace obligatorio el `NOTICE` |
| D-03 | Autorizar el contacto con la I.U. Pascual Bravo y el Distrito para las preguntas A, B y D | Sí · no · solo una entidad | Sí, a ambas, por escrito |
| D-04 | Modelo de distribución | B (cada JAL con su instalación) · C por nodos · A · D | **Decidida por Albert el 26-11-2026: B, cada JAL con su propia instalación y sus propias cuentas** |
| D-05 | Entidad que asumirá la coordinación del programa cuando salga el autor | Distrito · universidad en convenio | Proponer al Distrito |
| D-06 | A-3 (firma enviada al crear documento) | Cerrar ahora · mantener pendiente | Cerrarlo antes de incorporar otra JAL |
| D-07 | Mejoras M-07 a M-13 | Todas · solo M-12 y M-13 · ninguna por ahora | M-12 y M-13 antes de la segunda instalación; M-07 a M-10 después (≈ 6 h). M-01 a M-04 ya no hacen falta |
| D-08 | PR #47 (minimizar datos en el navegador) y PR #42 (depuración visual) | Fusionar · cerrar · actualizar | Revisar #47 primero: mejora la privacidad |
| D-09 | PR #45 (investigación territorial) | Fusionar renumerando la carpeta · dejarla fuera del repositorio | Fusionar como `16_INVESTIGACION_TERRITORIAL` |
| D-10 | Autorizar el contacto con JAL candidatas al piloto | Sí · no · después de D-02/D-05 | Después de tener respuesta sobre titularidad y entidad coordinadora |
| D-11 | Uso de las versiones institucionales (PDF/DOCX) de la propuesta ejecutiva ante ediles y entidades | Usar · ajustar · no usar aún | Revisarlas y ajustarlas antes de mostrarlas |
| D-12 | Plan si la salida del autor llega antes de la transferencia | Entrega en sobre cerrado a la Secretaría · prórroga del acompañamiento | Acordarlo por escrito con la Secretaría desde ya |

## 5. Mapa de esta carpeta

| Documento pedido | Dónde está |
|---|---|
| Plan maestro de distribución | Este documento |
| Diagnóstico técnico | [02_DIAGNOSTICO_TECNICO.md](02_DIAGNOSTICO_TECNICO.md) |
| Investigación territorial | [03_INVESTIGACION_TERRITORIAL.md](03_INVESTIGACION_TERRITORIAL.md) (+ PR #45) |
| Modelo de distribución seleccionado | [04_MODELO_DE_DISTRIBUCION.md](04_MODELO_DE_DISTRIBUCION.md) |
| Arquitectura de infraestructura gratuita | [05_INFRAESTRUCTURA_GRATUITA.md](05_INFRAESTRUCTURA_GRATUITA.md) |
| Análisis de capacidad y escalabilidad | [06_CAPACIDAD_Y_ESCALABILIDAD.md](06_CAPACIDAD_Y_ESCALABILIDAD.md) |
| Protocolo de incorporación de nuevas JAL | [07_PROTOCOLO_DE_INCORPORACION.md](07_PROTOCOLO_DE_INCORPORACION.md) |
| Plan de implementación institucional y cronograma | [08_PLAN_DE_IMPLEMENTACION_Y_CRONOGRAMA.md](08_PLAN_DE_IMPLEMENTACION_Y_CRONOGRAMA.md) |
| Sistema de configuración y versiones | [09_SISTEMA_DE_CONFIGURACION_Y_VERSIONES.md](09_SISTEMA_DE_CONFIGURACION_Y_VERSIONES.md) |
| Plan de seguridad y privacidad (normativa) | [10_SEGURIDAD_PRIVACIDAD_Y_CUMPLIMIENTO.md](10_SEGURIDAD_PRIVACIDAD_Y_CUMPLIMIENTO.md) |
| Plan de continuidad operativa y de copias de seguridad; sostenibilidad | [11_CONTINUIDAD_Y_RESPALDOS.md](11_CONTINUIDAD_Y_RESPALDOS.md) |
| Propuesta de licenciamiento | [12_PROPUESTA_DE_LICENCIAMIENTO.md](12_PROPUESTA_DE_LICENCIAMIENTO.md) |
| Plan de transferencia tecnológica (y retiro) | [13_TRANSFERENCIA_TECNOLOGICA.md](13_TRANSFERENCIA_TECNOLOGICA.md) |
| Plan de capacitación | [14_PLAN_DE_CAPACITACION.md](14_PLAN_DE_CAPACITACION.md) |
| Matriz de riesgos | [15_MATRIZ_DE_RIESGOS.md](15_MATRIZ_DE_RIESGOS.md) |
| Integración futura | [16_INTEGRACION_FUTURA.md](16_INTEGRACION_FUTURA.md) |
| Manuales de instalación, configuración, usuario, administración y mantenimiento | [manuales/](manuales/) |
| Lista de verificación previa a producción, acta de entrega, acta de aceptación, formulario de diagnóstico | [formatos/](formatos/) |
| Propuesta ejecutiva de implementación | [PROPUESTA_EJECUTIVA_DE_IMPLEMENTACION.md](PROPUESTA_EJECUTIVA_DE_IMPLEMENTACION.md) |
