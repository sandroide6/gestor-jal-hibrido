---
titulo: Configuración de la JAL
descripcion: Nombre, código de dependencia, logo y módulos activos de la JAL.
orden: 3
roles: [administrador]
actualizado: 2026-11-16
estado: verificado
fuente: frontend/src/pages/JalConfigPage.jsx
relacionados:
  - /documentacion/administracion/antes-de-empezar/
  - /tutoriales/tipos-de-documento/
preguntas:
  - cómo cambio el nombre de la jal
  - código de dependencia del radicado
  - cómo apago un módulo
---

## Datos generales

En **Configuración de la JAL**:

- **Nombre de la JAL:** aparece en los documentos (entre 2 y 200 caracteres).
- **Código de dependencia:** forma parte del radicado. Solo letras y números, máximo 20 caracteres.
- **Dirección (URL) del logo institucional:** opcional; debe empezar por `https://`.

## Módulos activos

Un módulo apagado deja de mostrarse en el menú. Hay módulos como copias de seguridad, notificaciones, gestión de tipos de documento y registro de auditoría.

Al terminar toca **Guardar configuración**.

![Configuración de la JAL](captura:configuracion "Configuración de la JAL con los datos generales y los módulos activos.")

> **Cuidado:** si varias JAL comparten una misma instalación, cada una debe tener un código de dependencia distinto. Con el mismo código, los radicados chocan.
