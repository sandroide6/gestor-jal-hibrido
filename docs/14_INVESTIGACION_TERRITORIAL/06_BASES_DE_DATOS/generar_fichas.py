"""Genera las 21 fichas de JAL, la base territorial y el directorio a partir de un solo conjunto de datos.
Uso: python3 generar_fichas.py (desde cualquier carpeta)."""
import csv, os, re, unicodedata

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FECHA = '19-11-2026'

S = {  # fuentes
 'COLMAYOR': ('I. U. Colegio Mayor de Antioquia, "Planeación del desarrollo local y presupuesto participativo", sección Direcciones JAL', 'https://www.colmayor.edu.co/institucional/planeacion-institucional/planeacion-del-desarrollo-local-y-presupuesto-participativo/'),
 'IG2025': ('Alcaldía de Medellín, Informe de gestión 2025, Tabla 1 (población 2025, fuente DANE–Medellín, contrato 4600101134 de 2024)', 'https://www.medellin.gov.co/es/wp-content/uploads/2025/11/InfoGestionRdC-2025P-Consolidado-14112025.pdf'),
 'AIN': ('Alcaldía de Medellín, Análisis de Impacto Normativo JAL, Acuerdo 061 de 2026 (agosto de 2026)', 'https://www.medellin.gov.co/es/wp-content/uploads/2026/08/ANALISIS-DE-IMPACTO-NORMATIVO-JAL.pdf'),
 'DEC61': ('Alcaldía de Medellín, Proyecto de decreto reglamentario del Acuerdo 61, versión 3 (septiembre de 2026)', 'https://www.medellin.gov.co/es/wp-content/uploads/2026/09/Dec-Reglam-Acuerdo-61-Version-3-002.pdf'),
 'GEOJAL': ('Alcaldía de Medellín, "Las JAL ahora cuentan con GeoJAL" (14-06-2026)', 'https://www.medellin.gov.co/es/sala-de-prensa/noticias/las-juntas-administradoras-locales-ahora-cuentan-con-geojal-una-herramienta-digital-para-fortalecer-su-gestion/'),
 'BANCOPDL': ('Alcaldía de Medellín, Banco de documentos: Planes de Desarrollo Local', 'https://www.medellin.gov.co/es/centro-documental/planes-de-desarrollo-locales-de-comunas-y-corregimientos-de-medellin/'),
 'CRONOPDL': ('Alcaldía de Medellín, Cronograma y diagnósticos PDL 2028-2039', 'https://www.medellin.gov.co/es/wp-content/uploads/2025/10/cronograma_y_diagnosticos_PDL_web_V09-25.pdf'),
}

def pdl(n, suf=''):
    return f'https://www.medellin.gov.co/es/wp-content/uploads/2024/07/PDL_C{n}{suf}.pdf'

