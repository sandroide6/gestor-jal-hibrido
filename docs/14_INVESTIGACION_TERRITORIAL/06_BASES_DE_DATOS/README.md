# Bases de datos territoriales y directorio institucional

| Archivo | Contenido | Fuente de verdad |
|---|---|---|
| [`jal_medellin.csv`](jal_medellin.csv) | Base territorial: una fila por JAL (21) | Generado por `generar_fichas.py` |
| [`directorio_institucional.csv`](directorio_institucional.csv) | Directorio de las 21 JAL y de las dependencias e instituciones relacionadas | Generado por `generar_fichas.py` |
| [`fuentes.csv`](fuentes.csv) | Registro de fuentes consultadas, con fecha y si se pudieron leer | Manual |
| [`plantilla_matriz_necesidades.csv`](plantilla_matriz_necesidades.csv) | Plantilla vacía de la matriz I-06 para la fase de campo | Generado por `generar_fichas.py` |
| [`generar_fichas.py`](generar_fichas.py) | Datos de las 21 JAL y generador de fichas y CSV | **Fuente de verdad** |

Para corregir un dato: editar la entrada de la JAL en `generar_fichas.py` y ejecutar `python3 docs/14_INVESTIGACION_TERRITORIAL/06_BASES_DE_DATOS/generar_fichas.py`. Se regeneran las 21 fichas, el índice y los CSV.

## Directorio institucional (resumen)

Canales publicados por fuentes institucionales y consultados el 19-11-2026. **Antes de enviar información de trabajo, confirmar con cada JAL quién administra el buzón.** No se incluyen datos personales de ediles. Ningún contacto se ha usado: contactar a las JAL requiere autorización previa (L-1).

| Cód. | JAL | Canal publicado | Estado |
|---|---|---|---|
| 01 | Popular | nuestrajal1@gmail.com | Verificado |
| 02 | Santa Cruz | jalcomunados@gmail.com | Verificado |
| 03 | Manrique | jalcomuna32024@gmail.com | Verificado |
| 04 | Aranjuez | jalcomunacuatroaranjuez@gmail.com | Verificado |
| 05 | Castilla | jalcomuna5med@gmail.com | Verificado |
| 06 | Doce de Octubre | jalcomuna6do@gmail.com | Verificado |
| 07 | Robledo | jal7robledo@medellin.gov.co · jalcomuna7robledo@gmail.com | Verificado |
| 08 | Villa Hermosa | jal8villahermosa@medellin.gov.co | Verificado |
| 09 | Buenos Aires | edilescomuna9@hotmail.com | Verificado |
| 10 | La Candelaria | — (ruta: Secretaría de Participación Ciudadana) | Pendiente |
| 11 | Laureles-Estadio | jal.laureles@gmail.com | Verificado |
| 12 | La América | medellinjalc12@gmail.com | Verificado |
| 13 | San Javier | jalc13.2020@gmail.com | Verificado (vigencia por confirmar) |
| 14 | El Poblado | — (reportado en un estudio previo, no verificado) | Pendiente |
| 15 | Guayabal | jalguayabal@gmail.com | Verificado |
| 16 | Belén | jalbelen16@gmail.com | Verificado |
| 50 | San Sebastián de Palmitas | — | Pendiente |
| 60 | San Cristóbal | jalsancristobalmedellin@gmail.com | Verificado |
| 70 | Altavista | — | Pendiente |
| 80 | San Antonio de Prado | jalsanantoniodeprado@gmail.com | Verificado |
| 90 | Santa Elena | jalcomuna90@gmail.com | Verificado |

Fuente de los canales verificados: I. U. Colegio Mayor de Antioquia, sección "Direcciones Juntas Administradoras Locales (JAL)" de su página de Planeación del Desarrollo Local y Presupuesto Participativo. Sedes y horarios en cada ficha.

## Diccionario de datos de `jal_medellin.csv`

| Columna | Descripción |
|---|---|
| `codigo` | Código territorial oficial (01–16 comunas; 50, 60, 70, 80, 90 corregimientos) |
| `tipo` | Comuna o Corregimiento |
| `territorio` | Nombre del territorio |
| `nombre_jal`, `nombre_jal_estado` | Nombre de la JAL y si se leyó en una fuente (Verificado) o se dedujo (Inferencia) |
| `poblacion_2025`, `porcentaje_distrito` | Informe de gestión 2025, Tabla 1 |
| `division_interna`, `division_estado` | Barrios o veredas y estado |
| `ediles`, `ediles_estado` | 7, por inferencia (147 ediles / 21 JAL) |
| `canal_publicado`, `canal_estado`, `tipo_de_canal` | Correo publicado, estado y si es de dominio institucional o cuenta gratuita genérica |
| `sede`, `horario` | Según la fuente |
| `pdl`, `pdl_url` | Plan de Desarrollo Local publicado |
| `presencia_digital` | Web o redes verificadas |
| `indice_contactabilidad` | 0–100, ver [Diagnóstico comparativo](../04_DIAGNOSTICOS/DIAGNOSTICO_COMPARATIVO.md#2-índice-de-contactabilidad-documental) |
| `usa_gestor_jal` | si/no |
| `fecha_consulta` | Fecha de la consulta documental |
