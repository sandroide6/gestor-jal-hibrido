# Aspectos legales y licenciamiento — Gestor JAL

> **Actualización 20-11-2026:** este análisis se amplió y corrigió en [`legal/`](../../legal/README-LEGAL.md). Donde difieran, prevalece esa carpeta.

**Fecha:** 17-11-2026 · **Naturaleza:** análisis técnico preparado para tomar decisiones con asesoría jurídica. **No es un concepto jurídico.** No se cambió la licencia, no se cedió ningún derecho y no se publicó el código bajo una licencia abierta.

Amplía, sin repetir, los documentos de [`10_LEGAL_Y_LICENCIAS/`](../10_LEGAL_Y_LICENCIAS/): [análisis de PI y comparación de licencias](../10_LEGAL_Y_LICENCIAS/ANALISIS_DE_LICENCIAS_Y_PI.md), [matriz normativa con fuentes](../10_LEGAL_Y_LICENCIAS/MATRIZ_NORMATIVA.md), [componentes de terceros](../10_LEGAL_Y_LICENCIAS/COMPONENTES_DE_TERCEROS.md) y [decisiones pendientes DJ-01 a DJ-11](../10_LEGAL_Y_LICENCIAS/DECISIONES_JURIDICAS_PENDIENTES.md).

Cada punto se marca como **[Técnico]** (se puede actuar sin abogado) o **[Jurídico]** (requiere validación de un abogado o del área jurídica de la entidad).

## 1. Situación actual (hechos comprobados)

| Hecho | Fuente |
|---|---|
| El README declara «Copyright © 2026 Santiago Echeverri. Todos los derechos reservados» y restringe el uso a la JAL | `README.md` |
| No hay archivo `LICENSE` | Repositorio |
| **El repositorio es público** en GitHub: cualquiera puede ver y descargar el código, las plantillas y la documentación | API de GitHub, `visibility: public` |
| El desarrollo se reportó dentro del contrato de prestación de servicios PS 2779 (I.U. Pascual Bravo), derivado de un interadministrativo con el Distrito de Medellín; no se ha leído su cláusula de propiedad intelectual | Actas citadas en `ANALISIS_DE_LICENCIAS_Y_PI.md` |
| Parte del desarrollo es anterior al contrato (versión 2.0.0 de mayo de 2026); el historial de Git empieza el 19-08-2026 | `CHANGELOG.md`, `git log` |
| Buena parte de los commits se hicieron con asistencia de IA (Claude), dirigidos y revisados por el desarrollador | `git log` (`Co-Authored-By`) |
| Las plantillas incluyen escudos institucionales y teléfonos de la JAL | `backend/plantillas/` |
| Dependencias de terceros con licencias permisivas (MIT, Apache-2.0, BSD, ISC); tipografías Public Sans y Source Serif 4 con licencia SIL OFL 1.1 incluida en el portal | `COMPONENTES_DE_TERCEROS.md`, `portal/dist/fonts/LICENCIA-*.txt` |

**Autor confirmado el 17-11:** Santiago Echeverri. Para un registro ante la Dirección Nacional de Derecho de Autor o un contrato se agrega el documento de identidad, que no va en el repositorio.

## 2. Marco aplicable (resumen)

| Norma | Qué dice, en lo pertinente | Consultada |
|---|---|---|
| Decisión Andina 351 de 1993 | El software se protege como obra literaria; los derechos patrimoniales pueden pertenecer a alguien distinto del autor; los derechos morales son del autor | Ver matriz normativa |
| Ley 23 de 1982, art. 20 (modificado por la Ley 1450 de 2011, art. 28) | En obras creadas por contrato de prestación de servicios, el autor es el titular originario, **pero se presume**, salvo pacto en contrario y si el contrato consta por escrito, que los derechos patrimoniales se transfieren al contratante **en la medida necesaria para sus actividades habituales** en la época de creación. El autor conserva los morales | Ver matriz normativa |
| Decreto 1360 de 1989 | Reglamenta la inscripción del software en el Registro Nacional del Derecho de Autor. La solicitud se acompaña de **al menos uno** de: el programa, su descripción o el material auxiliar | Sí, 17-11-2026, Gestor Normativo de Función Pública |
| Ley 1581 de 2012 y Decreto 1074 de 2015 | Tratamiento de datos personales: responsable, autorización, aviso, finalidad, seguridad | Ver matriz normativa |

El registro ante la Dirección Nacional de Derecho de Autor **no crea** el derecho (nace con la obra), pero es la mejor prueba de autoría y fecha. **[Jurídico]** confirmar requisitos vigentes y si conviene depositar solo la descripción y no el código.

## 3. Uso, código y propiedad: tres cosas distintas

| Qué se entrega | Qué recibe la institución | Qué conservas | Riesgo para ti |
|---|---|---|---|
| **A. Uso del aplicativo** (servicio en funcionamiento) | Derecho a usarlo para sus fines | Código, titularidad, decisión sobre otras JAL | Bajo. Pero la institución depende de ti para operar |
| **B. Código fuente con licencia de uso** | Copia del código y permiso escrito para usarlo, modificarlo y contratar su mantenimiento con terceros, dentro de los límites que fije la licencia | Titularidad patrimonial y moral; puedes licenciarlo a otros | Medio: hay que redactar bien el alcance |
| **C. Cesión de derechos patrimoniales** | La propiedad económica de la obra | Solo los derechos morales (ser reconocido como autor, integridad) | Pierdes el control sobre su uso y explotación. Debe constar por escrito |

**Ojo:** si el contrato PS 2779 tiene cláusula de cesión, o si aplica la presunción del art. 20, una parte de los derechos patrimoniales ya podría estar en cabeza del contratante. **[Jurídico]** Esto se resuelve leyendo el contrato antes de cualquier otra decisión.

