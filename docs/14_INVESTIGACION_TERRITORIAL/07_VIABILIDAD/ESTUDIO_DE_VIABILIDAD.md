# Estudio de viabilidad

**Alcance:** implementar el Gestor JAL en las 21 JAL de Medellín. **Base:** línea base técnica (19-11-2026), investigación documental de las 21 JAL, normativa y límites de los servicios gratuitos. **No incluye** datos de campo: las conclusiones sobre cada JAL son preliminares.

Escala: 🟢 viable · 🟡 viable con condiciones · 🔴 no viable hoy.

## 1. Resumen

| Dimensión | Dictamen | Condición principal |
|---|---|---|
| Técnica | 🟡 | Cerrar las brechas T-01 a T-07 (radicado por JAL, alta de JAL, aislamiento en base, plantillas genéricas) |
| Económica | 🟢 | Costo de infraestructura de 0 a ~32 USD/mes; el costo real es el talento humano de acompañamiento |
| Operativa | 🟡 | Responsable técnico institucional con suplente; capacidad de acompañamiento limitada a grupos de 2 a 6 JAL |
| Institucional | 🟡 | Respaldo de la Secretaría de Participación Ciudadana; el Acuerdo 061 de 2026 ya prevé plataformas de gestión documental para las JAL |
| Jurídica | 🔴 hoy → 🟡 | Titularidad del software, licencia, responsable del tratamiento y aviso a ciudadanos |
| Tecnológica | 🟢 | Funciona en navegador, celular y sin conexión; no requiere instalar nada en la sede |
| Escalabilidad | 🟡 | Una instancia gratuita no está probada con 21 JAL; medir en el piloto |
| Accesibilidad | 🟡 | Buenas bases (17 px, contrastes medidos, axe sin violaciones), sin prueba con personas mayores |
| Seguridad informática | 🟡 | Controles sólidos; faltan 2FA en uso, aislamiento en base y cuentas institucionales |
| Sostenibilidad | 🔴 hoy → 🟡 | Hoy depende de una persona y de cuentas personales |

**Conclusión:** la expansión es **viable con condiciones**. Ninguna condición exige rehacer el software; las bloqueantes son jurídicas e institucionales, no tecnológicas.

## 2. Viabilidad técnica 🟡

- **A favor:** modelo de datos multi-JAL con aislamiento verificado entre dos JAL (S27–S34); configuración por JAL en base; 480 pruebas de backend y 136 de frontend en verde; CI con migraciones; flujo crítico E2E 10/10 (auditoría final).
- **En contra:** radicado único global (MJ-02, reproducido); sin alta de JAL; aislamiento no impuesto por la base; nombre de la JAL en compilación; plantillas de la Comuna 12 en el repositorio; el certificado no imprime el radicado (H-1).
- **Esfuerzo estimado [Hipótesis]:** 40 a 70 horas para los cambios bloqueantes ([Documentación técnica multi-JAL](../08_DISTRIBUCION/DOCUMENTACION_TECNICA_MULTIJAL.md)).

## 3. Viabilidad económica 🟢

| Rubro | Estimación | Base |
|---|---|---|
| Licencias de software | 0 | Dependencias con licencias permisivas ([Componentes de terceros](../../10_LEGAL_Y_LICENCIAS/COMPONENTES_DE_TERCEROS.md)) |
| Infraestructura piloto | 0 USD/mes | Planes gratuitos con cuentas institucionales |
| Infraestructura estable recomendada | ≈ 32 USD/mes (≈ 384 USD/año) | Render 7 USD + Supabase Pro 25 USD, precios del 19-11-2026 |
| Desarrollo de cambios bloqueantes | 40–70 h | Hipótesis |
| Acompañamiento por JAL | ≈ 6 h por JAL (1 diagnóstico + 2 configuración + 1 capacitación + 2 seguimiento) + coordinación ≈ 112 h para 16 JAL; ≈ 140 h para 21 | Supuesto de planificación del estudio previo del 19-11-2026, a reemplazar por tiempos medidos en el piloto |
| Desplazamientos | Por definir | Depende de la sede de cada JAL; corregimientos más costosos |

