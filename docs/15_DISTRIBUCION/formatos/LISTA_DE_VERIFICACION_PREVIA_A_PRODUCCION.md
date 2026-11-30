# Lista de verificación previa a producción

**Gestor JAL · Formato F-01 · versión 1.0 (26-11-2026)**

Se diligencia por cada JAL antes de usar datos reales (etapa 13 del protocolo) y por cada instalación antes de abrirla (una por JAL). Todas las pruebas con **datos ficticios**. Complementa el [Acta de verificación previa](../../12_ENTREGA/ACTA_DE_VERIFICACION_PREVIA.md) del proyecto original.

| Campo | Valor |
|---|---|
| JAL | |
| Dirección de la instalación (`https://….pages.dev`) | |
| Versión del software (etiqueta y commit desplegado en Render) | |
| Fecha | |
| Responsable técnico | |
| Administrador funcional | |

## A. Requisitos institucionales (obligatorios)

| # | Punto | Sí / No | Evidencia |
|---|---|---|---|
| A1 | El software tiene licencia publicada y la titularidad está aclarada por escrito | | |
| A2 | El responsable del tratamiento está designado y autorizó el uso de datos reales en esta JAL | | |
| A3 | La política de tratamiento y el aviso de privacidad están adoptados y visibles en la app | | |
| A4 | La solicitud de implementación de la JAL está firmada | | |
| A5 | Hay administrador funcional y suplente designados por escrito | | |
| A6 | La JAL revisó el contenido jurídico de sus plantillas | | |

## B. Instalación e infraestructura (obligatorios)

| # | Punto | Sí / No | Evidencia |
|---|---|---|---|
| B1 | Todas las cuentas de la instalación son de la JAL (correo de la JAL, no de un edil), con 2FA y dos administradores de la JAL, y distintas de las de cualquier otra JAL | | |
| B1a | La coordinación está invitada como miembro en GitHub, Render, Cloudflare y Supabase (en Supabase, rol Developer) | | |
| B2 | Ninguna cuenta tiene tarjeta o método de pago registrado | | |
| B3 | La instalación está en verde en todos los indicadores de capacidad | | |
| B4 | El último «Respaldo diario» está verde y se hizo un ensayo de restauración | | |
| B5 | El acceso directo al backend de Render responde 403 | | |
| B6 | `/v1/health` responde `ok` y el commit desplegado en Render corresponde a la etiqueta esperada (`/v1/health` no muestra la versión desde la PR #56) | | |

## C. Configuración de la JAL (obligatorios)

| # | Punto | Sí / No | Evidencia |
|---|---|---|---|
| C1 | Nombre, ciudad, datos de contacto y logo correctos | | |
| C2 | Código de radicado propio, sin choque con el de otra JAL (revisar el registro de instalaciones) | | |
| C3 | Cada usuario con su propia cuenta, rol y cargo; ninguna cuenta de prueba activa | | |
| C4 | Al menos dos administradores con 2FA | | |
| C5 | Drive conectado con la cuenta de la JAL (no personal) | | |
| C6 | Un documento de prueba por tipo: variables llenas, radicado impreso, firma correcta, PDF legible e impreso en papel | | |
| C7 | El documento de prueba tiene dos copias verificadas | | |
| C8 | El auxiliar no puede revisar, ver reportes ni administrar (403) | | |
| C9 | Un documento se puede anular con motivo y aparece así en el libro de radicación | | |
| C10 | Los documentos de prueba se eliminaron con el script de purga y el consecutivo quedó en cero | | |

## D. Uso (recomendados)

| # | Punto | Sí / No | Observación |
|---|---|---|---|
| D1 | Cada usuario entró, cambió su contraseña y registró su firma | | |
| D2 | Se probó el modo sin conexión en la sede | | |
| D3 | Se probó en el celular | | |
| D4 | La JAL tiene el manual de usuario impreso | | |

**Resultado:** ☐ Apto para producción ☐ No apto (motivos): ____________________

| Responsable técnico | Administrador funcional | Responsable institucional de la JAL |
|---|---|---|
| Firma: | Firma: | Firma: |
