import { NodeSSH } from 'file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/lg-terracon-main/node_modules/node-ssh/lib/esm/index.mjs';
import crypto from 'crypto';
import fs from 'fs';

const DEV_API = 'https://servidor.leanglobal.cl/lean-services-dev/api';
const ID_USER = 58; // SUP2@terracon.cl
const ID_PROYECTO = 9; // Proyecto Verificación de Seguridad
const ID_EMPRESA_CLIENTE = 3; // Sonacol
const PASS_FES_HASH = crypto.createHash('sha256').update('1234').digest('hex');

// 36 active remaining templates (excluding 9 obsolete/duplicates and #173 left honestly pending Caseta de Hidratación)
const TARGET_IDS = [
  74, 75, 76, 78, 79,
  101, 104, 105,
  126, 127, 128, 129, 133, 135, 136, 137, 138, 139, 140,
  146, 147, 148, 149,
  165, 166, 167, 169, 171, 174, 175,
  180, 195, 197, 198, 199, 200
];

function fillBodySeedForTest(bodySeed, idTemplate) {
  if (!bodySeed || typeof bodySeed !== 'object') return { segmentos: [] };
  const b = structuredClone(bodySeed);
  const hoy = '2026-12-28';
  const ahora = '2026-12-28T23:00';
  if (!Array.isArray(b.segmentos)) return b;
  for (const seg of b.segmentos) {
    if (!Array.isArray(seg.attributes)) continue;
    for (const a of seg.attributes) {
      if (a.type === 'textField') {
        if (!a.default) a.default = `Verificado E2E #${idTemplate}`;
        a.value = a.default;
      } else if (a.type === 'textArea') {
        if (!a.default) a.default = `Certificación E2E DEV #${idTemplate} - Registro verificado`;
        a.value = a.default;
      } else if (a.type === 'number') {
        a.default = '100';
        a.value = 100;
      } else if (a.type === 'datePicker') {
        a.default = hoy;
        a.value = hoy;
      } else if (a.type === 'dateHourPicker') {
        a.default = ahora;
        a.value = ahora;
      } else if (a.type === 'checkList' && Array.isArray(a.checkBoby)) {
        for (const it of a.checkBoby) {
          if (Array.isArray(it.options) && it.options.length > 0 && !it.default) {
            it.default = it.options[0].id || it.options[0].label || 'si';
          }
        }
      }
    }
  }
  return b;
}

const ssh = new NodeSSH();
await ssh.connect({
  host: 'servidor.leanglobal.cl',
  port: 1295,
  username: 'root',
  password: 'lgbl2025.',
  readyTimeout: 30000
});