Las tarifas en pesos colombianos dependen del vínculo contractual del equipo y no se estiman aquí. **Referencia de contexto:** el Análisis de Impacto Normativo del Acuerdo 061 de 2026 proyecta $305.400.890 para conectividad y dotación tecnológica de las JAL y $5.529.199.227 en total para su fortalecimiento ([fuentes](../13_FUENTES/BIBLIOGRAFIA.md)). El costo del Gestor JAL es marginal frente a ese marco.

## 4. Viabilidad operativa 🟡

- El proceso de una JAL (diagnóstico → configuración → capacitación → seguimiento) cabe en dos semanas por grupo.
- **Limitante:** el soporte hoy depende del desarrollador. Para más de 4 JAL se necesita un segundo responsable técnico formado (ver [Plan de mantenimiento](../12_SEGUIMIENTO/PLAN_DE_MANTENIMIENTO.md)).
- La sede de muchas JAL abre pocas horas a la semana (p. ej. dos franjas semanales en la Comuna 1, según el directorio de Colmayor): la capacitación debe programarse en esas franjas o en la sede de acompañamiento distrital.
- Los ediles cambian cada periodo (el actual termina en 2027): la transferencia debe quedar en la JAL como institución, no en personas.

## 5. Viabilidad institucional 🟡

- **Favorable:** el Distrito aprobó el **Acuerdo 061 de 2026** para el fortalecimiento de las JAL y su proyecto de decreto reglamentario (versión 3, art. 15) prevé "acceso a plataformas digitales para gestión documental, comunicaciones y trámites" con capacitación. El Gestor JAL encaja exactamente en esa línea.
- **Favorable:** existe un vínculo de acompañamiento a las JAL a través de la Secretaría de Participación Ciudadana – Subsecretaría de Organización Social y de universidades (I. U. Pascual Bravo, I. U. Colegio Mayor de Antioquia).
- **Riesgo:** GeoJAL (Secretaría de Participación y DAP) es la herramienta digital oficial reciente; una propuesta que parezca competir con ella tendría resistencia. Se resuelve presentándolo como complemento ([Ecosistema digital distrital](../02_INVESTIGACION/ECOSISTEMA_DIGITAL_DISTRITAL.md)).
- **Riesgo:** el Distrito podría preferir una solución propia o contratada. La propuesta debe ofrecer el código y el conocimiento, no solo el servicio.

## 6. Viabilidad jurídica 🔴 → 🟡

Bloqueantes (detalle en [Marco normativo](../10_NORMATIVA/MARCO_NORMATIVO.md) y [Modelo de licenciamiento](../10_NORMATIVA/MODELO_DE_LICENCIAMIENTO_Y_TRANSFERENCIA.md)):

1. Titularidad de los derechos patrimoniales del software (DJ-01): no se ha visto el contrato PS 2779.
2. Licencia del software (DJ-02): no existe.
3. Responsable del tratamiento de datos de ciudadanos por JAL o del Distrito (DJ-05) y autorización o aviso (DJ-06).
4. Transferencia internacional de datos a proveedores en la nube (DJ-07): ningún proveedor tiene región en Colombia.

Ninguno es insalvable: se resuelven con documentos (cesión o licencia, acuerdo de uso, designación de responsable, aviso de privacidad), no con desarrollo.

## 7. Viabilidad tecnológica 🟢

- Aplicación web progresiva: no requiere instalar programas; funciona en Chrome, Edge y celular (verificado en Chromium a 390 px).
- Modo sin conexión para sedes con internet intermitente.
- Requisito mínimo por sede: un equipo con navegador actualizado y acceso a internet al menos parte del día ([L-2](../05_INSTRUMENTOS/I05_LISTAS_DE_VERIFICACION.md)). El Acuerdo 061 prevé dotación de equipos y conectividad.

