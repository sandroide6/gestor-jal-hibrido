# Modelo de licenciamiento, autoría y transferencia

> **Propuesta, no concepto jurídico.** Parte del [Análisis de licencias y PI](../../10_LEGAL_Y_LICENCIAS/ANALISIS_DE_LICENCIAS_Y_PI.md) y de las [Decisiones jurídicas pendientes](../../10_LEGAL_Y_LICENCIAS/DECISIONES_JURIDICAS_PENDIENTES.md), sin repetirlos. Ningún texto de este documento se ha aplicado al repositorio: hacerlo antes de resolver la titularidad (DJ-01) podría tener efectos jurídicos.

## 1. Objetivo

Que el Gestor JAL pueda usarse en las 21 JAL **sin depender de una sola persona**, que el desarrollador conserve el **reconocimiento de su autoría** y que quede claro **quién responde** por los datos y por el mantenimiento.

## 2. Principios

1. **Autoría y titularidad son cosas distintas.** Los derechos morales (paternidad e integridad de la obra) son del autor, persona natural, y son irrenunciables (Decisión Andina 351, art. 11). Los derechos patrimoniales (reproducir, modificar, distribuir) pueden ser de otra persona o entidad y pueden licenciarse (arts. 9 y 13).
2. **Software y datos son cosas distintas.** El código puede ser del autor o del Distrito; los documentos y datos de ciudadanos nunca son del desarrollador: están en la esfera de cada JAL y del responsable del tratamiento.
3. **El registro es declarativo.** Registrar el soporte lógico ante la Dirección Nacional de Derecho de Autor no crea el derecho, pero sirve como prueba de la autoría y de la fecha.
4. **Continuidad primero.** Cualquier modelo debe permitir que un tercero mantenga el sistema si el autor no está.

## 3. Situación de partida

| Elemento | Hecho |
|---|---|
| Código anterior al contrato | Versión 2.0.0 del 14-05-2026 (`CHANGELOG.md`); el historial de Git empieza el 19-08-2026 |
| Código durante el contrato | Desarrollado y soportado en el marco del contrato PS 2779 (I. U. Pascual Bravo – Distrito), cuyo texto no se ha tenido a la vista |
| Presunción legal | Ley 23 de 1982, art. 20 (mod. Ley 1450 de 2011, art. 28): en obras por encargo o por contrato de prestación de servicios se presume, salvo pacto en contrario, la transferencia de los derechos patrimoniales al encargante en la medida necesaria para sus actividades habituales. Verificado el 31-10-2026 |
| Aportes con asistencia de IA | Parte de los commits; la autoría se reconoce a personas naturales y el tratamiento de estos aportes está en evolución (DJ-04) |
| Licencia actual | Ninguna (`README.md` declara derechos reservados) |
| Identidad del autor | El `README.md` y las actas nombran a Santiago Andrés Echeverri Montoya; la auditoría final pidió confirmar la relación con la cuenta de GitHub. Este documento usa "el autor" |

## 4. Modelo propuesto: tres capas

### Capa 1 · Reconocimiento de autoría (inmediato, no depende del contrato)

- Registrar el soporte lógico ante la DNDA a nombre del autor, con la versión identificada (commit) y la descripción de lo anterior al contrato.
- Crear un archivo `AUTHORS` con el autor y los contribuyentes identificados.
- Mantener en la pantalla "Acerca de" y en la documentación la frase: "Gestor JAL. Autor: [nombre]. Desarrollado originalmente para la JAL de la Comuna 12 – La América, Medellín."

### Capa 2 · Acuerdo de titularidad y uso (cuando se tenga el contrato)

Según lo que diga el contrato PS 2779 (escenarios A a C del análisis de PI):

| Si… | Instrumento recomendado | Contenido mínimo |
|---|---|---|
| El Distrito o la I. U. es titular de lo hecho en el contrato y el autor de lo previo | **Acuerdo de unificación**: el autor licencia (o cede) lo previo al titular, o el titular licencia lo contratado al autor | Delimitación por versión; licencia recíproca para que ambos puedan usarlo |
| El autor es titular de todo | **Licencia de uso a favor del Distrito**: no exclusiva, gratuita, perpetua, irrevocable, para las 21 JAL, con derecho a modificar, a contratar el mantenimiento con terceros y con entrega del código fuente | Derechos morales y crédito del autor; sin garantía; responsabilidad por datos del Distrito |
| El Distrito es titular de todo | Reconocimiento expreso de la autoría y de que el autor puede seguir usando y publicando el código bajo la licencia abierta elegida | Crédito y derecho de uso del autor |

