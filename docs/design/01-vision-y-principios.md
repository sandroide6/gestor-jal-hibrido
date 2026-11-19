# 01 · Visión y principios

## Concepto: «El archivo vivo de la comunidad»

La JAL guarda la memoria del barrio en papel: certificados, constancias, actas. El sistema se diseña como ese archivo, pero vivo y al alcance de quien no es técnico.

- **Papel** (#F6F3EC) como fondo: la página es una hoja, no un «dashboard».
- **Lomo verde** (#193B35): el menú lateral es el lomo de la carpeta; la pestaña activa sale del lomo al papel.
- **Terracota** (#9B4133) como tinta de sello: solo para lo que identifica (radicado, muesca de las fichas, foco del teclado).
- **Fichas de archivo**: cada tipo de documento es una ficha con su muesca terracota y su nombre (el rótulo «Folio · Trámite» se quitó en la [depuración de 2026-11](12-depuracion-visual.md)).
- **Libro de registro**: los documentos recientes se listan como renglones con la fecha grande a la izquierda.
- **Sello de radicado**: el número de radicado es un sello con borde punteado; al expedir un documento «se estampa».

## Principios

1. **Una tarea por pantalla.** Inicio pregunta «¿Qué documento necesitas hacer?» y nada más compite con eso.
2. **Decir el siguiente paso.** Cada aviso y cada estado vacío dice qué hacer, con el botón al lado.
3. **No celebrar antes de tiempo.** «Documento creado y guardado» solo aparece cuando el servidor (o la base local, sin conexión) lo confirma. Sin conexión se dice «Sin enviar», nunca «sincronizado».
4. **Leer sin esfuerzo.** Base de 17 px, nada por debajo de 14 px, contraste AA o mejor.
5. **El color nunca va solo.** Todo estado lleva texto («Revisado», «Pendiente de revisión», «Sin enviar»).
6. **Movimiento con propósito.** Solo `transform` y `opacity`, menos de 300 ms, y nada en acciones de todos los días.
7. **Sin marcas inventadas.** No se dibujaron logos ni escudos; la JAL puede poner su logo en Configuración.