## 8. Escalabilidad 🟡

| Variable | Dato | Lectura |
|---|---|---|
| Tamaño de la base | 20 MB con una JAL; documentos definitivos en Drive | 21 JAL caben en 500 MB si los archivos siguen fuera de la base [Inferencia] |
| CPU del backend gratuito | 0,1 CPU, 512 MB | La conversión a PDF con LibreOffice es la operación más pesada; prueba de carga local en el repositorio (`carga/`), no con 21 JAL |
| Concurrencia esperada | 21 JAL × pocas personas emitiendo a la vez [Hipótesis] | Baja; medir en el piloto |
| Suspensión por inactividad | 15 min en Render Free | Con más JAL habrá más tráfico y menos arranques en frío |

**Criterio de paso a plan de pago:** generación de un documento > 15 s en el percentil 90 durante una semana, o más de 6 JAL activas con datos reales.

## 9. Accesibilidad 🟡

Detalle en [Plan de capacitación y adopción](../11_CAPACITACION/PLAN_DE_CAPACITACION_Y_ADOPCION.md). Base: letra de 17 px, contrastes medidos ≥ 4,5:1, formulario por pasos con anuncio del paso, revisión antes de emitir, axe-core sin violaciones. Pendiente: prueba con personas mayores y lectores de pantalla; ajustes H-11 (foco visible sobre verde, botones de 40 px, resumen de errores que nombre los campos).

## 10. Seguridad informática 🟡

Controles existentes: JWT RS256 en cookies httpOnly con CSRF, bcrypt, bloqueo por intentos, roles, auditoría, CSP, respaldo cifrado, RLS que cierra la API pública de Supabase. Pendientes para varias JAL: 2FA obligatoria para administradores, RLS por JAL (T-05), cuentas institucionales, llave de Render con menos privilegios (H-6), registros sin datos personales (H-10), artefactos de respaldo fuera de un repositorio público (H-3).

## 11. Sostenibilidad a largo plazo 🔴 → 🟡

Requiere: cuentas institucionales; responsable técnico y suplente; licencia que permita a terceros mantenerlo; documentación de mantenimiento al día; presupuesto mínimo anual para infraestructura (~384 USD) y horas de soporte. Detalle en [Plan de mantenimiento](../12_SEGUIMIENTO/PLAN_DE_MANTENIMIENTO.md).

## 12. Funcionalidades: transversales, configurables y adaptables

| Funcionalidad | Tipo | Nota |
|---|---|---|
| Inicio de sesión, roles, cambio de clave, 2FA | Transversal | Igual para todas |
| Formulario por pasos y revisión previa | Transversal | |
| Radicado consecutivo | Transversal (mecanismo) / Configurable (código) | Código derivado del código territorial; continuar el consecutivo previo de la JAL |
| Búsqueda, reportes, auditoría | Transversal | |
| Modo sin conexión | Transversal | Más relevante en corregimientos [Hipótesis] |
| Respaldo cifrado | Transversal | Operado por el equipo técnico |
| Nombre, logo, datos de la sede | Configurable | Desde la base (T-04) |
| Tipos de documento y campos | Configurable | Desde el panel |
| Plantillas `.docx` | Configurable | Cada JAL aporta y valida las suyas |
| Firma escaneada vs. otra forma de firma | Configurable | Decisión de cada JAL (DJ-09) |
| Copia en Google Drive | Configurable | Requiere cuenta institucional de la JAL |
| Funciones activas (`features`) | Configurable | |
| Documentos propios de corregimientos (p. ej. certificados que mencionen veredas) | Adaptación posible | Se resuelve con campos y plantillas, sin código [Hipótesis] |
| Integración con GeoJAL o con el gestor documental del Distrito | Adaptación futura | Solo si el Distrito lo pide y publica una interfaz |
| Rol de supervisión distrital | Adaptación (T-08) | Recomendada |
| Firma digital certificada | Fuera del alcance actual | Costo por certificado; decidir con jurídica |
