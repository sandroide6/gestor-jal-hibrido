'use strict';
const fs = require('fs');
const path = require('path');
const cj = require('../utils/configuracionJal');
const { variablesInstitucionales } = require('../utils/institucion');

const JAL_ID = '00000000-0000-0000-0000-000000000001';
const estadoBase = () => ({
  jal: { id: JAL_ID, name: 'JAL X', logo_url: null, config: { codigo_dependencia: null } },
  tipos: [
    { id: '00000000-0000-0000-0000-000000000025', name: 'Carta Labor Social', active: true, tipo_tramite: 'salida', template_path: 'plantillas/Carta Labor Social.docx' },
    { id: '00000000-0000-0000-0000-000000000024', name: 'Certificado de Liderazgo', active: true, tipo_tramite: 'salida', template_path: 'plantillas/Certificado Liderazgo.docx' },
  ],
  usuarios: [
    { id: 'a1', email: 'admin@example.org', name: 'Admin', role: 'administrador', active: true, cargo_titulo: null },
    { id: 'e1', email: 'edil@example.org', name: 'Edil', role: 'edil', active: true, cargo_titulo: null },
  ],
});

describe('validarConfiguracion', () => {
  it('acepta el ejemplo versionado', () => {
    const ejemplo = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'config-jal', 'ejemplo.json'), 'utf8'));
    expect(() => cj.validarConfiguracion(ejemplo)).not.toThrow();
  });
  it('rechaza roles inexistentes y correos repetidos', () => {
    expect(() => cj.validarConfiguracion({ jal_id: JAL_ID, usuarios: [{ nombre: 'Xx', correo: 'x@example.org', rol: 'superadmin' }] })).toThrow(/inválido/);
    expect(() => cj.validarConfiguracion({ jal_id: JAL_ID, usuarios: [
      { nombre: 'Xx', correo: 'x@example.org', rol: 'edil' }, { nombre: 'Yy', correo: 'X@example.org', rol: 'edil' },
    ] })).toThrow(/repetidos/);
  });
});

describe('planificar', () => {
  it('renombra y desactiva tipos, crea y actualiza usuarios, sin tocar a quien no está en el archivo', () => {
    const config = cj.validarConfiguracion({
      jal_id: JAL_ID,
      jal: { codigo_dependencia: 'JALC12', institucion: { ciudad: 'Medellín', correo: 'jal@example.org' } },
      tipos_documento: [
        { id: '00000000-0000-0000-0000-000000000025', nombre: 'Certificado Labor Social' },
        { id: '00000000-0000-0000-0000-000000000024', activo: false },
      ],
      usuarios: [
        { nombre: 'Edil', correo: 'EDIL@example.org', rol: 'edil', cargo: ' Edil secretaria ' },
        { nombre: 'Nueva Auxiliar', correo: 'aux@example.org', rol: 'auxiliar' },
      ],
    });
    const plan = cj.planificar(config, estadoBase(), { plantillasDisponibles: [] });
    expect(plan.errores).toEqual([]);
    expect(plan.jal.config).toEqual({ codigo_dependencia: 'JALC12', institucion: { ciudad: 'Medellín', correo: 'jal@example.org' } });
    expect(plan.tipos).toEqual([
      { id: '00000000-0000-0000-0000-000000000025', nombre: 'Carta Labor Social', cambios: { name: 'Certificado Labor Social' } },
      { id: '00000000-0000-0000-0000-000000000024', nombre: 'Certificado de Liderazgo', cambios: { active: false } },
    ]);
    expect(plan.usuarios).toEqual([
      { accion: 'actualizar', id: 'e1', correo: 'edil@example.org', cambios: { cargo_titulo: 'Edil secretaria' } },
      { accion: 'crear', correo: 'aux@example.org', datos: { name: 'Nueva Auxiliar', email: 'aux@example.org', role: 'auxiliar', active: true, cargo_titulo: null } },
    ]);
    expect(plan.advertencias.join(' ')).toMatch(/a\*\*\*@e\*\*\*\.org \(administrador\) no está en el archivo/);
  });

  it('es idempotente: aplicar dos veces el mismo archivo no produce cambios', () => {
    const config = cj.validarConfiguracion({ jal_id: JAL_ID, usuarios: [{ nombre: 'Edil', correo: 'edil@example.org', rol: 'edil' }] });
    const plan = cj.planificar(config, estadoBase());
    expect(plan.usuarios).toEqual([]);
  });

  it('no deja la JAL sin administrador activo', () => {
    const config = cj.validarConfiguracion({ jal_id: JAL_ID, usuarios: [{ nombre: 'Admin', correo: 'admin@example.org', rol: 'edil' }] });
    expect(cj.planificar(config, estadoBase()).errores).toContain('La JAL quedaría sin ningún administrador activo.');
  });

  it('rechaza tipos inexistentes, plantillas que no están en el servidor y correos de otra JAL', () => {
    const config = cj.validarConfiguracion({
      jal_id: JAL_ID,
      tipos_documento: [
        { nombre_actual: 'No existe', activo: true },
        { id: '00000000-0000-0000-0000-000000000025', plantilla: 'Otra.docx' },
      ],
      usuarios: [{ nombre: 'Persona', correo: 'otra@example.org', rol: 'edil' }],
    });
    const plan = cj.planificar(config, estadoBase(), { plantillasDisponibles: ['Carta Labor Social.docx'], usuariosOtrasJal: ['otra@example.org'] });
    expect(plan.errores).toHaveLength(3);
  });
});

