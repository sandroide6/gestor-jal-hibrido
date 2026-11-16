---
titulo: Crear, editar y desactivar usuarios
descripcion: Dar acceso a una persona nueva, cambiar su rol y quitarle el acceso cuando deja de trabajar con la JAL.
categoria: Administración
seccion_doc: administracion
orden: 10
duracion: 3 min
roles: [administrador]
captura_portada: usuarios
actualizado: 2026-11-16
estado: implementado
fuente: frontend/src/pages/UsersPage.jsx, backend (cambio de contraseña obligatorio)
video: pendiente
relacionados:
  - /documentacion/administracion/usuarios-y-roles/
  - /tutoriales/primer-ingreso/
  - /tutoriales/proteger-tu-cuenta/
preguntas:
  - cómo creo un usuario
  - cómo le doy acceso a una persona nueva
  - cómo cambio el rol de alguien
  - cómo quito el acceso a alguien que ya no trabaja
  - cómo elimino un usuario
---

## Antes de empezar

Solo quien tiene el rol **administrador** ve **Usuarios**. Ten a mano el nombre completo de la persona, el correo con el que entrará y el rol que tendrá. Si dudas del rol, lee [Usuarios y roles](/documentacion/administracion/usuarios-y-roles/).

## Crear un usuario

1. Entra a **Usuarios** y toca **Nuevo usuario**.
2. Escribe el **Nombre completo** y el **Correo electrónico**. Con ese correo inicia sesión.
3. Escribe una **Contraseña temporal** de mínimo 8 caracteres.
4. Elige el **Rol** y toca **Crear usuario**.
5. Entrega la contraseña temporal a la persona por un medio privado. Al entrar por primera vez, el sistema le pedirá cambiarla.

![Usuarios](captura:usuarios "Lista de usuarios con su rol, su estado y sus acciones.")

## Editar, desactivar o eliminar

- **Editar** permite cambiar nombre, correo y rol. Toca **Guardar cambios**.
- **Desactivar** impide que la persona inicie sesión y cierra sus sesiones abiertas. Sus documentos se conservan y puedes volver a **Activar** la cuenta cuando quieras. Es la opción recomendada cuando alguien deja la JAL.
- **Eliminar para siempre** borra la cuenta y no se puede deshacer. Solo funciona si la persona no tiene documentos registrados.

> **Nota:** no puedes desactivar ni eliminar tu propia cuenta. Así la JAL nunca se queda sin administrador por accidente.

> **Pendiente:** el aplicativo no tiene todavía una opción para restablecer la contraseña de otra persona. Si alguien la olvida, consulta [No puedo iniciar sesión](/ayuda/no-puedo-iniciar-sesion/).

## Guion del video (pendiente de grabar)

Duración meta: 3 minutos. Crear un usuario de prueba con correo @ejemplo.test, cambiarle el rol, desactivarlo y activarlo. Capturas necesarias: formulario Nuevo usuario, confirmación de Desactivar, lista con estado Inactivo.
