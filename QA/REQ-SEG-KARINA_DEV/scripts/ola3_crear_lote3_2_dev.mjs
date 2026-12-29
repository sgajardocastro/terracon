import { NodeSSH } from 'file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/lg-terracon-main/node_modules/node-ssh/lib/esm/index.mjs';
import fs from 'fs';

const DEV_API = 'https://servidor.leanglobal.cl/lean-services-dev/api';
const ID_USER = 58; // SUP2@terracon.cl
const ID_PROYECTO = 9; // Proyecto Verificación de Seguridad
const ID_EMPRESA_CLIENTE = 3; // Sonacol
const TARGET_IDS = [77, 86, 108, 109, 131, 186, 187, 189, 201];

const ssh = new NodeSSH();
await ssh.connect({
  host: 'servidor.leanglobal.cl',
  port: 1295,
  username: 'root',
  password: 'lgbl2025.',
  readyTimeout: 30000
});

const sql = `SELECT COALESCE(json_agg(row_to_json(t)), '[]'::json)::text FROM (SELECT id_template, name_template_srv, codi_template_srv, id_tipo_srv, id_flow_tmpl, header_seed, body_seed, approval_seed FROM sch_leansurvey_dev.tsrv_templates WHERE id_template IN (${TARGET_IDS.join(',')}) ORDER BY id_template) t;`;
const r = await ssh.execCommand(`su - postgres -c "psql -d postgres -t -A -c \\"${sql}\\""`);
if (r.code !== 0) throw new Error(r.stderr);
const templates = JSON.parse(r.stdout.trim());

const hoy = new Date().toISOString().split('T')[0];
const created = [];

for (const tpl of templates) {
  const payload = {
    id_tipo_srv: tpl.id_tipo_srv,
    id_template: tpl.id_template,
    id_user: ID_USER,
    id_user_creacion: ID_USER,
    id_empresa_cliente: ID_EMPRESA_CLIENTE,
    id_proyecto: ID_PROYECTO,
    id_flow_tmpl: tpl.id_flow_tmpl,
    estado_srv: 'Creado',
    header_seed: tpl.header_seed || null,
    body_seed: tpl.body_seed || null,
    approval_seed: tpl.approval_seed || null,
    header_exec: tpl.header_seed || {},
    body_exec: tpl.body_seed || { segmentos: [] },
    approval_exec: tpl.approval_seed || {},
    fecha_plan_ini: hoy,
    fecha_plan_fin: hoy
  };

  const resp = await fetch(`${DEV_API}/survey`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const text = await resp.text();
  if (!resp.ok) throw new Error(`ERROR #${tpl.id_template}: HTTP ${resp.status} ${text}`);
  const data = JSON.parse(text);
  const idSurvey = data.idSurvey || data.id_survey;
  console.log(`CREADO OK: #${tpl.id_template} (${tpl.name_template_srv}) -> id_survey=${idSurvey} [flow_tmpl=${tpl.id_flow_tmpl}]`);
  created.push({
    id_template: tpl.id_template,
    name_template_srv: tpl.name_template_srv,
    codi_template_srv: tpl.codi_template_srv,
    id_flow_tmpl: tpl.id_flow_tmpl,
    id_survey: idSurvey,
    id_user: ID_USER,
    id_proyecto: ID_PROYECTO
  });
}

fs.writeFileSync('d:/SGajardo/Google Drive/Antigravity/terracon-pwa/QA/REQ-SEG-KARINA_DEV/lote3_2_surveys_dev.json', JSON.stringify(created, null, 2), 'utf8');
ssh.dispose();
