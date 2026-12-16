# Decisiones jurídicas pendientes

Cada decisión bloquea algo concreto. Las opciones son orientativas; la decisión es de las áreas indicadas.

| # | Decisión | Opciones | Bloquea | Quién decide (sugerido) | Insumo necesario |
|---|---|---|---|---|---|
| DJ-01 | Titularidad de los derechos patrimoniales del software | Distrito; I.U. Pascual Bravo; desarrollador con licencia de uso a favor del Distrito; mixta | Licencia, replicación, transferencia, aviso de copyright del README | Jurídica de la Subsecretaría e I.U. Pascual Bravo, con el desarrollador | Contratos PS 2779 e interadministrativo; inventario de lo previo al contrato |
| DJ-02 | Licencia del software | Apache-2.0, MIT, AGPL-3.0, GPL-3.0, licencia de uso propietaria | Publicación del código, uso por otras JAL o entidades | Titular definido en DJ-01 | [Comparación](ANALISIS_DE_LICENCIAS_Y_PI.md#5-comparación-de-licencias) |
| DJ-03 | Tratamiento de lo desarrollado antes del contrato (mayo de 2026) | Cesión, licencia o exclusión | DJ-01 | Desarrollador y contratante | Evidencia de la versión previa |
| DJ-04 | Valoración de los aportes generados con asistencia de IA | Concepto jurídico | DJ-01 | Jurídica | Historial de Git |
| DJ-05 | Responsable del tratamiento de datos personales. **Decidido el 16-12-2026: cada JAL** | JAL, Distrito, otro | Aviso de privacidad, autorización, política en pantalla, acuerdos con proveedores | Distrito y JAL | Naturaleza jurídica de la JAL para este efecto |
| DJ-06 | Forma de recoger la autorización de los ciudadanos | Papel en la sede; en el documento; casilla en el sistema | Uso del sistema con datos reales conforme a la ley | Responsable del tratamiento | DJ-05 |
| DJ-07 | Transferencia o transmisión de datos a proveedores en la nube (posible ubicación fuera de Colombia) | Mantener con acuerdos; cambiar a proveedores o servidores en Colombia | Operación en la nube | Responsable del tratamiento y jurídica | Términos y regiones de Supabase, Render, Vercel y Google |
| DJ-08 | Uso de escudos y de la gráfica de los ODS en las plantillas | Autorizar; retirar | Replicación a otras JAL; plantillas | JAL, Distrito (imagen institucional) | Manual de imagen aplicable |
| DJ-09 | Valor de la firma escaneada en los documentos emitidos | Mantener; firma electrónica; firma digital certificada | Validez de los documentos | JAL y jurídica | Tipo de actos que emite la JAL |
| DJ-10 | Titular de las cuentas de servicio | **Decidido (30-11-2026): a nombre de la JAL.** En la réplica, cada JAL decide las suyas | Transferencia técnica | Responsable del proyecto | [Traspaso de cuentas a la JAL](../12_ENTREGA/TRASPASO_DE_CUENTAS_A_LA_JAL.md) |
| DJ-11 | Si el sistema está sujeto a la Ley 1712 y la Resolución 1519 y con qué nivel | Sí / No / nivel | Alcance de la meta de accesibilidad | Jurídica | DJ-05 |

## Preguntas para el Archivo del Distrito

| # | Pregunta | Bloquea |
|---|---|---|
| D-1 | ¿Qué tabla de retención documental aplica a los documentos de la JAL y en qué serie va cada tipo? | Plazos de conservación y eliminación |
| D-2 | ¿La JAL puede numerar con su propio consecutivo (`AÑO-JALC<n>-SAL-NNNNNN`) o debe usar el radicado de la ventanilla única del Distrito (Acuerdo AGN 001 de 2024, art. 4.2.2 y 4.2.3)? | Formato y origen del radicado |
| D-3 | ¿El Gestor JAL debe integrarse al sistema de gestión documental del Distrito? | Integración y copia de los documentos |
| D-4 | ¿Quién firma el acta de anulación de un radicado en la JAL (art. 4.2.3, parágrafo 4) y con qué formato? | Procedimiento de anulación |

Detalle en [Cómo funciona el radicado](../14_CONFIGURACION_INSTITUCIONAL/RADICADOS.md#7-qué-pide-la-norma-y-cómo-cumple-el-gestor).

