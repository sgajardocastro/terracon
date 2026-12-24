const fs = require('fs');
const path = require('path');
const { NodeSSH } = require('../lg-terracon-main/node_modules/node-ssh');
const ssh = new NodeSSH();

async function main() {
  const src = path.join(__dirname, '../ENAP/gestion/diseno/PPD_Diseno_Propuesta_v3.html');
  const pubDir = path.join(__dirname, '../lg-terracon-main/public/ENAP/reuniones');
  fs.mkdirSync(pubDir, { recursive: true });
  fs.copyFileSync(src, path.join(pubDir, 'PPD-Diseno-Propuesta-v3.html'));
  for (const f of ['_test.html', '_test2.html', '_pdf_dom.html', '_check.js']) {
    try { fs.unlinkSync(path.join(__dirname, '../ENAP/gestion/diseno/_v3_parts', f)); } catch (e) {}
  }

  await ssh.connect({ host: 'servidor.leanglobal.cl', port: 1295, username: 'root', password: 'lgbl2025.' });
  const remote = '/var/www/html/lg-terracon-qa/ENAP/reuniones/PPD-Diseno-Propuesta-v3.html';
  await ssh.putFile(src, remote);
  await ssh.execCommand('chmod 755 ' + remote);
  const url = 'https://servidor.leanglobal.cl/lg-terracon-qa/ENAP/reuniones/PPD-Diseno-Propuesta-v3.html';
  const r = await ssh.execCommand('curl -k -I "' + url + '"');
  console.log(r.stdout);
  ssh.dispose();
  console.log('URL: ' + url);
}
main().catch(e => { console.error(e); process.exit(1); });
