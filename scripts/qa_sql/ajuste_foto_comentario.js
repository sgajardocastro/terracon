const pool = require('./src/config/dbConfig');
(async () => {
  const c = pool; const S = 'sch_leansurvey_qa'; const out = {};
  try {
    await c.query('BEGIN');
    const cons = (await c.query(
      "select conname, pg_get_constraintdef(oid) def from pg_constraint where conrelid = $1::regclass and contype = 'c'", [S + '.tppd_enap_foto'])).rows;
    out.antes = cons;
    for (const k of cons.filter(x => /comentario/.test(x.def))) await c.query('ALTER TABLE ' + S + '.tppd_enap_foto DROP CONSTRAINT "' + k.conname + '"');
    await c.query("ALTER TABLE " + S + ".tppd_enap_foto ALTER COLUMN comentario SET DEFAULT ''");
    out.despues = (await c.query("select conname, pg_get_constraintdef(oid) def from pg_constraint where conrelid = $1::regclass and contype = 'c'", [S + '.tppd_enap_foto'])).rows;
    await c.query('COMMIT'); out.ok = true;
  } catch (e) { out.error = e.message; try { await c.query('ROLLBACK'); } catch (x) {} }
  finally { console.log(JSON.stringify(out, null, 1)); process.exit(0); }
})();
