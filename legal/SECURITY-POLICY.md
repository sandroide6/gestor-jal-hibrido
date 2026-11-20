# Política y procedimientos de seguridad

**Gestor Documental JAL · versión 2.1.0 · 20-11-2026**

> Propuesta para que la adopte quien sea **responsable del tratamiento** de los datos (ver [`DATA-PROCESSING.md`](DATA-PROCESSING.md)). Mientras no se adopte, describe las prácticas mínimas con las que se diseñó el sistema. Para **reportar una vulnerabilidad** del código, siga [`../SECURITY.md`](../SECURITY.md).

## 1. Por qué existe este documento

La Ley 1581 de 2012 exige que los datos personales se traten con las medidas técnicas, humanas y administrativas necesarias para evitar su adulteración, pérdida, consulta, uso o acceso no autorizado (principio de seguridad). El software aporta las medidas **técnicas**; las **humanas y administrativas** dependen de la JAL y de quien opere el sistema. Este documento reúne ambas.

## 2. Controles técnicos que ya tiene el sistema (verificados)

Verificados con pruebas automatizadas y revisión del código (detalle en [`docs/13_CIERRE/SECURITY_REPORT.md`](../docs/13_CIERRE/SECURITY_REPORT.md)):

| Control | Estado |
|---|---|
| Contraseñas guardadas con bcrypt (no reversibles) | Implementado |
| Sesiones con cookies `httpOnly` y `Secure`, token firmado RS256 en producción, protección CSRF | Implementado |
| Cambio obligatorio de la contraseña inicial | Implementado |
| Límite de 10 intentos de inicio de sesión por dirección IP cada 15 minutos; bloqueo de la cuenta durante 15 minutos tras 30 fallos | Implementado |
| Roles (administrador, edil, auxiliar) y datos separados por JAL | Implementado |
| Cierre de todas las sesiones al cambiar contraseña, rol o correo, o al desactivar al usuario | Implementado |
| Verificación en dos pasos (TOTP) | Disponible, **pero ningún usuario la tiene activada** |
| Registro de auditoría de acciones (inicio de sesión, creación, consulta por cédula, cambios de usuarios, copias) | Implementado |
| Cifrado en tránsito (HTTPS y TLS hacia la base) | Implementado |
| Respaldo diario de la base, cifrado (AES-256 con GPG), con prueba de restauración automática, guardado 30 días | Implementado; su ejecución por horario debe vigilarse |
| Huella SHA-256 de cada documento emitido | Implementado |
| Envío de errores a Sentry sin datos personales (`sendDefaultPii: false` y depuración de eventos) | Implementado, si se configura Sentry |
| Ningún secreto en el repositorio | Verificado en el historial completo (informe del 17-11-2026) |

## 3. Brechas técnicas conocidas

| # | Brecha | Efecto | Qué hacer |
|---|---|---|---|
| S-1 | Nadie usa la verificación en dos pasos | Una contraseña robada basta para entrar | Activarla, empezando por los administradores |
| S-2 | Cada navegador guarda una copia local de los datos de los documentos creados y de las firmas escaneadas (para el modo sin conexión) y no la borra al cerrar sesión | En un computador compartido, otra persona con acceso al equipo podría leer esos datos o copiar la firma de un edil con herramientas del navegador | Corregido en la PR técnica de esta revisión, **pendiente de fusión y despliegue**; mientras tanto, usar cuentas de Windows separadas o borrar los datos del sitio al terminar |
| S-3 | Secreto de la verificación en dos pasos guardado sin cifrar en la base | Si se filtra la base, se podría generar el segundo factor | Cifrarlo con `ENCRYPTION_KEY` (desarrollo futuro) |
| S-4 | Las exportaciones a Excel y los archivos descargados quedan sin cifrar en el equipo de quien los descarga | Pérdida o robo del equipo | Procedimiento de la sección 4.3 |
| S-5 | Todas las cuentas de servicio (GitHub, Render, Supabase, Cloudflare, Google) son personales del desarrollador | Si el desarrollador no está, nadie puede operar ni responder a un incidente | Trasladarlas a cuentas institucionales (ver [`PREGUNTAS_Y_AUTORIZACIONES.md`](PREGUNTAS_Y_AUTORIZACIONES.md)) |
| S-6 | El repositorio de código es público | Cualquiera ve el código, las plantillas con datos de contacto de la sede y la documentación interna. **Además, en un repositorio público cualquier usuario de GitHub con sesión iniciada puede descargar los artefactos de GitHub Actions, incluido el respaldo diario completo de la base (cifrado) durante sus 30 días**: toda la protección depende de la fortaleza y el secreto de la clave | Pasar el repositorio a privado o sacar los respaldos de los artefactos públicos; usar una clave larga y aleatoria (ver informe, sección 9) |
| S-7 | Si el desarrollador deja de prestar el servicio, los datos seguirían en sus cuentas personales | Tratamiento sin base y sin control de la entidad | Plan de salida: entregar cuentas o exportar los datos a la entidad y borrar las copias personales, con acta |