J = [
 dict(cod='01', tipo='Comuna', terr='Popular', jal='Junta Administradora Local Comuna 1 – Popular', jal_m='Inferencia', pob=146474, pct='5,56',
      div='12 barrios (Decreto 346 de 2000)', div_m='Verificado', div_src='https://medellin.gov.co/giscatalogacion/srv/api/records/b548c416-7e47-4ecf-8d62-4c451475eefa',
      correo='nuestrajal1@gmail.com', correo_m='Verificado', sede='Casa de Justicia Santo Domingo Savio, Carrera 32 # 101-145', horario='Martes 2:00–4:30 p. m.; viernes 10:00 a. m.–1:00 p. m.',
      pdl='Versión 2015 publicada (no abierta); horizonte 2027 por el Acuerdo 28 de 2017 [Inferencia]', pdl_url='', digital='No identificada',
      otros='La Rendición de Cuentas 2025 de la comuna menciona "asistencia técnica a la Junta Administradora Local" sin detalle de herramientas [Verificado: https://www.medellin.gov.co/es/wp-content/uploads/2025/10/Comuna-1.pdf].'),
 dict(cod='02', tipo='Comuna', terr='Santa Cruz', jal='Junta Administradora Local Comuna 2 – Santa Cruz', jal_m='Inferencia', pob=121265, pct='4,60',
      div='11 barrios', div_m='Verificado', div_src='https://www.medellin.gov.co/irj/go/km/docs/pccdesign/medellin/Temas/PlaneacionMunicipal/Publicaciones/Shared%20Content/Documentos/2021/Comuna%202%20Santa%20Cruz-Ficha%20Informativa.pdf',
      correo='jalcomunados@gmail.com', correo_m='Verificado', sede='Sede 1: Casa de la Justicia Villa del Socorro, Calle 104B N° 48-60. Sede 2: Centro de Desarrollo Social Santa Cruz, Carrera 51A # 100A-55', horario='Martes, miércoles y viernes, 9:00 a. m.–12:00 m.',
      pdl='Versión 2015 publicada (no abierta)', pdl_url='', digital='No identificada', otros=''),
 dict(cod='03', tipo='Comuna', terr='Manrique', jal='Junta Administradora Local Comuna 3, Manrique', jal_m='Verificado', pob=177789, pct='6,75',
      div='15 barrios', div_m='Verificado', div_src=pdl(3),
      correo='jalcomuna32024@gmail.com', correo_m='Verificado', sede='Cra 43 N° 66E-03, Manrique Oriental', horario='Lunes, martes, miércoles y viernes 11:00 a. m.–4:00 p. m.; jueves 8:00 a. m.–2:00 p. m.',
      pdl='Actualización 2019 (Edición 1), visión 2027', pdl_url=pdl(3), digital='No identificada',
      otros='La fuente publica además un celular de contacto; no se transcribe porque no se confirmó que sea institucional. El "2024" del correo sugiere una cuenta creada para el periodo 2024-2027 [Inferencia].'),
 dict(cod='04', tipo='Comuna', terr='Aranjuez', jal='Junta Administradora Local Comuna 4, Aranjuez', jal_m='Verificado', pob=153519, pct='5,83',
      div='14 barrios listados en el catálogo GIS (puede excluir áreas institucionales)', div_m='Verificado', div_src='https://medellin.gov.co/giscatalogacion/srv/api/records/01090b67-61df-464e-ace7-677ac5b4e282',
      correo='jalcomunacuatroaranjuez@gmail.com', correo_m='Verificado', sede='Calle 81A N° 49A-59, junto a la plaza de Campo Valdés', horario='Lunes a viernes, 9:00 a. m.–4:00 p. m.',
      pdl='Actualización 2019 (Edición 1), visión 2027', pdl_url=pdl(4), digital='No identificada', otros=''),
 dict(cod='05', tipo='Comuna', terr='Castilla', jal='Junta Administradora Local Comuna 5, Castilla', jal_m='Verificado', pob=135664, pct='5,15',
      div='14 barrios legalizados', div_m='Verificado', div_src=pdl(5),
      correo='jalcomuna5med@gmail.com', correo_m='Verificado', sede='Carrera 65 # 100-123, Mascerca Castilla', horario='Martes a viernes, 1:00–5:00 p. m.',
      pdl='Actualización 2019, vigencia 2015-2027; aprobada por la JAL con la Resolución 030 del 6 de mayo de 2019', pdl_url=pdl(5), digital='No identificada', otros=''),
 dict(cod='06', tipo='Comuna', terr='Doce de Octubre', jal='Junta Administradora Local Comuna 6 – Doce de Octubre', jal_m='Inferencia', pob=192483, pct='7,31',
      div='12 barrios', div_m='Verificado', div_src='https://medellin.gov.co/giscatalogacion/srv/api/records/cd120e87-79ea-4549-8f0d-b64dbfc6a027',
      correo='jalcomuna6do@gmail.com', correo_m='Verificado', sede='Cra 80 N° 103A-240', horario='Martes, miércoles y jueves, 10:00 a. m.–5:00 p. m.',
      pdl='Solo "Plan Estratégico Comuna 6" en el banco de documentos (no abierto); vigencia pendiente', pdl_url='', digital='No identificada', otros=''),
 dict(cod='07', tipo='Comuna', terr='Robledo', jal='Junta Administradora Local Comuna 7 – Robledo', jal_m='Inferencia', pob=203600, pct='7,73',
      div='22 barrios listados en la ficha informativa (total oficial pendiente)', div_m='Verificado', div_src='https://www.medellin.gov.co/irj/go/km/docs/pccdesign/medellin/Temas/PlaneacionMunicipal/Publicaciones/Shared%20Content/Documentos/2021/Comuna%207%20Robledo-Ficha%20Informativa.pdf',
      correo='jal7robledo@medellin.gov.co (institucional) y jalcomuna7robledo@gmail.com', correo_m='Verificado', sede='Diagonal 85 N° 79-173, Casa de Justicia, 2.º piso', horario='Martes, miércoles y viernes, 10:00 a. m.–12:30 m.',
      pdl='Versión 2015 publicada (no abierta)', pdl_url='', digital='No identificada',
      otros='Es una de las dos JAL con buzón de dominio @medellin.gov.co publicado.'),
 dict(cod='08', tipo='Comuna', terr='Villa Hermosa', jal='Junta Administradora Local Comuna 8, Villa Hermosa', jal_m='Verificado', pob=163978, pct='6,22',
      div='18 barrios', div_m='Verificado', div_src=pdl(8),
      correo='jal8villahermosa@medellin.gov.co (institucional)', correo_m='Verificado', sede='CDS Los Mangos, Calle 57C N° 24-17', horario='No publicado',
      pdl='Actualización 2019, vigencia 2015-2027; aprobada con la Resolución 13 del 2 de mayo de 2019', pdl_url=pdl(8), digital='No identificada',
      otros='La fuente publica nombres y celulares personales de ediles; se omiten deliberadamente. Buzón de dominio @medellin.gov.co.'),
 dict(cod='09', tipo='Comuna', terr='Buenos Aires', jal='Junta Administradora Local Comuna 9, Buenos Aires', jal_m='Verificado', pob=168191, pct='6,38',
      div='17 barrios', div_m='Verificado', div_src='https://medellin.gov.co/es/wp-content/uploads/2024/07/PDL_C9.pdf',
      correo='edilescomuna9@hotmail.com', correo_m='Verificado', sede='Cra 36 N° 40A-12', horario='Auxiliares: lunes 4–6 p. m., martes 3–6 p. m., viernes 12 m–6 p. m.; ediles: lunes y miércoles a las 6 p. m.',
      pdl='Actualización 2019, vigencia 2016-2027', pdl_url='https://medellin.gov.co/es/wp-content/uploads/2024/07/PDL_C9.pdf', digital='No identificada',
      otros='La fuente menciona "auxiliares" con horario propio: indicio de personal de apoyo [Verificado el texto; quién lo financia: Pendiente].'),
 dict(cod='10', tipo='Comuna', terr='La Candelaria', jal='Junta Administradora Local Comuna 10, La Candelaria', jal_m='Inferencia', pob=83444, pct='3,17',
      div='Pendiente (un boletín del POT de 2025 nombra 12 barrios de origen de asistentes, sin total)', div_m='Pendiente', div_src='https://www.medellin.gov.co/es/wp-content/uploads/2025/10/Comuna10_LaCandelaria.pdf',
      correo='No encontrado', correo_m='Pendiente', sede='No encontrada', horario='No encontrado',
      pdl='Versión 2015 publicada (no abierta); sin actualización 2019 publicada', pdl_url='', digital='No identificada',
      otros='No aparece en el directorio de Colmayor. Ruta sugerida: orientación de la Secretaría de Participación Ciudadana (canal general del Distrito). Fuente por revisar: rendición de cuentas de PP 2026 de la comuna (https://www.medellin.gov.co/es/wp-content/uploads/2026/06/Rendicion-de-Cuentas-PP-Comuna-10-La-Candelaria-Centro-de-la-ciudad.pdf).'),
 dict(cod='11', tipo='Comuna', terr='Laureles-Estadio', jal='Junta Administradora Local Comuna 11, Laureles-Estadio', jal_m='Inferencia', pob=112842, pct='4,28',
      div='Pendiente', div_m='Pendiente', div_src='',
      correo='jal.laureles@gmail.com', correo_m='Verificado', sede='"Cra. 4 N° 72-52" según la fuente; la nomenclatura no corresponde a Laureles y podría ser un error de transcripción [Inferencia]', horario='Lunes 10 a. m.–12 m; jueves 2–4 p. m.',
      pdl='Versión 2015 publicada (no abierta); sin actualización 2019 publicada', pdl_url='', digital='Cuenta de Instagram @jal11med ("Jal Comuna Once Medellín") vista en un buscador; no se pudo abrir [Pendiente de verificación]',
      otros=''),
 dict(cod='12', tipo='Comuna', terr='La América', jal='Junta Administradora Local Comuna 12, La América', jal_m='Verificado', pob=95157, pct='3,61',
      div='Pendiente en la fuente consultada', div_m='Pendiente', div_src='',
      correo='medellinjalc12@gmail.com', correo_m='Verificado', sede='Carrera 94 N° 47B-30', horario='Martes y jueves, 8:00–10:30 a. m.',
      pdl='Actualización 2019, horizonte 2027', pdl_url=pdl(12), digital='Usa el Gestor JAL en producción (https://gestor-jal.pages.dev)',
      otros='JAL de origen del Gestor JAL. Acompañamiento técnico documentado en actas FO-FOCI-104 (septiembre y octubre de 2026).'),
 dict(cod='13', tipo='Comuna', terr='San Javier', jal='Junta Administradora Local de la Comuna 13, San Javier', jal_m='Verificado', pob=169837, pct='6,45',
      div='Pendiente', div_m='Pendiente', div_src='',
      correo='jalc13.2020@gmail.com', correo_m='Verificado', sede='Carrera 89 A No. 48E-01', horario='Lunes a viernes, 10 a. m.–12 m.',
      pdl='Actualización 2019, vigencia 2018-2027', pdl_url=pdl(13), digital='No identificada',
      otros='El "2020" del correo sugiere una cuenta del periodo 2020-2023; confirmar vigencia [Inferencia].'),
 dict(cod='14', tipo='Comuna', terr='El Poblado', jal='Junta Administradora Local Comuna 14, El Poblado', jal_m='Inferencia', pob=119626, pct='4,54',
      div='24 barrios según ficha de rendición de cuentas 2024-2025 (sin contrastar con la división oficial)', div_m='Verificado', div_src='https://www.medellin.gov.co/es/wp-content/uploads/2025/10/Comuna-14.pdf',
      correo='No verificado en esta revisión. Un estudio previo del proyecto (19-11-2026) reporta jalpobladomedellin@gmail.com a partir de los acuerdos locales de refrendación de PP 2025, documento que no se pudo abrir', correo_m='Pendiente', sede='No encontrada (los talleres de PP 2025 se hicieron en la Casa de Cultura El Poblado, que es lugar de reunión)', horario='No encontrado',
      pdl='Versión 2015 publicada (no abierta)', pdl_url='', digital='No identificada', otros='No aparece en el directorio de Colmayor.'),
 dict(cod='15', tipo='Comuna', terr='Guayabal', jal='Junta Administradora Local Comuna 15, Guayabal', jal_m='Verificado', pob=71333, pct='2,71',
      div='"Siete barrios y dos áreas institucionales" según el PDL, que nombra ocho (fuente inconsistente)', div_m='Verificado', div_src=pdl(15),
      correo='jalguayabal@gmail.com', correo_m='Verificado', sede='Cra. 52 # 9 sur-424, cuarto piso', horario='Lunes a viernes, 9–11:30 a. m.',
      pdl='Actualización 2019 "Construyendo a Futuro", visión 2027', pdl_url=pdl(15), digital='No identificada',
      otros='La presidencia de la JAL participó como ponente en el lanzamiento de GeoJAL (14-06-2026) [Verificado]: antecedente de apertura a herramientas digitales.'),
 dict(cod='16', tipo='Comuna', terr='Belén', jal='Junta Administradora Local (JAL) Comuna 16, Belén', jal_m='Verificado', pob=221797, pct='8,42',
      div='21 barrios legalizados', div_m='Verificado', div_src=pdl(16),
      correo='jalbelen16@gmail.com', correo_m='Verificado', sede='Cra. 77 N° 31-75 (coincide con el CDS Belén Parque [Inferencia])', horario='Lunes a viernes, 9 a. m.–12 m y 2–4 p. m.',
      pdl='Actualización 2019 "Construyendo ciudad", vigencia 2015-2027', pdl_url=pdl(16), digital='No identificada',
      otros='Comuna más poblada de Medellín en 2025.'),
 dict(cod='50', tipo='Corregimiento', terr='San Sebastián de Palmitas', jal='Junta Administradora Local Corregimiento 50 – San Sebastián de Palmitas', jal_m='Inferencia', pob=5924, pct='0,22',
      div='8 veredas o unidades nombradas en la rendición de cuentas 2025 (total oficial pendiente)', div_m='Inferencia', div_src='https://www.medellin.gov.co/es/wp-content/uploads/2025/10/Comuna-50.pdf',
      correo='No encontrado', correo_m='Pendiente', sede='No encontrada (existe una Casa de Gobierno del corregimiento; que la JAL funcione allí es Inferencia)', horario='No encontrado',
      pdl='No figura entre los actualizados en 2019; se presume vigente el de 2015 hasta 2027 [Inferencia]', pdl_url='', digital='No identificada',
      otros='Área de 5.779,37 ha; comunicación interna en buena parte por caminos de herradura; cable aéreo con tres estaciones [Verificado: https://www.medellin.gov.co/es/corregimientos/gerencia/san-sebastian-de-palmitas/]. Mayor déficit habitacional de los corregimientos y 14,21 % de desempleo en 2024 [Verificado: Informe de gestión 2025].'),
 dict(cod='60', tipo='Corregimiento', terr='San Cristóbal', jal='JAL San Cristóbal (nombre en la fuente)', jal_m='Verificado', pob=123753, pct='4,70',
      div='Veredas nombradas sin total oficial', div_m='Pendiente', div_src='https://www.medellin.gov.co/es/corregimientos/gerencia/san-cristobal/',
      correo='jalsancristobalmedellin@gmail.com', correo_m='Verificado', sede='Calle 62 N. 129-09, primer piso del CEDEZO', horario='"Relativo entre semana, según horarios de sesiones"',
      pdl='No figura entre los actualizados en 2019; se presume vigente el de 2015 hasta 2027 [Inferencia]', pdl_url='', digital='No identificada',
      otros='49,5 km², 97 % rural [Verificado, Gerencia de Corregimientos]. Corregimiento más poblado.'),
 dict(cod='70', tipo='Corregimiento', terr='Altavista', jal='Junta Administradora Local del Corregimiento 70 – Altavista', jal_m='Verificado', pob=41440, pct='1,57',
      div='8 veredas', div_m='Verificado', div_src='https://medellin.gov.co/es/wp-content/uploads/2024/07/PDL_C70-2.pdf',
      correo='No encontrado', correo_m='Pendiente', sede='No encontrada (existe una Casa de Gobierno de Altavista)', horario='No encontrado',
      pdl='Actualización 2019 "Incidiendo entre desafíos para la inclusión con dignidad", horizonte 2027', pdl_url='https://medellin.gov.co/es/wp-content/uploads/2024/07/PDL_C70-2.pdf', digital='No identificada',
      otros='Sin comunicación vial entre sus cuatro sectores principales; cada sector tiene una sola vía de acceso [Verificado, PDL]. El tarjetón de PP 2023 incluía un proyecto de fortalecimiento de la JAL [Verificado: https://www.medellin.gov.co/es/wp-content/uploads/2023/09/tarjeton-pedagogico-C70.pdf].'),
 dict(cod='80', tipo='Corregimiento', terr='San Antonio de Prado', jal='Junta Administradora Local Corregimiento de San Antonio de Prado', jal_m='Verificado', pob=101563, pct='3,86',
      div='8 veredas más la cabecera', div_m='Verificado', div_src='https://medellin.gov.co/es/wp-content/uploads/2024/07/PDL_C80-2.pdf',
      correo='jalsanantoniodeprado@gmail.com', correo_m='Verificado', sede='CDS San Antonio de Prado Central, Carrera 79 N° 40 Sur-40 (Parque Principal)', horario='Lunes a viernes, 9:00–12:00 y 14:00–17:00',
      pdl='Actualización 2019, visión 2027', pdl_url='https://medellin.gov.co/es/wp-content/uploads/2024/07/PDL_C80-2.pdf', digital='No identificada',
      otros='Línea estratégica de Ruralidad en el PDL [Verificado].'),
 dict(cod='90', tipo='Corregimiento', terr='Santa Elena', jal='Junta Administradora Local Corregimiento de Santa Elena', jal_m='Verificado', pob=24891, pct='0,94',
      div='11 veredas (Decreto 346 de 2000)', div_m='Verificado', div_src='https://medellin.gov.co/es/wp-content/uploads/2024/07/PDL_C90-1.pdf',
      correo='jalcomuna90@gmail.com', correo_m='Verificado', sede='Casa de Gobierno, Km 15 + 700 Vía Aeropuerto', horario='Martes, 14:00–16:00',
      pdl='Actualización 2019, estructura 2019-2027', pdl_url='https://medellin.gov.co/es/wp-content/uploads/2024/07/PDL_C90-1.pdf', digital='No identificada',
      otros='IMCV 2024 de 35,65 (el más bajo de los citados) y 14,35 % de desempleo [Verificado: Informe de gestión 2025]. 7.412,83 ha, a 17 km del centro.'),
]

