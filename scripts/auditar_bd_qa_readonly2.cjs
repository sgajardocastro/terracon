const { NodeSSH } = require('../lg-terracon-main/node_modules/node-ssh');
const fs = require('fs');
const path = require('path');
const ssh = new NodeSSH();
const base = '/home/nodeadmin/proyectos/lean-services-qa';
const q = `
const pool = require('./src/config/dbConfig');
(async () => {
  const c = pool; const out = {};
  try {
    await c.query('BEGIN READ ONLY');
    const S = 'sch_leansurvey_qa';
    const run = async (k, sql, p) => { try { out[k] = (await c.query(sql, p)).rows; } catch (e) { out[k] = 'ERR ' + e.message; } };
    await run('proyectos', "select id_proyecto, codi_proyecto, nombre_proyecto, id_empresa_cliente from " + S + ".tpry_proyecto order by 1");
    await run('gantt_por_proyecto', "select id_proyecto, count(*) tareas from " + S + ".tpry_gantt_tarea_v3 group by 1 order by 1");
    await run('cols_templates', "select column_name from information_schema.columns where table_schema=$1 and table_name='tsrv_templates' order by ordinal_position", [S]);
    await run('cols_proyecto', "select column_name from information_schema.columns where table_schema=$1 and table_name='tpry_proyecto' order by ordinal_position", [S]);
    await run('empresas', "select * from " + S + ".tcli_empresa limit 0");
    await run('usuarios_clave', "select id_user, name_frst, apellido_pat, email from " + S + ".tusr_user where email ilike '%ngandara%' or email ilike '%llopez@terracon%' or email ilike '%jperez%' or email ilike '%caguilera%' or email ilike '%marcelo%' or email ilike '%lara%' limit 20");
    await c.query('ROLLBACK');
  } catch (e) { out.error = e.message; }
  finally { console.log(JSON.stringify(out)); process.exit(0); }
})();
`;
(async () => {
  await ssh.connect({ host: 'servidor.leanglobal.cl', port: 1295, username: 'root', password: 'lgbl2025.' });
  const b64 = Buffer.from(q, 'utf8').toString('base64');
  const r = await ssh.execCommand(`cd ${base} && timeout 40 su nodeadmin -c "node -e \\"eval(Buffer.from('${b64}','base64').toString())\\"" 2>&1 < /dev/null`);
  const line = r.stdout.split('\n').find(l => l.startsWith('{'));
  const o = line ? JSON.parse(line) : { raw: r.stdout };
  for (const k of Object.keys(o)) console.log('=== ' + k + '\n' + (typeof o[k] === 'string' ? o[k] : o[k].map(x => JSON.stringify(x)).join('\n')));

  // Copia local de solo lectura del código fuente del backend QA (sin node_modules ni .env)
  const dest = path.join(__dirname, '../scratch/backend_qa_copy');
  fs.mkdirSync(dest, { recursive: true });
  const res = await ssh.getDirectory(dest, base + '/src', { recursive: true, concurrency: 5, validate: (p) => !/node_modules|\.env/.test(p) });
  console.log('Copia local de src:', res ? 'OK' : 'con errores', '->', dest);
  ssh.dispose();
})().catch(e => { console.error(e); process.exit(1); });
