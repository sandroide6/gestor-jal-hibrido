---
titulo: Conoce el proyecto
descripcion: De dónde viene el Gestor JAL, qué problema resuelve, para quién es, en qué estado está y qué falta.
actualizado: 2026-11-16
estado: verificado
etapa: 3
fuente: docs/01_GESTION/CONTEXTO_Y_ALCANCE.md, docs/00_LEEME/ESTADO_REAL_DEL_PROYECTO.md, CHANGELOG.md
relacionados:
  - /documentacion/tecnica/seguridad-y-privacidad/
  - /documentacion/tecnica/versiones/
  - /documentacion/tecnica/arquitectura/
preguntas:
  - qué es el gestor jal
  - para qué sirve el gestor jal
  - quién usa el gestor jal
  - en qué estado está el proyecto
  - es para juntas de acción comunal
---

## Origen

El Gestor JAL nació en la **Junta Administradora Local de la Comuna 12 – La América**, en Medellín, para ordenar la elaboración de los documentos que la JAL entrega a la comunidad: certificados, constancias, citaciones y comunicados. La primera versión web (2.0) es de mayo de 2026 y desde agosto de 2026 funciona en la nube.

Es una herramienta para una **Junta Administradora Local (JAL)**, la corporación pública de cada comuna o corregimiento cuyos miembros son los ediles. No está hecha para las Juntas de Acción Comunal (JAC), que son organizaciones civiles de barrio con otras normas.

## El problema

Antes, cada documento se hacía copiando una plantilla de Word, llenándola a mano y guardándola en alguna carpeta. Eso dejaba plantillas desactualizadas, documentos sin un número de radicado consecutivo, archivos perdidos y ningún registro de quién emitió qué.

## Objetivos y cómo van

| Objetivo | Estado |
|---|---|
| Generar los documentos en Word y PDF desde plantillas, con radicado consecutivo y firma | Cumplido y verificado |
| Controlar quién puede hacer qué y dejar trazabilidad | Cumplido y verificado |
| Funcionar sin depender de un computador y con internet irregular | Implementado; el modo sin conexión falta probarlo en un navegador real sin red |
| Ser fácil de usar para personas con poca experiencia digital | Parcial: el rediseño sigue buenas prácticas verificadas automáticamente, falta la prueba con usuarios |
| Poder replicarse en otras JAL | Parcial: los datos ya se separan por JAL, falta poder dar de alta otra JAL desde el aplicativo |

## Quién lo usa

- **Auxiliar o secretaría de la JAL:** crea los documentos en la atención al público, a su nombre o a nombre de un edil.
- **Edil:** revisa lo que sale a su nombre, busca documentos y consulta reportes.
- **Administración:** crea usuarios, configura los tipos de documento y la JAL, consulta la auditoría y cuida las copias.

Los ciudadanos no usan el aplicativo: reciben el documento impreso o en PDF. Sus datos sí quedan registrados, por eso el sistema pide aceptar la política de tratamiento de datos a quienes lo usan.

## El proceso que acompaña

1. Llega una persona a pedir un documento.
2. La auxiliar elige el tipo, escribe los datos y revisa.
3. El sistema asigna el radicado, pone la firma y produce el PDF y el Word.
4. El documento queda guardado y se puede volver a descargar, buscar y revisar.

## Estado actual

**Logrado**

- [x] Documentos en Word y PDF con radicado consecutivo y firma escaneada
- [x] Tres roles: auxiliar, edil y administrador
- [x] Búsqueda, revisión por edil, reportes en Excel y auditoría
- [x] Uso en el celular e instalación como app
- [x] Creación de documentos sin conexión con envío posterior
- [x] Rediseño de la interfaz (octubre de 2026) y correcciones de seguridad (noviembre de 2026)
- [x] Almacenamiento con copia principal en Google Drive y respaldo en un equipo de la JAL (noviembre de 2026)

**Pendiente**

- [ ] Prueba con las personas de la JAL, incluidas personas mayores
- [ ] Videos tutoriales grabados con la interfaz actual, con voz y subtítulos
- [ ] Conectar Google Drive y el respaldo en producción con las cuentas de la JAL
- [ ] Dar de alta otra JAL desde el aplicativo
- [ ] Restaurar desde el panel las copias descargadas en ZIP
- [ ] Decisiones de titularidad, licencia y tratamiento de datos (ver abajo)

## Lo que podría venir

Estas ideas **no existen hoy** en el aplicativo. Se listan para que nadie las dé por hechas:

- Un rol de solo lectura para supervisión.
- Firma digital certificada (hoy la firma es una imagen).
- Tablas de retención documental.
- Notificaciones push al celular.

## Versiones

Del programa de escritorio inicial se pasó a la versión web 2.0 (mayo de 2026), luego a la nube (agosto), al rediseño «El archivo vivo de la comunidad» (octubre) y a las correcciones de la auditoría y el nuevo almacenamiento (noviembre). El detalle está en [Versiones](/documentacion/tecnica/versiones/).

## Decisiones pendientes

> **Pendiente:** la titularidad del software, su licencia de uso, el uso de los escudos y logos en las plantillas y la definición de quién es el responsable del tratamiento de los datos de los ciudadanos están por resolver con las áreas jurídicas correspondientes. Este portal no afirma aprobaciones ni certificaciones que no estén verificadas.
