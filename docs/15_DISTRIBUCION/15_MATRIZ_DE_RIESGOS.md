# Matriz de riesgos de la distribución

**Corte:** 26-11-2026. Probabilidad (P) e impacto (I) de 1 a 5; nivel = P × I. Complementa los riesgos del proyecto en [`docs/01_GESTION/RIESGOS_Y_BLOQUEOS.md`](../01_GESTION/RIESGOS_Y_BLOQUEOS.md) y la matriz de la PR #45, centrada aquí en distribuir a otras JAL.

| ID | Riesgo | Tipo | P | I | Nivel | Mitigación | Responsable | Señal de alerta |
|---|---|---|---|---|---|---|---|---|
| RD-01 | La titularidad resulta de la I.U. Pascual Bravo o del Distrito y la licencia del autor no vale sobre esa parte | Jurídico | 3 | 5 | **15** | Preguntar antes de publicar (A-1 a A-3); autorización escrita (variantes B/C) | Autor, Albert | Silencio o respuesta negativa |
| RD-02 | Se usan datos reales en una JAL nueva sin responsable del tratamiento | Jurídico | 3 | 5 | **15** | Regla del protocolo: sin designación no hay datos reales | Operador | JAL pide «empezar ya» |
| RD-03 | El autor sale y las cuentas siguen siendo personales | Continuidad | 4 | 5 | **20** | Fase 4 antes de la salida; entrega en sobre cerrado si no hay operador | Albert | Fecha de salida sin operador designado |
| RD-04 | Un proveedor reduce o elimina su plan gratuito | Técnico/costo | 2 | 4 | 8 | Revisión semestral; salidas gratuitas documentadas | RT | Correo del proveedor |
| RD-05 | Se agota un límite del nodo (base, egress, peticiones, horas) | Técnico | 3 | 4 | 12 | Alertas verde/amarillo/rojo; nodos de 5–7 JAL; M-08, M-09, M-10 | RT | Indicador en amarillo |
| RD-06 | Alguien registra una tarjeta «para que no se caiga» y se generan cobros | Costo | 2 | 4 | 8 | Regla escrita de no registrar tarjetas; pagos solo con acta | Operador | Método de pago en un panel |
| RD-07 | Un error de consulta mezcla datos de dos JAL del mismo nodo | Seguridad | 2 | 5 | 10 | Una JAL por nodo hasta M-03; pruebas de aislamiento en CI | Autor/RT | Prueba de aislamiento falla |
| RD-08 | A-3 se usa para poner una firma ajena en un documento radicado | Seguridad | 2 | 5 | 10 | Cerrar A-3 antes de otra JAL (M-07) | Albert, autor | — |
| RD-09 | Una JAL emite documentos fuera de su competencia (certificado de residencia) | Jurídico | 3 | 4 | 12 | Validación jurídica de plantillas por cada JAL (V-J5) | JAL, jurídica del Distrito | Reclamo de un ciudadano |
| RD-10 | Baja adopción: los usuarios vuelven al Word | Adopción | 3 | 3 | 9 | Capacitación práctica, multiplicadores, piloto acompañado | CI | < 50 % de documentos en el Gestor |
| RD-11 | Personas mayores no logran usarlo solas | Adopción | 3 | 3 | 9 | Manual impreso, letra grande, sesiones cortas, prueba con usuarios | CI | Pruebas de salida fallidas |
| RD-12 | Sede sin conexión estable | Operativo | 3 | 3 | 9 | Modo sin conexión de la PWA; uso desde celular | AF | Muchos documentos en cola |
| RD-13 | La JAL usa un Drive personal de un edil que luego se va | Continuidad | 4 | 3 | 12 | Exigir cuenta de la JAL; exportación mensual | AF | Drive con nombre de persona |
| RD-14 | Cambio de periodo de ediles sin traspaso de cuentas | Continuidad | 4 | 3 | 12 | El acta de empalme de la JAL incluye el aplicativo | RI | Fin de periodo |
| RD-15 | El Archivo del Distrito no acepta el consecutivo propio | Institucional | 2 | 4 | 8 | Preguntar D-2 antes del piloto | Operador | — |
| RD-16 | Uso de escudos y gráfica sin autorización | Jurídico | 3 | 2 | 6 | Plantillas genéricas (M-11); autorización C-4 | JAL | — |
| RD-17 | Render cambia su política de uso de Free en producción («Do not use them for production applications») | Costo/condiciones | 2 | 4 | 8 | Salida documentada (otro proveedor, servidor propio o plan de pago con acta) | Operador | Aviso del proveedor |
| RD-18 | La investigación territorial queda sin validar en campo | Calidad | 4 | 2 | 8 | Instrumentos I-00 a I-09 en la etapa 3 | CI | Fichas sin actualizar |
| RD-19 | La clave del proxy que quedó en una captura del 26-11-2026 se usa para entrar directo a Render | Seguridad | 2 | 3 | 6 | Rotarla (pendiente indicado por la auditoría) | Albert | — |
| RD-20 | Repositorio privado: otros municipios no pueden obtener el código | Distribución | 4 | 3 | 12 | Publicar con licencia tras aclarar titularidad, o dar acceso por convenio | Albert | Solicitud de otro municipio |

**Riesgos de nivel 15 o más (atender primero):** RD-03, RD-01, RD-02.
