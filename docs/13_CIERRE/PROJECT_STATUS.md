# Estado del proyecto — punto de congelamiento

> **Vigencia (26-11-2026).** Foto del 17-11-2026. Cambió después: repositorio privado, respaldo programado verificado, chat y modalidad Windows retirados, ingreso con Google, anulación y libro de radicación, auditoría de seguridad del 26-11 (PR #56) y conteo de pruebas (590 + 154 + 15). Estado vigente y qué leer según quién es usted: [`docs/17_PAQUETE_DE_ENTREGA/14_INDICE_MAESTRO.md`](../17_PAQUETE_DE_ENTREGA/14_INDICE_MAESTRO.md).

**Fecha:** 17-11-2026 · **Versión candidata:** 2.1.0 (PR de cierre; etiqueta prevista `v2.1.0-rc.1`) · **Punto de restauración anterior:** commit `6509256` de `main` (etiqueta prevista `pre-cierre-2026-11-17`) · **Veredicto:** listo para producción con observaciones ([detalle](PRODUCTION_READINESS.md))

El desarrollo queda **en pausa** en esta versión. No hay funcionalidades a medio hacer en `main`. Lo que sigue son decisiones y tareas de operación, no desarrollo.

## 1. Estado exacto

| Qué | Valor |
|---|---|
| Código | `main` + PR de cierre 2.1.0. Las etiquetas `pre-cierre-2026-11-17` (sobre `6509256`) y `v2.1.0` (al fusionar) quedan por crear: el entorno de trabajo no permite subir etiquetas |
| Producción | Frontend en Cloudflare Pages, backend en Render (`gestor-jal-backend`), base y depósito temporal en Supabase (`gestor-jal`), documentos en el Drive de la JAL, portal dentro de la app en Cloudflare Pages (`/portal/`) |
| Versión publicada hoy | `6509256` (PR #38). La 2.1.0 se publica sola al fusionar la PR de cierre |
| Base de datos | 30 migraciones aplicadas (última `20260101000030`); 2.1.0 no agrega migraciones |
| Datos en producción | 1 JAL, 3 usuarios, 29 documentos, 20 MB |
| Pruebas | 522 backend + 136 frontend + 14 portal + E2E 10/10 + accesibilidad 30 pantallas, todo en verde |
| Trabajo en paralelo | PR de Dependabot (librerías) a cargo de otro trabajo; no forman parte de este cierre |

## 2. Funcionalidades

| Terminado y verificado | Terminado, con límite conocido | Fuera de esta versión |
|---|---|---|
| Inicio de sesión, cambio obligatorio de contraseña, roles, auditoría | Verificación en dos pasos (funciona; nadie la usa) | Alta de nuevas JAL desde la app |
| Crear documento con radicado, PDF y Word, firma | Modo sin conexión (probado por pruebas automáticas, no con un navegador sin red) | Firma digital certificada |
| Buscar, revisar (edil), reportes y Excel | Copia en el equipo de la JAL (falta instalar el agente con su credencial) | Notificaciones push |
| Tipos de documento y plantillas | Asistente de chat (oculto: depende de un equipo personal) | Restaurar los zip del panel (son solo exportación) |
| Copias en Drive y depósito temporal con verificación por huella | Tutoriales en video sin voz ni subtítulos | |
| Respaldo diario cifrado con restauración de prueba | Respaldo por horario sin verificar todavía | |
| Portal público de ayuda y documentación | | |

## 3. Qué hacer al retomar

1. Leer esta página y [MAINTENANCE_GUIDE.md](MAINTENANCE_GUIDE.md).
2. GitHub › Actions: reactivar workflows si GitHub los desactivó (pasa tras 60 días sin commits) y lanzar «Respaldo diario» a mano.
3. Abrir la app y comprobar `/v1/health`.
4. Revisar las PR de Dependabot acumuladas: fusionar solo las que pasen la CI.
5. Retomar la lista de pendientes de la sección 4, empezando por las decisiones.

## 4. Pendientes

### Necesitan tu autorización (se aplican en minutos)

Aplicados el 17-11 con tu autorización: A-02 (`TRUST_PROXY_HOPS=4`) y M-03 (`TS_AUTHKEY` y `OLLAMA_URL` vaciados; el chat queda apagado).

| # | Acción | Por qué |
|---|---|---|
| M-09 | Borrar las ramas ya fusionadas en `main` (13 hoy; otras 6 tienen trabajo sin fusionar y hay que revisarlas antes); poner descripción y sitio del repositorio (`https://gestor-jal.pages.dev/portal/`, hoy apunta a Vercel) | Repositorio ordenado |
| — | Fusionar la PR de cierre y crear la etiqueta `v2.1.0` | Publica 2.1.0 |

### Son tuyas (no se pueden hacer por ti)

| # | Acción |
|---|---|
| A-03 | Activar la verificación en dos pasos, empezando por el administrador |
| A-04 | Decidir si el repositorio pasa a privado ([LEGAL §4](LEGAL_AND_LICENSING.md#decisión-técnica-urgente-ligada-a-esto-el-repositorio-público-técnico-decides-tú)) |
| — | Activar *Private vulnerability reporting* en GitHub para que funcione `SECURITY.md` |
| M-07 | Credencial del equipo de respaldo de la JAL (dejado a propósito) |
| — | Avisar a los usuarios de la nueva dirección (dejado a propósito) |
| A-07 | Canal de avisos (omitido a propósito) |

### Institucionales o jurídicos

C-01 (responsable del tratamiento y autorización de ciudadanos), A-05 (titularidad), A-06 (cuentas institucionales), licencia, escudos en plantillas, retención documental, capacitación con evidencia y acta. Ver [DELIVERY_CHECKLIST.md](DELIVERY_CHECKLIST.md) y [LEGAL_AND_LICENSING.md](LEGAL_AND_LICENSING.md).

## 5. No se pudo verificar

- El respaldo diario por horario (primera oportunidad: hoy 13:13, Colombia).
- Carga real en Render, navegadores distintos de Chromium, lectores de pantalla y usuarios reales.
- Inicio de sesión y creación de documentos en producción (no se usan contraseñas reales).
- El contenido de los contratos (PS 2779 e interadministrativo).

## 6. Riesgos que permanecen

| Riesgo | Nivel | Mitigación actual |
|---|---|---|
| Base legal de datos de ciudadanos sin definir | Crítico (institucional) | Controles técnicos de acceso, auditoría y cifrado |
| Respaldo automático sin confirmar | Alto | 2 respaldos manuales correctos del 16-11; documentos con 2 copias verificadas |
| Dependencia de una persona y de cuentas personales | Alto | Guía de mantenimiento y transferencia |
| Plan gratuito (suspensión, horas compartidas, cron de GitHub poco fiable) | Medio | Keepalive, reintentos del frontend, dos horarios de respaldo |
| Código visible públicamente | Alto (para tu propiedad intelectual) | Aviso de derechos reservados |
