# Manual de mantenimiento de las instalaciones

**Para:** el responsable técnico (RT) de la coordinación, su suplente y el administrador funcional (AF) de cada JAL. El punto de entrada técnico sigue siendo la [Guía de mantenimiento](../../13_CIERRE/MAINTENANCE_GUIDE.md) (mapa, rutina, cambios, vuelta atrás, problemas frecuentes). Aquí se agrega lo que exige mantener **una instalación gratuita por JAL, sin cobros**. Cada fila se repite en cada instalación; la lista de estado (M-13) ayuda a revisarlas todas.

## 1. Rutina con los límites gratuitos

| Cada | Qué revisar | Dónde | Umbral (ver [capacidad](../06_CAPACIDAD_Y_ESCALABILIDAD.md) §4) |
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

Si un indicador pasa a **amarillo**: aplicar la mejora que corresponda (M-08, M-09 o M-10) o reducir la retención de respaldos. Si pasa a **rojo**: avisar a la JAL y a la coordinación y aplicar la contingencia de [continuidad](../11_CONTINUIDAD_Y_RESPALDOS.md) §2.

## 2. Actualizar las instalaciones a una versión nueva

1. Leer las notas de la versión en `CHANGELOG.md`; si tiene migraciones, avisar a las JAL con una semana de antelación.
2. Respaldo manual antes («Respaldo diario» › *Run workflow*).
3. Primero en la instalación piloto; después, en cada instalación, mover la rama `estable` de la copia de la JAL a la etiqueta nueva (Render y Cloudflare publican solos).
4. Comprobar `/v1/health` en `ok`, el commit desplegado en Render (la salud ya no muestra la versión) y un documento de prueba con datos ficticios. Anotar la versión en la lista de estado.
5. Si falla: *Rollback* en Render y Cloudflare (`MAINTENANCE_GUIDE.md` §4).

## 3. Cambiar de cuentas o de proveedor una instalación

Respaldo completo, instalación nueva con el [manual de instalación](MANUAL_DE_INSTALACION.md) y restauración del respaldo con `deploy/backup/restaurar.sh`. Como la base es solo de esa JAL, se restaura entera y el consecutivo del radicado sigue igual. Los documentos ya emitidos siguen en el Drive de la JAL.

## 4. Atender incidentes

[Runbook de incidentes](../../07_OPERACION/RUNBOOK_INCIDENTES.md). Escalamiento: AF → RT de la coordinación → entidad coordinadora → responsable del tratamiento (si hay datos personales comprometidos).
