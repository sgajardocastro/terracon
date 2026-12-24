/* Ejecuta en el servidor QA (usuario nodeadmin, dbConfig de la app) el script JS indicado. Uso: node scripts/qa_db_run.cjs <archivo.js> */
const { NodeSSH } = require('../lg-terracon-main/node_modules/node-ssh');
const fs = require('fs');
const path = require('path');
const base = '/home/nodeadmin/proyectos/lean-services-qa';
(async () => {
  const file = path.resolve(process.argv[2]);
  const q = fs.readFileSync(file, 'utf8');
  const ssh = new NodeSSH();
  await ssh.connect({ host: 'servidor.leanglobal.cl', port: 1295, username: 'root', password: 'lgbl2025.' });
  const b64 = Buffer.from(q, 'utf8').toString('base64');
  const r = await ssh.execCommand(`cd ${base} && timeout 90 su nodeadmin -c "node -e \\"eval(Buffer.from('${b64}','base64').toString())\\"" 2>&1 < /dev/null`);
  console.log(r.stdout);
  ssh.dispose();
})().catch(e => { console.error(e); process.exit(1); });
