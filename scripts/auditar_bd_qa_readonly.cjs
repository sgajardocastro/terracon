const { NodeSSH } = require('../lg-terracon-main/node_modules/node-ssh');
const ssh = new NodeSSH();
const base = '/home/nodeadmin/proyectos/lean-services-qa';
const q = `
const pool = require('./src/config/dbConfig');
(async () => {
  const c = pool;
  const out = {};
  try {
    await c.query('BEGIN READ ONLY');
    const S = 'sch_leansurvey_qa';
    const run = async (k, sql, p) => { try { out[k] = (await c.query(sql, p)).rows; } catch (e) { out[k] = 'ERR ' + e.message; } };
    await run('cols_tppd', "select table_name, column_name, data_type from information_schema.columns where table_schema=$1 and table_name like 'tppd%' order by table_name, ordinal_position", [S]);
    await run('tablas_candidatas', "select table_name from information_schema.tables where table_schema=$1 and (table_name like 'tppd%' or table_name like 'tpry%' or table_name like 'tcfg%' or table_name like 'tmae%' or table_name like 'tenap%') order by 1", [S]);
    await run('proyectos_enap', "select id_proyecto, codi_proyecto, nombre_proyecto, id_empresa_cliente from " + S + ".tpry_proyecto where nombre_proyecto ilike '%enap%' or nombre_proyecto ilike '%margarita%' or nombre_proyecto ilike '%oleoducto%' order by 1 limit 20");
    await run('cnt_ppd', "select count(*) as cab from " + S + ".tppd_diario_actividad");
    await run('ppd_proyectos', "select id_proyecto, count(*) n, min(fecha) desde, max(fecha) hasta from " + S + ".tppd_diario_actividad group by 1 order by 1");
    await run('templates_enap', "select id_template, name_tmpl, id_flow_tmpl from " + S + ".tsrv_templates where id_template between 206 and 210 order by 1");
    await c.query('ROLLBACK');
  } catch (e) { out.error = e.message; }
  finally { console.log(JSON.stringify(out, null, 1)); process.exit(0); }
})();
`;
(async () => {
  await ssh.connect({ host: 'servidor.leanglobal.cl', port: 1295, username: 'root', password: 'lgbl2025.' });
  const b64 = Buffer.from(q, 'utf8').toString('base64');
  const cmd = `cd ${base} && timeout 40 su nodeadmin -c "node -e \\"eval(Buffer.from('${b64}','base64').toString())\\"" 2>&1 < /dev/null`;
  const r = await ssh.execCommand(cmd);
  console.log('exit', r.code);
  console.log(r.stdout || r.stderr);
  ssh.dispose();
})().catch(e => { console.error(e); process.exit(1); });
