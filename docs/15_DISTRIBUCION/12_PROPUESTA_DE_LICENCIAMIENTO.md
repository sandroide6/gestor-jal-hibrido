# Propuesta de licenciamiento y distribución legal

**Corte:** 26-11-2026 · **Estado:** [Propuesta]. **No se cambió la licencia del repositorio ni se transfirió ningún derecho.** Parte del paquete jurídico del 20–21-11-2026 (carpeta del proyecto `auditoria-juridica-2026-11-20/`) y de [`docs/13_CIERRE/LEGAL_AND_LICENSING.md`](../13_CIERRE/LEGAL_AND_LICENSING.md).

## 1. Estado actual verificado

| Hecho | Estado | Evidencia |
|---|---|---|
| Autor del software: Santiago Andrés Echeverri Montoya | Decidido | Encargo de Albert; README |
| En `main` el README dice «Copyright © 2026 Santiago Echeverri. Todos los derechos reservados» y **no hay archivo `LICENSE`** | [Verificado] | `README.md`, raíz del repositorio en `f983d77` |
| La licencia MIT a nombre de «Santiago Andrés Echeverri» está preparada en la **PR #46, abierta y sin fusionar** | [Verificado] | PR #46 (`LICENSE`, README, `backend/README.md`, `frontend/README.md`) |
| La carpeta jurídica dice que la MIT «quedó hecha» | **Desactualizado**: lo estará solo al fusionar la PR #46 | `LEEME-PRIMERO.md` del 21-11-2026 |
| Repositorio privado desde el 21-11-2026 | [Verificado] | PR #49 y #50 |
| Titularidad patrimonial frente a la I.U. Pascual Bravo (contrato PS 2779) y el Distrito | **Indeterminada** hasta leer el contrato | Informe jurídico §6 |
| Dependencias de terceros | Licencias permisivas (MIT, Apache, BSD, ISC); inventario de producción | [`COMPONENTES_DE_TERCEROS.md`](../10_LEGAL_Y_LICENCIAS/COMPONENTES_DE_TERCEROS.md), `dependencias-npm-produccion.csv` |
| Elementos que **no** cubre ninguna licencia del código | Escudos, logos, gráfica de los ODS, plantillas con datos de la Comuna 12, datos personales | Paquete jurídico |

**Consecuencia:** hoy ninguna otra JAL puede, en sentido estricto, instalar una copia legalmente: el código no tiene licencia publicada.

## 2. Modelos posibles

| Modelo | Qué permite | Ventajas | Desventajas | Consecuencia para la autoría |
|---|---|---|---|---|
| **MIT** (código abierto permisivo) | Usar, copiar, modificar, distribuir, incluso con fines comerciales, conservando el aviso | La más simple y conocida; cero fricción para entidades; compatible con todas las dependencias | No exige compartir mejoras; no protege la marca; no da protección expresa de patentes | El aviso de copyright con el nombre del autor debe conservarse en toda copia |
| **Apache 2.0** (abierto permisivo) | Igual que MIT, con licencia expresa de patentes y archivo `NOTICE` | El `NOTICE` obliga a mostrar la atribución; terminología más precisa | Más larga; exige marcar archivos modificados | Atribución más visible gracias al `NOTICE` |
| **GPL-3.0 / AGPL-3.0** (abierto con reciprocidad) | Usar y modificar, pero quien distribuya (AGPL: quien ofrezca por red) debe liberar sus cambios | Las mejoras vuelven a la comunidad | Algunas entidades la evitan; más difícil de explicar | Igual que las otras |
| **Licencia de uso gratuito** (propietaria, sin costo) | Solo lo que el autor autorice (por ejemplo, usar, no modificar) | Control total del autor | Cada entidad depende del autor para cualquier cambio: contradice la condición de independencia | Máximo control, mínima replicabilidad |
| **Licencia de distribución institucional** (convenio) | Lo que diga un convenio firmado con el Distrito | Encaja con la contratación pública | Se negocia caso a caso; lenta | Depende del convenio |
| **Cesión de derechos patrimoniales** | Cambia el titular | — | No hace falta para que las JAL lo usen | El autor conserva siempre los derechos morales (paternidad), que son irrenunciables |

## 3. Propuesta

1. **Mantener MIT** como licencia del código y la documentación técnica, por tres razones: es la que ya preparó el autor (PR #46), es la más fácil de aceptar para una entidad y es compatible con todas las dependencias.
2. **Agregar un archivo `NOTICE`** con la atribución: «Gestor JAL — Sistema de gestión documental para Juntas Administradoras Locales. Autor original: Santiago Andrés Echeverri Montoya (2026).» MIT no obliga a conservar un `NOTICE` aparte, pero sí obliga a conservar el aviso de copyright, que ya lleva el nombre; el `NOTICE` lo hace visible. Si se quiere que el `NOTICE` sea obligatorio, la alternativa es **Apache 2.0**; la comparación está en `COMPARACION_MIT_APACHE.md` del paquete jurídico.
3. **Fusionar la PR #46 solo después** de una de estas dos cosas: (a) respuesta escrita de la I.U. Pascual Bravo de que no es titular de lo hecho bajo el PS 2779, o (b) autorización escrita de la Pascual Bravo (y del Distrito si corresponde) para publicar bajo MIT (modelo 1 de `borradores/`, variantes B o C del documento 01).
4. **Separar el contenido institucional del código.** Plantillas reales, escudos y logos no van en el repositorio que se distribuye (mejora M-11); cada JAL sube los suyos.
5. **Registrar el software ante la Dirección Nacional de Derecho de Autor** (gratuito, en línea, declarativo) **después** de aclarar la titularidad, a nombre del titular correcto y con el autor como autor. Sirve de prueba de autoría y fecha.
6. **Nombre «Gestor JAL»:** usarlo con la indicación «proyecto original de …» en el portal. Registrar marca no es necesario para la distribución gratuita y tendría costo.

## 4. Cómo se preserva la autoría

| Mecanismo | Efecto |
|---|---|
| Aviso de copyright en `LICENSE` y en el README | Obligatorio conservarlo en toda copia (condición de MIT) |
| `NOTICE` y pie del portal | Atribución visible para usuarios e instituciones |
| Historial de Git | Prueba técnica de autoría y fechas |
| Registro en la DNDA | Prueba pública con fecha cierta |
| Derechos morales (Ley 23 de 1982, Decisión Andina 351) | La paternidad no se cede ni se pierde con ninguna licencia |
| Actas de entrega | Dejan escrito quién es el autor y bajo qué licencia se entrega |

## 5. Lo que esta propuesta no hace

- No cambia el README ni la licencia.
- No fusiona la PR #46.
- No contacta a la I.U. Pascual Bravo ni al Distrito.

Todo eso requiere la aprobación de Albert (decisiones D-02 y D-03 del [plan maestro](01_PLAN_MAESTRO_DE_DISTRIBUCION.md)).
