import { NodeSSH } from 'file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/lg-terracon-main/node_modules/node-ssh/lib/esm/index.mjs';
import fs from 'fs';
import path from 'path';

const backupDir = 'd:/SGajardo/Google Drive/Antigravity/terracon-pwa/QA/REQ-SEG-KARINA_DEV/backups';
fs.mkdirSync(backupDir, { recursive: true });

const TARGET_IDS = [77, 82, 86, 94, 96, 100, 108, 109, 126, 127, 128, 129, 131, 132, 133, 135, 136, 137, 138, 139, 140, 143, 186, 187, 189, 197, 198, 199, 200, 201];
const IRL_IDS = [126, 127, 128, 129, 131, 132, 133, 135, 136, 137, 138, 139, 140];
const DUPLICATE_IDS = [82, 94, 96, 100];

const ssh = new NodeSSH();
await ssh.connect({
  host: 'servidor.leanglobal.cl',
  port: 1295,
  username: 'root',
  password: 'lgbl2025.',
  readyTimeout: 30000
});

async function psqlExecFile(sqlContent) {
  const ts = Date.now() + '_' + Math.floor(Math.random() * 10000);
  const localSql = path.join(backupDir, `tmp_ola2_${ts}.sql`);
  const remoteSql = `/tmp/ola2_${ts}.sql`;
  fs.writeFileSync(localSql, sqlContent, 'utf8');
  await ssh.putFile(localSql, remoteSql);
  fs.unlinkSync(localSql);
  await ssh.execCommand(`chmod 644 ${remoteSql}`);
  const r = await ssh.execCommand(`su - postgres -c "psql -d postgres -v ON_ERROR_STOP=1 -t -A -f ${remoteSql}"`);
  await ssh.execCommand(`rm -f ${remoteSql}`);
  if (r.code !== 0) throw new Error(`SQL ERROR: ${r.stderr}`);
  return r.stdout;
}

async function psqlRows(sql) {
  const out = await psqlExecFile(sql);
  return out.trim() ? out.trim().split('\n') : [];
}

// Helper: encode JSON safely for PostgreSQL jsonb via base64
function jsonbExpr(obj) {
  const b64 = Buffer.from(JSON.stringify(obj), 'utf8').toString('base64');
  return `convert_from(decode('${b64}', 'base64'), 'UTF8')::jsonb`;
}

// 1. QA checksum before (read-only)
const qaBefore = await psqlRows(`SELECT md5(string_agg(id_template::text || ':' || estado || ':' || id_flow_tmpl::text || ':' || md5(COALESCE(body_seed::text,'')), ',' ORDER BY id_template)) FROM sch_leansurvey_qa.tsrv_templates WHERE id_template IN (${TARGET_IDS.join(',')});`);

// 2. Fetch current DEV rows & save timestamped backup (skip overwrite if running 2nd idempotency pass unless wanted)
const rawJsonOut = await psqlExecFile(`SELECT COALESCE(json_agg(row_to_json(t)), '[]'::json)::text FROM (SELECT id_template, name_template_srv, codi_template_srv, estado, id_flow_tmpl, flag_autonomo, body_seed FROM sch_leansurvey_dev.tsrv_templates WHERE id_template IN (${TARGET_IDS.join(',')}) ORDER BY id_template) t;`);
const rows = JSON.parse(rawJsonOut.trim());
const ts = new Date().toISOString().replace(/[:.]/g, '-');
const bkpPath = path.join(backupDir, `tsrv_templates_dev_pre_ola2_${ts}.json`);
fs.writeFileSync(bkpPath, JSON.stringify(rows, null, 2), 'utf8');
console.log(`Backup guardado: ${rows.length} templates en ${bkpPath}`);

