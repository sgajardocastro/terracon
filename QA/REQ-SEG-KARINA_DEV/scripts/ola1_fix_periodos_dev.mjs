import { NodeSSH } from 'file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/lg-terracon-main/node_modules/node-ssh/lib/esm/index.mjs';
import fs from 'fs';
import path from 'path';

const backupDir = 'd:/SGajardo/Google Drive/Antigravity/terracon-pwa/QA/REQ-SEG-KARINA_DEV/backups';
fs.mkdirSync(backupDir, { recursive: true });

const ssh = new NodeSSH();
await ssh.connect({
  host: 'servidor.leanglobal.cl',
  port: 1295,
  username: 'root',
  password: 'lgbl2025.',
  readyTimeout: 30000
});

async function psql(sql) {
  const clean = sql.replace(/\n/g, ' ').replace(/"/g, '\\"');
  const r = await ssh.execCommand(`su - postgres -c "psql -d postgres -v ON_ERROR_STOP=1 -t -A -F '|' -c \\"${clean}\\""`);
  if (r.code !== 0) throw new Error(`SQL ERROR: ${r.stderr}`);
  return r.stdout.trim() ? r.stdout.trim().split('\n') : [];
}

// 1. Backup current tsrv_periodos in DEV
const beforeRows = await psql(`SELECT periodo, fecha_ini, fecha_fin, estado, COALESCE(id_usuario_creador::text,''), fecha_creacion FROM sch_leansurvey_dev.tsrv_periodos ORDER BY fecha_ini;`);
const ts = new Date().toISOString().replace(/[:.]/g, '-');
const bkpFile = path.join(backupDir, `tsrv_periodos_pre_ola1_${ts}.json`);
fs.writeFileSync(bkpFile, JSON.stringify(beforeRows, null, 2), 'utf8');
console.log(`Backup guardado: ${beforeRows.length} filas en ${bkpFile}`);

// 2. QA snapshot before (read-only)
const qaBefore = await psql(`SELECT COUNT(*)::text || '|' || MAX(fecha_ini)::text FROM sch_leansurvey_qa.tsrv_periodos;`);

// 3. Generate Mayo 2026 .. Diciembre 2027
const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const inserts = [];
for (let y = 2026; y <= 2027; y++) {
  const startM = (y === 2026) ? 4 : 0; // 4 = Mayo
  for (let m = startM; m < 12; m++) {
    const label = `${monthNames[m]} ${y}`;
    const mm = String(m + 1).padStart(2, '0');
    const lastDay = new Date(y, m + 1, 0).getDate();
    const ini = `${y}-${mm}-01`;
    const fin = `${y}-${mm}-${String(lastDay).padStart(2, '0')}`;
    const estado = (y === 2026 && m < 11) ? 'Cerrado' : 'Abierto';
    inserts.push(
      `INSERT INTO sch_leansurvey_dev.tsrv_periodos (periodo, fecha_ini, fecha_fin, estado, fecha_creacion) ` +
      `SELECT '${label}', '${ini}', '${fin}', '${estado}', NOW() ` +
      `WHERE NOT EXISTS (SELECT 1 FROM sch_leansurvey_dev.tsrv_periodos WHERE periodo = '${label}');`
    );
  }
}

const tx = `BEGIN; ${inserts.join(' ')} COMMIT;`;
await psql(tx);

const afterRows = await psql(`SELECT periodo, fecha_ini, fecha_fin, estado FROM sch_leansurvey_dev.tsrv_periodos ORDER BY fecha_ini;`);
console.log(`DEV tsrv_periodos ahora tiene ${afterRows.length} filas (Abril 2026 intacto + Mayo 2026..Diciembre 2027).`);
console.log('Abiertos:', afterRows.filter(r => r.endsWith('|Abierto')).map(r => r.split('|')[0]).join(', '));

// 4. Verify QA untouched
const qaAfter = await psql(`SELECT COUNT(*)::text || '|' || MAX(fecha_ini)::text FROM sch_leansurvey_qa.tsrv_periodos;`);
if (qaBefore[0] !== qaAfter[0]) throw new Error('ALERTA: QA tsrv_periodos cambió!');
console.log(`QA tsrv_periodos intacto: ${qaAfter[0]}`);

ssh.dispose();
