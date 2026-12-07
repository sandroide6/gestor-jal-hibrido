# Plan de transferencia tecnológica y entrega institucional

**Corte:** 26-11-2026 · **Estado:** [Propuesta]. Amplía la [Guía de transferencia técnica](../12_ENTREGA/GUIA_DE_TRANSFERENCIA_TECNICA.md) (inventario de cuentas, secretos y sesión de 3 horas), que sigue vigente salvo en lo que aquí se actualiza.

## 1. Actualización del inventario de cuentas (26-11-2026)

| Servicio | Para qué | Titular hoy | Destino |
|---|---|---|---|
| GitHub | Código, CI, respaldo y monitor | Cuenta personal | Repositorio oficial: organización de la entidad coordinadora, con 2 propietarios. Copia de la Comuna 12: organización de la JAL |
| Cloudflare | Frontend, portal y proxy | Cuenta personal | Cuenta de la JAL, con la coordinación como miembro |
| Render | Backend | Cuenta personal (workspace compartido con otros servicios personales) | Workspace de la JAL, solo para el Gestor, con la coordinación como miembro |
| Supabase | Base y Storage | Cuenta personal | Organización de la JAL (Owner); la coordinación como Developer |
| Google Cloud | Cliente OAuth de ingreso con Google y de Drive | Por confirmar | Proyecto de la JAL |
| Google Drive de la JAL | Documentos definitivos | Cuenta de la JAL (Gmail) | Se queda con la JAL |
| cron-job.org | Despertador de Render | Cuenta personal | Cuenta de la JAL o de la coordinación |
| Webhook de avisos (`ALERT_WEBHOOK_URL`) | Avisos de fallas | Por confirmar | Canal de la JAL y de la coordinación |
| Tailscale, ngrok, Vercel, PC con Ollama | Retirados entre el 17 y el 19-11-2026 | — | Cerrar cuentas si siguen abiertas |

## 2. Proceso de entrega

| Paso | Qué se entrega | Cómo | Evidencia |
|---|---|---|---|
| 1. Accesos | Cuentas de la JAL (Comuna 12) con el correo de la JAL, 2FA y dos administradores de la JAL, **sin tarjeta**; la entidad coordinadora como miembro (en Supabase, Developer); el repositorio oficial en la organización de la entidad coordinadora | La JAL y la entidad crean sus cuentas; el autor invita y transfiere | Capturas de miembros |
| 2. Infraestructura | Transferencia del repositorio a la organización; proyectos de Cloudflare, Render y Supabase (o recreación en las cuentas nuevas con el manual de instalación y restauración del último respaldo) | Respaldo completo antes; prueba de humo después | Registro de despliegue |
| 3. Regeneración de secretos | Claves JWT, `ENCRYPTION_KEY`, clave del proxy, frase del respaldo, Deploy Hook | `node deploy/generar-claves.js` y paneles | Lista de secretos rotados (sin valores) |
| 4. Documentación | Esta carpeta, `docs/` completo, carpeta jurídica | Enlace al repositorio y copia en PDF | Inventario de entregables |
| 5. Manuales | [Instalación, configuración, usuario, administración y mantenimiento](manuales/) | — | — |
| 6. Capacitación de responsables | RT (técnica, 3 h + práctica) y AF (funcional) | [Plan de capacitación](14_PLAN_DE_CAPACITACION.md) | Ensayo de restauración hecho por el RT |
| 7. Administración de usuarios | El AF de cada JAL queda como administrador; se desactiva toda cuenta del desarrollador | Panel | Reporte de usuarios |
| 8. Recuperación | El RT hace solo un ensayo de restauración | `deploy/backup/restaurar.sh` | Acta del ensayo |
| 9. Actualizaciones | El RT publica una versión sin ayuda | Etiqueta y despliegue | Commit desplegado en el panel de Render igual al de la etiqueta (desde la PR #56, B-10, `/v1/health` ya no muestra la versión) |
| 10. Canales de soporte | Nivel 1: AF de la JAL. Nivel 2: RT de la coordinación. Nivel 3: comunidad de mantenimiento (incidencias del repositorio) | Directorio del acta | Directorio firmado |
| 11. Gestión de cambios | Toda modificación por PR con revisión y CI verde; cambios que afectan a usuarios se anuncian; cambios de datos con acta | `MAINTENANCE_GUIDE.md` §3 | Historial de PR |
| 12. Continuidad | Acuerdo de mantenimiento con horas asignadas (documento 04 del paquete jurídico) | Firma | Acuerdo |
| 13. Retiro de accesos personales | Se quitan los accesos del autor, si así se acordó | Paneles | Constancia y declaración de borrado de copias personales |
| 14. Actas | [Acta de entrega](formatos/ACTA_DE_ENTREGA.md) y [acta de aceptación](formatos/ACTA_DE_ACEPTACION.md) | Firma | Actas firmadas |

## 3. Escenario: el autor termina su servicio social o deja el proyecto

El aplicativo **no debe dejar de funcionar** ese día. Para eso, antes de la salida:

1. Las cuentas ya son de la JAL y el repositorio oficial de una entidad (pasos 1–3). Si no hay entidad coordinadora designada a tiempo, el autor entrega a la Secretaría, en sobre cerrado y con acta, el acceso a las cuentas actuales para que la entidad las cambie de titular. **No** se debe dejar el sistema en cuentas personales sin un responsable que pueda entrar.
2. Hay al menos un RT capacitado que ya desplegó y restauró solo.
3. El código está publicado con licencia: cualquier técnico puede mantenerlo sin pedir permiso.
4. El autor, si quiere seguir, participa como contribuidor voluntario por PR, sin acceso a datos.

Si nada de lo anterior está listo, **lo prudente es no incorporar JAL nuevas** hasta que lo esté.

## 4. Si la institución no tiene técnico

Opciones, de mejor a peor: convenio con una universidad (prácticas o servicio social con supervisión de un docente), apoyo de la Secretaría de Innovación Digital, o un contratista del Distrito. En todos los casos las cuentas son de la entidad, no de la persona.

## 5. Retiro del aplicativo por parte de una institución

| Paso | Qué hace | Quién |
|---|---|---|
| 1 | Solicitud escrita de retiro del RI | JAL |
| 2 | Exportación completa (zip: plantillas, usuarios, documentos y PDF) y libro de radicación | AF |
| 3 | Verificación de que todos los documentos están en el Drive de la JAL (panel «Copias») | AF con RT |
| 4 | Entrega del zip y del libro a la JAL; conteos firmados | RT |
| 5 | Desactivación de todas las cuentas de la JAL | AF |
| 6 | Eliminación de los datos de la JAL en su instalación **solo** si lo autoriza el responsable del tratamiento y lo permite la tabla de retención; acta de eliminación | RT con el responsable |
| 7 | Desconexión de Drive (la JAL revoca el permiso en su cuenta de Google) | JAL |
| 8 | Acta de retiro | CI y RI |

**Migrar a otra solución:** la base es PostgreSQL estándar; los documentos son Word y PDF comunes; el libro de radicación es Excel; el zip trae los metadatos en formato legible. No hay formatos propietarios que encierren a la JAL.
