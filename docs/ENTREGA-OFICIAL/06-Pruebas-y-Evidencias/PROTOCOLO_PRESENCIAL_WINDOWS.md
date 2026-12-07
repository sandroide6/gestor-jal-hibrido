# Protocolo de prueba presencial en Windows

**Fecha:** 30-11-2026 · **Estado del instalador:** REQUIERE PRUEBA PRESENCIAL.

**Por qué existe:** el instalador de Windows (`deploy/windows-local/`) se armó y se probó **solo en Linux y en la CI**. Nadie ha dejado evidencia de su ejecución en un Windows real (ver `INFORME_DEL_PROTOTIPO.md` y la carpeta compartida `auditoria-instalador-local-2026-11-27/PENDIENTES_INSTALADOR_LOCAL.md`; la adenda de ese archivo menciona una prueba verbal, sin evidencia). Este protocolo sirve para **obtener esa evidencia**. Hasta completarlo con resultado aceptado, **no se declara compatibilidad con Windows**.

---

## 1. Antes de empezar

### Equipos

Lo ideal son **dos** equipos. Llene una ficha por equipo.

| Dato | Equipo 1 | Equipo 2 |
|---|---|---|
| Marca y modelo | ____ | ____ |
| Edición de Windows (10/11, Home/Pro) | ____ | ____ |
| Versión y compilación (Configuración › Sistema › Información) | ____ | ____ |
| Tipo de usuario de Windows (estándar / administrador) | ____ | ____ |
| ¿Nombre de usuario con tilde o ñ? (sí/no) | ____ | ____ |
| Espacio libre en disco | ____ | ____ |
| Antivirus instalado | ____ | ____ |
| ¿Tuvo antes Node o PostgreSQL? (sí/no) | ____ | ____ |

### Materiales

- [ ] Memoria USB con `GestorJAL-Instalador.exe` y su huella SHA-256 publicada.
- [ ] En la misma memoria: `LibreOffice_<versión>_Win_x86-64.msi`.
- [ ] Una segunda memoria USB vacía (para la copia cifrada).
- [ ] Un segundo equipo en la misma red (para el caso 4.4).
- [ ] Celular o cámara para fotos.
- [ ] Impresora conectada.
- [ ] Datos ficticios: persona **Ana Prueba Ficticia**, C.C. **0000000**, dirección **Calle 0 # 0-00 (prueba)**, teléfono **0000000000**.
- [ ] Este formato impreso y el [Formato de registro de resultados](FORMATO_REGISTRO_DE_RESULTADOS.md).

### Reglas

1. **Nunca** use datos reales de personas.
2. **Nunca** conecte este Gestor de prueba con la producción, salvo el caso 11 con un Gestor de nube **de prueba**.
3. Guarde en cada caso la evidencia pedida, con el nombre `W<equipo>-C<caso>-<n>` (por ejemplo `W1-C03-2.jpg`).
4. Al terminar cada equipo, copie la carpeta `%LOCALAPPDATA%\GestorJAL\registros` a la memoria de evidencias.
5. Si un caso falla, anote el mensaje exacto, tome foto y siga con el siguiente si se puede.

**Resultado:** marque ☐ Pasa ☐ Falla ☐ No aplica, y escriba lo observado.

---

## 2. Casos

### Caso 1. Instalación limpia (sin internet)

| Paso | Acción |
|---|---|
| 1 | Desconecte el internet del equipo |
| 2 | Copie la memoria al Escritorio (los dos archivos juntos) |
| 3 | En PowerShell: `Get-FileHash .\GestorJAL-Instalador.exe`. Compare con la huella publicada |
| 4 | Haga doble clic en el instalador |
| 5 | Si sale «Windows protegió su PC»: **Más información** › **Ejecutar de todas formas** |
| 6 | Deje marcado **LibreOffice (PDF con el diseño oficial)** |
| 7 | Termine el asistente |

**Resultado esperado:** la huella coincide; no pide permisos de administrador; aparece el acceso **Gestor JAL** en el Escritorio y la carpeta **Gestor JAL** en el menú Inicio (Gestor JAL, Centro de control, Apagar, Instalar LibreOffice, Carpeta de datos y respaldos, Desinstalar); no sale el aviso «LibreOffice no quedó instalado».

**Evidencia:** foto de la huella; foto del aviso de SmartScreen; foto del asistente al terminar; foto del menú Inicio.

| Resultado obtenido | ☐ Pasa ☐ Falla ☐ No aplica |
|---|---|
| Observaciones | ____ |

### Caso 2. Primer inicio

| Paso | Acción |
|---|---|
| 1 | Espere a que se abra el navegador en `http://localhost:3001` |
| 2 | Espere hasta 2 minutos (se crea la base) |
| 3 | Lea el correo y la clave del administrador que aparecen |
| 4 | Abra `%LOCALAPPDATA%\GestorJAL\PRIMER-INGRESO.txt` |

