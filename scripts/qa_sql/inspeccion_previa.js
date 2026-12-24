const pool = require('./src/config/dbConfig');
(async () => {
  const c = pool; const out = {};
  try {
    await c.query('BEGIN READ ONLY');
    const S = 'sch_leansurvey_qa';
    const run = async (k, sql, p) => { try { out[k] = (await c.query(sql, p)).rows; } catch (e) { out[k] = 'ERR ' + e.message; await c.query('ROLLBACK'); await c.query('BEGIN READ ONLY'); } };
    await run('proy_cols', "select column_name, is_nullable, column_default, data_type from information_schema.columns where table_schema=$1 and table_name='tpry_proyecto' order by ordinal_position", [S]);
    await run('proy10', "select * from " + S + ".tpry_proyecto where id_proyecto=10");
    await run('proy1_tipo_estado', "select id_proyecto, id_proyecto_tipo, id_proyecto_estado, id_empresa, id_empresa_cliente from " + S + ".tpry_proyecto");
    await run('tablas_empresa', "select table_name from information_schema.tables where table_schema=$1 and (table_name like '%empresa%' or table_name like '%cliente%') order by 1", [S]);
    await run('tablas_archivo', "select table_name from information_schema.tables where table_schema=$1 and table_name like '%archivo%' order by 1", [S]);
    await run('seq_proyecto', "select pg_get_serial_sequence('" + S + ".tpry_proyecto','id_proyecto') as seq");
    await run('tppd_enap_existe', "select table_name from information_schema.tables where table_schema=$1 and table_name like 'tppd_enap%'", [S]);
    await run('privs', "select current_user, has_schema_privilege(current_user, $1, 'CREATE') as can_create", [S]);
    await run('tipo_estado_valores', "select 'tipo' k, id_proyecto_tipo id, count(*) from " + S + ".tpry_proyecto group by 2");
    await c.query('ROLLBACK');
  } catch (e) { out.error = e.message; }
  finally { console.log(JSON.stringify(out, null, 1)); process.exit(0); }
})();
