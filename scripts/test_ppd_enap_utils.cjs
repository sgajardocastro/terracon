const fs = require('fs');
const path = require('path');
(async () => {
  const src = fs.readFileSync(path.join(__dirname, '../src/utils/ppdEnap.js'), 'utf8');
  const tmp = path.join(__dirname, '../scratch/_ppdEnap_test.mjs');
  fs.mkdirSync(path.dirname(tmp), { recursive: true });
  fs.writeFileSync(tmp, src, 'utf8');
  const u = await import('file:///' + tmp.replace(/\\/g, '/'));
  let fallas = 0;
  const ok = (n, c, x = '') => { console.log((c ? 'OK   ' : 'FALLA') + ' ' + n + (x ? ' -> ' + x : '')); if (!c) fallas++; };

  // construirDias: hoy martes 2026-11-17; lunes 16 con borrador, viernes 13 firmado
  const partes = [{ fecha: '2026-11-16', estado: 'BORRADOR', total_hh: 20 }, { fecha: '2026-11-13', estado: 'FIRMADO', total_hh: 64 }, { fecha: '2026-11-17', estado: 'BORRADOR', total_hh: 8 }];
  const d = u.construirDias(partes, 10, '2026-11-17');
  const est = d.map((x) => x.estado[0]).join('');
  ok('linea de tiempo de 10 dias', d.length === 10 && d[0].fecha === '2026-11-17', est);
  ok('hoy en curso, lunes pendiente, dom/sab sin faena, viernes firmado, jueves sin parte', d[0].estado === 'today' && d[1].estado === 'pending' && d[2].estado === 'none' && d[3].estado === 'none' && d[4].estado === 'signed' && d[5].estado === 'missing', d.slice(0, 6).map((x) => x.estado).join(','));

  // estado, validacion y payload
  const s = u.estadoVacio(11, '2026-11-17');
  s.personas = [1, 2, 3];
  s.actividades = [
    { orden: 1, codigo: 'AAPP001', avance_dia: '', unidad_avance: 'm', hh: { 1: 8 } },
    { orden: 2, codigo: 'CCFF001', avance_dia: '12', unidad_avance: 'm', hh: { 2: 9, 3: 5 } },
    { orden: 3, codigo: 'RRFF002', avance_dia: '', unidad_avance: 'm', hh: {} }
  ];
  s.equipos = { Excavadora: 1 }; s.materiales = { Pertigas: 4 };
  s.fotos = [{ uuid_cliente: 'f1', id_archivo: 'a.jpg', tomada_en: '2026-11-17T13:40:52-03:00', latitud: -34.8, longitud: -71.0, precision_m: 6, comentario: '', codigo_actividad: 'CCFF001' }];
  const cat = [{ id_persona: 1, nombre: 'Sup' }, { id_persona: 2, nombre: 'A' }, { id_persona: 3, nombre: 'B' }];
  let v = u.validar(s, cat);
  ok('errores: HH excedidas y foto sin comentario', v.errores.length === 2 && !v.firmable, v.errores.map((e) => e.mensaje).join(' | '));
  ok('avisos: HH libres y actividad sin personal', v.avisos.length === 2, v.avisos.map((e) => e.mensaje).join(' | '));
  ok('total HH 22', u.totalHH(s) === 22, String(u.totalHH(s)));
  s.actividades[1].hh = { 2: 8, 3: 8 }; s.fotos[0].comentario = 'Zanja abierta';
  v = u.validar(s, cat);
  ok('corregido: firmable', v.firmable && v.errores.length === 0);
  const p = u.payloadDesdeEstado(s);
  ok('payload: 3 actividades, 2 recursos, foto ligada a orden 2', p.actividades.length === 3 && p.recursos.length === 2 && p.fotos[0].orden_actividad === 2, JSON.stringify({ a: p.actividades.length, r: p.recursos.length, o: p.fotos[0].orden_actividad }));
  ok('payload: horas en formato del backend', p.actividades[1].hh.length === 2 && p.actividades[1].hh[0].id_persona === 2 && p.actividades[1].avance_dia === 12, JSON.stringify(p.actividades[1]));
  ok('payload: actividad sin horas no envia hh', p.actividades[2].hh.length === 0);

  // ida y vuelta con el documento del backend
  const doc = {
    cabecera: { id_parte: 5, id_proyecto: 11, fecha: '2026-11-17', folio: 'PPD-ENAP-HSF-20261117-001', estado: 'BORRADOR', jornada_hh: '8.0', hora_inicio: '08:00', hora_termino: '18:00', lat_ref: '-34.815000', lon_ref: '-71.060000', observaciones: null, uuid_cliente: 'u1' },
    personas: [{ id_persona: 1, presente: true }, { id_persona: 2, presente: true }],
    actividades: [{ orden: 1, codigo: 'AAPP001', avance_dia: null, unidad_avance: null, hh: [{ id_persona: 1, horas: 8 }] }],
    recursos: [{ tipo: 'EQUIPO', nombre: 'Excavadora', cantidad: '1.00' }, { tipo: 'MATERIAL', nombre: 'Pertigas', cantidad: '4.00' }],
    fotos: [{ id_archivo: 'a.jpg', tomada_en: '2026-11-17T16:40:52.000Z', latitud: '-34.814600', longitud: '-71.059400', precision_m: '6.0', comentario: 'ok', uuid_cliente: 'f9', codigo_actividad: 'AAPP001' }]
  };
  const e2 = u.estadoDesdeDoc(doc);
  const p2 = u.payloadDesdeEstado(e2);
  ok('ida y vuelta del documento', e2.personas.length === 2 && e2.equipos.Excavadora === 1 && e2.materiales.Pertigas === 4 && p2.fotos[0].orden_actividad === 1 && p2.lat_ref === -34.815, JSON.stringify({ h: p2.jornada_hh, lat: p2.lat_ref }));
  ok('fechas: diaLargo y fin de semana', u.diaLargo('2026-11-17') === 'Martes 17 de noviembre' && u.esFinDeSemana('2026-11-14') && !u.esFinDeSemana('2026-11-16'), u.diaLargo('2026-11-17'));
  ok('sha256 del PIN', (await u.sha256Hex('1234')) === '03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4');
  try { fs.unlinkSync(tmp); } catch (e) {}
  process.exitCode = fallas ? 1 : 0;
})().catch((e) => { console.error(e); process.exit(1); });