def dominio(c):
    if '@medellin.gov.co' in c: return 'institucional (@medellin.gov.co)'
    if '@gmail.com' in c or '@hotmail.com' in c: return 'cuenta gratuita genérica'
    return 'no publicado'

def icd(j):
    """Índice de contactabilidad documental 0-100: qué tan fácil es iniciar un acercamiento con la información pública. No mide madurez digital."""
    s = 0
    if j['correo_m']=='Verificado': s += 35
    if 'medellin.gov.co' in j['correo']: s += 10
    if j['sede'] and not j['sede'].startswith('No encontrada'): s += 25
    if j['horario'] and not j['horario'].startswith('No'): s += 15
    if j['pdl_url']: s += 15
    return s

def fmt(n): return f'{n:,}'.replace(',', '.')

def compat(j):
    if j['cod']=='12': return ('Alta — verificada', 'Usa el Gestor JAL en producción.')
    pts=[]
    lvl='Por determinar en campo'
    if j['correo_m']!='Verificado':
        return (lvl, 'No hay un canal publicado verificado; primero establecer contacto por la ruta distrital.')
    if j['tipo']=='Corregimiento':
        pts.append('el modo sin conexión puede ser especialmente útil por la ruralidad [Hipótesis]')
    if 'medellin.gov.co' in j['correo']:
        pts.append('ya tiene buzón institucional, lo que facilita cuentas institucionales [Inferencia]')
    if j['horario'] and ('Lunes a viernes' in j['horario']):
        pts.append('atención diaria publicada, compatible con una sede que emite documentos con frecuencia [Hipótesis]')
    txt = 'Hipótesis favorable a confirmar con el diagnóstico: ' + ('; '.join(pts) if pts else 'canal y sede publicados permiten iniciar el diagnóstico') + '.'
    return ('Media-alta (hipótesis)', txt)

