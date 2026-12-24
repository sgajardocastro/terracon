const pool = require('./src/config/dbConfig');
(async () => {
  const c = pool; const S = 'sch_leansurvey_qa'; const out = {};
  try {
    await c.query('BEGIN');
    out.partes = (await c.query("DELETE FROM " + S + ".tppd_enap_parte WHERE id_proyecto = 11 AND fecha = '2030-01-01' RETURNING id_parte")).rowCount;
    out.personas = (await c.query("DELETE FROM " + S + ".tppd_enap_persona WHERE id_proyecto = 11 AND nombre LIKE 'TEST %' RETURNING id_persona")).rowCount;
    const q = async (t) => (await c.query('select count(*)::int n from ' + S + '.tppd_enap_' + t)).rows[0].n;
    out.restantes = { parte: await q('parte'), persona: await q('persona'), actividad: await q('actividad'), hh: await q('hh'), recurso: await q('recurso'), foto: await q('foto'), maestro: await q('maestro_actividad') };
    for (const t of ['parte', 'persona', 'actividad', 'recurso', 'foto']) {
      if (out.restantes[t] === 0) await c.query("SELECT setval(pg_get_serial_sequence('" + S + ".tppd_enap_" + t + "', 'id_" + (t === 'actividad' ? 'actividad' : t) + "'), 1, false)");
    }
    await c.query('COMMIT'); out.ok = true;
  } catch (e) { out.error = e.message; try { await c.query('ROLLBACK'); } catch (x) {} }
  finally { console.log(JSON.stringify(out)); process.exit(0); }
})();