**Resultado esperado:** se abre el Gestor; la clave mostrada es igual a la del archivo; no queda una ventana negra abierta.

**Evidencia:** captura de la página de bienvenida (tape la clave en la foto); tiempo que tardó: ____ min.

| Resultado obtenido | ☐ Pasa ☐ Falla ☐ No aplica |
|---|---|
| Observaciones | ____ |

### Caso 3. Autenticación

| Paso | Acción |
|---|---|
| 1 | Entre con el correo y la clave inicial |
| 2 | Acepte la política de privacidad |
| 3 | En **Elige tu propia contraseña**, cambie la clave (10+ caracteres) |
| 4 | Cierre sesión (su nombre › **Cerrar sesión**) |
| 5 | Entre con una clave equivocada |
| 6 | Entre con la clave nueva |
| 7 | Revise que **no** aparezca el botón de Google |

**Resultado esperado:** paso 5 muestra «Correo o contraseña incorrectos»; paso 6 entra; no hay botón de Google.

**Evidencia:** captura del paso 5 y del Inicio tras el paso 6.

| Resultado obtenido | ☐ Pasa ☐ Falla ☐ No aplica |
|---|---|
| Observaciones | ____ |

### Caso 4. Generación documental

| Paso | Acción |
|---|---|
| 1 | Suba una firma de prueba (imagen PNG o JPG ficticia) en **Mi perfil y firma** |
| 2 | **Crear documento** › **Certificado de Residencia** con los datos de Ana Prueba Ficticia |
| 3 | **Revisar antes de crear** › **Sí, crear el documento** |
| 4 | Anote el radicado: ____ |
| 5 | **Descargar PDF (para imprimir)** y **Descargar Word (para editar)** |
| 6 | Revise el tamaño del PDF (clic derecho › Propiedades) |
| 7 | Abra el Word en Word o LibreOffice Writer |
| 8 | Repita con cada tipo que aparezca en **Crear documento** (una instalación nueva trae los tipos sembrados; en producción se usan Certificado de Residencia, Carta Labor Social, Citación a Sesión y Comunicado Oficial) |

**Resultado esperado:** radicado con formato `AAAA-CÓDIGO-SAL-000001`; PDF **con escudo y diseño** (más de 100 KB); Word abre sin error; ninguna variable `{…}` queda sin llenar.

**Evidencia:** los PDF y Word generados; captura de la pantalla «Documento creado y guardado».

| Resultado obtenido | ☐ Pasa ☐ Falla ☐ No aplica |
|---|---|
| Observaciones | ____ |

#### 4.4 Desde otro equipo de la red

| Paso | Acción |
|---|---|
| 1 | Abra el **Centro de control** y anote la dirección de red (`http://192.168.x.x:3001`) |
| 2 | En el segundo equipo, abra esa dirección |
| 3 | Si Windows pregunta por el firewall, responda **Permitir** (anote si pidió clave de administrador) |
| 4 | Entre y cree un documento |

**Resultado esperado:** la página carga (no en blanco) y se crea el documento.

**Evidencia:** foto del aviso del firewall; captura desde el segundo equipo.

| Resultado obtenido | ☐ Pasa ☐ Falla ☐ No aplica |
|---|---|
| Observaciones | ____ |

### Caso 5. Impresión

| Paso | Acción |
|---|---|
| 1 | Abra el PDF de cada tipo |
| 2 | Presione Ctrl + P e imprima |
| 3 | Revise márgenes, escudos, radicado y firma en el papel |

**Resultado esperado:** la hoja impresa se ve igual al PDF; nada se corta; el radicado se lee.

**Evidencia:** foto de cada hoja impresa (con datos ficticios).

| Resultado obtenido | ☐ Pasa ☐ Falla ☐ No aplica |
|---|---|
| Observaciones | ____ |

### Caso 6. Copias y recuperación ante errores

| Paso | Acción |
|---|---|
| 1 | Centro de control › **Hacer una copia ahora** |
| 2 | Conecte la segunda memoria › escriba dos veces una clave (12+ caracteres) › **Copiar a la memoria** |
| 3 | Desconecte la memoria. Cree otro documento (anote el radicado) |
| 4 | Conecte la memoria › **Recuperar una copia** › **Buscar copias** › elija la de la memoria |
| 5 | Escriba una clave **equivocada** › **Recuperar esta copia** |
| 6 | Escriba la clave correcta › **Recuperar esta copia** |
| 7 | Entre y abra el PDF de un documento anterior |
| 8 | Con el Gestor abierto, desconecte la corriente (o apague a la fuerza). Vuelva a encender y abra el Gestor |
| 9 | Centro de control › **Apagar el Gestor JAL**. Vuelva a abrir con el acceso del Escritorio |

