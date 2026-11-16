---
titulo: Glosario
descripcion: Las palabras que usa el Gestor JAL, explicadas en lenguaje sencillo.
orden: 1
roles: [todos]
actualizado: 2026-11-16
estado: verificado
fuente: frontend/src, docs/01_GESTION/CONTEXTO_Y_ALCANCE.md
relacionados:
  - /documentacion/usuarios/estados-de-un-documento/
  - /documentacion/usuarios/mensajes-del-sistema/
preguntas:
  - qué es un radicado
  - qué es un tipo de documento
  - qué significa revisado
  - qué es una plantilla
---

## Palabras clave

- **JAL (Junta Administradora Local):** La corporación pública de cada comuna o corregimiento. Sus miembros son los ediles.
- **Edil:** Miembro de la JAL. Los documentos pueden salir a su nombre y con su firma.
- **Auxiliar:** Persona que crea los documentos en la atención al público.
- **Radicado:** Número único y consecutivo que el sistema asigna a cada documento al crearlo. Tiene la forma año, código de la dependencia, tipo de trámite y consecutivo, por ejemplo `2026-JAL-SAL-000001`. No se repite ni se reutiliza.
- **Tipo de trámite:** Indica si el documento es de entrada (ENT), de salida (SAL) o interno (INT). Forma parte del radicado.
- **Tipo de documento:** Cada clase de documento que se puede crear, por ejemplo una constancia de residencia. Define qué datos se piden y con qué plantilla sale.
- **Plantilla:** Archivo de Word con el texto fijo del documento y espacios entre llaves, como `{campo}`, que el sistema llena.
- **Firma:** Imagen escaneada de la firma de quien responde. No es una firma digital certificada.
- **Revisado:** Marca que pone un edil o quien administra para dejar constancia de que miró el documento.
- **Auditoría:** Registro de las acciones importantes: quién hizo qué y cuándo.
- **Sin conexión:** Modo en que puedes seguir creando documentos aunque se caiga internet; se envían cuando vuelve.