// Verify duplicates have 0 surveys before deactivating
const dupSurveyRows = await psqlRows(`SELECT id_template, COUNT(*) FROM sch_leansurvey_dev.tsrv_survey WHERE id_template IN (${DUPLICATE_IDS.join(',')}) GROUP BY id_template;`);
if (dupSurveyRows.some(l => Number(l.split('|')[1]) > 0)) {
  throw new Error(`ALERTA: Algún duplicado tiene surveys reales: ${dupSurveyRows.join(', ')}`);
}

const byId = new Map(rows.map(r => [Number(r.id_template), r]));
const statements = [];
const changelog = [];

// === D6: #143 Brecha de Control ===
{
  const r = byId.get(143);
  const b = structuredClone(r.body_seed);
  if (Array.isArray(b.segmentos)) {
    for (const s of b.segmentos) {
      if (s.label === '5. RESPONSABLE DE LA MEDIDA') s.label = '3. RESPONSABLE DE LA MEDIDA';
      if (s.label === '6. TOMA CONOCIMIENTO / AUTORIZA REANUDACION DE FAENA') s.label = '4. TOMA CONOCIMIENTO / AUTORIZA REANUDACION DE FAENA';
      if (Array.isArray(s.attributes)) {
        // Assign clean label or remove empty comboBoxes with no options and no label
        s.attributes = s.attributes.filter(a => {
          if (a.type === 'comboBox' && !String(a.label || '').trim()) {
            const opts = a.options || a.items || a.values || a.list || [];
            if (!Array.isArray(opts) || opts.length === 0) return false;
            a.label = 'Selección';
          }
          return true;
        });
      }
    }
    statements.push(`UPDATE sch_leansurvey_dev.tsrv_templates SET body_seed = ${jsonbExpr(b)} WHERE id_template = 143;`);
    changelog.push('#143 (D6): segmentos renumerados 1-4 y comboBox vacíos removidos');
  }
}

// === D8: #86 Vehículos y Equipos Móviles ===
{
  const r = byId.get(86);
  const b = structuredClone(r.body_seed);
  if (Array.isArray(b.segmentos)) {
    const s0 = b.segmentos[0];
    if (s0) {
      if (s0.label === 'INDENTIFICACIÓN DEL VECHICULO') s0.label = 'IDENTIFICACIÓN DEL VEHÍCULO';
      for (const a of (s0.attributes || [])) {
        if (/KM\/HR.*(ACTUAL|MANTENCION)/i.test(String(a.label || ''))) {
          a.type = 'number';
        }
      }
    }
    const s2 = b.segmentos.find(s => /ELEMENTO DE SEGURIDAD/i.test(String(s.label || '')));
    const cl = s2?.attributes?.find(a => a.type === 'checkList' && Array.isArray(a.checkBoby));
    if (cl && !cl.checkBoby.some(it => /antivuelco/i.test(String(it.label || '')))) {
      const refOpts = cl.checkBoby[0]?.options || [
        { id: 'bueno', label: 'Bueno' },
        { id: 'malo', label: 'Malo' },
        { id: 'na', label: 'N/A' }
      ];
      cl.checkBoby.push({
        id: 'cl_antivuelco',
        label: 'Barra antivuelco (certificada)',
        default: '',
        options: refOpts,
        nullable: false
      });
    }
    statements.push(`UPDATE sch_leansurvey_dev.tsrv_templates SET body_seed = ${jsonbExpr(b)} WHERE id_template = 86;`);
    changelog.push('#86 (D8): título corregido, horómetros numéricos, ítem barra antivuelco agregado');
  }
}

