---
titulo: No puedo crear un documento
descripcion: Qué hacer cuando falta la firma, no aparece el tipo de documento o el sistema no deja terminar.
categoria: Documentos
orden: 2
icono: crear
roles: [todos]
actualizado: 2026-11-16
estado: verificado
fuente: frontend/src/pages/GeneratorPage.jsx, frontend/src/services/documentService.js, docs/07_OPERACION/RESPALDO_Y_RESTAURACION.md
relacionados:
  - /tutoriales/crear-documento/
  - /tutoriales/registrar-firma/
  - /ayuda/documento-no-guardado-en-drive/
preguntas:
  - no me deja crear el documento
  - dice que no tiene firma registrada
  - no aparece el tipo de documento
  - el botón crear no funciona
---

## Falta la firma

Si ves que tú o el edil elegido no tienen firma registrada, hay que subirla en **Mi perfil**. Inicio también lo avisa. Lee [Registrar tu firma](/tutoriales/registrar-firma/).

Si creas el documento a nombre de un edil, es **su** firma la que debe estar registrada.

## No aparece el tipo de documento

Solo se muestran los tipos **activos**. Pide a quien administra que revise **Tipos de documento**; puede que esté desactivado o que todavía no exista.

## El formulario no avanza

Revisa los campos marcados en rojo: cada uno dice qué falta, por ejemplo una cédula con letras o un dato demasiado corto.

## Aparece un error al crear

- Si no hay internet, el documento se guarda en el equipo y se envía después. Lee [Usar el Gestor JAL sin internet](/tutoriales/celular-y-sin-conexion/).
- Si el servidor estaba en reposo, espera un minuto y vuelve a intentarlo.
- Si el mensaje dice que no se pueden recibir documentos nuevos por ahora, el almacenamiento necesita atención. Avisa a quien administra.

> **Nota:** si tocaste dos veces el botón o se cortó la conexión justo al crear, el sistema no duplica el documento ni el radicado.
