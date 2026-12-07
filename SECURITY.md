# Política de seguridad

Gestor JAL maneja datos personales de ciudadanos (nombres, cédulas, direcciones). Si encuentras una vulnerabilidad, repórtala en privado.

## Cómo reportar

- Usa **Security › Report a vulnerability** en este repositorio de GitHub (reporte privado). No abras un issue público ni publiques el detalle.
- Incluye qué encontraste, cómo reproducirlo y qué impacto crees que tiene.
- No pruebes contra la instalación de producción (`gestor-jal.pages.dev`) ni uses datos reales. Usa una instalación local con datos ficticios.

## Qué esperar

Es un proyecto mantenido por una sola persona: la respuesta puede tardar algunos días. Las correcciones se publican como versión de parche y se anotan en el `CHANGELOG.md` sin detalles que permitan explotar el fallo antes de que esté corregido.

## Versiones con soporte

Solo la última versión publicada en `main`.

## Referencias

Informe de seguridad del 17-11-2026: [`docs/13_CIERRE/SECURITY_REPORT.md`](docs/13_CIERRE/SECURITY_REPORT.md). Correcciones de la auditoría del 26-11-2026 (todas menos A-3): PR #56. Estado y limitaciones de seguridad vigentes: [`docs/17_PAQUETE_DE_ENTREGA/04_ALCANCE_Y_LIMITACIONES.md`](docs/17_PAQUETE_DE_ENTREGA/04_ALCANCE_Y_LIMITACIONES.md) §3 E.

Para que el reporte privado funcione, la opción *Settings › Code security › Private vulnerability reporting* debe estar activada (pendiente al 26-11-2026: **pendiente de validación**).
