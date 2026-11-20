# Aviso de alcance y limitaciones

**Gestor Documental JAL · versión 2.1.0 · 20-11-2026**

## 1. Qué es el Gestor JAL

Es una **herramienta de apoyo** para que el personal de una Junta Administradora Local (JAL) prepare, numere, registre, guarde y consulte documentos a partir de plantillas que la propia JAL define.

## 2. Qué no es

1. **No expide documentos por sí mismo.** Generar un archivo en el sistema no equivale a que la JAL haya aprobado, expedido, firmado o validado ese documento. La expedición es un acto de las personas y de la corporación competentes, bajo su responsabilidad.
2. **No verifica la información.** El sistema no comprueba que una persona viva en la dirección declarada, que su identificación sea auténtica ni que cumpla los requisitos del trámite. Esa verificación, cuando la ley o los procedimientos de la JAL la exijan, la hace la persona que atiende.
3. **No define la competencia de la JAL.** Que el sistema permita crear un tipo de documento (por ejemplo, un certificado o una constancia de residencia) **no significa** que la JAL esté facultada por la ley para expedirlo. Esa competencia la determinan las normas aplicables y debe confirmarla el área jurídica de la entidad (ver [`LEGAL-COMPLIANCE-MATRIX.md`](LEGAL-COMPLIANCE-MATRIX.md), fila sobre competencia).
4. **La imagen de la firma no es una firma digital.** El sistema inserta en el documento una imagen escaneada de la firma de la persona autorizada. Esa imagen **no es** una firma digital certificada en los términos de la Ley 527 de 1999. El valor que tenga el documento depende de las normas y procedimientos de la entidad, no del software.
5. **El contenido jurídico de las plantillas no es del software.** Los fundamentos legales, textos, advertencias y citas de normas que aparecen en las plantillas los redacta y aprueba la JAL. El software solo los reproduce. Durante esta revisión se encontraron citas en las plantillas que la JAL debe revisar con su área jurídica (ver informe, sección 8).
6. **No es un sistema de gestión documental certificado ni reemplaza el archivo institucional.** Organiza y respalda archivos, pero no aplica por sí mismo tablas de retención documental ni procedimientos archivísticos. Ver [`DATA-RETENTION.md`](DATA-RETENTION.md).
7. **No es asesoría jurídica.** Los documentos de la carpeta `legal/` son análisis y borradores para que la entidad y un abogado decidan. No son conceptos jurídicos.

## 3. Disponibilidad

La instalación actual funciona con planes gratuitos de servicios en la nube (Render, Supabase, Cloudflare). Esos planes pueden suspenderse, tener límites de uso o cambiar sus condiciones. No se garantiza disponibilidad continua. La JAL debe tener un procedimiento alternativo (por ejemplo, plantillas en papel o en Word) para cuando el sistema no esté disponible.

## 4. Sin garantías

Mientras no se defina su licencia (ver [`README-LEGAL.md`](README-LEGAL.md)), el software se entrega **en el estado en que se encuentra**, sin garantía de que esté libre de errores o sirva para un fin particular, en la máxima medida que permita la ley colombiana. Esta advertencia **no** excluye la responsabilidad que la ley no permite excluir (por ejemplo, por dolo o culpa grave) ni las obligaciones que asuma por contrato quien entregue, opere o dé soporte al sistema.

## 5. Datos personales

El software trata datos personales de ciudadanos y de usuarios internos. La responsabilidad legal por ese tratamiento corresponde a la entidad que decide para qué y cómo se usan esos datos (el **responsable del tratamiento**), no al programa. Ver [`PRIVACY-POLICY.md`](PRIVACY-POLICY.md) y [`DATA-PROCESSING.md`](DATA-PROCESSING.md).
