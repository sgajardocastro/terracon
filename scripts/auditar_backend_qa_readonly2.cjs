const { NodeSSH } = require('../lg-terracon-main/node_modules/node-ssh');
const ssh = new NodeSSH();
const base = '/home/nodeadmin/proyectos/lean-services-qa/src';
const cmds = [
  ['tamano ppdController', `wc -l ${base}/controllers/ppdController.js`],
  ['funciones ppdController', `grep -nE "^(async )?function|^const [a-zA-Z]+ = async|exports\\." ${base}/controllers/ppdController.js | head -40`],
  ['SQL tablas y columnas ppd', `grep -nE "tppd_[a-z_]+|INSERT INTO|UPDATE |FROM " ${base}/controllers/ppdController.js | head -50`],
  ['firmarPpd', `awk '/firmarPpd/{f=1} f{print; n++} n>70{exit}' ${base}/controllers/ppdController.js`],
  ['puppeteer / pdf en controllers', `grep -rlE "puppeteer|wkhtmltopdf|pdf-lib" ${base} | head`],
  ['archivoController subida', `grep -nE "multer|upload|STORAGE_ROOT|router\\.|exports\\.|mimetype|limits" ${base}/controllers/archivoController.js | head -25`],
  ['rutas archivo', `cat ${base}/routes/archivoRoutes.js`],
  ['firma FES rutas', `cat ${base}/routes/signatureRoutes.js`],
  ['realtime/colectiva rutas', `grep -nE "router\\." ${base}/routes/colectivaRoutes.js | head -10`]
];
(async () => {
  await ssh.connect({ host: 'servidor.leanglobal.cl', port: 1295, username: 'root', password: 'lgbl2025.' });
  for (const [t, c] of cmds) {
    const r = await ssh.execCommand(c);
    console.log('=== ' + t + '\n' + (r.stdout || r.stderr || '(sin salida)').trim());
  }
  ssh.dispose();
})().catch(e => { console.error(e); process.exit(1); });
