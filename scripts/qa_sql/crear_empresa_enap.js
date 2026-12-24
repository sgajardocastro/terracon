const pool = require('./src/config/dbConfig');
(async () => {
  const c = pool; const S = 'sch_leansurvey_qa'; const out = {};
  try {
    await c.query('BEGIN');
    const ex = await c.query("select id_empresa from " + S + ".tpar_empresas where name_empresa ilike '%enap%' or razon_social ilike '%enap%'");
    if (ex.rows.length) throw new Error('Ya existe una empresa ENAP (id ' + ex.rows[0].id_empresa + '); se aborta sin cambios');
    const rutEx = await c.query("select 1 from " + S + ".tpar_empresas where rut_empresa = '9-5'");
    if (rutEx.rows.length) throw new Error("El RUT de relleno '9-5' ya está en uso; se aborta sin cambios");
    const ins = await c.query("INSERT INTO " + S + ".tpar_empresas (name_empresa, id_pais, rut_empresa, razon_social, giro, fecha_creacion, flag_externo) VALUES ('ENAP', 1, '9-5', 'ENAP Refinerías S.A.', 'Energía', CURRENT_DATE, false) RETURNING id_empresa, name_empresa, rut_empresa, razon_social");
    out.empresa = ins.rows[0];
    const up = await c.query("UPDATE " + S + ".tpry_proyecto SET id_empresa_cliente = $1, fecha_modificacion = NOW() WHERE id_proyecto = 11 AND codi_proyecto = 'ENAP-HSF-2026' AND id_empresa_cliente IS NULL RETURNING id_proyecto, codi_proyecto, id_empresa, id_empresa_cliente", [ins.rows[0].id_empresa]);
    if (up.rowCount !== 1) throw new Error('No se pudo vincular el proyecto 11 (filas: ' + up.rowCount + ')');
    out.proyecto = up.rows[0];
    await c.query('COMMIT');
    out.ok = true;
  } catch (e) { out.error = e.message; try { await c.query('ROLLBACK'); out.rollback = true; } catch (x) {} }
  finally { console.log(JSON.stringify(out, null, 1)); process.exit(0); }
})();
