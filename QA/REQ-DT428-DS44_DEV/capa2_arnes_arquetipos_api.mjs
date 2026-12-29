import assert from 'node:assert/strict';

const API = 'https://servidor.leanglobal.cl/lean-services-dev/api';

// Minimal valid 1x1 PNG? No, we need >= 350 bytes PNG with real pixels. Let's fetch one via minimal valid PNG or build uncompressed IDAT PNG with zlib.
import zlib from 'node:zlib';

function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i];
    for (let k = 0; k < 8; k++) crc = (crc & 1) ? (0xedb88320 ^ (crc >>> 1)) : (crc >>> 1);
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const t = Buffer.from(type, 'ascii');
  const c = Buffer.alloc(4);
  c.writeUInt32BE(crc32(Buffer.concat([t, data])), 0);
  return Buffer.concat([len, t, data, c]);
}
function makeTestSignaturePng() {
  const w = 320, h = 100;
  const raw = Buffer.alloc((w * 4 + 1) * h, 255);
  for (let y = 0; y < h; y++) {
    raw[y * (w * 4 + 1)] = 0;
    for (let x = 0; x < w; x++) {
      const wave = 50 + Math.sin(x * 0.08) * 28 + Math.cos(x * 0.19) * 10;
      if (Math.abs(y - wave) < 2.2) {
        const idx = y * (w * 4 + 1) + 1 + x * 4;
        raw[idx] = 15; raw[idx + 1] = 23; raw[idx + 2] = 42; raw[idx + 3] = 255;
      }
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; ihdr[9] = 6;
  const png = Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
  return `data:image/png;base64,${png.toString('base64')}`;
}

async function run() {
  console.log('=== CAPA 2: ARNÉS API END-TO-END DT 428 & DS 44 (DEV) ===');

  // 1) Marco normativo público
  const mRes = await fetch(`${API}/public/marco-normativo`);
  const mJson = await mRes.json();
  assert.equal(mRes.status, 200);
  assert.ok(mJson.marcos.length >= 5, 'Debe devolver los 5 ámbitos normativos');
  console.log('PASS | marco-normativo:', mJson.marcos.length, 'ámbitos');

  // 2) Login SUP2 (id_user=58)
  const loginRes = await fetch(`${API}/auth/login-email`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'SUP2@terracon.cl', password: 'TRCsup2' }),
  });
  const loginJson = await loginRes.json();
  assert.equal(loginRes.status, 200);
  assert.ok(loginJson.token, 'Debe emitir token JWT cifrado');
  const userToken = loginJson.token;
  console.log('PASS | login SUP2 -> id_user:', loginJson.user.id_user);

  // 3) Mis Documentos (aislamiento JWT real)
  const mdRes = await fetch(`${API}/mis-documentos`, {
    headers: { Authorization: `Bearer ${userToken}` },
  });
  const mdJson = await mdRes.json();
  assert.equal(mdRes.status, 200);
  assert.ok(mdJson.ok && Array.isArray(mdJson.documentos));
  console.log('PASS | mis-documentos SUP2 -> total:', mdJson.total, 'email_particular:', mdJson.perfil.email_particular);

  // 4) Acceso Autónomo Fiscalizador DT (Ord. 428 Letras a y b)
  const dtAccRes = await fetch(`${API}/fiscalizacion-dt/acceso`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      rut_empleador: '76.921.766-5',
      codigo_fiscalizacion: 'DT-TERRACON-2026',
      rut_fiscalizador: '14.555.666-7',
      nombre_fiscalizador: 'Inspectora Certificación E2E',
      email_fiscalizador: 'inspectora@dt.gob.cl',
      unidad_dt: 'IPT Santiago Centro',
      numero_cometido: 'COM-E2E-2026-01',
      origen_acceso: 'REMOTO_INTERNET_DT',
    }),
  });
  const dtAccJson = await dtAccRes.json();
  assert.equal(dtAccRes.status, 200);
  assert.ok(dtAccJson.token);
  const dtToken = dtAccJson.token;
  console.log('PASS | fiscalizacion-dt/acceso -> sesion:', dtAccJson.sesion.id_sesion_dt);

  // 5) Expedientes DT (Letras c y d)
  const expRes = await fetch(`${API}/fiscalizacion-dt/expedientes`, {
    headers: { Authorization: `Bearer ${dtToken}` },
  });
  const expJson = await expRes.json();
  assert.equal(expRes.status, 200);
  assert.ok(expJson.expedientes.length > 0, 'Debe listar expedientes reales');
  const targetDoc = expJson.expedientes.find((e) => e.sha256_hash) || expJson.expedientes[0];
  console.log('PASS | fiscalizacion-dt/expedientes -> total:', expJson.total, '| sample id_doc:', targetDoc.id_doc);

  // 6) Ver PDF real desde Portal DT + SHA-256 en header
  const pdfRes = await fetch(`${API}/fiscalizacion-dt/archivo/${targetDoc.id_doc}`, {
    headers: { Authorization: `Bearer ${dtToken}` },
  });
  assert.equal(pdfRes.status, 200);
  const pdfBuf = Buffer.from(await pdfRes.arrayBuffer());
  assert.equal(pdfBuf.subarray(0, 5).toString('ascii'), '%PDF-');
  console.log('PASS | fiscalizacion-dt/archivo -> %PDF- valid,', pdfBuf.length, 'bytes, SHA:', pdfRes.headers.get('x-content-sha256')?.slice(0, 16));

  // 7) Trazabilidad inmutable + integridad
  const trRes = await fetch(`${API}/fiscalizacion-dt/trazabilidad/${targetDoc.id_doc}`, {
    headers: { Authorization: `Bearer ${dtToken}` },
  });
  const trJson = await trRes.json();
  assert.equal(trRes.status, 200);
  assert.equal(trJson.integridad.integro, true);
  console.log('PASS | fiscalizacion-dt/trazabilidad -> integro=true, eventos:', trJson.eventos.length);

  // 8) Dossier ZIP DT (miniZipBuilder)
  const zipRes = await fetch(`${API}/fiscalizacion-dt/dossier-zip`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${dtToken}` },
    body: JSON.stringify({ ids_doc: [targetDoc.id_doc] }),
  });
  assert.equal(zipRes.status, 200);
  const zipBuf = Buffer.from(await zipRes.arrayBuffer());
  assert.equal(zipBuf.readUInt32LE(0), 0x04034b50);
  console.log('PASS | fiscalizacion-dt/dossier-zip -> valid PKZIP,', zipBuf.length, 'bytes');

  // 9) Ratificación Electrónica DT (Letra e) con canvas PNG real -> Acta PDF
  const ratRes = await fetch(`${API}/fiscalizacion-dt/ratificar`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${dtToken}` },
    body: JSON.stringify({
      id_doc_auditado: targetDoc.id_doc,
      id_survey: targetDoc.id_survey,
      resultado_fiscalizacion: 'RATIFICADO_CONFORME',
      glosa_conformidad: 'Certificación automática E2E Ord. DT N° 428/2026 Letra e en ambiente DEV.',
      codigo_confirmacion: 'DT-TERRACON-2026',
      trazo_png_base64: makeTestSignaturePng(),
    }),
  });
  const ratJson = await ratRes.json();
  assert.equal(ratRes.status, 201, JSON.stringify(ratJson));
  assert.ok(ratJson.codigo_ratificacion && ratJson.id_doc_acta_pdf);
  console.log('PASS | fiscalizacion-dt/ratificar ->', ratJson.codigo_ratificacion, '| acta id_doc:', ratJson.id_doc_acta_pdf);

  // 10) Verificador público QR del Acta de Ratificación DT
  const verRes = await fetch(`${API}/public/verificar/${encodeURIComponent(ratJson.codigo_ratificacion)}`);
  const verJson = await verRes.json();
  assert.equal(verRes.status, 200);
  assert.equal(verJson.valido, true);
  assert.equal(verJson.documento.integridad_binaria_ok, true);
  console.log('PASS | public/verificar Acta DT -> valido=true, integridad_binaria_ok=true');

  // 11) Kárdex Permanente IRL D.S. 44 Art. 15
  const kxRes = await fetch(`${API}/irl/kardex-cobertura`);
  const kxJson = await kxRes.json();
  assert.equal(kxRes.status, 200);
  assert.equal(kxJson.gatillos_legales.length, 6);
  console.log('PASS | irl/kardex-cobertura -> total:', kxJson.kpis.total, '| 6 gatillos legales OK');

  console.log('\nCAPA 2 COMPLETADA: 11/11 PASS');
}

run().catch((e) => { console.error('CAPA 2 FAIL:', e); process.exit(1); });
