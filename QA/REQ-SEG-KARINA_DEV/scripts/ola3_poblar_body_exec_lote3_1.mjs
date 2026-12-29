import { NodeSSH } from 'file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/lg-terracon-main/node_modules/node-ssh/lib/esm/index.mjs';
import fs from 'fs';

const DEV_API = 'https://servidor.leanglobal.cl/lean-services-dev/api';
const lote = JSON.parse(fs.readFileSync('d:/SGajardo/Google Drive/Antigravity/terracon-pwa/QA/REQ-SEG-KARINA_DEV/lote3_1_surveys_dev.json', 'utf8'));

const ssh = new NodeSSH();
await ssh.connect({
  host: 'servidor.leanglobal.cl',
  port: 1295,
  username: 'root',
  password: 'lgbl2025.',
  readyTimeout: 30000
});

for (const item of lote) {
  const sql = `SELECT COALESCE(json_agg(row_to_json(t)), '[]'::json)::text FROM (SELECT header_seed, body_seed, approval_seed FROM sch_leansurvey_dev.tsrv_templates WHERE id_template = ${item.id_template}) t;`;
  const r = await ssh.execCommand(`su - postgres -c "psql -d postgres -t -A -c \\"${sql}\\""`);
  const tpl = JSON.parse(r.stdout.trim())[0];
  const payload = {
    header_exec: tpl.header_seed || {},
    body_exec: tpl.body_seed || { segmentos: [] },
    approval_exec: tpl.approval_seed || {}
  };
  const resp = await fetch(`${DEV_API}/survey/${item.id_survey}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const text = await resp.text();
  if (!resp.ok) {
    console.log(`PUT /survey/${item.id_survey} -> HTTP ${resp.status}: ${text}`);
  } else {
    // Verify via procesosSurveyDetail
    const chk = await fetch(`${DEV_API}/servicio/leanglobal/procesosSurveyDetail?id_survey=${item.id_survey}`);
    const det = await chk.json();
    const row = Array.isArray(det) ? det[0] : (det?.datos?.[0] || det);
    const segLen = row?.body_exec?.segmentos?.length ?? -1;
    console.log(`OK #${item.id_template} survey=${item.id_survey} -> PUT ${resp.status}, body_exec.segmentos=${segLen}`);
  }
}

ssh.dispose();
