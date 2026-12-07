# Matriz de riesgos de la expansión

Probabilidad (P) e impacto (I) de 1 a 5; nivel = P × I (≥ 15 alto, 8–14 medio, ≤ 7 bajo). Los riesgos del aplicativo actual están en [Riesgos y bloqueos](../../01_GESTION/RIESGOS_Y_BLOQUEOS.md); aquí solo los de la expansión.

| ID | Riesgo | Categoría | P | I | Nivel | Mitigación | Responsable | Disparador |
|---|---|---|---|---|---|---|---|---|
| R-01 | No se resuelve la titularidad del software y no puede licenciarse | Jurídico | 3 | 5 | **15** | Fase 0: contrato, registro DNDA, acuerdo de capa 2 | Autor + jurídica | Sin acuerdo al mes 2 |
| R-02 | Datos de ciudadanos sin responsable del tratamiento ni aviso | Jurídico | 4 | 5 | **20** | Designación y aviso antes de datos reales (L-3) | Distrito | Una JAL pide usarlo sin P-2 |
| R-03 | Mezcla de datos entre JAL en la instalación compartida | Seguridad | 2 | 5 | 10 | RLS por JAL (T-05) + pruebas de aislamiento en CI (T-06) | Responsable técnico | Cualquier reporte de un dato ajeno |
| R-04 | Radicados duplicados entre JAL | Técnico | 3 | 4 | 12 | T-01 antes del piloto; código derivado del territorial | Responsable técnico | Error al emitir |
| R-05 | El Distrito ya desarrolla o contrata otra plataforma documental para las JAL | Institucional | 3 | 4 | 12 | Preguntar en el acercamiento; ofrecer el Gestor JAL como insumo o integrarse | Autor | Respuesta en la etapa 2 |
| R-06 | Percepción de duplicar GeoJAL | Institucional | 2 | 3 | 6 | Presentarlo como complemento ([ecosistema](../02_INVESTIGACION/ECOSISTEMA_DIGITAL_DISTRITAL.md)) | Autor | Objeción en la etapa 2 |
| R-07 | La capacidad gratuita no soporta varias JAL (lentitud, suspensión) | Técnico | 3 | 3 | 9 | Medir en el piloto; criterio de paso a plan de pago | Responsable técnico | p90 > 15 s una semana |
| R-08 | Cambio de condiciones de los planes gratuitos | Económico | 3 | 3 | 9 | Revisión trimestral; presupuesto de respaldo | Operador | Aviso del proveedor |
| R-09 | Dependencia de una sola persona técnica | Operativo | 4 | 4 | **16** | Suplente desde la ola 2; documentación; licencia abierta | Distrito | Ausencia > 1 semana |
| R-10 | Cuentas personales en producción | Operativo | 5 | 4 | **20** | Migrar a cuentas institucionales (P-3) | Distrito | Antes del piloto |
| R-11 | Baja adopción por competencias digitales o resistencia al cambio | Adopción | 3 | 4 | 12 | Capacitación práctica, guías impresas, acompañamiento la primera semana | Formador | SUS < 70 o abandono a 30 días |
| R-12 | Rotación de ediles en 2027 sin transferencia | Adopción | 4 | 3 | 12 | Administrador institucional; inducción a ediles nuevos | JAL + operador | Cambio de periodo |
| R-13 | Conectividad insuficiente en sedes, sobre todo rurales | Infraestructura | 3 | 3 | 9 | Modo sin conexión; dotación del Acuerdo 061 | Distrito | I-08 "no cumple" |
| R-14 | Plantillas con textos o fundamentos legales incorrectos | Jurídico | 3 | 3 | 9 | Cada JAL valida sus plantillas; revisión jurídica | JAL | Error reportado en un documento |
| R-15 | Respaldos accesibles públicamente (repositorio público) | Seguridad | 3 | 4 | 12 | Respaldo fuera del repositorio público o repositorio privado | Responsable técnico | Antes de la ola 2 |
| R-16 | Contactar JAL sin autorización o con canales desactualizados | Institucional | 2 | 3 | 6 | Autorización P-6; confirmar el buzón con la ruta distrital | Coordinación | Correo devuelto |
| R-17 | Datos de contacto de las fichas desactualizados | Investigación | 4 | 2 | 8 | Marcar "por confirmar"; actualizar tras el contacto | Equipo de campo | Cada contacto |
| R-18 | Firma escaneada no aceptada para ciertos actos | Jurídico | 2 | 3 | 6 | Decisión DJ-09 por JAL | JAL + jurídica | Objeción de un receptor |

**Riesgos altos que bloquean el inicio:** R-02, R-10, R-09 y R-01.
