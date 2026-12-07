# Plan estratégico de distribución del software

**Pregunta:** ¿cómo llevar el Gestor JAL a las 21 JAL sin desarrollar ni mantener 21 aplicativos?
**Respuesta corta [Propuesta]:** un solo código, **una sola instalación compartida** (multi-JAL) operada con cuentas institucionales, con los datos de cada JAL separados por su identificador territorial y su propia configuración. Las instalaciones independientes quedan como excepción para una JAL que lo exija. Ninguna de las dos opciones está lista hoy: ambas dependen de cerrar los prerrequisitos jurídicos y las brechas técnicas MJ-01, MJ-02 y MJ-04.

## 1. Punto de partida: qué ya resuelve la arquitectura actual

La arquitectura se evaluó antes de proponer cambios ([Estrategia multi-JAL](../../08_REPLICACION/ESTRATEGIA_MULTIJAL.md), [Modelo de datos](../../03_ARQUITECTURA/MODELO_DE_DATOS.md)).

| Requisito del modelo | Situación actual | Brecha |
|---|---|---|
| Código fuente centralizado | Un repositorio, una rama `main`, CI en cada cambio | Ninguna. Faltan etiquetas de versión |
| Configuración independiente por JAL | `jals.config` (código de dependencia, Drive con tokens cifrados) y `jals.features` (funciones activables) | El nombre de la JAL en la interfaz sale de una variable de compilación (`VITE_JAL_NOMBRE`), no de la base |
| Identificación territorial | `jals.name` libre | No hay campo de código territorial (01–16, 50–90) |
| Aislamiento de la información | Filtro por `jal_id` en cada consulta; verificado con dos JAL (S27–S34) | La base no lo impone (MJ-04); notificaciones, reportes y exportación sin prueba en ejecución |
| Independencia administrativa | Cada JAL tiene su administrador, usuarios, tipos y auditoría | No hay alta de JAL (MJ-01) ni rol de supervisión |
| Personalización institucional | Logo, plantillas `.docx` y tipos por JAL | Plantillas de la Comuna 12 dentro del repositorio público |
| Numeración propia | Consecutivo por (`jal_id`, año, tipo de trámite) | Índice único global del radicado: dos JAL con el mismo código chocan (MJ-02, reproducido) |
| Actualizaciones | Un despliegue actualiza a todos | — |
| Copias y recuperación | Respaldo diario cifrado de toda la base; exportación por JAL desde el panel | Restauración de una sola JAL sin afectar a las demás (MJ-06) |

**Conclusión:** el software ya es multi-JAL en su modelo de datos. Lo que falta es poco y acotado; no justifica reescribir nada.

## 2. Modelos evaluados

| Criterio | A. Instalación independiente por JAL | B. Instalación compartida multi-JAL | C. Híbrido (B por defecto, A por excepción) |
|---|---|---|---|
| Aplicativos que mantener | 1 código, 21 despliegues | 1 código, 1 despliegue | 1 código, 1 despliegue + excepciones |
| Aislamiento de datos | Total | Lógico (aplicación + políticas de base) | Según la JAL |
| Costo con planes gratuitos | **No viable**: Render da 750 h por workspace y Supabase 2 proyectos activos por administrador ([límites](LIMITES_DE_SERVICIOS_GRATUITOS.md)) | **Viable** para el piloto y probablemente para las 21 JAL: hoy se usan 20 MB de 500 MB | Viable mientras las excepciones sean pocas |
| Costo con planes de pago | ≈ 21 × (7 + 10) USD/mes ≈ 357 USD/mes [Inferencia: Render 0.5c y proyecto Supabase adicional] | ≈ 7 USD (Render) + 25 USD (Supabase Pro) ≈ 32 USD/mes | ≈ 32 USD + excepciones |
| Actualizaciones | 21 despliegues por versión | 1 despliegue | 1 + excepciones |
| Impacto de una falla | Una JAL | Todas | Todas (las de B) |
| Respaldo y restauración | Simple | Requiere restauración por JAL | — |
| Listo hoy | Sí, técnicamente | No: requiere MJ-01, MJ-02, MJ-04 | No |
| Carga operativa para un equipo pequeño | Alta | Baja | Baja-media |

**Recomendación: modelo C.** Instalación compartida para todas las JAL que acepten, con aislamiento reforzado en la base; instalación independiente solo si una JAL o el responsable del tratamiento lo exige y aporta su infraestructura. Así se evita la sobreingeniería (no hay 21 despliegues) y se respeta la independencia de quien la necesite.

## 3. Arquitectura propuesta

```
                   gestor-jal (un repositorio, versiones etiquetadas)
                                   │  CI: pruebas + pruebas de aislamiento obligatorias
                                   ▼
Navegador ─HTTPS─> Cloudflare Pages (un frontend para todas las JAL)
                        └─> Backend (una instancia; Render u otro)
                               ├─> PostgreSQL compartida
                               │     jals(id, codigo_territorial, nombre, logo, config, features)
                               │     cada tabla con jal_id + políticas RLS por JAL
                               └─> Google Drive de CADA JAL (cuenta institucional de la JAL)
GitHub Actions: respaldo diario cifrado de la base + exportación por JAL
```