// === D9: #108 Inspección de Camión ===
{
  const r = byId.get(108);
  const b = structuredClone(r.body_seed);
  if (Array.isArray(b.segmentos)) {
    const sDoc = b.segmentos.find(s => /DOCUMENTACI/i.test(String(s.label || '')));
    if (sDoc) {
      sDoc.attributes = sDoc.attributes || [];
      const docVigencias = [
        'Fecha Vigencia Licencia de Conducir',
        'Fecha Vigencia Revisión Técnica',
        'Fecha Vigencia Permiso de Circulación',
        'Fecha Vigencia SOAP',
        'Fecha Vigencia Seguro',
        'Fecha Vigencia Padrón / Inscripción'
      ];
      let nextPos = sDoc.attributes.length + 1;
      for (const lbl of docVigencias) {
        if (!sDoc.attributes.some(a => a.type === 'datePicker' && a.label === lbl)) {
          sDoc.attributes.push({ type: 'datePicker', label: lbl, default: '', nullable: true, posicion: nextPos++ });
        }
      }
    }
    const sRuedas = b.segmentos.find(s => /RUEDAS/i.test(String(s.label || '')));
    const clR = sRuedas?.attributes?.find(a => a.type === 'checkList' && Array.isArray(a.checkBoby));
    if (clR) {
      for (const it of clR.checkBoby) {
        if (/presi[oó]n/i.test(String(it.label || '')) && !/visual/i.test(String(it.label || ''))) {
          it.label = 'Presión de aire neumáticos (verificación visual / tablero)';
        }
      }
    }
    statements.push(`UPDATE sch_leansurvey_dev.tsrv_templates SET body_seed = ${jsonbExpr(b)} WHERE id_template = 108;`);
    changelog.push('#108 (D9): 6 datePicker vigencia documentos + etiqueta presión visual');
  }
}

// === D10: #186 Inspección de Maquinarias ===
{
  const r = byId.get(186);
  const b = structuredClone(r.body_seed);
  if (Array.isArray(b.segmentos)) {
    const s0 = b.segmentos[0];
    if (s0) {
      s0.attributes = s0.attributes || [];
      const extras = [
        { type: 'textField', label: 'PATENTE / N° INTERNO EQUIPO', default: '', nullable: false },
        { type: 'textField', label: 'MARCA / MODELO EQUIPO', default: '', nullable: true }
      ];
      for (const ex of extras) {
        if (!s0.attributes.some(a => a.label === ex.label)) {
          s0.attributes.push({ ...ex, posicion: s0.attributes.length + 1 });
        }
      }
    }
    const sDoc = b.segmentos.find(s => /DOCUMENTOS/i.test(String(s.label || '')));
    if (sDoc) {
      sDoc.attributes = sDoc.attributes || [];
      const vigencias = [
        'Vigencia Licencia Operador',
        'Vigencia Permiso de Circulación',
        'Vigencia Seguro Obligatorio (SOAP)',
        'Vigencia Revisión Técnica'
      ];
      for (const lbl of vigencias) {
        if (!sDoc.attributes.some(a => a.type === 'datePicker' && a.label === lbl)) {
          sDoc.attributes.push({ type: 'datePicker', label: lbl, default: '', nullable: true, posicion: sDoc.attributes.length + 1 });
        }
      }
    }
    statements.push(`UPDATE sch_leansurvey_dev.tsrv_templates SET estado = 'A', body_seed = ${jsonbExpr(b)} WHERE id_template = 186;`);
    changelog.push('#186 (D10): patente/interno, marca/modelo, 4 datePicker vigencia + estado=A');
  }
}

// === D11: #187 Accesorios de Izaje (REG-018) ===
{
  const r = byId.get(187);
  const b = structuredClone(r.body_seed);
  if (Array.isArray(b.segmentos) && b.segmentos[0]) {
    const s0 = b.segmentos[0];
    s0.attributes = s0.attributes || [];
    const extras = [
      { type: 'textField', label: 'NOMBRE RIGGER', default: '', nullable: true },
      { type: 'textField', label: 'RUT / ACREDITACIÓN RIGGER', default: '', nullable: true },
      { type: 'fileUpload', label: 'PLAN DE IZAJE ADJUNTO', default: '', nullable: true }
    ];
    for (const ex of extras) {
      if (!s0.attributes.some(a => a.label === ex.label)) {
        s0.attributes.push({ ...ex, posicion: s0.attributes.length + 1 });
      }
    }
    statements.push(`UPDATE sch_leansurvey_dev.tsrv_templates SET estado = 'A', body_seed = ${jsonbExpr(b)} WHERE id_template = 187;`);
    changelog.push('#187 (D11): Rigger + RUT/acreditación + fileUpload Plan de Izaje + estado=A');
  }
}

