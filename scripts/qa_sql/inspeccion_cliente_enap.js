const pool = require('./src/config/dbConfig');
(async () => {
  const c = pool; const out = {};
  try {
    await c.query('BEGIN READ ONLY');
    const S = 'sch_leansurvey_qa';
    const run = async (k, sql, p) => { try { out[k] = (await c.query(sql, p)).rows; } catch (e) { out[k] = 'ERR ' + e.message; await c.query('ROLLBACK'); await c.query('BEGIN READ ONLY'); } };
    await run('plantillas_enap', "select id_template, name_template_srv, codi_template_srv, id_empresa_cliente, id_flow_tmpl from " + S + ".tsrv_templates where id_template between 200 and 215 order by 1");
    await run('empresas_en_templates', "select id_empresa_cliente, count(*) n from " + S + ".tsrv_templates group by 1 order by 1");
    await run('tablas_survey_con_empresa', "select table_name, column_name from information_schema.columns where table_schema=$1 and column_name='id_empresa_cliente' order by 1", [S]);
    await run('empresas_enap_like', "select id_empresa, name_empresa, razon_social, rut_empresa from " + S + ".tpar_empresas where name_empresa ilike '%enap%' or razon_social ilike '%enap%' or razon_social ilike '%petr%'");
    await c.query('ROLLBACK');
  } catch (e) { out.error = e.message; }
  finally { console.log(JSON.stringify(out, null, 1)); process.exit(0); }
})();