def slug(s):
    s = unicodedata.normalize('NFD', s).encode('ascii','ignore').decode()
    return re.sub(r'[^A-Za-z0-9]+','_',s).strip('_').upper()

os.makedirs(f'{BASE}/06_BASES_DE_DATOS', exist_ok=True)
os.makedirs(f'{BASE}/03_CARACTERIZACION_JAL', exist_ok=True)

# --- CSV territorial
with open(f'{BASE}/06_BASES_DE_DATOS/jal_medellin.csv','w',newline='',encoding='utf-8') as f:
    w=csv.writer(f)
    w.writerow(['codigo','tipo','territorio','nombre_jal','nombre_jal_estado','poblacion_2025','porcentaje_distrito','division_interna','division_estado','ediles','ediles_estado','canal_publicado','canal_estado','tipo_de_canal','sede','horario','pdl','pdl_url','presencia_digital','indice_contactabilidad','usa_gestor_jal','fecha_consulta'])
    for j in J:
        w.writerow([j['cod'],j['tipo'],j['terr'],j['jal'],j['jal_m'],j['pob'],j['pct'],j['div'],j['div_m'],7,'Inferencia (147 ediles / 21 JAL)',j['correo'],j['correo_m'],dominio(j['correo']),j['sede'],j['horario'],j['pdl'],j['pdl_url'],j['digital'],icd(j),'si' if j['cod']=='12' else 'no',FECHA])