async function psqlRows(sql) {
  const clean = sql.replace(/\n/g, ' ').replace(/"/g, '\\"');
  const r = await ssh.execCommand(`su - postgres -c "psql -d postgres -t -A -F '|' -c \\"${clean}\\""`);
  if (r.code !== 0) throw new Error(r.stderr);
  return r.stdout.trim() ? r.stdout.trim().split('\n') : [];
}

// Fetch user metadata for signature
const uRow = (await psqlRows(`SELECT name_frst, COALESCE(name_sec,''), apellido_pat, COALESCE(apellido_mat,''), COALESCE(rut,'11.111.111-1') FROM sch_leansurvey_dev.tsec_users WHERE id_user = ${ID_USER};`))[0].split('|');
const USER_NAME = [uRow[0], uRow[1], uRow[2], uRow[3]].filter(Boolean).join(' ').trim();
const USER_RUT = uRow[4];

// Fetch all 36 templates from DEV
const tplJsonOut = await ssh.execCommand(`su - postgres -c "psql -d postgres -t -A -c \\"SELECT COALESCE(json_agg(row_to_json(t)), '[]'::json)::text FROM (SELECT id_template, name_template_srv, codi_template_srv, id_tipo_srv, id_flow_tmpl, header_seed, body_seed, approval_seed FROM sch_leansurvey_dev.tsrv_templates WHERE id_template IN (${TARGET_IDS.join(',')}) ORDER BY id_template) t;\\""`);
if (tplJsonOut.code !== 0) throw new Error(tplJsonOut.stderr);
const templates = JSON.parse(tplJsonOut.stdout.trim());

// Also read current DEV observaciones
const obsRes = await fetch(`${DEV_API}/observaciones`);
const obsList = await obsRes.json();
const obsMap = new Map(obsList.map(o => [String(o.template_id), o]));

const results = [];
const hoy = '2026-12-28';

for (const tpl of templates) {
  const existing = obsMap.get(String(tpl.id_template));
  if (existing && existing.pdfOk && existing.pdfUrl && existing.pdfUrl.includes('lean-services-dev')) {
    console.log(`SKIP #${tpl.id_template} (ya certificado en DEV)`);
    continue;
  }

  try {
    const filledBody = fillBodySeedForTest(tpl.body_seed, tpl.id_template);
    // 1. Create survey via official REST API
    const createRes = await fetch(`${DEV_API}/survey`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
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
        body_exec: filledBody,
        approval_exec: tpl.approval_seed || {},
        fecha_plan_ini: hoy,
        fecha_plan_fin: hoy
      })
    });
    if (!createRes.ok) throw new Error(`POST /survey -> HTTP ${createRes.status}`);
    const createData = await createRes.json();
    const idSurvey = createData.idSurvey || createData.id_survey;

    // 2. Mark execution finished via official PUT /survey/UpdFechaEjecFin/:id
    const updForm = new FormData();
    updForm.append('estado_srv', 'VERIFICACION');
    updForm.append('latitud', '-33.456');
    updForm.append('longitud', '-70.648');
    await fetch(`${DEV_API}/survey/UpdFechaEjecFin/${idSurvey}`, {
      method: 'PUT',
      body: updForm
    });

    // 3. Trigger REAL Puppeteer PDF generation via POST /exportar/generar
    const expForm = new FormData();
    expForm.append('idInspeccion', String(idSurvey));
    expForm.append('tipo_doc', 'DOCUMENTO');
    expForm.append('mimetype', 'application/pdf');
    expForm.append('name_doc_orig', '');
    expForm.append('name_doc_interno', '');
    expForm.append('path_doc', '/u05/LeanDocs/terracon/');
    expForm.append('id_user', String(ID_USER));
    expForm.append('estado', '1');
    const expRes = await fetch(`${DEV_API}/exportar/generar`, {
      method: 'POST',
      body: expForm
    });
    if (!expRes.ok) throw new Error(`POST /exportar/generar -> HTTP ${expRes.status} ${(await expRes.text()).slice(0, 120)}`);

    // 4. Lookup real flow step + generated doc from sch_leansurvey_dev
    const stepRows = await psqlRows(`
      SELECT fs.id_flow, fs.id_flow_stp, fs.id_rol, COALESCE(r.name_rol,'SECU_PROG'), fs.id_doc_in, COALESCE(f.name_doc_interno,'')
      FROM sch_leansurvey_dev.tflw_flows fl
      JOIN sch_leansurvey_dev.tflw_flow_steps fs ON fs.id_flow = fl.id_flow
      LEFT JOIN sch_leansurvey_dev.tsec_roles r ON r.id_rol = fs.id_rol
      LEFT JOIN sch_leansurvey_dev.tfmg_file f ON f.id_doc = fs.id_doc_in
      WHERE fl.id_survey = ${idSurvey}
      ORDER BY fs.flow_tmpl_step_orden ASC
      LIMIT 1;
    `);

    let finalPdfName = '';
    let signed = false;
    if (stepRows.length) {
      const [idFlow, idFlowStp, idRol, nameRol, idDocIn, docInName] = stepRows[0].split('|');
      finalPdfName = docInName;
      if (docInName && idDocIn) {
        const filenameQr = `${crypto.randomUUID()}.pdf`;
        const codigoValidacion = crypto.randomUUID();
        // 5. Sign step 1 via official POST /signature/ with PIN 1234
        const sigRes = await fetch(`${DEV_API}/signature/`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            origenPath: `/u05/LeanDocs/terracon/${docInName}`,
            destinoFolder: '/u05/LeanDocs/terracon/',
            id_flow_stp: Number(idFlowStp),
            id_flow: Number(idFlow),
            id_user: ID_USER,
            id_doc: Number(idDocIn),
            hash_pdf: 'SHA256_CAPA2_E2E_DEV',
            codigo_validacion: codigoValidacion,
            observaciones: `Certificación E2E Capa 2 DEV (#${tpl.id_template})`,
            aprueba_rechaza: 'APRUEBA',
            id_motivo_rechazo: null,
            text_motivo_rechazo: null,
            geo_latitude: -33.456,
            geo_longitude: -70.648,
            metodo_autenticacion: 'OTP',
            rol: idRol ? Number(idRol) : null,
            rol_nombre: nameRol || null,
            rut: USER_RUT,
            nombre: USER_NAME,
            id_survey: idSurvey,
            pass_fes: PASS_FES_HASH,
            filenameQr
          })
        });
        if (sigRes.ok) {
          finalPdfName = filenameQr;
          signed = true;
        }
      }
    }

    if (!finalPdfName) {
      // Fallback lookup from vw_flow_last_doc
      const lastDoc = await psqlRows(`
        SELECT COALESCE(f.name_doc_interno,'')
        FROM sch_leansurvey_dev.tflw_flows fl
        JOIN sch_leansurvey_dev.vw_flow_last_doc v ON v.id_flow = fl.id_flow
        JOIN sch_leansurvey_dev.tfmg_file f ON f.id_doc = v.max_id_doc
        WHERE fl.id_survey = ${idSurvey}
        LIMIT 1;
      `);
      finalPdfName = lastDoc[0] || '';
    }

    if (!finalPdfName) throw new Error('No se obtuvo nombre de PDF generado');
    const pdfUrl = `${DEV_API}/archivo/terracon/${finalPdfName}`;

    // 6. Verify HTTP 200 application/pdf
    const head = await fetch(pdfUrl, { method: 'HEAD' });
    const ct = head.headers.get('content-type') || '';
    const bytes = head.headers.get('content-length') || '0';
    if (!head.ok || !ct.toLowerCase().includes('application/pdf')) {
      throw new Error(`PDF inválido: HTTP ${head.status} ct=${ct}`);
    }

    console.log(`PASS #${tpl.id_template} (${tpl.name_template_srv}) -> survey=${idSurvey} | signed=${signed} | ${finalPdfName} (${bytes} bytes)`);
    results.push({ id_template: tpl.id_template, id_survey: idSurvey, pdfUrl, signed, bytes: Number(bytes), ok: true });

    // Update in-memory obsMap
    if (existing) {
      existing.evidenceId = String(idSurvey);
      existing.pdfUrl = pdfUrl;
      existing.pdfOk = true;
      existing.notes = `Certificado E2E Capa 2 en DEV (survey ${idSurvey}, PDF oficial Puppeteer${signed ? ' + firma FES PIN 1234' : ''}, ${bytes} bytes).`;
    }
  } catch (err) {
    console.error(`FAIL #${tpl.id_template} (${tpl.name_template_srv}): ${err.message}`);
    results.push({ id_template: tpl.id_template, ok: false, error: err.message });
  }
}

// Save updated DEV observaciones
const saveRes = await fetch(`${DEV_API}/observaciones`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(obsList)
});
if (!saveRes.ok) throw new Error(`POST /observaciones falló: HTTP ${saveRes.status}`);

fs.writeFileSync('d:/SGajardo/Google Drive/Antigravity/terracon-pwa/QA/REQ-SEG-KARINA_DEV/capa2_resultados_dev.json', JSON.stringify(results, null, 2), 'utf8');
const passCount = results.filter(r => r.ok).length;
const failCount = results.filter(r => !r.ok).length;
console.log(`\n=== RESUMEN CAPA 2: ${passCount}/${results.length} PASS, ${failCount} FAIL ===`);

ssh.dispose();
