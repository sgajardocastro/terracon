const BASE = 'https://servidor.leanglobal.cl/lean-services-qa/api/ppd-enap';
const j = async (m, p, b) => {
  const r = await fetch(BASE + p, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined });
  let d; try { d = await r.json(); } catch (e) { d = null; }
  return { s: r.status, d };
};
const ok = (name, cond, extra = '') => console.log((cond ? 'OK   ' : 'FALLA') + ' ' + name + (extra ? ' -> ' + extra : ''));
(async () => {
  const FECHA = '2030-01-01';
  let r = await j('GET', '/maestro');
  ok('maestro 74 codigos', r.s === 200 && r.d.total === 74, r.s + ' total=' + (r.d && r.d.total));

  const ids = [];
  for (const [n, c] of [['TEST Supervisor', 'Supervisor'], ['TEST Trabajador A', 'M1'], ['TEST Trabajador B', 'M1']]) {
    r = await j('POST', '/personas', { id_proyecto: 11, nombre: n, cargo: c });
    ids.push(r.d && r.d.id_persona);
  }
  ok('3 personas de prueba creadas', ids.every(Boolean), ids.join(','));
  r = await j('GET', '/personas?id_proyecto=11');
  ok('listar dotacion', r.s === 200 && r.d.personas.length >= 3, 'n=' + r.d.personas.length);

  const doc = {
    id_proyecto: 11, fecha: FECHA, jornada_hh: 8, hora_inicio: '08:00', hora_termino: '18:00', lat_ref: -34.815, lon_ref: -71.06,
    personas: ids,
    actividades: [
      { orden: 1, codigo: 'AAPP001', hh: [{ id_persona: ids[0], horas: 8 }] },
      { orden: 2, codigo: 'CCFF001', avance_dia: 12, unidad_avance: 'm', hh: [{ id_persona: ids[1], horas: 9 }, { id_persona: ids[2], horas: 5 }] },
      { orden: 3, codigo: 'RRFF002', hh: [] }
    ],
    recursos: [{ tipo: 'EQUIPO', nombre: 'Excavadora', cantidad: 1 }, { tipo: 'MATERIAL', nombre: 'Pertigas', unidad: 'unid', cantidad: 4 }],
    fotos: [{ tomada_en: '2030-01-01T13:40:52-03:00', latitud: -34.8146, longitud: -71.0594, precision_m: 6, comentario: '', orden_actividad: 2 }]
  };
  r = await j('PUT', '/parte', doc);
  const cods = r.d && r.d.validacion ? r.d.validacion.errores.map(e => e.codigo).sort().join(',') : '';
  ok('guardar borrador (201) con errores esperados', r.s === 201 && cods === 'FOTO_SIN_COMENTARIO,HH_EXCEDIDAS', r.s + ' errores=' + cods + ' folio=' + (r.d && r.d.cabecera && r.d.cabecera.folio));
  const idParte = r.d && r.d.cabecera && r.d.cabecera.id_parte;
  ok('totales calculados', r.d && Number(r.d.cabecera.total_hh) === 22 && r.d.cabecera.total_actividades === 3 && r.d.cabecera.total_fotos === 1, JSON.stringify({ hh: r.d.cabecera.total_hh, act: r.d.cabecera.total_actividades, fotos: r.d.cabecera.total_fotos }));

  r = await j('POST', '/firmar', { id_parte: idParte, id_user: 327, nuevaFirma: { firma: { rol: 'SUP_TERRENO' } } });
  ok('firmar con errores se rechaza (422)', r.s === 422, String(r.s));

  r = await j('PUT', '/parte', { ...doc, id_proyecto: 11, actividades: [{ orden: 1, codigo: 'ZZZZ999', hh: [] }] });
  ok('codigo inexistente se rechaza (422)', r.s === 422, String(r.s));

  doc.actividades[1].hh = [{ id_persona: ids[1], horas: 8 }, { id_persona: ids[2], horas: 8 }];
  doc.fotos[0].comentario = 'Zanja abierta conforme a plano';
  r = await j('PUT', '/parte', doc);
  ok('corregir y guardar (200) sin errores', r.s === 200 && r.d.validacion.firmable, r.s + ' avisos=' + r.d.validacion.avisos.map(a => a.codigo).join(','));

  r = await j('POST', '/firmar', { id_parte: idParte, id_user: 327, hash_sha256: 'a'.repeat(64), nuevaFirma: { firma: { rol: 'SUP_TERRENO', codigo_fes: 'FES-TEST' } } });
  ok('firmar (200)', r.s === 200 && r.d.parte.estado === 'FIRMADO', r.s + ' ' + (r.d.parte && r.d.parte.estado));

  r = await j('PUT', '/parte', doc);
  ok('editar firmado se rechaza (409)', r.s === 409, String(r.s));
  r = await j('POST', '/firmar', { id_parte: idParte });
  ok('firmar de nuevo se rechaza (409)', r.s === 409, String(r.s));

  r = await j('GET', `/partes?id_proyecto=11&desde=${FECHA}&hasta=${FECHA}`);
  ok('listar partes', r.s === 200 && r.d.partes.length === 1 && r.d.partes[0].estado === 'FIRMADO', JSON.stringify(r.d.partes && r.d.partes[0]));
  r = await j('GET', `/parte?id_proyecto=11&fecha=${FECHA}`);
  ok('leer parte por fecha', r.s === 200 && r.d.actividades.length === 3 && r.d.fotos.length === 1 && r.d.fotos[0].orden_actividad === 2, r.s + '');
  console.log('IDS_PRUEBA', JSON.stringify({ idParte, personas: ids }));
})().catch(e => { console.error('ERROR', e); process.exit(1); });
