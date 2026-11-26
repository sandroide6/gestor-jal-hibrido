# Plan maestro de distribución e implementación del Gestor JAL

**Corte:** 26-11-2026 · **Código revisado:** `main` en `f983d77` · **Estado:** propuesta para revisión y aprobación de Albert. Nada de este plan se ha ejecutado: no se cambió el aplicativo, la arquitectura, la licencia ni producción, no se crearon cuentas ni recursos y no se contactó a ninguna institución.

## 1. En una página

El Gestor JAL **está técnicamente maduro** para la Comuna 12 y sirve de base para otras JAL sin reescribirlo. Lo que **impide distribuirlo hoy no es técnico**: la licencia está preparada pero sin publicar (PR #46), la titularidad frente a la I.U. Pascual Bravo y el Distrito está sin aclarar, no hay responsable del tratamiento de datos designado y todas las cuentas de servicio son personales.

**Modelo recomendado:** híbrido por **nodos**. Un solo código; cada nodo es un juego de cuentas institucionales gratuitas, sin tarjeta, que atiende a unas 5 JAL de volumen medio; cada JAL conserva su Drive, sus usuarios, su administrador y su radicado. Las 21 JAL de Medellín caben en 3 a 5 nodos, a costo monetario cero, con un costo real en horas de personas.

**Siguiente paso:** que Albert apruebe este plan y tome las decisiones de la sección 4.

## 2. Informe consolidado

### 1. ¿Está listo el Gestor JAL para ser distribuido?

**No todavía, por cuatro bloqueos no técnicos.** Técnicamente sí, para una JAL por nodo. Clasificación de 34 componentes en el [diagnóstico](02_DIAGNOSTICO_TECNICO.md): 12 listos, 5 por configurar, 7 por mejorar (para varias JAL en un mismo nodo), 7 con riesgo y 4 que impiden: licencia sin publicar, titularidad indeterminada, responsable de datos sin designar y cuentas personales. Antes de otra JAL también debe cerrarse A-3 (firma enviada al crear un documento).

### 2. ¿Cuál es el mejor modelo de distribución?

El **Modelo C, híbrido por nodos**, con el D (autogestionado) como vía para quien quiera operar su propia instalación. Ganó la [matriz de decisión](04_MODELO_DE_DISTRIBUCION.md) con 4,15 sobre 5, frente a 3,80 de instancias independientes, 3,55 de autogestión y 2,75 de una plataforma única. Razón principal: los límites gratuitos son **por cuenta** (750 h de Render por workspace, 2 proyectos de Supabase por persona Owner), así que ni una plataforma para todas ni muchas instancias en una sola cuenta caben gratis.

### 3. ¿Cómo puede funcionar gratuitamente?

Con la misma infraestructura de hoy (Cloudflare Pages, Render, Supabase, Google Drive, GitHub), sin cambiar de proveedor, y con cinco reglas ([infraestructura](05_INFRAESTRUCTURA_GRATUITA.md)): (1) ninguna tarjeta en ninguna cuenta, así lo peor es una suspensión y nunca un cobro; (2) pocas JAL por nodo; (3) los documentos en el Drive de cada JAL, no en la base; (4) alertas verde, amarillo y rojo revisadas cada mes; (5) una salida gratuita documentada por componente. No hay APIs de pago, ni IA, ni suscripciones personales en el funcionamiento.

### 4. ¿Cuántas instituciones puede soportar bajo los límites gratuitos actuales?

**[Estimación, a confirmar en el piloto]** Un nodo gratuito sostiene con margen **unas 5 JAL de volumen medio** (≈ 150 documentos al mes cada una), hasta 10 de volumen bajo o 2 a 3 de volumen alto ([capacidad](06_CAPACIDAD_Y_ESCALABILIDAD.md)). Lo que se agota primero no es el disco sino el **egress de Supabase por los respaldos**, el **sondeo del navegador** contra la cuota diaria de Cloudflare y el crecimiento de la base. Con las mejoras M-08 a M-10 (unas 5 horas de trabajo) un nodo podría llegar a unas 10 JAL de volumen medio. Medellín completa: 3 a 5 nodos.

### 5. ¿Qué necesita cada JAL para adoptarlo?

Una decisión escrita, un administrador funcional y un suplente, sus plantillas vigentes, una cuenta de Google propia de la JAL (no de una persona), un computador con internet en la sede y 6 a 8 horas de capacitación. No necesita dinero ni personal técnico ([formulario F-04](formatos/FORMULARIO_DE_DIAGNOSTICO_INSTITUCIONAL.md)).

### 6. ¿Cómo se realizará la implementación?

Por el [protocolo de 18 etapas](07_PROTOCOLO_DE_INCORPORACION.md), de 8 a 14 semanas por JAL con un piloto acompañado de 4 a 8 semanas, dentro de una [hoja de ruta de 8 fases](08_PLAN_DE_IMPLEMENTACION_Y_CRONOGRAMA.md): diagnóstico, preparación, piloto con 1 o 2 JAL, validación, transferencia, distribución por olas, expansión a otros municipios y sostenibilidad.

### 7. ¿Quién administrará el aplicativo?

Tres niveles: el **administrador funcional** de cada JAL (usuarios, plantillas, copias), el **responsable técnico del nodo** y su suplente (infraestructura, respaldos, versiones) y la **entidad operadora** de los nodos. La opción preferida para operar es el Distrito, a través de la Secretaría de Participación Ciudadana, que además es el probable responsable del tratamiento de los datos. La alternativa es una universidad en convenio. El desarrollador original no debe ser el operador permanente.

### 8. ¿Cómo se mantendrá después de mi salida?

Si se cumple la fase 4 antes de la salida: cuentas institucionales con dos administradores, secretos regenerados, un responsable técnico que ya desplegó y restauró solo, código publicado con licencia y manuales completos ([transferencia](13_TRANSFERENCIA_TECNOLOGICA.md)). Si la salida llega antes de que haya operador, el acceso se entrega con acta y en sobre cerrado a la Secretaría para que cambie la titularidad de las cuentas, y no se incorporan JAL nuevas hasta tener responsable. El mantenimiento cuesta 0 en dinero y unas 2 a 4 horas al mes por nodo de una persona técnica ([continuidad](11_CONTINUIDAD_Y_RESPALDOS.md)).

### 9. ¿Qué aspectos técnicos, legales o institucionales faltan?

| Tipo | Falta |
|---|---|
| Legal | Aclarar la titularidad (contrato PS 2779); publicar la licencia (PR #46) y el `NOTICE`; designar al responsable del tratamiento; adoptar la política de datos; decidir la transferencia internacional (servidores en EE. UU.); validar la competencia de la JAL para cada documento; autorización de escudos |
| Institucional | Designar la entidad operadora y su responsable técnico; crear las cuentas institucionales; autorizar el contacto con las JAL; concepto del Archivo del Distrito sobre radicado y retención; acuerdo de mantenimiento con horas asignadas |
| Técnico | Cerrar A-3; etiquetar `v2.2.0`; decidir las PR #42, #45, #47; mejoras M-01 a M-12 si habrá varias JAL por nodo ([detalle](09_SISTEMA_DE_CONFIGURACION_Y_VERSIONES.md)); medir la capacidad real; rotar la clave del proxy |

### 10. ¿Cuál es el orden exacto de ejecución?

1. Albert revisa y aprueba este plan.
2. Decidir las PR abiertas (#46 licencia, #47 privacidad, #45 investigación, #42 visual).
3. Cerrar A-3.
4. Etiquetar la versión estable.
5. Enviar las preguntas de titularidad y de datos a la I.U. Pascual Bravo y al Distrito.
6. Publicar la licencia y adoptar la política de datos, con la respuesta.
7. Designar el operador y crear sus cuentas, sin tarjeta.
8. Transferir el nodo de la Comuna 12 y regenerar secretos.
9. Aprobar o no las mejoras M-01 a M-12.
10. Invitar a 1 o 2 JAL piloto y aplicar el protocolo.
11. Validar, ajustar y firmar actas.
12. Distribuir por olas en Medellín y después a otros municipios.

## 3. Hoja de ruta priorizada

| Prioridad | Acción | Bloquea | Responsable | Esfuerzo |
|---|---|---|---|---|
| P0 | Aprobar el plan | Todo | Albert | Lectura |
| P0 | Pedir y obtener respuesta sobre titularidad (A-1 a A-3) | Licencia y replicación | Autor, Albert, Pascual Bravo | Semanas (externo) |
| P0 | Designar responsable del tratamiento (B-1) | Datos reales en otras JAL | Distrito | Semanas (externo) |
| P0 | Definir operador institucional y plan de transferencia antes de la salida del autor | Continuidad | Albert, Distrito | Semanas (externo) |
| P1 | Cerrar A-3 | Otra JAL | Autor | 1–2 h |
| P1 | Decidir PR #46, #47, #45, #42 y etiquetar `v2.2.0` | Versiones distribuibles | Albert | 1–3 h |
| P1 | Rotar la clave del proxy | Seguridad | Albert | 15 min |
| P2 | M-08, M-09, M-10 (sondeo, respaldo, despertador) | Más de 3 JAL por nodo | Autor o RT | ≈ 5 h |
| P2 | M-01, M-02, M-03, M-12 (alta de JAL, nombre por JAL, aislamiento, backend por nodo) | Varias JAL por nodo | Autor o RT | ≈ 20–35 h |
| P3 | M-04, M-05, M-06, M-11 | Comodidad y orden | RT | ≈ 15–25 h |
| P3 | Regrabar tutoriales con voz y subtítulos | Capacitación | Autor o equipo | ≈ 8–12 h |

## 4. Decisiones que requieren la aprobación de Albert

| ID | Decisión | Opciones | Recomendación |
|---|---|---|---|
| D-01 | Aprobar este plan maestro | Aprobar · pedir cambios | Aprobar, con los cambios que considere |
| D-02 | Cuándo fusionar la licencia MIT (PR #46) | Ahora · después de la respuesta del Pascual Bravo · cambiar a Apache 2.0 | **Después de la respuesta escrita** sobre titularidad. MIT, como preparó el autor; la PR #45 sugería Apache 2.0, que hace obligatorio el `NOTICE` |
| D-03 | Autorizar el contacto con la I.U. Pascual Bravo y el Distrito para las preguntas A, B y D | Sí · no · solo una entidad | Sí, a ambas, por escrito |
| D-04 | Modelo de distribución | C por nodos · A · B · D | **C por nodos**, una JAL por nodo hasta aprobar M-01 a M-03 |
| D-05 | Entidad operadora que proponer | Distrito · universidad en convenio · cada JAL | Proponer al Distrito |
| D-06 | A-3 (firma enviada al crear documento) | Cerrar ahora · mantener pendiente | Cerrarlo antes de incorporar otra JAL |
| D-07 | Mejoras M-01 a M-12 | Todas · solo M-07 a M-10 · ninguna por ahora | Primero M-07 a M-10 (≈ 6 h); el resto solo si se aprueba tener varias JAL por nodo |
| D-08 | PR #47 (minimizar datos en el navegador) y PR #42 (depuración visual) | Fusionar · cerrar · actualizar | Revisar #47 primero: mejora la privacidad |
| D-09 | PR #45 (investigación territorial) | Fusionar renumerando la carpeta · dejarla fuera del repositorio | Fusionar como `16_INVESTIGACION_TERRITORIAL` |
| D-10 | Autorizar el contacto con JAL candidatas al piloto | Sí · no · después de D-02/D-05 | Después de tener respuesta sobre titularidad y operador |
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
