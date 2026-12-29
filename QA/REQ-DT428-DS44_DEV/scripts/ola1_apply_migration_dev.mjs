import { NodeSSH } from 'file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/lg-terracon-main/node_modules/node-ssh/lib/esm/index.mjs';
import path from 'path';

const ssh = new NodeSSH();
await ssh.connect({
  host: 'servidor.leanglobal.cl',
  port: 1295,
  username: 'root',
  password: 'lgbl2025.',
  readyTimeout: 30000
});

const localSql = 'd:/SGajardo/Google Drive/Antigravity/terracon-pwa/QA/REQ-DT428-DS44_DEV/sql/01_migracion_dt428_ds44_dev.sql';
const remoteSql = '/tmp/01_migracion_dt428_ds44_dev.sql';

// 0. Check QA baseline checksum BEFORE migration
const qaBefore = await ssh.execCommand(`su - postgres -c "psql -d postgres -t -A -c \\"SELECT md5(string_agg(id_template||':'||name_template_srv||':'||COALESCE(estado,''), ',' ORDER BY id_template)) FROM sch_leansurvey_qa.tsrv_templates;\\""`);
console.log('QA BEFORE CHECKSUM:', qaBefore.stdout.trim());

// 1. Ensure pgcrypto exists in postgres db
await ssh.execCommand(`su - postgres -c "psql -d postgres -c 'CREATE EXTENSION IF NOT EXISTS pgcrypto;'"`);

// 2. Upload backup DDL SQL & run backup once
const bkpSql = `
CREATE TABLE IF NOT EXISTS sch_leansurvey_dev.bkp_tpar_empresas_dt428 AS SELECT * FROM sch_leansurvey_dev.tpar_empresas;
CREATE TABLE IF NOT EXISTS sch_leansurvey_dev.bkp_tsec_users_dt428 AS SELECT * FROM sch_leansurvey_dev.tsec_users;
CREATE TABLE IF NOT EXISTS sch_leansurvey_dev.bkp_tsrv_templates_1_dt428 AS SELECT * FROM sch_leansurvey_dev.tsrv_templates WHERE id_template = 1;
`;
const bkpRes = await ssh.execCommand(`echo "${Buffer.from(bkpSql).toString('base64')}" | base64 -d | su - postgres -c "psql -d postgres -v ON_ERROR_STOP=1"`);
console.log('BACKUP RC:', bkpRes.code, bkpRes.stderr || 'OK');

// 3. Upload & execute main migration SQL via SFTP
await ssh.putFile(localSql, remoteSql);
const migRes = await ssh.execCommand(`su - postgres -c "psql -d postgres -v ON_ERROR_STOP=1 -f ${remoteSql}"`);
console.log('MIGRATION RC:', migRes.code);
if (migRes.code !== 0) {
  console.error('MIGRATION STDERR:', migRes.stderr);
  process.exit(1);
}
console.log('MIGRATION STDOUT:', migRes.stdout.slice(0, 1200));

