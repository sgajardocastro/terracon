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

const groups = {
  '3A_CHECKLISTS_CUSTOM': [165, 166, 167, 169, 171, 173, 174],
  '3B_INSPECCIONES_DINAMICAS': [86, 101, 104, 105, 108, 180, 186, 187, 189, 197, 198, 200, 201],
  '3C_PERMISOS_CAP_OBS_Y_DUPLICADOS': [74, 77, 78, 82, 94, 96, 100, 146, 149, 194, 195],
  '3D_EPP_Y_IRL': [109, 126, 127, 128, 129, 131, 132, 133, 135, 136, 137, 138, 139, 140]
};

for (const [grp, ids] of Object.entries(groups)) {
  console.log(`\n==================== ${grp} ====================`);
  const rows = await psql(`
    SELECT id_template, name_template_srv, estado, id_flow_tmpl, flag_autonomo, body_seed::text
    FROM sch_leansurvey_dev.tsrv_templates
    WHERE id_template IN (${ids.join(',')})
    ORDER BY id_template;
  `);
  for (const row of rows) {
    const p = row.split('|');
    const [tid, name, estado, flow, auto] = p;
    const raw = p.slice(5).join('|');
    let checks = [];

    if (tid === '74') {
      checks.push(`tiene "área" error? ${/[^\w]área[^\w]/i.test(raw) && !/aérea/i.test(raw)}`);
      checks.push(`tiene "aérea"? ${/aérea/i.test(raw)}`);
      checks.push(`tiene "el trabajadores"? ${/el trabajadores/i.test(raw)}`);
      checks.push(`tiene "el trabajador"? ${/el trabajador(?!es)/i.test(raw)}`);
    }
    if (tid === '77') {
      const m38 = raw.match(/3\.8[^"]{0,120}/i);
      const m311 = raw.match(/3\.11[^"]{0,120}/i);
      checks.push(`3.8="${m38?.[0]||'(no match)'}"`);
      checks.push(`3.11="${m311?.[0]||'(no match)'}"`);
      checks.push(`fumar? ${/fumar/i.test(raw)}`);
    }
    if (tid === '149') {
      checks.push(`tiene "madera"? ${/madera/i.test(raw)}`);
      checks.push(`tiene "espesor"? ${/espesor/i.test(raw)}`);
    }
    if (tid === '86') {
      checks.push(`antivuelco? ${/antivuelco/i.test(raw)}`);
      checks.push(`mantenci? ${(raw.match(/mantenci[oó]n/gi)||[]).length}x`);
    }
    if (tid === '108') {
      checks.push(`datePicker? ${/datePicker/i.test(raw)}`);
      checks.push(`presi[oó]n? ${/presi[oó]n/i.test(raw)}`);
    }
    if (tid === '180') {
      checks.push(`equipo? ${/equipo/i.test(raw)} | zanja? ${/zanja/i.test(raw)} | [aá]rea? ${/[aá]rea/i.test(raw)}`);
    }
    if (tid === '186') {
      checks.push(`patente/interno? ${/patente|interno/i.test(raw)} | datePicker? ${/datePicker/i.test(raw)}`);
    }
    if (tid === '187') {
      checks.push(`rigger? ${/rigger/i.test(raw)} | plan de izaje? ${/plan de izaje|izaje/i.test(raw)} | fileUpload? ${/fileUpload/i.test(raw)}`);
    }
    if (tid === '189') {
      checks.push(`lugar/sector? ${/lugar|sector|terreno/i.test(raw)}`);
    }
    if (tid === '197') {
      checks.push(`num extintor? ${/extintor.*n[°º]|n[°º].*extintor|identif/i.test(raw)}`);
    }
    if (tid === '198') {
      checks.push(`itemsCatalogo? ${/itemsCatalogo/i.test(raw)} | len=${raw.length}`);
    }
    if (tid === '200') {
      checks.push(`sector/ubicaci[oó]n? ${/sector|ubicaci[oó]n|lugar/i.test(raw)}`);
    }
    if (tid === '201') {
      checks.push(`paso? ${/paso/i.test(raw)} | peligro? ${/peligro/i.test(raw)} | permiso|PT? ${/permiso|\bPT\b/i.test(raw)}`);
    }
    if (tid === '104' || tid === '105' || tid === '101') {
      checks.push(`len=${raw.length} | preview=${raw.slice(0,140).replace(/\n/g,' ')}`);
    }
    if (tid === '109') {
      checks.push(`personal/trabajador? ${/personal|trabajador|nombre/i.test(raw)} | len=${raw.length}`);
    }
    if (tid === '195') {
      checks.push(`minuto|hora? ${/minuto|hora/i.test(raw)}`);
    }
    if (tid === '165') {
      checks.push(`chack typo? ${/chack/i.test(raw)}`);
    }
    console.log(`#${tid} | ${name} | est=${estado} | flow=${flow} | auto=${auto} | ${checks.join(' ; ') || `len=${raw.length}`}`);
  }
}

// Check vw_irl_docs for 126..140
console.log('\n=== VW_IRL_DOCS ===');
const irlDocs = await psql(`SELECT id_template, template_irl, id_doc_cargo, nombre_cargo, id_doc_complementario, nombre_complementario FROM sch_leansurvey_dev.vw_irl_docs ORDER BY id_template LIMIT 30;`);
console.log(irlDocs.join('\n') || '(0 rows)');

ssh.dispose();
