import { NodeSSH } from 'file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/lg-terracon-main/node_modules/node-ssh/lib/esm/index.mjs';
import fs from 'fs';
import path from 'path';

const backupDir = 'd:/SGajardo/Google Drive/Antigravity/terracon-pwa/QA/REQ-SEG-KARINA_DEV/backups';
fs.mkdirSync(backupDir, { recursive: true });

const DEV_API = 'https://servidor.leanglobal.cl/lean-services-dev/api';
const QA_API = 'https://servidor.leanglobal.cl/lean-services-qa/api';

const ALLOWED_VERIFIED = {
  '194': {
    evidenceId: '7498',
    pdfUrl: 'https://servidor.leanglobal.cl/lean-services-dev/api/archivo/terracon/6cd060b6-1251-4388-8e72-3149e0e851f4.pdf',
    pdfOk: true
  },
  '132': {
    evidenceId: '7499',
    pdfUrl: 'https://servidor.leanglobal.cl/lean-services-dev/api/archivo/terracon/0ca3d1dc-5483-4536-a339-4c2bdb12679a.pdf',
    pdfOk: true
  }
};

function stripQaPdfUrls(str) {
  if (!str) return '';
  return String(str)
    .replace(/Evidencia en https?:\/\/[^\s"'<>]*lean-services-qa[^\s"'<>]*\.pdf/gi, '')
    .replace(/https?:\/\/[^\s"'<>]*lean-services-qa[^\s"'<>]*\.pdf/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

// 1. Read QA before (to prove QA stays untouched)
const qaBeforeRes = await fetch(`${QA_API}/observaciones`);
const qaBefore = await qaBeforeRes.json();
fs.writeFileSync(path.join(backupDir, 'qa_observaciones_before_gate0.json'), JSON.stringify(qaBefore, null, 2), 'utf8');

// 2. Read DEV current observaciones and backup
const devRes = await fetch(`${DEV_API}/observaciones`);
const devData = await devRes.json();
if (!Array.isArray(devData) || devData.length === 0) {
  throw new Error('DEV /api/observaciones devolvió vacío o formato inesperado');
}
fs.writeFileSync(path.join(backupDir, 'trazabilidad_dev_pre_saneamiento.json'), JSON.stringify(devData, null, 2), 'utf8');
console.log(`Backup guardado: ${devData.length} registros en trazabilidad_dev_pre_saneamiento.json`);

// 3. Cross-verify allowed records against sch_leansurvey_dev.tsrv_survey + HTTP HEAD PDF
const ssh = new NodeSSH();
await ssh.connect({
  host: 'servidor.leanglobal.cl',
  port: 1295,
  username: 'root',
  password: 'lgbl2025.',
  readyTimeout: 30000
});

for (const [tmplId, cfg] of Object.entries(ALLOWED_VERIFIED)) {
  const r = await ssh.execCommand(
    `su - postgres -c "psql -d postgres -t -A -F '|' -c \\"SELECT id_survey, id_template, estado_srv FROM sch_leansurvey_dev.tsrv_survey WHERE id_survey = ${cfg.evidenceId};\\""`
  );
  const line = r.stdout.trim();
  const [sid, tid, estado] = line.split('|');
  if (tid !== tmplId) {
    throw new Error(`MISMATCH BD: survey ${cfg.evidenceId} pertenece a template #${tid}, NO a #${tmplId}`);
  }
  const head = await fetch(cfg.pdfUrl, { method: 'HEAD' });
  const ct = head.headers.get('content-type') || '';
  if (!head.ok || !ct.toLowerCase().includes('application/pdf')) {
    throw new Error(`PDF inválido para #${tmplId}: HTTP ${head.status} content-type=${ct}`);
  }
  console.log(`VERIFICADO OK: #${tmplId} -> survey ${sid} (${estado}) -> ${cfg.pdfUrl} [HTTP ${head.status}, ${ct}]`);
}
ssh.dispose();

// 4. Sanitize every record in DEV
let kept = 0;
let cleared = 0;
const sanitized = devData.map(item => {
  const key = String(item.template_id);
  const clone = { ...item };

  // Strip QA pdf URLs from notes and pointsState
  clone.notes = stripQaPdfUrls(clone.notes);
  if (clone.pointsState && typeof clone.pointsState === 'object') {
    const newPts = {};
    for (const [pIdx, pt] of Object.entries(clone.pointsState)) {
      if (pt && typeof pt === 'object') {
        newPts[pIdx] = {
          ...pt,
          note: stripQaPdfUrls(pt.note)
        };
      }
    }
    clone.pointsState = newPts;
  }

  if (ALLOWED_VERIFIED[key]) {
    clone.evidenceId = ALLOWED_VERIFIED[key].evidenceId;
    clone.pdfUrl = ALLOWED_VERIFIED[key].pdfUrl;
    clone.pdfOk = true;
    kept++;
  } else {
    clone.evidenceId = '';
    clone.pdfUrl = '';
    clone.pdfOk = false;
    cleared++;
  }
  return clone;
});

// 5. Save sanitized DEV observaciones
const saveRes = await fetch(`${DEV_API}/observaciones`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(sanitized)
});
if (!saveRes.ok) {
  throw new Error(`Error POST DEV /observaciones: HTTP ${saveRes.status}`);
}

// 6. Re-read DEV and verify exact counts
const checkRes = await fetch(`${DEV_API}/observaciones`);
const checkData = await checkRes.json();
const okCount = checkData.filter(x => x.pdfOk === true).length;
const urlCount = checkData.filter(x => x.pdfUrl && String(x.pdfUrl).trim() !== '').length;
const evCount = checkData.filter(x => x.evidenceId && String(x.evidenceId).trim() !== '').length;
console.log(`DEV POST-SANEAMIENTO: total=${checkData.length}, kept=${kept}, cleared=${cleared}, pdfOk=${okCount}, pdfUrl=${urlCount}, evidenceId=${evCount}`);

// 7. Clean local excel_observations.json files (both Web & PWA if present)
const localFiles = [
  'd:/SGajardo/Google Drive/Antigravity/terracon-pwa/lg-terracon-main/public/excel_observations.json',
  'd:/SGajardo/Google Drive/Antigravity/terracon-pwa/lg-terracon-main/src/assets/excel_observations.json',
  'd:/SGajardo/Google Drive/Antigravity/terracon-pwa/src/assets/excel_observations.json',
  'd:/SGajardo/Google Drive/Antigravity/terracon-pwa/public/excel_observations.json'
];
for (const f of localFiles) {
  if (!fs.existsSync(f)) continue;
  const arr = JSON.parse(fs.readFileSync(f, 'utf8'));
  let cleanedCount = 0;
  const cleaned = arr.map(row => {
    const c = { ...row };
    if (c.evidenceId && String(c.evidenceId).trim() !== '') {
      c.evidenceId = '';
      cleanedCount++;
    }
    if (c.pdfUrl) c.pdfUrl = '';
    if (c.pdfOk === true) c.pdfOk = false;
    if (c.notes) c.notes = stripQaPdfUrls(c.notes);
    if (c.pointsState && typeof c.pointsState === 'object') {
      const npts = {};
      for (const [k, v] of Object.entries(c.pointsState)) {
        npts[k] = v && typeof v === 'object' ? { ...v, note: stripQaPdfUrls(v.note) } : v;
      }
      c.pointsState = npts;
    }
    return c;
  });
  fs.writeFileSync(f, JSON.stringify(cleaned, null, 2), 'utf8');
  console.log(`Limpiado archivo local: ${f} (${cleanedCount} evidenceId removidos)`);
}

// 8. Verify QA untouched
const qaAfterRes = await fetch(`${QA_API}/observaciones`);
const qaAfter = await qaAfterRes.json();
const sameQa = JSON.stringify(qaBefore) === JSON.stringify(qaAfter);
console.log(`QA INTACTO CHECK: ${sameQa ? 'OK (100% idéntico)' : 'ERROR - QA CAMBIÓ!'}`);
if (!sameQa) process.exit(2);
