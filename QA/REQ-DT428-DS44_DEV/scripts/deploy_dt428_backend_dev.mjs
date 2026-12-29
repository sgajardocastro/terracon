import { NodeSSH } from 'file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/lg-terracon-main/node_modules/node-ssh/lib/esm/index.mjs';
import path from 'path';

const files = [
  'src/config/jwtConfig.js',
  'src/middlewares/authJwtMiddleware.js',
  'src/services/trazabilidadCustodiaService.js',
  'src/services/dtEmailParticularService.js',
  'src/services/enrolamientoService.js',
  'src/utils/miniZipBuilder.js',
  'src/controllers/misDocumentosController.js',
  'src/routes/misDocumentosRoutes.js',
  'src/controllers/verificacionPublicaController.js',
  'src/routes/publicRoutes.js',
  'src/controllers/fiscalizacionDtController.js',
  'src/routes/fiscalizacionDtRoutes.js',
  'src/controllers/usuarioController.js',
  'src/routes/usuarioRoutes.js',
  'src/models/usuarioModel.js',
  'src/models/archivoModel.js',
  'src/models/colectivaModel.js',
  'src/models/irlModel.js',
  'src/controllers/irlController.js',
  'src/routes/irlRoutes.js',
  'src/controllers/signatureController.js',
  'src/routes/index.js',
];

const localRoot = 'd:/SGajardo/Google Drive/Antigravity/terracon-pwa/backend';
const remoteRoot = '/home/nodeadmin/proyectos/lean-services-dev';

const ssh = new NodeSSH();
await ssh.connect({
  host: 'servidor.leanglobal.cl',
  port: 1295,
  username: 'root',
  password: 'lgbl2025.',
  readyTimeout: 30000,
});

// Ensure directories exist on remote
await ssh.execCommand(`mkdir -p ${remoteRoot}/src/middlewares ${remoteRoot}/src/utils && chown -R nodeadmin:nodeadmin ${remoteRoot}/src/middlewares ${remoteRoot}/src/utils`);

for (const rel of files) {
  const lp = path.posix.join(localRoot, rel);
  const rp = path.posix.join(remoteRoot, rel);
  await ssh.putFile(lp, rp);
  console.log('UPLOADED:', rel);
}

// Ensure ownership and verify zero QA references in uploaded files
await ssh.execCommand(`chown -R nodeadmin:nodeadmin ${remoteRoot}/src/`);
const qaCheck = await ssh.execCommand(`grep -rn "sch_leansurvey_qa" ${remoteRoot}/src/ || true`);
console.log('QA SCHEMA LEAK CHECK:', qaCheck.stdout.trim() || 'CLEAN (0 hits)');

// Syntax check on server using nodeadmin's node (matches pm2 runtime)
const syn = await ssh.execCommand(`su - nodeadmin -c "node -v && cd ${remoteRoot} && node --check index.js && node --check src/routes/index.js && node --check src/controllers/fiscalizacionDtController.js && node --check src/controllers/misDocumentosController.js && node --check src/models/irlModel.js && node --check src/models/colectivaModel.js"`);
console.log('REMOTE SYNTAX CHECK RC:', syn.code, syn.stdout.trim(), syn.stderr || 'OK');
if (syn.code !== 0) {
  ssh.dispose();
  process.exit(1);
}

// Restart ONLY lean-services-dev under nodeadmin
const pm2Res = await ssh.execCommand(`su - nodeadmin -c "pm2 restart lean-services-dev --update-env && sleep 2 && pm2 status lean-services-dev"`);
console.log('PM2 RESTART:', pm2Res.stdout);

// Smoke test HTTP endpoints
const health = await ssh.execCommand(`curl -sS -o /dev/null -w "%{http_code}" http://127.0.0.1:3002/api/public/marco-normativo`);
const misNoAuth = await ssh.execCommand(`curl -sS -o /dev/null -w "%{http_code}" http://127.0.0.1:3002/api/mis-documentos`);
console.log('SMOKE /api/public/marco-normativo ->', health.stdout.trim(), '| /api/mis-documentos (no JWT) ->', misNoAuth.stdout.trim());

// Check error logs
const logs = await ssh.execCommand(`su - nodeadmin -c "pm2 logs lean-services-dev --lines 15 --nostream"`);
console.log('PM2 LOGS:\n' + logs.stdout);

ssh.dispose();
