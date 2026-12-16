# Gestor JAL: propuesta de implementación institucional

**Para:** ediles, responsables administrativos de las Juntas Administradoras Locales y entidades que acompañan su gestión.
**Versión:** borrador del 26-11-2026, para revisión. No es una oferta ni un compromiso de ninguna entidad.

---

## Qué es

El Gestor JAL es un aplicativo web, gratuito, con el que una Junta Administradora Local **crea sus documentos oficiales** (certificados, citaciones, comunicados) con número de radicado, la firma registrada de quien emite y copia en PDF y Word, y **lleva el registro** de quién hizo qué. Funciona en computador y en celular, y sigue funcionando si se va el internet.

Lo creó **Santiago Andrés Echeverri Montoya** para la JAL de la Comuna 12 – La América, en Medellín, donde está en uso.

## Qué necesidad resuelve

| Antes | Con el Gestor JAL |
|---|---|
| Cada documento se arma a mano en Word, copiando el anterior | Se llena un formulario y el documento sale con el formato oficial |
| Numeración a mano, con riesgo de repetir o saltar números | Radicado automático, sin duplicados, con libro de radicación anual (Acuerdo AGN 001 de 2024) |
| Copias dispersas en computadores personales | Cada documento queda en el Drive de la JAL y se puede buscar |
| No se sabe quién emitió qué | Registro de actividades y revisión por los ediles |

## Cómo funciona

1. La persona entra con su usuario.
2. Elige el tipo de documento y llena los datos.
3. Revisa y confirma.
4. Descarga el PDF para imprimir. El documento queda guardado con su radicado.

## Beneficios que se pueden demostrar

- Formatos iguales para todos los documentos de la JAL.
- Radicado consecutivo sin duplicados, también cuando se trabaja sin internet.
- Documentos que no se pierden: copia verificada en el Drive de la JAL y respaldo diario cifrado.
- Diseño accesible, revisado con herramientas automáticas de accesibilidad (sin errores en 14 pantallas).
- Sin costo de software ni de servidores dentro de la capacidad gratuita.
- **Cada JAL con su propia instalación**: sus propias cuentas, su base de datos, su Drive, sus usuarios y su radicado. Ninguna JAL comparte servidor ni datos con otra.

## Condiciones de gratuidad

| Es gratuito | No es gratuito |
|---|---|
| El software (licencia libre, por confirmar con la entidad contratante) | El tiempo de las personas que lo administran y aprenden |
| Los servidores, dentro de la capacidad de los planes gratuitos | Si una entidad decide ampliar la capacidad más allá de lo gratuito (opcional; por ejemplo ≈ 32 USD al mes por instalación, precios de noviembre de 2026) |
| No pide tarjeta de crédito, suscripciones ni servicios de pago | — |

## Límites y riesgos que la JAL debe conocer

- Los servidores gratuitos **se duermen** de noche y tardan hasta un minuto en despertar.
- Los planes gratuitos tienen topes. Una sola JAL queda muy por debajo de ellos, y aun así se revisan cada mes.
- Las cuentas se abren con **el correo de la JAL**, no con el de un edil, para que no se pierdan cuando cambie el periodo.
- Los proveedores pueden cambiar sus condiciones. Hay alternativas documentadas.
- Algunos documentos que emiten las JAL (por ejemplo, el «certificado de residencia») deben revisarse jurídicamente para confirmar que están dentro de sus funciones.
- El uso con datos reales de ciudadanos requiere que la entidad responsable de esos datos lo autorice.

## Cómo se implementa

En 7 pasos, de la recepción de los datos a la firma de actas: 21 horas de trabajo continuo en la versión en línea y 19 horas en la versión instalada (unos 2,5 días hábiles). Detalle en el [resumen para administrativos](../ENTREGA-OFICIAL/RESUMEN_PARA_ADMINISTRATIVOS.md#6-tiempo-de-implementación-por-jal).

| Momento | Qué pasa |
|---|---|
| 1. Presentación y solicitud | La JAL conoce el aplicativo y, si quiere, lo solicita por escrito |
| 2. Diagnóstico | Se identifican sus documentos, sus personas y su equipo |
| 3. Instalación y configuración | La JAL abre sus cuentas gratuitas y se instala su copia; luego su nombre, sus plantillas, su radicado, sus usuarios y su Drive |
| 4. Capacitación | Sesiones cortas y prácticas; manual impreso |
| 5. Piloto | Uso real con acompañamiento |
| 6. Validación y entrega | La JAL decide y se firman actas |
| 7. Seguimiento | Revisión mensual y soporte |

## Qué aporta cada institución

| La JAL | La coordinación del programa (hoy el proyecto; después, la entidad que se designe, probablemente el Distrito) |
|---|---|
| Una decisión escrita de usarlo | La instalación técnica, como miembro invitado en las cuentas de la JAL |
| Un correo propio de la JAL y sus cuentas gratuitas de servidores, sin tarjeta | Las versiones y actualizaciones del software |
| Un administrador funcional y un suplente | Un responsable técnico y su suplente |
| Sus plantillas vigentes y su logo autorizado | La designación del responsable del tratamiento de datos |
| Una cuenta de Google de la JAL (no de una persona) | El acompañamiento del piloto |
| Un computador con internet en la sede | — |
| Tiempo para capacitarse (2 a 3 horas) | — |

## Cómo se protege la información

- Cada JAL tiene su propia base de datos: ninguna otra JAL puede ver sus documentos.
- Contraseñas personales, cambio obligatorio al primer ingreso, bloqueo tras intentos fallidos y verificación en dos pasos.
- Los documentos no se borran: se anulan dejando el motivo.
- Respaldo diario cifrado con prueba automática de restauración.
- Las pruebas se hacen con datos inventados.

## Cómo se garantiza la continuidad

- Las cuentas de los servidores son de la JAL, no de una persona, con dos administradores.
- Manuales de instalación, configuración, uso, administración y mantenimiento.
- El código queda disponible con licencia para que cualquier técnico lo mantenga.
- La JAL puede retirarse en cualquier momento con todos sus documentos y su libro de radicación.

## Cómo solicitarlo

1. Diligenciar el formulario de diagnóstico institucional (formato F-04).
2. Enviarlo con la decisión de la JAL a la coordinación del programa.
3. Acordar la fecha de la presentación y del diagnóstico.

**Estado a 26-11-2026:** la distribución a otras JAL depende de decisiones institucionales pendientes (licencia y titularidad del software, responsable de los datos y entidad que asumirá la coordinación). Ninguna implementación está aprobada todavía.