# --- directorio CSV
with open(f'{BASE}/06_BASES_DE_DATOS/directorio_institucional.csv','w',newline='',encoding='utf-8') as f:
    w=csv.writer(f)
    w.writerow(['entidad','dependencia_o_jal','tipo','canal','direccion','horario','estado','fuente','fecha_consulta','nota'])
    for j in J:
        w.writerow([j['jal'],f"{j['tipo']} {j['cod']} {j['terr']}",'JAL',j['correo'],j['sede'],j['horario'],j['correo_m'],S['COLMAYOR'][1] if j['correo_m']=='Verificado' else '',FECHA,'Confirmar con la JAL quién administra el buzón antes de enviar información de trabajo'])
    w.writerow(['Alcaldía de Medellín','Secretaría de Participación Ciudadana','Dependencia distrital','Canal general del Distrito (ver portal)','Centro Administrativo Distrital, Calle 44 N.° 52-165','','Verificado (dirección en el formato FO-FOCI-104)','https://www.medellin.gov.co/es/secretaria-participacion-ciudadana/',FECHA,'Interlocutor institucional propuesto para la adopción en las 21 JAL'])
    w.writerow(['Alcaldía de Medellín','Subsecretaría de Organización Social','Dependencia distrital','—','Centro Administrativo Distrital','','Verificado en actas FO-FOCI-104','https://www.medellin.gov.co/es/secretaria-participacion-ciudadana/subsecretaria-de-organizaciones-sociales/',FECHA,'Asigna el acompañamiento técnico a la JAL Comuna 12'])
    w.writerow(['Alcaldía de Medellín','Departamento Administrativo de Planeación (GeoJAL, MEData, GeoMedellín)','Dependencia distrital','—','Centro Administrativo Distrital','','Verificado (nota GeoJAL 14-06-2026)',S['GEOJAL'][1],FECHA,'Apoyo técnico de GeoJAL; datos abiertos'])
    w.writerow(['Alcaldía de Medellín','Línea Única de Atención a la Ciudadanía','Canal general','604 444 41 44','','','Verificado (pie del formato FO-FOCI-104)','',FECHA,'Línea institucional general, no de una persona'])
    w.writerow(['I. U. Pascual Bravo','Contrato interadministrativo 4600108028 de 2026','Institución universitaria','—','','','Verificado en actas',''  ,FECHA,'Marco contractual del acompañamiento a las JAL'])
    w.writerow(['I. U. Colegio Mayor de Antioquia','Planeación del desarrollo local y PP','Institución universitaria','—','','','Verificado',S['COLMAYOR'][1],FECHA,'Publica el directorio de JAL'])

