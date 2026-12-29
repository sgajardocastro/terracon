import { NodeSSH } from 'file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/lg-terracon-main/node_modules/node-ssh/lib/esm/index.mjs';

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
  const r = await ssh.execCommand(`su - postgres -c "psql -d postgres -t -A -F '|' -c \\"${clean}\\""`);
  if (r.code !== 0) { console.error('ERR:', r.stderr); return []; }
  return r.stdout.trim() ? r.stdout.trim().split('\n') : [];
}

// 1. Check all 7 Bloque 2 templates
const ids = [143, 144, 150, 89, 168, 170, 172];
for (const id of ids) {
  const r = await psql(`SELECT id_template, name_template_srv, estado, id_flow_tmpl, flag_autonomo, body_seed::text FROM sch_leansurvey_dev.tsrv_templates WHERE id_template = ${id};`);
  if (!r.length) continue;
  const line = r[0];
  const parts = line.split('|');
  const [tid, name, estado, flow, auto] = parts;
  const bodyRaw = parts.slice(5).join('|');
  console.log(`\n=== #${tid} ${name} | estado=${estado} | flow=${flow} | autonomo=${auto} | len=${bodyRaw.length} ===`);
  try {
    const b = JSON.parse(bodyRaw);
    const segs = b.segmentos || [];
    for (const s of segs) {
      const attrs = (s.attributes || []).map(a => `${a.type}:"${a.label||''}"`).join(', ');
      console.log(`  Seg "${s.label || s.titulo || ''}" -> ${attrs}`);
    }
    if (!segs.length) console.log('  BODY KEYS:', Object.keys(b));
  } catch (e) {
    console.log('  RAW:', bodyRaw.slice(0, 300));
  }
}

// 2. Check estado='t' templates
const tCheck = await psql(`SELECT id_template, name_template_srv, estado, id_flow_tmpl, flag_autonomo FROM sch_leansurvey_dev.tsrv_templates WHERE id_template IN (186,187,189,197,198,199,200,201) ORDER BY id_template;`);
console.log('\n=== ESTADO=t TEMPLATES ===\n' + tCheck.join('\n'));

// 3. Check what template query backend uses for Planificación
const q = await ssh.execCommand(`grep -rn "tsrv_templates" /home/nodeadmin/proyectos/lean-services-dev/src/ | grep -i "estado" | head -n 15`);
console.log('\n=== BACKEND ESTADO FILTERS ===\n' + q.stdout);

ssh.dispose();
