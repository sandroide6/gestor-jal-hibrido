# Plan de distribución actualizado

**Fecha:** 30-11-2026 · **Actualiza:** [Plan maestro de distribución](../../15_DISTRIBUCION/01_PLAN_MAESTRO_DE_DISTRIBUCION.md) (26-11-2026), [Modelo de distribución](../../15_DISTRIBUCION/04_MODELO_DE_DISTRIBUCION.md), [Protocolo de incorporación](../../15_DISTRIBUCION/07_PROTOCOLO_DE_INCORPORACION.md) y [Estrategia multi-JAL](../../08_REPLICACION/ESTRATEGIA_MULTIJAL.md). Solo se escribe lo que cambió o se aprendió desde entonces; lo demás sigue vigente en esos documentos.

## 1. Qué cambió desde el 26-11-2026

| Tema | Antes | Ahora |
|---|---|---|
| Titularidad de las cuentas | Decisión pendiente | **Decidido:** las cuentas de la Comuna 12 pasan a nombre de la JAL; **cada otra JAL tendrá sus propias cuentas** ([PR 64](../../12_ENTREGA/TRASPASO_DE_CUENTAS_A_LA_JAL.md)) |
| Cómo se traspasa Render | «Invitar a la JAL y pasarle la propiedad» | En el plan gratuito **no hay miembros ni traspaso de servicios**: se crea el servicio en la cuenta de la JAL ([procedimiento, fase 4](../05-Infraestructura/PROCEDIMIENTO_DE_TRANSFERENCIA.md#fase-4-render)) |
| Papel de la coordinación en las cuentas de cada JAL | Miembro invitado en todas | Miembro en GitHub, Supabase (rol Developer) y Cloudflare. **En Render no puede entrar** como miembro gratis: actúa con el titular de la JAL o la JAL decide pagar Render Pro (escenario C) |
| Alternativa sin nube | Modelo D «autogestionado en servidor propio», sin herramienta | **Instalador local de Windows v2.1.0**, publicado en `sandroide6/gestor-jal-descargas`: PostgreSQL portátil, LibreOffice, copias diarias y copias cifradas a USB, sin cuentas de nube ([LEEME](../../../deploy/windows-local/LEEME.md)) |
| Mover una JAL entre entornos | Solo con comandos | **Botón «Trasladar la JAL»**: paquete cifrado con usuarios, plantillas, documentos con sus PDF, consecutivos y auditoría; el origen queda en solo lectura ([Traslado](../../07_OPERACION/TRASLADO_Y_RESTAURACION_ENTRE_ENTORNOS.md#el-botón-trasladar-la-jal)) |
| Configurar una JAL nueva | Manual en el panel | `backend/scripts/configurar-jal.js` con un JSON privado (datos, tipos, usuarios), con revisión previa y respaldo |
| Estructura territorial | Verificada en PR 45 (sin fusionar) | **Reverificada hoy en fuente oficial de la Alcaldía** (sección 3) |
| Licencia | Preparada (PR 46), sin publicar | **Sigue pendiente** (sección 4) |
| Límites gratuitos | Leídos el 26-11-2026 | Reverificados hoy: [Auditoría de costo cero](../11-Limitaciones-y-Costos/AUDITORIA_COSTO_CERO.md) |

## 2. Modelo vigente

**Una JAL = una instalación = un juego de cuentas de la JAL.** Sin datos compartidos entre JAL. Dos formas de instalarse, a elección de cada JAL:

| Forma | Cuándo conviene | Cuentas que necesita | Costo monetario |
|---|---|---|---|
| **Nube** (Cloudflare + Render + Supabase + GitHub + Google Drive) | Varias personas trabajando desde distintos lugares, celular, portal público | Las 5, a nombre de la JAL, sin tarjeta | 0 mientras duren los planes gratuitos |
| **Local** (instalador de Windows en un computador de la sede) | Sin internet estable, sin persona que vigile cuentas, corregimientos | Ninguna de nube | 0 (requiere el computador) |

Una JAL puede pasar de una forma a la otra con el botón «Trasladar la JAL», siempre con **un solo entorno emitiendo radicados** a la vez.

**Regla de aislamiento:** nunca se usa el paquete de traslado, un respaldo ni la base de una JAL para crear la instalación de otra. Cada JAL empieza vacía y se configura con sus propios datos. Las plantillas que se compartan entre JAL van **sin datos personales**.

## 3. Estructura territorial verificada (30-11-2026)

| Hecho | Estado | Fuente oficial |
|---|---|---|
| Medellín tiene **16 comunas** (zona urbana) y **5 corregimientos** (zona rural) | [Verificado] | Alcaldía de Medellín, *Conoce algunos datos generales de la ciudad*: https://www.medellin.gov.co/es/conoce-algunos-datos-generales-de-la-ciudad/ |
| Hay **21 JAL** («los 21 presidentes de las JAL», p. 21) con **147 ediles** («147 ediles y edilas que integran las Juntas Administradoras Locales», p. 6) | [Verificado] | Alcaldía de Medellín, *Análisis de impacto normativo JAL (Acuerdo 061 de 2026)*: https://www.medellin.gov.co/es/wp-content/uploads/2026/08/ANALISIS-DE-IMPACTO-NORMATIVO-JAL.pdf |
| Una JAL por cada comuna y cada corregimiento | [Verificado en la norma general; el documento de la Alcaldía no lo dice con esas palabras] | Constitución Política, art. 318 («en cada una de las comunas o corregimientos habrá una junta administradora local»), texto en https://www.funcionpublica.gov.co/eva/gestornormativo/norma_pdf.php?i=4323 (enlace hallado en la búsqueda; no se abrió el PDF) |
| El análisis de impacto normativo menciona «plataformas de gestión» para la labor de las JAL (p. 18) y que la transformación digital «fortalece la gestión documental» (p. 17) | [Verificado] | Mismo documento |

**Las 21 JAL de Medellín** (nombres según la página oficial de la Alcaldía):

| # | Comuna | # | Comuna | # | Corregimiento |
|---|---|---|---|---|---|
| 1 | Popular | 9 | Buenos Aires | 50 | San Sebastián de Palmitas |
| 2 | Santa Cruz | 10 | La Candelaria | 60 | San Cristóbal |
| 3 | Manrique | 11 | Laureles – Estadio | 70 | Altavista |
| 4 | Aranjuez | 12 | **La América** (instalación actual) | 80 | San Antonio de Prado |
| 5 | Castilla | 13 | San Javier | 90 | Santa Elena |
| 6 | Doce de Octubre | 14 | El Poblado | | |
| 7 | Robledo | 15 | Guayabal | | |
| 8 | Villa Hermosa | 16 | Belén | | |

Coincide con [03_INVESTIGACION_TERRITORIAL.md](../../15_DISTRIBUCION/03_INVESTIGACION_TERRITORIAL.md) §1, que cita el Decreto 346 de 2000 y la PR 45. No se encontraron contradicciones en el número ni en los nombres. **No verificado hoy:** que cada una de las 21 JAL esté integrada y sesionando en este momento, ni sus canales de contacto (eso es trabajo de campo, instrumento I-08 de la PR 45).

## 4. Licencia pendiente

En el repositorio **no hay archivo de licencia** (comprobado el 30-11-2026). Sin licencia publicada, la ley entiende que todos los derechos quedan reservados al titular, que además está por aclarar frente a la I.U. Pascual Bravo y el Distrito ([decisiones jurídicas pendientes](../../10_LEGAL_Y_LICENCIAS/DECISIONES_JURIDICAS_PENDIENTES.md), [propuesta de licenciamiento](../../15_DISTRIBUCION/12_PROPUESTA_DE_LICENCIAMIENTO.md)). Consecuencias para la distribución:

- **Ninguna otra JAL debe instalar el Gestor** hasta que exista una autorización escrita de uso o la licencia esté publicada.
- El instalador ya está en un repositorio **público**; publicarlo no equivale a licenciarlo. Conviene poner en la página de descargas una nota de uso autorizado mientras se decide.
- Pasar el repositorio principal a público (para tener minutos de Actions sin límite) solo tiene sentido **después** de publicar la licencia.

## 5. Orden de ejecución actualizado

1. Traspasar las cuentas de la Comuna 12 a la JAL ([procedimiento](../05-Infraestructura/PROCEDIMIENTO_DE_TRANSFERENCIA.md)).
2. Resolver titularidad y publicar la licencia (D-02, D-03 del plan maestro).
3. Cada JAL responde por sus datos personales (decisión del 16-12-2026); decidir con cada JAL la transferencia internacional de datos.
4. Designar la entidad coordinadora (D-05).
5. Hacer M-12 (dirección del backend por instalación; hoy está fija en `frontend/wrangler.toml`) antes de la segunda instalación en nube, y M-13 (lista de estado) antes de la tercera.
6. Piloto con 1 o 2 JAL usando el [procedimiento de replicación](PROCEDIMIENTO_DE_REPLICACION.md).
7. Validar, ajustar y distribuir por olas.

## 6. Riesgos nuevos

| Riesgo | Efecto | Control |
|---|---|---|
| La coordinación no puede ser miembro en Render gratuito | Soporte técnico depende de que la JAL preste su acceso | Registro de accesos por los custodios; o Render Pro si hay presupuesto (escenario C) |
| Dos JAL con el mismo código de radicado | Confusión documental (no técnica: bases separadas) | Registro de instalaciones de la coordinación (paso 5 del procedimiento) |
| Alguien siembra una JAL nueva con el respaldo de otra | Datos de ciudadanos expuestos a otra entidad | Regla de aislamiento (sección 2); paso 5 del procedimiento |
| El repositorio de descargas sigue en una cuenta personal | El botón de descarga del portal se rompe | Transferirlo con el repositorio principal |
| Licencia sin publicar | Uso sin autorización | Sección 4 |

## 7. Contradicciones detectadas

| Archivo | Qué dice | Qué es correcto | Fuente |
|---|---|---|---|
| [`15_DISTRIBUCION/01_PLAN_MAESTRO_DE_DISTRIBUCION.md`](../../15_DISTRIBUCION/01_PLAN_MAESTRO_DE_DISTRIBUCION.md) §2.7 y [`04_MODELO_DE_DISTRIBUCION.md`](../../15_DISTRIBUCION/04_MODELO_DE_DISTRIBUCION.md) | La coordinación entra como «miembro invitado» en las cuentas de cada JAL | No es posible en Render Hobby (gratis) | https://render.com/docs/team-members (30-11-2026) |
| [`15_DISTRIBUCION/07_PROTOCOLO_DE_INCORPORACION.md`](../../15_DISTRIBUCION/07_PROTOCOLO_DE_INCORPORACION.md) etapa 6 | «Invita a la coordinación como miembro» en todas las cuentas | Igual que arriba para Render | Misma |
| `01_PLAN_MAESTRO_DE_DISTRIBUCION.md` §2 y `04_MODELO_DE_DISTRIBUCION.md` | Modelo D (servidor propio) sin herramienta concreta | Ya existe el instalador local de Windows v2.1.0 y el botón de traslado | `deploy/windows-local/LEEME.md`; `TRASLADO_Y_RESTAURACION_ENTRE_ENTORNOS.md` |
| [`15_DISTRIBUCION/03_INVESTIGACION_TERRITORIAL.md`](../../15_DISTRIBUCION/03_INVESTIGACION_TERRITORIAL.md) §1 | 21 JAL, fuente: Decreto 346 de 2000 y PR 45 | Correcto; reverificado en la página oficial de la Alcaldía y en el análisis de impacto normativo | Ver sección 3 |
| [`15_DISTRIBUCION/05_INFRAESTRUCTURA_GRATUITA.md`](../../15_DISTRIBUCION/05_INFRAESTRUCTURA_GRATUITA.md) §6 | El servidor propio de la JAL es «posible en el Modelo D si la entidad tiene equipo, red y técnico» | Con el instalador local ya no hace falta un técnico para instalar ni para copiar a USB; sí para soporte | `deploy/windows-local/LEEME.md` |