# --- plantilla matriz de necesidades
with open(f'{BASE}/06_BASES_DE_DATOS/plantilla_matriz_necesidades.csv','w',newline='',encoding='utf-8') as f:
    csv.writer(f).writerow(['id','codigo_jal','necesidad','categoria','fuente_instrumento','fecha','cargo_informante','frecuencia_1a5','impacto_1a5','riesgo_1a5','esfuerzo_inverso_1a5','disposicion_1a5','puntaje','respuesta_gestor_jal','tipo_respuesta','responsable','estado'])

# --- fichas
for j in J:
    cmp_lvl, cmp_txt = compat(j)
    is12 = j['cod']=='12'
    procesos = ('Emisión de certificados de residencia, de liderazgo, cartas de labor social, citaciones a sesiones y comunicados con radicado consecutivo, firma de edil y revisión, según los cinco tipos configurados en el Gestor JAL [Verificado en el código]. Detalle en [Procesos y casos de uso](../../02_REQUISITOS/PROCESOS_HISTORIAS_Y_CASOS_DE_USO.md).' if is12 else
                'Funciones legales comunes a toda JAL: acuerdos locales, distribución de partidas, conceptos, plan de inversiones y participación en la ruta de Planeación Local y Presupuesto Participativo (Ley 136 de 1994 art. 131; Decreto 0473 de 2024) [Verificado normativo]. Trámites documentales concretos (certificados, constancias, citaciones), volumen y responsables: [Pendiente: I-03 e I-02].')
    gestion = ('Documentos en Word y PDF guardados en la base y en Google Drive de la JAL, con auditoría y respaldo diario cifrado [Verificado]. Antes del Gestor JAL: plantillas Word copiadas a mano, sin radicado consecutivo ni registro de emisión [Verificado en la documentación del proyecto].' if is12 else
               '[Pendiente: I-03 §5 e I-04]. No hay información pública sobre cómo esta JAL numera, firma o archiva sus documentos.')
    herr = ['GeoJAL, visor de la Secretaría de Participación Ciudadana y el DAP para datos territoriales e insumos de Presupuesto Participativo, disponible para todas las JAL desde el 14-06-2026 [Verificado; uso efectivo por esta JAL: Pendiente]',
            f"Correo: {dominio(j['correo'])}"]
    if is12: herr.insert(0,'Gestor JAL 2.1.0 en producción [Verificado]')
    barreras = ['Atención presencial en franjas cortas, lo que limita los tiempos de capacitación [Hipótesis basada en el horario publicado]' if j['horario'] and j['horario'] not in ('No publicado','No encontrado') else 'Sin horario publicado: el primer contacto depende de la ruta distrital [Verificado]',
                'Rotación de ediles por periodo (2024-2027) y posible dependencia de una sola persona para la gestión documental [Hipótesis]',
                'Correo en cuenta gratuita genérica: dificulta la continuidad institucional de las cuentas [Inferencia]' if dominio(j['correo'])=='cuenta gratuita genérica' else None,
                'Ruralidad y acceso vial limitado; conectividad rural sin datos desagregados [Inferencia a partir de fuentes territoriales]' if j['tipo']=='Corregimiento' else None,
                'Competencias digitales de ediles y apoyo sin caracterizar [Pendiente: I-01]']
    barreras=[b for b in barreras if b]
    oportunidades = (['Medir la línea base que no existe (tiempos, volumen) para cuantificar beneficios', 'Imprimir el radicado en los certificados (hallazgo H-1)', 'Servir como JAL par para acompañar a otras en el piloto'] if is12 else
                     ['Radicado consecutivo automático y registro de quién emite cada documento [Hipótesis: depende de que hoy no lo tenga]',
                      'Plantillas oficiales únicas para certificados y citaciones [Hipótesis]',
                      'Búsqueda y recuperación de documentos emitidos [Hipótesis]',
                      'Reportes de documentos emitidos para la rendición de cuentas [Hipótesis]'])
    nec = ('Necesidades documentadas en la Comuna 12: diagnóstico y requerimientos de septiembre y octubre de 2026 (rendimiento, configuración, seguridad, pendientes P1 a P8) [Verificado en actas].' if is12 else
           'A nivel distrital, el Análisis de Impacto Normativo del Acuerdo 061 de 2026 describe un "retraso físico y operativo crítico en las sedes" y prevé conectividad, dotación tecnológica y plataformas de gestión documental para las 21 JAL [Verificado, sin desagregar por JAL]. Necesidades propias de esta JAL: [Pendiente: I-01, I-02, I-06].')
    fuentes = [S['IG2025'], S['AIN'], S['DEC61'], S['GEOJAL'], S['BANCOPDL']]
    if j['correo_m']=='Verificado': fuentes.insert(0,S['COLMAYOR'])
    extra_urls = list(dict.fromkeys(u for u in [j['pdl_url'], j['div_src']] if u))
    nombre_file = f"{j['cod']}_{slug(j['terr'])}.md"
    j['file']=nombre_file
    L=[]
    L.append(f"# Ficha {j['cod']} · {j['tipo']} {j['terr']}\n")
    L.append(f"**Fecha de consulta:** {FECHA} · **Estado de la ficha:** documental (sin datos de campo) · **Convenciones:** [Verificado] [Inferencia] [Hipótesis] [Pendiente], ver [metodología](../02_INVESTIGACION/METODOLOGIA_DE_INVESTIGACION.md#4-clasificación-de-la-información).\n")
    L.append("## 1. Identificación institucional\n")
    L.append("| Campo | Dato | Estado |\n|---|---|---|")
    L.append(f"| Código territorial | {j['cod']} | [Verificado] |")
    L.append(f"| Tipo | {j['tipo']} | [Verificado] |")
    L.append(f"| Nombre de la JAL | {j['jal']} | [{j['jal_m']}] |")
    L.append(f"| Naturaleza | Corporación pública de elección popular que integra la administración distrital (Const. art. 318; Ley 136 de 1994) | [Verificado normativo] |")
    L.append(f"| Periodo vigente | 2024-2027 | [Inferencia: elecciones de autoridades locales de 2023] |\n")
    L.append("## 2. Caracterización territorial\n")
    L.append("| Campo | Dato | Estado |\n|---|---|---|")
    L.append(f"| Población 2025 | {fmt(j['pob'])} habitantes ({j['pct']} % del Distrito) | [Verificado] |")
    L.append(f"| División interna | {j['div']} | [{j['div_m']}] |")
    L.append(f"| Plan de Desarrollo Local | {j['pdl']} | [Verificado salvo lo marcado] |")
    if j['otros']: L.append(f"| Otros datos | {j['otros']} | Ver marca en el texto |")
    L.append("")
    L.append("## 3. Directorio institucional y canales oficiales\n")
    L.append("| Campo | Dato | Estado |\n|---|---|---|")
    L.append(f"| Canal publicado | {j['correo']} | [{j['correo_m']}] |")
    L.append(f"| Tipo de canal | {dominio(j['correo'])} | [Inferencia] |")
    L.append(f"| Horario de atención | {j['horario']} | [{'Verificado' if j['correo_m']=='Verificado' and not j['horario'].startswith('No') else 'Pendiente'}] |")
    L.append("| Quién administra el canal | — | [Pendiente: confirmar antes de enviar información] |\n")
    L.append("## 4. Ubicación de la sede\n")
    L.append(f"{j['sede']} [{'Verificado' if not j['sede'].startswith('No encontrada') else 'Pendiente'}]\n")
    L.append("## 5. Estructura organizacional\n")
    L.append("- Ediles: 7 [Inferencia: 147 ediles en 21 JAL según el AIN de 2026; la Ley 136 de 1994, art. 119, permite de 3 a 9 y el Concejo fija el número].")
    L.append("- Mesa directiva, comisiones y personal de apoyo: [Pendiente: I-03 §1 y §3]." + (" Roles en el Gestor JAL: administrador, edil y auxiliar [Verificado]." if is12 else ""))
    L.append("")
    L.append("## 6. Procesos administrativos\n")
    L.append(procesos+"\n")
    L.append("## 7. Gestión documental\n")
    L.append(gestion+"\n")
    L.append("## 8. Herramientas tecnológicas existentes\n")
    L += [f"- {h}" for h in herr]
    L.append("")
    L.append("## 9. Presencia digital\n")
    L.append(f"{j['digital']} [{'Verificado' if is12 else 'Pendiente'}]\n")
    L.append("## 10. Necesidades identificadas\n")
    L.append(nec+"\n")
    L.append("## 11. Posibles oportunidades de automatización\n")
    L += [f"- {o}" for o in oportunidades]
    L.append("")
    L.append("## 12. Barreras de adopción tecnológica\n")
    L += [f"- {b}" for b in barreras]
    L.append("")
    L.append("## 13. Compatibilidad potencial con el Gestor JAL\n")
    L.append(f"**{cmp_lvl}.** {cmp_txt}\n")
    L.append(f"Índice de contactabilidad documental: **{icd(j)}/100** (mide solo qué tan completa es la información pública para iniciar el acercamiento; no mide madurez digital). Cálculo en [Diagnóstico comparativo](../04_DIAGNOSTICOS/DIAGNOSTICO_COMPARATIVO.md#2-índice-de-contactabilidad-documental).\n")
    L.append("## 14. Información pendiente de recopilación en campo\n")
    L.append("Número real de ediles y mesa directiva; interlocutor; trámites y volumen mensual; quién firma y numera; archivo y respaldo; equipos y conectividad (I-08); competencias digitales (I-01); uso de GeoJAL; tratamiento de datos de ciudadanos; disposición a participar.\n")
    L.append("## 15. Fuentes consultadas\n")
    for t,u in fuentes: L.append(f"- {t}. {u} (consulta: {FECHA})")
    for u in extra_urls: L.append(f"- {u} (consulta: {FECHA})")
    if is12: L.append("- Actas de acompañamiento técnico `AcC12_220926_DiagnosticoReqJAL` y `AcC12_251026_DiagReq` (formato FO-FOCI-104 v2), Drive del proyecto.")
    with open(f'{BASE}/03_CARACTERIZACION_JAL/{nombre_file}','w',encoding='utf-8') as f: f.write('\n'.join(L)+'\n')