// === D12: #189 Orden y Aseo (REG-022) ===
{
  const r = byId.get(189);
  const b = structuredClone(r.body_seed);
  if (Array.isArray(b.segmentos) && b.segmentos[0]) {
    const s0 = b.segmentos[0];
    s0.attributes = s0.attributes || [];
    const lbl = 'SECTOR / ÁREA INSPECCIONADA (IIFF o Terreno)';
    if (!s0.attributes.some(a => a.label === lbl)) {
      s0.attributes.push({ type: 'textField', label: lbl, default: '', nullable: false, posicion: s0.attributes.length + 1 });
    }
    statements.push(`UPDATE sch_leansurvey_dev.tsrv_templates SET estado = 'A', body_seed = ${jsonbExpr(b)} WHERE id_template = 189;`);
    changelog.push('#189 (D12): campo sector/área inspeccionada + estado=A');
  }
}

// === D13: #201 ATS + normalizar estado='A' en #197..#200 ===
{
  const r = byId.get(201);
  const b = structuredClone(r.body_seed);
  if (Array.isArray(b.segmentos) && b.segmentos[0]) {
    const s0 = b.segmentos[0];
    s0.attributes = s0.attributes || [];
    const extras = [
      { type: 'textField', label: 'N° PERMISO DE TRABAJO (PT) ASOCIADO', default: '', nullable: true },
      { type: 'textArea', label: 'PASOS / SECUENCIA DE LA TAREA', default: '', nullable: true },
      { type: 'textArea', label: 'PELIGROS Y MEDIDAS DE CONTROL ASOCIADOS', default: '', nullable: true }
    ];
    for (const ex of extras) {
      if (!s0.attributes.some(a => a.label === ex.label)) {
        s0.attributes.push({ ...ex, posicion: s0.attributes.length + 1 });
      }
    }
    statements.push(`UPDATE sch_leansurvey_dev.tsrv_templates SET estado = 'A', body_seed = ${jsonbExpr(b)} WHERE id_template = 201;`);
    changelog.push('#201 (D13): N° PT + pasos de tarea + peligros/controles + estado=A');
  }
  statements.push(`UPDATE sch_leansurvey_dev.tsrv_templates SET estado = 'A' WHERE id_template IN (197, 198, 199, 200);`);
  changelog.push('#197–#200: estado normalizado a A');
}

// === D14: #77 Obs. Conducta - Operación de Móviles ===
{
  const r = byId.get(77);
  const b = structuredClone(r.body_seed);
  let replaced = 0;
  function walk(node) {
    if (!node) return;
    if (Array.isArray(node)) { node.forEach(walk); return; }
    if (typeof node === 'object') {
      for (const k of Object.keys(node)) {
        if (typeof node[k] === 'string') {
          if (node[k].includes('3.8 Fuma en el interior de la máquina.')) {
            node[k] = '3.8 Cumple con NO fumar al interior de la cabina/máquina.';
            replaced++;
          } else if (node[k].includes('3.11 Habla por teléfono mientras conduce.')) {
            node[k] = '3.11 Cumple con NO utilizar teléfono celular mientras conduce.';
            replaced++;
          }
        } else {
          walk(node[k]);
        }
      }
    }
  }
  walk(b);
  statements.push(`UPDATE sch_leansurvey_dev.tsrv_templates SET body_seed = ${jsonbExpr(b)} WHERE id_template = 77;`);
  changelog.push(`#77 (D14): ítems 3.8 y 3.11 reformulados (${replaced} reemplazos)`);
}