## 4. Procedimientos para la JAL y el administrador

### 4.1 Control de acceso
1. Cada persona tiene su propia cuenta. **No se comparten usuarios ni contraseñas.**
2. El administrador da el rol mínimo necesario: auxiliar para quien solo redacta, edil para quien firma, administrador solo para quien gestiona usuarios y configuración.
3. Cuando una persona deja la JAL o cambia de funciones, el administrador **desactiva** su cuenta el mismo día. El sistema permite borrar definitivamente a un usuario sin documentos, pero se recomienda desactivar en vez de borrar para conservar el historial de quién hizo qué.
4. Cada seis meses el administrador revisa la lista de usuarios activos.

### 4.2 Contraseñas y segundo factor
1. Contraseñas largas (mínimo 12 caracteres), no reutilizadas en otros servicios.
2. Verificación en dos pasos obligatoria para administradores; recomendada para todos.
3. Las contraseñas de las cuentas de servicio se guardan en un gestor de contraseñas de la entidad, no en documentos ni chats.

### 4.3 Equipos y archivos descargados
1. Usar el sistema solo en equipos de la JAL o personales con contraseña de inicio de sesión.
2. Cerrar sesión al terminar, en especial en equipos compartidos.
3. No guardar exportaciones ni documentos descargados en memorias USB sin cifrar, correos personales o carpetas compartidas abiertas.
4. Borrar las descargas cuando ya no se necesiten.

### 4.4 Copias de seguridad y restauración
1. Verificar cada semana, en el panel de Copias y en GitHub Actions ("Respaldo diario"), que la última copia terminó bien.
2. Una vez al mes, probar la restauración en una base de prueba (el procedimiento está en [`docs/07_OPERACION/RESPALDO_Y_RESTAURACION.md`](../docs/07_OPERACION/RESPALDO_Y_RESTAURACION.md)).
3. La clave que cifra los respaldos se guarda **separada** de los respaldos y la conocen al menos dos personas autorizadas.
4. Las copias del equipo de la JAL y del disco externo se guardan en un lugar con acceso restringido.

### 4.5 Actualizaciones
1. Las actualizaciones de seguridad de dependencias (propuestas por Dependabot) se revisan al menos una vez al mes.
2. Ninguna actualización se publica sin que pasen las pruebas automáticas.
3. Cada cambio queda registrado en el `CHANGELOG.md`.

## 5. Incidentes de seguridad

Un incidente es cualquier hecho que comprometa la confidencialidad, integridad o disponibilidad de los datos: acceso indebido, pérdida de un equipo con datos, filtración de una contraseña, borrado accidental, publicación de datos por error.

| Paso | Qué hacer | Quién |
|---|---|---|
| 1. Contener | Cambiar contraseñas, desactivar la cuenta comprometida, cerrar sesiones (cambiar la contraseña cierra todas), revocar llaves de servicio expuestas | Administrador del sistema |
| 2. Registrar | Anotar fecha, hora, qué pasó, qué datos y cuántas personas pueden estar afectadas, qué se hizo. El registro de auditoría del sistema ayuda | Administrador |
| 3. Informar | Avisar al responsable del tratamiento de inmediato | Administrador / encargado |
| 4. Reportar | Evaluar si debe reportarse a la Superintendencia de Industria y Comercio y en qué plazo, y si debe informarse a los titulares | **Responsable del tratamiento**, con su área jurídica |
| 5. Corregir | Corregir la causa y documentar la lección aprendida | Desarrollador o proveedor de soporte, según contrato |

**Plazo y canal:** 15 días hábiles desde que se detecta el incidente (Circular Externa SIC 003 de 2018), por el Registro Nacional de Bases de Datos. Si la base no está inscrita, el canal debe confirmarlo un abogado (ver [`LEGAL-COMPLIANCE-MATRIX.md`](LEGAL-COMPLIANCE-MATRIX.md), fila 10).

## 6. Vulnerabilidades del código

Se reportan en privado por el canal de [`../SECURITY.md`](../SECURITY.md). Nunca se prueban contra la instalación de producción ni con datos reales.

## 7. Revisión

Esta política se revisa una vez al año o después de cualquier incidente.