# índice de fichas
L=["# Caracterización de las 21 JAL\n",
   f"Una ficha por JAL, construida con fuentes públicas consultadas el {FECHA}. Ninguna incluye datos de campo: los campos de procesos, gestión documental, infraestructura y necesidades propias quedan **[Pendiente]** hasta aplicar los [instrumentos](../05_INSTRUMENTOS/). Los datos estructurados de todas las fichas están en [`06_BASES_DE_DATOS/jal_medellin.csv`](../06_BASES_DE_DATOS/jal_medellin.csv), generados con las fichas desde [`06_BASES_DE_DATOS/generar_fichas.py`](../06_BASES_DE_DATOS/generar_fichas.py). Ese script es la única fuente de verdad: si cambia un dato, se corrige allí y se ejecuta `python3 generar_fichas.py`.\n",
   "No se incluyen nombres, teléfonos ni correos personales de ediles, aunque algunas fuentes los publiquen.\n",
   "| Código | Territorio | Población 2025 | Canal publicado | Sede publicada | Contactabilidad | Ficha |","|---|---|---|---|---|---|---|"]
for j in J:
    L.append(f"| {j['cod']} | {j['tipo']} {j['terr']} | {fmt(j['pob'])} | {'Sí' if j['correo_m']=='Verificado' else 'No'} | {'Sí' if not j['sede'].startswith('No encontrada') else 'No'} | {icd(j)} | [{j['file']}]({j['file']}) |")
tot=sum(j['pob'] for j in J)
L.append(f"\n**Total de población de los 21 territorios (2025):** {fmt(tot)} habitantes.")
with open(f'{BASE}/03_CARACTERIZACION_JAL/README.md','w',encoding='utf-8') as f: f.write('\n'.join(L)+'\n')

# stats
canal=sum(1 for j in J if j['correo_m']=='Verificado'); inst=sum(1 for j in J if 'medellin.gov.co' in j['correo'])
sede=sum(1 for j in J if not j['sede'].startswith('No encontrada')); pdlact=sum(1 for j in J if j['pdl_url'])
print('canal',canal,'inst',inst,'sede',sede,'pdl19',pdlact,'pob',tot)
for j in sorted(J,key=lambda x:-icd(x)): print(j['cod'],j['terr'],icd(j),j['pob'])