// === D15: IRL #126..#140 eliminar Control de Cambio / Covid ===
{
  let totalRemoved = 0;
  for (const tid of IRL_IDS) {
    const r = byId.get(tid);
    if (!r) continue;
    const b = structuredClone(r.body_seed);
    const seg2 = b.segmentos?.[2];
    if (seg2 && Array.isArray(seg2.attributes)) {
      const beforeLen = seg2.attributes.length;
      seg2.attributes = seg2.attributes.filter(a => !/control de cambio|covid/i.test(String(a.label || '')));
      const diff = beforeLen - seg2.attributes.length;
      if (diff > 0) {
        totalRemoved += diff;
        statements.push(`UPDATE sch_leansurvey_dev.tsrv_templates SET body_seed = ${jsonbExpr(b)} WHERE id_template = ${tid};`);
      }
    }
  }
  changelog.push(`IRL #126–#140 (D15): ${totalRemoved} referencias a Control de Cambio / Covid removidas`);
}

// === D16: Duplicados a estado='I' ===
{
  statements.push(`UPDATE sch_leansurvey_dev.tsrv_templates SET estado = 'I' WHERE id_template IN (${DUPLICATE_IDS.join(',')});`);
  changelog.push(`Duplicados #82,#94,#96,#100 (D16): estado = 'I'`);
}

// === D17: #109 EPP ===
{
  const r = byId.get(109);
  const b = structuredClone(r.body_seed);
  if (Array.isArray(b.segmentos) && b.segmentos[0]) {
    const s0 = b.segmentos[0];
    s0.attributes = s0.attributes || [];
    const extras = [
      { type: 'textField', label: 'Nombre del Trabajador / Personal Inspeccionado', default: '', nullable: false, posicion: 1 },
      { type: 'textField', label: 'RUT / Cargo del Trabajador', default: '', nullable: false, posicion: 2 }
    ];
    for (let i = extras.length - 1; i >= 0; i--) {
      if (!s0.attributes.some(a => a.label === extras[i].label)) {
        s0.attributes.unshift(extras[i]);
      }
    }
    s0.attributes.forEach((a, idx) => { a.posicion = idx + 1; });
  }
  statements.push(`UPDATE sch_leansurvey_dev.tsrv_templates SET id_flow_tmpl = 7, body_seed = ${jsonbExpr(b)} WHERE id_template = 109;`);
  changelog.push('#109 (D17): id_flow_tmpl=7 (FES Seguridad) + campos personal inspeccionado');
}

// Execute all in a single transaction
await psqlExecFile(`BEGIN;\n${statements.join('\n')}\nCOMMIT;`);
console.log('TRANSACCIÓN OLA 2 APLICADA OK:\n  - ' + changelog.join('\n  - '));

// Verify vw_irl_docs Control de Cambio / Covid = 0
const cdcAfter = await psqlRows(`SELECT COUNT(*) FROM sch_leansurvey_dev.vw_irl_docs WHERE LOWER(nombre_complementario) LIKE '%cambio%' OR LOWER(nombre_complementario) LIKE '%covid%';`);
console.log(`vw_irl_docs Control de Cambio / Covid restantes: ${cdcAfter[0]}`);

// Verify QA untouched
const qaAfter = await psqlRows(`SELECT md5(string_agg(id_template::text || ':' || estado || ':' || id_flow_tmpl::text || ':' || md5(COALESCE(body_seed::text,'')), ',' ORDER BY id_template)) FROM sch_leansurvey_qa.tsrv_templates WHERE id_template IN (${TARGET_IDS.join(',')});`);
if (qaBefore[0] !== qaAfter[0]) {
  throw new Error(`ALERTA: QA tsrv_templates cambió! before=${qaBefore[0]} after=${qaAfter[0]}`);
}
console.log(`QA tsrv_templates intacto: checksum=${qaAfter[0]}`);

ssh.dispose();