**Resultado esperado:** queda un archivo `respaldo-AAAA-MM-DD-HHMM.gjalcopia` en `GestorJAL-respaldos` de la memoria; con clave equivocada no cambia nada; con la correcta el Gestor vuelve al estado de la copia (el documento del paso 3 ya no está) y existe la carpeta `antes-de-restaurar-…`; el PDF abre; tras el corte de luz el Gestor enciende y los datos siguen; el apagado es ordenado.

**Evidencia:** captura del centro de control en cada paso; foto de la memoria con el archivo; registros.

| Resultado obtenido | ☐ Pasa ☐ Falla ☐ No aplica |
|---|---|
| Observaciones | ____ |

### Caso 7. Actualización

| Paso | Acción |
|---|---|
| 1 | Anote la versión instalada: ____ |
| 2 | Ejecute un instalador de versión mayor (lo prepara el técnico) |
| 3 | Abra el Gestor |
| 4 | Revise que los documentos y usuarios sigan |
| 5 | Revise en `respaldos` que haya una copia nueva de antes de actualizar |

**Resultado esperado:** los datos siguen; hay copia obligatoria previa; el Gestor abre.

**Evidencia:** captura de la carpeta `respaldos`; captura del Inicio con los documentos.

| Resultado obtenido | ☐ Pasa ☐ Falla ☐ No aplica |
|---|---|
| Observaciones | ____ |

### Caso 8. Desinstalación

| Paso | Acción |
|---|---|
| 1 | Menú Inicio › Gestor JAL › **Desinstalar** |
| 2 | A la pregunta «¿Borrar también la base de datos…?» responda **No** |
| 3 | Revise que `%LOCALAPPDATA%\GestorJAL` siga existiendo |

**Resultado esperado:** el programa y los accesos desaparecen; los datos quedan.

**Evidencia:** foto de la pregunta; captura de la carpeta de datos.

| Resultado obtenido | ☐ Pasa ☐ Falla ☐ No aplica |
|---|---|
| Observaciones | ____ |

### Caso 9. Reinstalación

| Paso | Acción |
|---|---|
| 1 | Instale de nuevo (caso 1) |
| 2 | Abra el Gestor y entre con la clave **nueva** del caso 3 |
| 3 | Revise que los documentos sigan |
| 4 | Desinstale respondiendo **Sí** a borrar los datos |
| 5 | Instale otra vez y compruebe que arranca como nuevo (caso 2) |

**Resultado esperado:** con datos conservados, todo sigue igual; tras borrar, arranca limpio con nueva clave inicial.

**Evidencia:** capturas de los pasos 3 y 5.

| Resultado obtenido | ☐ Pasa ☐ Falla ☐ No aplica |
|---|---|
| Observaciones | ____ |

### Caso 10. Situaciones especiales de Windows

| # | Situación | Resultado obtenido |
|---|---|---|
| 10.1 | Usuario de Windows con tilde o ñ (repita casos 1 a 4) | ☐ Pasa ☐ Falla ☐ No aplica · ____ |
| 10.2 | Encender al iniciar Windows (marque la opción, reinicie) | ☐ Pasa ☐ Falla ☐ No aplica · ____ |
| 10.3 | Sin LibreOffice (desmarque la opción): el aviso aparece y el PDF sale simple | ☐ Pasa ☐ Falla ☐ No aplica · ____ |
| 10.4 | Antivirus o política bloquea el acceso: probar `Iniciar Gestor JAL.cmd` | ☐ Pasa ☐ Falla ☐ No aplica · ____ |

### Caso 11. Traslado nube ↔ computador (opcional)

Solo con un Gestor de nube **de prueba**, nunca producción. Siga [Trasladar o restaurar §B](../../07_OPERACION/TRASLADO_Y_RESTAURACION_ENTRE_ENTORNOS.md#b-de-la-nube-al-computador-de-la-jal).

**Resultado esperado:** el paquete se revisa y se carga; el libro de radicación coincide; el PDF tiene la misma huella.

| Resultado obtenido | ☐ Pasa ☐ Falla ☐ No aplica |
|---|---|
| Observaciones | ____ |

---

## 3. Cierre

| Campo | Equipo 1 | Equipo 2 |
|---|---|---|
| Versión del instalador probada | ____ | ____ |
| Huella SHA-256 | ____ | ____ |
| Casos que pasan / total | ____ / ____ | ____ / ____ |
| Fallas que bloquean | ____ | ____ |
| Carpeta donde se guardó la evidencia | ____ | ____ |

**Conclusión del probador:** ☐ Se recomienda declarar compatibilidad con esta versión y estos equipos ☐ No se recomienda todavía, por: ____

| | Probador | Testigo de la JAL | Responsable técnico |
|---|---|---|---|
| Nombre | ____ | ____ | ____ |
| Cargo | ____ | ____ | ____ |
| Firma | ____ | ____ | ____ |
| Fecha | ____ | ____ | ____ |