// 4. Backfill sha256_hash & size_bytes for signed PDFs in DEV (via remote node script)
const backfillNode = `
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const pool = require('/home/nodeadmin/proyectos/lean-services-dev/src/config/postgresPool');

(async () => {
  const { rows } = await pool.query(\`
    SELECT DISTINCT f.id_doc, f.path_doc, f.name_doc_interno
    FROM sch_leansurvey_dev.tfmg_file f
    WHERE f.sha256_hash IS NULL
      AND (
        EXISTS (SELECT 1 FROM sch_leansurvey_dev.tfes_signatures s WHERE s.id_doc = f.id_doc)
        OR EXISTS (SELECT 1 FROM sch_leansurvey_dev.tflw_flow_steps st WHERE st.id_doc_out = f.id_doc OR st.id_doc_in = f.id_doc)
      )
    ORDER BY f.id_doc DESC
    LIMIT 400
  \`);
  let updated = 0, missing = 0;
  for (const r of rows) {
    let p = r.path_doc || '';
    if (!p.endsWith(r.name_doc_interno || '')) {
      p = path.join(p, r.name_doc_interno || '');
    }
    if (!p || !fs.existsSync(p)) {
      const alt = path.join('/u05/LeanDocs/terracon', r.name_doc_interno || '');
      if (fs.existsSync(alt)) p = alt;
    }
    if (!p || !fs.existsSync(p) || !fs.statSync(p).isFile()) {
      missing++;
      continue;
    }
    const buf = fs.readFileSync(p);
    const hash = crypto.createHash('sha256').update(buf).digest('hex');
    await pool.query(
      'UPDATE sch_leansurvey_dev.tfmg_file SET sha256_hash = $1, size_bytes = $2 WHERE id_doc = $3',
      [hash, buf.length, r.id_doc]
    );
    updated++;
  }
  console.log('BACKFILL tfmg_file:', { scanned: rows.length, updated, missing });

  // Backfill initial tdoc_trazabilidad_eventos from recent tfes_signatures if empty
  const cnt = await pool.query('SELECT COUNT(*)::int AS c FROM sch_leansurvey_dev.tdoc_trazabilidad_eventos');
  if (cnt.rows[0].c === 0) {
    const ins = await pool.query(\`
      INSERT INTO sch_leansurvey_dev.tdoc_trazabilidad_eventos (
        id_doc, id_survey, id_flow, tipo_documento, tipo_evento,
        actor_id_user, actor_rut, actor_nombre, actor_rol,
        sha256_resultado, ip_origen, user_agent, metadata_json, created_at
      )
      SELECT
        fs.id_doc,
        fl.id_survey,
        fs.id_flow,
        CASE
          WHEN s.id_template = 1 THEN 'CONSENTIMIENTO_DT'
          WHEN s.id_flow_tmpl = 21 THEN 'IRL_DS44'
          WHEN s.id_flow_tmpl = 2 THEN 'COLECTIVA_SST'
          ELSE 'PROTOCOLO_SST'
        END,
        'FIRMA_APROBADOR',
        fs.id_user,
        u.rut,
        COALESCE(NULLIF(TRIM(CONCAT_WS(' ', u.name_frst, u.apellido_pat)), ''), 'Usuario #' || fs.id_user),
        COALESCE(NULLIF(TRIM(u.json_data->>'cargo'), ''), 'Firmante FES'),
        COALESCE(f.sha256_hash, fs.hash_pdf),
        fs.ip_firma,
        fs.user_agent,
        jsonb_build_object('backfill', true, 'id_fes', fs.id_fes, 'codigo_validacion', fs.codigo_validacion::text),
        COALESCE(fs.fecha_firma, NOW())
      FROM sch_leansurvey_dev.tfes_signatures fs
      INNER JOIN sch_leansurvey_dev.tfmg_file f ON f.id_doc = fs.id_doc
      LEFT JOIN sch_leansurvey_dev.tflw_flows fl ON fl.id_flow = fs.id_flow
      LEFT JOIN sch_leansurvey_dev.tsrv_survey s ON s.id_survey = fl.id_survey
      LEFT JOIN sch_leansurvey_dev.tsec_users u ON u.id_user = fs.id_user
      ORDER BY fs.id_fes DESC
      LIMIT 300
    \`);
    console.log('BACKFILL tdoc_trazabilidad_eventos inserted:', ins.rowCount);
  } else {
    console.log('tdoc_trazabilidad_eventos already has rows:', cnt.rows[0].c);
  }
  await pool.end();
})().catch(e => { console.error(e); process.exit(1); });
`;
const bfRes = await ssh.execCommand(`cd /home/nodeadmin/proyectos/lean-services-dev && node -e "${backfillNode.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\$/g, '\\$')}"`);
// Safer: put file via SFTP
const tmpBf = '/tmp/backfill_dt428_dev.js';
await ssh.execCommand(`cat << 'EOFBACKFILL' > ${tmpBf}
${backfillNode}
EOFBACKFILL`);
const bfExec = await ssh.execCommand(`cd /home/nodeadmin/proyectos/lean-services-dev && node ${tmpBf}`);
console.log('BACKFILL OUT:', bfExec.stdout, bfExec.stderr || '');

// 5. Verify immutability trigger rejects UPDATE and DELETE
const immCheck = await ssh.execCommand(`su - postgres -c "psql -d postgres -v ON_ERROR_STOP=1 -c \\"UPDATE sch_leansurvey_dev.tdoc_trazabilidad_eventos SET actor_nombre='HACKEADO' WHERE id_evento = (SELECT MAX(id_evento) FROM sch_leansurvey_dev.tdoc_trazabilidad_eventos);\\""`);
console.log('IMMUTABILITY TRIGGER CHECK (should fail with VIOLACION_CUSTODIA_DT428):', immCheck.code, (immCheck.stderr || '').trim().split('\n')[0]);

// 6. Verify QA untouched
const qaAfter = await ssh.execCommand(`su - postgres -c "psql -d postgres -t -A -c \\"SELECT md5(string_agg(id_template||':'||name_template_srv||':'||COALESCE(estado,''), ',' ORDER BY id_template)) FROM sch_leansurvey_qa.tsrv_templates;\\""`);
console.log('QA AFTER CHECKSUM:', qaAfter.stdout.trim(), 'INTACT:', qaBefore.stdout.trim() === qaAfter.stdout.trim());

// 7. Verify new tables counts
const counts = await ssh.execCommand(`su - postgres -c "psql -d postgres -t -A -F '|' -c \\"SELECT 'tfmg_hashed', COUNT(*) FROM sch_leansurvey_dev.tfmg_file WHERE sha256_hash IS NOT NULL UNION ALL SELECT 'traz_events', COUNT(*) FROM sch_leansurvey_dev.tdoc_trazabilidad_eventos UNION ALL SELECT 'marco_norm', COUNT(*) FROM sch_leansurvey_dev.tsst_marco_normativo UNION ALL SELECT 'dt_config', COUNT(*) FROM sch_leansurvey_dev.tsec_fiscalizacion_dt_config UNION ALL SELECT 'email_part_users', COUNT(*) FROM sch_leansurvey_dev.tsec_users WHERE email_particular IS NOT NULL;\\""`);
console.log('DEV COUNTS:\n' + counts.stdout.trim());

await ssh.execCommand(`rm -f ${remoteSql} ${tmpBf}`);
ssh.dispose();
