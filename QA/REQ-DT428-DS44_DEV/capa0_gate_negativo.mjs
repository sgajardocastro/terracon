import assert from 'node:assert/strict';

const API = 'https://servidor.leanglobal.cl/lean-services-dev/api';

async function req(path, opts = {}) {
  const res = await fetch(`${API}${path}`, {
    ...opts,
    headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
  });
  let json = null;
  try { json = await res.json(); } catch {}
  return { status: res.status, json };
}

const checks = [];

// 1) mis-documentos sin JWT -> 401
{
  const r = await req('/mis-documentos');
  checks.push({ name: 'mis-documentos sin JWT -> 401', pass: r.status === 401, got: r.status });
}

// 2) enrolamiento con @terracon.cl -> 422
{
  const r = await req('/usuarios/enrolamiento', {
    method: 'PUT',
    body: JSON.stringify({
      id_user: 999999,
      email_particular: 'test@terracon.cl',
      pass_hash_fes: 'abcd',
    }),
  });
  checks.push({
    name: 'enrolamiento con @terracon.cl -> 422',
    pass: r.status === 422 && r.json?.code === 'EMAIL_CORPORATIVO_PROHIBIDO_DT428',
    got: `${r.status} ${r.json?.code || ''}`,
  });
}

// 3) fiscalizacion-dt/acceso con RUT empleador incorrecto -> 401
{
  const r = await req('/fiscalizacion-dt/acceso', {
    method: 'POST',
    body: JSON.stringify({
      rut_empleador: '11.111.111-1',
      codigo_fiscalizacion: 'CLAVE-MAL',
      rut_fiscalizador: '12.345.678-9',
      nombre_fiscalizador: 'Inspector Prueba',
      unidad_dt: 'IPT Centro',
      numero_cometido: 'COM-NEG-1',
      origen_acceso: 'REMOTO_INTERNET_DT',
    }),
  });
  checks.push({ name: 'fiscalizacion-dt/acceso RUT inválido -> 401', pass: r.status === 401, got: r.status });
}

// 4) fiscalizacion-dt/expedientes sin token DT -> 401
{
  const r = await req('/fiscalizacion-dt/expedientes');
  checks.push({ name: 'fiscalizacion-dt/expedientes sin token -> 401', pass: r.status === 401, got: r.status });
}

// 5) fiscalizacion-dt/acceso campos faltantes -> 400
{
  const r = await req('/fiscalizacion-dt/acceso', {
    method: 'POST',
    body: JSON.stringify({ rut_empleador: '76.921.766-5' }),
  });
  checks.push({ name: 'fiscalizacion-dt/acceso campos faltantes -> 400', pass: r.status === 400, got: r.status });
}

// 6) public/verificar código inexistente -> 404
{
  const r = await req('/public/verificar/ZZZZZZZZZZ');
  checks.push({ name: 'public/verificar código inexistente -> 404', pass: r.status === 404, got: r.status });
}

console.log('\n=== CAPA 0: GATE NEGATIVO DT 428 / D.S. 44 (DEV) ===');
let failed = 0;
for (const c of checks) {
  console.log(`${c.pass ? 'PASS' : 'FAIL'} | ${c.name} | got=${c.got}`);
  if (!c.pass) failed++;
}
if (failed > 0) process.exit(1);
console.log(`TOTAL: ${checks.length}/${checks.length} PASS`);
