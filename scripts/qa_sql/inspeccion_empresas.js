const pool = require('./src/config/dbConfig');
(async () => {
  const c = pool; const out = {};
  try {
    await c.query('BEGIN READ ONLY');
    const S = 'sch_leansurvey_qa';
    out.cols = (await c.query("select column_name, is_nullable, column_default, data_type from information_schema.columns where table_schema=$1 and table_name='tpar_empresas' order by ordinal_position", [S])).rows;
    out.rows = (await c.query('select * from ' + S + '.tpar_empresas order by 1')).rows;
    await c.query('ROLLBACK');
  } catch (e) { out.error = e.message; }
  finally { console.log(JSON.stringify(out)); process.exit(0); }
})();
