const DEV_API = 'https://servidor.leanglobal.cl/lean-services-dev/api';

const checks = [
  {
    name: 'POST /sst/get-or-create sin id_proyecto ni periodo',
    method: 'POST',
    path: '/sst/get-or-create',
    body: {},
    expect: (status) => status === 400 || status === 422
  },
  {
    name: 'POST /sst/accidentabilidad sin id_informe',
    method: 'POST',
    path: '/sst/accidentabilidad',
    body: { nombre_trabajador: 'TEST' },
    expect: (status) => status === 400 || status === 422
  },
  {
    name: 'POST /sst/incidentes sin id_informe',
    method: 'POST',
    path: '/sst/incidentes',
    body: { descripcion: 'TEST' },
    expect: (status) => status === 400 || status === 422
  },
  {
    name: 'GET /sst/dashboard-kpis con proyecto_id=999999 (inexistente)',
    method: 'GET',
    path: '/sst/dashboard-kpis?proyecto_id=999999',
    expect: (status, json) => status === 200 && json && typeof json === 'object'
  },
  {
    name: 'GET /sst/informes-estados responde HTTP 200 array (D1)',
    method: 'GET',
    path: '/sst/informes-estados',
    expect: (status, json) => status === 200 && Array.isArray(json)
  }
];

let failed = 0;
for (const c of checks) {
  const opts = { method: c.method, headers: { 'Content-Type': 'application/json' } };
  if (c.body !== undefined) opts.body = JSON.stringify(c.body);
  const res = await fetch(`${DEV_API}${c.path}`, opts);
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch (_) {}
  const ok = c.expect(res.status, json);
  console.log(`[${ok ? 'PASS' : 'FAIL'}] ${c.name} -> HTTP ${res.status} | body=${text.slice(0, 180)}`);
  if (!ok) failed++;
}

console.log(`\nRESUMEN CAPA 0: ${checks.length - failed}/${checks.length} PASS, ${failed} FAIL`);
process.exit(failed > 0 ? 1 : 0);