- **Una sola dirección** para todas las JAL. Al iniciar sesión, el sistema identifica la JAL por la cuenta del usuario (el correo ya es único en toda la base) y muestra su nombre, logo y plantillas.
- **Identificación territorial:** cada JAL con su código oficial (01 a 16 y 50, 60, 70, 80, 90) y su nombre ("JAL Comuna 5 – Castilla"). El código de dependencia del radicado se deriva del código territorial (p. ej. `2027-JAL05-SAL-000001`) para que no se repita.
- **Documentos definitivos en el Drive de cada JAL**, con su cuenta institucional. La base solo guarda metadatos y un depósito temporal: así el crecimiento de la base es lento y la JAL conserva sus archivos.

Detalle técnico de los cambios en [Documentación técnica multi-JAL](DOCUMENTACION_TECNICA_MULTIJAL.md). **Nada de esto se ha implementado**; requiere autorización.

## 4. Componentes del modelo

| Componente | Propuesta |
|---|---|
| Código centralizado | Un repositorio. Plantillas reales de cada JAL **fuera** del repositorio (se cargan desde el panel); en el repositorio solo plantillas genéricas sin datos de contacto |
| Configuración por JAL | En la base (`jals`): código territorial, nombre, logo, código de radicado, funciones activas, Drive. Se edita desde el panel del administrador de la JAL y del superadministrador |
| Aislamiento | Doble barrera: filtro por `jal_id` en la aplicación (existente) + políticas RLS con un rol de aplicación que no sea dueño de las tablas (nuevo). Pruebas de aislamiento obligatorias en CI |
| Independencia administrativa | Cada JAL administra sus usuarios, tipos y plantillas. El superadministrador (equipo técnico) solo crea JAL y administradores iniciales, sin acceso a documentos |
| Personalización | Logo, nombre, plantillas, tipos de documento y funciones. La identidad visual del aplicativo (colores, tipografía) es común a todas, como un servicio institucional |
| Actualizaciones | Versionado semántico (`MAJOR.MINOR.PATCH`) con etiquetas y notas de versión. Cambios con migraciones se anuncian a las JAL con una semana de antelación |
| Control de versiones | Rama `main` protegida, PR con revisión y CI; etiqueta por versión desplegada; registro en `CHANGELOG.md` |
| Copias de seguridad | Respaldo diario cifrado de toda la base (existente) + exportación mensual por JAL entregada a su Drive. Repositorio privado o artefactos de respaldo fuera del repositorio público |
| Recuperación | Restaurar la base completa en una base nueva (procedimiento existente) o restaurar una JAL desde su exportación (por desarrollar). Simulacro trimestral |
| Instalación simplificada | Alta de una JAL con un comando o pantalla: crea la JAL, su administrador, tipos base y código de radicado. Meta: menos de 30 minutos por JAL |
| Mantenimiento | Responsable técnico institucional + suplente; guía de mantenimiento existente ([MAINTENANCE_GUIDE](../../13_CIERRE/MAINTENANCE_GUIDE.md)) ampliada con la operación multi-JAL |

## 5. Infraestructura: gratuita, confiable y sostenible

| Escenario | Infraestructura | Costo mensual | Cuándo |
|---|---|---|---|
| **Piloto (2 a 4 JAL)** | La actual (Cloudflare Pages + Render Free + Supabase Free), trasladada a **cuentas institucionales** | 0 USD | Fase de piloto |
| **Expansión (hasta 21 JAL)** | Igual, si el piloto muestra que la instancia gratuita soporta la carga | 0 USD | Si el tiempo de generación de documentos se mantiene bajo la meta |
| **Operación estable recomendada** | Render 0.5c-512mb (sin suspensión) + Supabase Pro (copias diarias, sin pausa) | ≈ 32 USD (precios del 19-11-2026) | Cuando haya datos reales de varias JAL; lo debe asumir el Distrito o la entidad responsable |
| **Alternativa sin pago** | VM Oracle Cloud Always Free (2 OCPU, 12 GB) con Docker y PostgreSQL propios | 0 USD | Solo con un responsable técnico que administre el servidor; Oracle puede recuperar VMs ociosas |

Límites y fuentes en [Límites de servicios gratuitos](LIMITES_DE_SERVICIOS_GRATUITOS.md). La sostenibilidad no depende del costo (es bajo) sino de que **las cuentas sean institucionales** y haya un responsable técnico con suplente.

## 6. Qué no se recomienda

- Copiar el repositorio por JAL ("forks"): multiplica el mantenimiento.
- Microservicios, Kubernetes o un subdominio por JAL: no aportan nada a esta escala.
- Desarrollar funciones nuevas antes del piloto: primero medir.
- Mantener las cuentas personales del desarrollador como infraestructura de varias JAL.