### Capa 3 · Licencia pública del código (después de la capa 2)

**Recomendación: Apache-2.0 con archivo `NOTICE`.**

| Por qué | Explicación |
|---|---|
| Permite a cualquier JAL, entidad o universidad usar y mejorar el código sin costo | Licencia permisiva y conocida |
| **Protege el crédito del autor** | Quien redistribuya debe conservar el archivo `NOTICE` y los avisos de autoría |
| Incluye concesión expresa de patentes | Más seguridad jurídica para entidades públicas |
| Compatible con las dependencias actuales | Todas permisivas ([Componentes de terceros](../../10_LEGAL_Y_LICENCIAS/COMPONENTES_DE_TERCEROS.md)) |

**Alternativa: AGPL-3.0**, si el titular quiere que cualquier operador que ofrezca el Gestor JAL como servicio publique sus mejoras. Es más protectora frente a apropiaciones, pero algunas entidades la perciben como más compleja.

**Lo que no cubre la licencia:** el nombre "Gestor JAL", los escudos, logos y la gráfica de los ODS de las plantillas (DJ-08). Las plantillas reales de cada JAL quedan fuera del repositorio.

Borrador de `NOTICE` [NO APLICAR]:

```text
Gestor JAL
Copyright [AÑO] [TITULAR DEFINIDO EN EL ACUERDO]
Autor original: [NOMBRE DEL AUTOR]
Desarrollado originalmente para la Junta Administradora Local de la Comuna 12 – La América, Medellín.
Este producto se distribuye bajo la Licencia Apache 2.0. Los escudos, logos y textos institucionales
de cada JAL no forman parte de esta licencia.
```

## 5. Responsabilidades (propuesta)

| Actor | Rol | Responsable de | No responsable de |
|---|---|---|---|
| **Autor** | Autor y, según el acuerdo, titular o licenciante | Reconocimiento de autoría; entrega del código y documentación de la versión transferida; soporte solo si se contrata | Datos de las JAL; operación sin contrato vigente |
| **Distrito de Medellín** (Secretaría de Participación Ciudadana) | Licenciatario y promotor; **responsable del tratamiento** [Propuesta, DJ-05] | Decidir la adopción; cuentas institucionales; designar responsable técnico; política de tratamiento y aviso; inscripción en el RNBD si aplica; presupuesto de infraestructura | Desarrollo del código, salvo que lo asuma |
| **Cada JAL** | Usuaria | Validar sus plantillas y textos; designar administrador; uso adecuado; informar al ciudadano; custodiar su Drive | Infraestructura |
| **Operador técnico** (persona o entidad contratada, p. ej. universidad) | **Encargado del tratamiento** | Despliegue, actualizaciones, respaldos, seguridad, soporte de segundo nivel, bajo contrato de transmisión | Decidir finalidades del tratamiento |
| **Universidades aliadas** | Acompañamiento y formación | Investigación, capacitación, prácticas | Operación en producción, salvo contrato |

## 6. Acuerdo de uso para cada JAL

Documento corto (una página) que firma la presidencia de la JAL y el Distrito o el operador, con: versión del software, funciones activadas, administrador designado, tratamiento de datos (responsable y encargado), respaldo y recuperación, canal de soporte, causales de suspensión y qué pasa con los datos al terminar (exportación completa a la JAL). Plantilla en el [Plan de implementación](../09_IMPLEMENTACION/PLAN_DE_IMPLEMENTACION.md#anexo-acta-de-entrega-y-acuerdo-de-uso).

## 7. Contribuciones futuras

- Toda contribución entra por PR revisada, con la CI en verde.
- Cada contribuyente acepta el *Developer Certificate of Origin* (línea `Signed-off-by`), que deja trazabilidad de quién aporta qué sin cesión de derechos adicional.
- El `CHANGELOG.md` conserva el historial de autores de cada versión.

## 8. Ruta de decisión

1. Obtener el contrato PS 2779 y el interadministrativo 4600108028 de 2026 (cláusulas de propiedad intelectual y datos).
2. Registro ante la DNDA a nombre del autor (capa 1).
3. Concepto jurídico de la I. U. Pascual Bravo y la Secretaría (DJ-01, DJ-03, DJ-04).
4. Firma del acuerdo de la capa 2.
5. Publicar `LICENSE`, `NOTICE` y `AUTHORS` (capa 3) y retirar del repositorio público los datos de contacto de las plantillas.