describe('código de dependencia', () => {
  it('avisa si la JAL no tiene código propio y rechaza un código que ya usa otra JAL', () => {
    const sinCodigo = cj.planificar(cj.validarConfiguracion({ jal_id: JAL_ID }), estadoBase());
    expect(sinCodigo.advertencias.join(' ')).toMatch(/no tiene código de dependencia propio/);
    const repetido = cj.planificar(cj.validarConfiguracion({ jal_id: JAL_ID, jal: { codigo_dependencia: 'jalc12' } }), estadoBase(), { codigosOtrasJal: ['JALC12'] });
    expect(repetido.errores.join(' ')).toMatch(/JALC12 ya lo usa otra JAL/);
    expect(repetido.jal.config.codigo_dependencia).toBe('JALC12');
  });
});

describe('revisarPlantilla con las plantillas reales', () => {
  const dir = path.join(__dirname, '..', '..', 'plantillas');
  it('la citación usa {cargo_citado} y {jal_correo}, y ya no el marcador XXXXX', () => {
    const buf = fs.readFileSync(path.join(dir, 'Citaciones Sesiones.docx'));
    const r = cj.revisarPlantilla(buf, [{ name: 'nombre_directivo' }, { name: 'cargo_citado' }]);
    expect(r.etiquetas).toEqual(expect.arrayContaining(['cargo_citado', 'jal_correo', 'cargo']));
    expect(r.faltantes).not.toContain('jal_correo');
    const PizZip = require('pizzip');
    const texto = new PizZip(buf).file('word/document.xml').asText();
    expect(texto).not.toContain('XXXXX');
  });
  it('detecta una variable que el formulario no pide', () => {
    const buf = fs.readFileSync(path.join(dir, 'Comunicado Oficial.docx'));
    const r = cj.revisarPlantilla(buf, [{ name: 'fecha' }, { name: 'destinatario' }, { name: 'asunto' }]);
    expect(r.faltantes).toEqual(['contenido']);
    expect(r.imprimeRadicado).toBe(true);
  });
});

describe('variablesInstitucionales', () => {
  it('usa Medellín si la ciudad no está configurada y el nombre de la JAL como nombre corto', () => {
    expect(variablesInstitucionales({ name: 'JAL X', config: {} })).toMatchObject({ jal_ciudad: 'Medellín', jal_nombre_corto: 'JAL X', jal_correo: '' });
    expect(variablesInstitucionales({ name: 'JAL X', config: { institucion: { ciudad: 'Bello' } } }).jal_ciudad).toBe('Bello');
  });
});
