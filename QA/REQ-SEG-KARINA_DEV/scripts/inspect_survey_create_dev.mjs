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

console.log('=== USER SUP2 ===');
console.log((await psql(`SELECT id_user, email, name_frst, apellido_pat FROM sch_leansurvey_dev.tsec_users WHERE LOWER(email) LIKE '%sup2%' OR id_user IN (58, 327);`)).join('\n'));

console.log('\n=== PROJECTS ===');
console.log((await psql(`SELECT p.id_proyecto, p.nombre_proyecto, p.id_empresa_cliente, e.name_empresa FROM sch_leansurvey_dev.tpry_proyecto p LEFT JOIN sch_leansurvey_dev.tpar_empresas e ON e.id_empresa = p.id_empresa_cliente ORDER BY p.id_proyecto;`)).join('\n'));

console.log('\n=== LOTE 3.1 TEMPLATES META ===');
console.log((await psql(`SELECT id_template, name_template_srv, id_tipo_srv, id_flow_tmpl FROM sch_leansurvey_dev.tsrv_templates WHERE id_template IN (143,144,150,89,168,170,172) ORDER BY id_template;`)).join('\n'));

console.log('\n=== SURVEY CONTROLLER CREATE HANDLER ===');
const ctrl = await ssh.execCommand(`sed -n '1,95p' /home/nodeadmin/proyectos/lean-services-dev/src/controllers/surveyController.js`);
console.log(ctrl.stdout);

ssh.dispose();
