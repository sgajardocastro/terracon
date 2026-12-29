import { NodeSSH } from 'file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/lg-terracon-main/node_modules/node-ssh/lib/esm/index.mjs';

const ssh = new NodeSSH();
await ssh.connect({
  host: 'servidor.leanglobal.cl',
  port: 1295,
  username: 'root',
  password: 'lgbl2025.',
  readyTimeout: 30000
});

await ssh.putFile(
  'd:/SGajardo/Google Drive/Antigravity/terracon-pwa/backend/src/controllers/sstController.js',
  '/home/nodeadmin/proyectos/lean-services-dev/src/controllers/sstController.js'
);
await ssh.putFile(
  'd:/SGajardo/Google Drive/Antigravity/terracon-pwa/backend/src/routes/sstRoutes.js',
  '/home/nodeadmin/proyectos/lean-services-dev/src/routes/sstRoutes.js'
);
await ssh.execCommand('chown nodeadmin:nodeadmin /home/nodeadmin/proyectos/lean-services-dev/src/controllers/sstController.js /home/nodeadmin/proyectos/lean-services-dev/src/routes/sstRoutes.js');
const rl = await ssh.execCommand('su - nodeadmin -c "pm2 reload lean-services-dev"');
console.log('PM2 reload code:', rl.code, rl.stdout.slice(-260));
await new Promise(r => setTimeout(r, 2500));
ssh.dispose();
