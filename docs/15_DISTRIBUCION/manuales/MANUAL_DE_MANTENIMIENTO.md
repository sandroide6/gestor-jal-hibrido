# Manual de mantenimiento del nodo

**Para:** el responsable técnico (RT) del nodo y su suplente. El punto de entrada técnico sigue siendo la [Guía de mantenimiento](../../13_CIERRE/MAINTENANCE_GUIDE.md) (mapa, rutina, cambios, vuelta atrás, problemas frecuentes). Aquí se agrega lo que exige operar **varios nodos gratuitos sin cobros**.

## 1. Rutina con los límites gratuitos

| Cada | Qué revisar | Dónde | Umbral (ver [capacidad](../06_CAPACIDAD_Y_ESCALABILIDAD.md) §5) |
|---|---|---|---|
| Semana | «Respaldo diario» verde en los últimos 2 días | GitHub › Actions | — |
| Semana | La app abre e inicia sesión; `/v1/health` en `ok` | Navegador | — |
| Semana (en el piloto) | Peticiones diarias de Functions | Cloudflare › Workers & Pages | < 50 000 |
| Mes, día 20 | Horas y minutos de build de Render | Render › Billing | < 400 h; < 300 min |
| Mes, día 20 | Actions y artefactos de GitHub | GitHub › Settings › Billing | < 1 200 min; < 300 MB |
| Mes | Tamaño de la base y egress | Resumen del respaldo; Supabase › Usage | < 150 MB; < 2,5 GB |
| Mes | Que ningún panel tenga un método de pago registrado | Todos los paneles | Ninguno |
| Mes | PR de Dependabot que pasan la CI | GitHub | — |
| Trimestre | Ensayo de restauración en una base vacía, con acta | `deploy/backup/restaurar.sh` | — |
| Semestre | Condiciones vigentes de los planes gratuitos (actualizar [05_INFRAESTRUCTURA_GRATUITA.md](../05_INFRAESTRUCTURA_GRATUITA.md)) | Páginas oficiales | — |
| Año | Rotación de secretos; revisión de quién tiene acceso a cada cuenta | Paneles | — |

Si un indicador pasa a **amarillo**: no incorporar JAL al nodo y preparar uno nuevo. Si pasa a **rojo**: avisar al operador y aplicar la contingencia de [continuidad](../11_CONTINUIDAD_Y_RESPALDOS.md) §2.

## 2. Actualizar un nodo a una versión nueva

1. Leer las notas de la versión en `CHANGELOG.md`; si tiene migraciones, avisar a las JAL con una semana de antelación.
2. Respaldo manual antes («Respaldo diario» › *Run workflow*).
3. Mover la rama `estable` del nodo a la etiqueta nueva (Render y Cloudflare publican solos).
4. Comprobar `/v1/health` (versión nueva) y un documento de prueba con datos ficticios.
5. Si falla: *Rollback* en Render y Cloudflare (`MAINTENANCE_GUIDE.md` §4).

## 3. Mover una JAL a otro nodo

Hoy no hay herramienta (mejora M-04). Mientras tanto: exportación completa de la JAL, alta en el nodo nuevo, carga de usuarios, plantillas y código de radicado con `configurar-jal.js`, y continuidad del consecutivo acordada con el Archivo. Los documentos ya emitidos siguen en el Drive de la JAL.

## 4. Atender incidentes

[Runbook de incidentes](../../07_OPERACION/RUNBOOK_INCIDENTES.md). Escalamiento: AF → RT → operador → responsable del tratamiento (si hay datos personales comprometidos).