## 4. Modelo de licenciamiento propuesto (pendiente de tu autorización)

Con lo que se sabe, el modelo que mejor conserva tus derechos sin dejar a la JAL desprotegida es:

1. **Titularidad:** tú conservas los derechos patrimoniales de lo que sea tuyo (en especial lo anterior al contrato), **sujeto a lo que diga el contrato**. **[Jurídico]**
2. **Licencia de uso institucional** a favor de la entidad que corresponda (JAL o Distrito): no exclusiva, gratuita o según lo pactado, por plazo indefinido para la JAL Comuna 12, con derecho a usarlo, recibir el código, corregirlo y contratar su mantenimiento con terceros; **sin** derecho a venderlo, sublicenciarlo ni replicarlo en otras JAL sin un acuerdo adicional contigo. **[Jurídico]** redacción final.
3. **Código no abierto:** no se adopta MIT, Apache, GPL ni AGPL mientras no lo decidas. Si en el futuro quieres que otras JAL lo usen libremente, la comparación está en el [análisis de licencias](../10_LEGAL_Y_LICENCIAS/ANALISIS_DE_LICENCIAS_Y_PI.md#5-comparación-de-licencias).
4. **Registro** del software ante la Dirección Nacional de Derecho de Autor a tu nombre como autor, con la versión 2.1.0 (etiqueta `v2.1.0`), una vez aclarado el punto 1. **[Jurídico]**

### Decisión técnica urgente ligada a esto: el repositorio público **[Técnico, decides tú]**

Mientras el repositorio sea público, el aviso «todos los derechos reservados» es lo único que te protege: legalmente es válido, pero en la práctica cualquiera puede copiar el código. Opciones:

| Opción | Ventaja | Costo o efecto |
|---|---|---|
| **Hacerlo privado** (recomendado si quieres proteger la obra) | Nadie fuera de quienes invites ve el código | GitHub Pages del portal deja de ser gratuito con un repositorio privado en el plan Free: habría que mover el portal (por ejemplo a Cloudflare Pages, gratis) o separarlo en un repositorio público aparte. GitHub Actions pasa a 2 000 minutos al mes (confirmar en la documentación de GitHub); la CI actual cabe si no se abren muchas PR |
| Dejarlo público | Nada cambia | La protección depende solo del aviso; los escudos y teléfonos de las plantillas quedan expuestos |

No lo cambié porque rompe la publicación del portal y es tu decisión.

## 5. Datos personales **[Jurídico]**

El sistema guarda datos de ciudadanos (nombre, cédula, dirección, teléfono, correo) en documentos oficiales. Falta definir, por escrito:

- **Responsable del tratamiento** (la JAL o el Distrito) y tu papel: si operas el sistema, eres **encargado** y debería existir un acuerdo de transmisión de datos.
- **Autorización y aviso de privacidad** para los ciudadanos (en la sede o en el formulario físico).
- **Proveedores en el exterior:** Supabase (EE. UU., Oregon), Render (EE. UU.), Cloudflare y Google. Puede tratarse de transferencia o transmisión internacional; requiere revisión.
- **Retención:** cuánto tiempo se guardan los documentos (tabla de retención documental de la JAL).

Lo técnico que ayuda ya está hecho: acceso por roles, auditoría, datos separados por JAL, cifrado en tránsito, respaldos cifrados y, desde 2.1.0, el chat ya no envía nombres de ciudadanos a ningún modelo.

## 6. Recursos de terceros

| Recurso | Licencia | Acción |
|---|---|---|
| Bibliotecas npm de producción | Permisivas (inventario en `dependencias-npm-produccion.csv`) | Mantener el inventario al actualizar |
| Tipografías Public Sans y Source Serif 4 | SIL OFL 1.1 | Ya se incluye el texto de licencia |
| Iconos | Trazos SVG dentro del código (`frontend/src/components/ui/Icon.jsx`). Varios coinciden con los de Feather/Lucide (licencias MIT/ISC, permisivas) | **[Técnico]** agregar esa atribución al inventario de terceros si se confirma el origen |
| Capturas del portal y videos | Propios, con datos ficticios | Ninguna |
| Escudos institucionales y gráfica en plantillas | De sus titulares | **[Jurídico]** autorización escrita o retirarlos (DJ-08) |
| Código generado con asistencia de IA | La autoría se reconoce a personas; el aporte humano (dirección, selección, revisión) está documentado en el historial | **[Jurídico]** valoración (DJ-04) |

## 7. Responsabilidades (propuesta para el acta)

| Del desarrollador | De la institución |
|---|---|
| Entregar código, documentación y accesos acordados | Designar responsable del tratamiento y administrador funcional |
| Corregir defectos durante el periodo de garantía que se pacte | Usar el sistema según los manuales y la ley |
| No usar los datos de la JAL para otros fines | Mantener las cuentas de servicio o asumirlas |
| Avisar de incidentes de seguridad que conozca | Decidir retención, autorizaciones y uso de símbolos |

Fuera del periodo pactado, el soporte y las mejoras requieren un acuerdo nuevo.

## 8. Lo que no hice y requiere tu autorización

- Agregar un archivo `LICENSE` o cambiar el aviso del README (más allá de aclarar que ver el código no da licencia).
- Hacer privado el repositorio.
- Redactar el acta o la licencia final con nombres y cláusulas (borradores en el [análisis de PI](../10_LEGAL_Y_LICENCIAS/ANALISIS_DE_LICENCIAS_Y_PI.md#7-borradores-borrador-no-aplicar-sin-autorización)).
- Iniciar el registro ante la Dirección Nacional de Derecho de Autor.
