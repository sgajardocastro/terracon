const fs = require('fs');
const path = require('path');
const { NodeSSH } = require('../lg-terracon-main/node_modules/node-ssh');

async function main() {
  const srcPath = path.join(__dirname, '../ENAP/gestion/diseno/Prototipo_Metricas_Avance_ENAP.html');
  let html = fs.readFileSync(srcPath, 'utf8');

  // Embeber logo Terracon en Base64 si aun tiene el marcador
  const lp = path.join(__dirname, '../lg-terracon-main/src/assets/logo.png');
  let logoTag = '';
  if (fs.existsSync(lp)) {
    const b64 = 'data:image/png;base64,' + fs.readFileSync(lp).toString('base64');
    logoTag = `<img src="${b64}" alt="Terracon">`;
  }
  if (html.includes('__LOGO_TAG__')) {
    html = html.replace('__LOGO_TAG__', logoTag);
    fs.writeFileSync(srcPath, html, 'utf8');
  }

  // Blindaje en public/
  const pubDir = path.join(__dirname, '../lg-terracon-main/public/ENAP/reuniones');
  fs.mkdirSync(pubDir, { recursive: true });
  fs.copyFileSync(srcPath, path.join(pubDir, 'Prototipo-Metricas-Avance-ENAP.html'));

  // Subir a QA (carpeta estatica de reuniones, no toca aplicacion ni BD)
  const ssh = new NodeSSH();
  await ssh.connect({ host: 'servidor.leanglobal.cl', port: 1295, username: 'root', password: 'lgbl2025.' });
  const remote = '/var/www/html/lg-terracon-qa/ENAP/reuniones/Prototipo-Metricas-Avance-ENAP.html';
  await ssh.putFile(srcPath, remote);
  await ssh.execCommand('chmod 755 ' + remote);
  const url = 'https://servidor.leanglobal.cl/lg-terracon-qa/ENAP/reuniones/Prototipo-Metricas-Avance-ENAP.html';
  const r = await ssh.execCommand('curl -k -I "' + url + '"');
  console.log(r.stdout);
  ssh.dispose();
  console.log('URL:', url);
}
main().catch(e => { console.error(e); process.exit(1); });
