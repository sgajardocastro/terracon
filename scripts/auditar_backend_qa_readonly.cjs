const { NodeSSH } = require('../lg-terracon-main/node_modules/node-ssh');
const ssh = new NodeSSH();
const base = '/home/nodeadmin/proyectos/lean-services-qa';
const cmds = [
  ['rutas', `ls ${base}/src/routes | head -60`],
  ['controllers ppd/pdf', `ls ${base}/src/controllers ${base}/src/services ${base}/src/models | grep -iE "ppd|pdf|print|survey|archivo|signature|gantt|tarea|fes" `],
  ['grep ppd en rutas', `grep -rniE "ppd" ${base}/src/routes | head -30`],
  ['librerias pdf', `grep -E "puppeteer|wkhtml|pdf-lib|pdfkit|sharp|multer|exif|node-schedule|nodemailer" ${base}/package.json`],
  ['wkhtmltopdf binario', `which wkhtmltopdf; wkhtmltopdf --version 2>&1 | head -1`],
  ['migraciones ppd', `ls ${base} ${base}/src/database 2>/dev/null | grep -iE "ppd|sql|migr" | head -30`],
  ['tablas ppd en codigo', `grep -rhoE "tppd_[a-z_]+|tprd_[a-z_]+|tppd[a-z_]*" ${base}/src | sort | uniq -c | sort -rn | head -20`],
  ['storage config', `grep -rn "STORAGE_ROOT\\|storageConfig" ${base}/src --include=*.js -l | head`],
  ['pm2', `sudo -u nodeadmin pm2 list 2>/dev/null | head -12 || pm2 list | head -12`]
];
(async () => {
  await ssh.connect({ host: 'servidor.leanglobal.cl', port: 1295, username: 'root', password: 'lgbl2025.' });
  for (const [t, c] of cmds) {
    const r = await ssh.execCommand(c);
    console.log('=== ' + t + '\n' + (r.stdout || r.stderr || '(sin salida)').trim());
  }
  ssh.dispose();
})().catch(e => { console.error(e); process.exit(1); });
