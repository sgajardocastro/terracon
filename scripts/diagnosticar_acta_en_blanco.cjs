const { NodeSSH } = require('../lg-terracon-main/node_modules/node-ssh');
const ssh = new NodeSSH();

async function main() {
  await ssh.connect({
    host: 'servidor.leanglobal.cl',
    port: 1295,
    username: 'root',
    password: 'lgbl2025.'
  });

  console.log('--- 1. CREANDO ARCHIVOS DE PRUEBA EN EL SERVIDOR ---');
  await ssh.execCommand('echo "<h1>TEST ROOT</h1>" > /var/www/html/lg-terracon-qa/test_static.html');
  await ssh.execCommand('mkdir -p /var/www/html/lg-terracon-qa/ENAP/reuniones');
  await ssh.execCommand('echo "<h1>TEST SUBDIR</h1>" > /var/www/html/lg-terracon-qa/ENAP/reuniones/test_subdir.html');

  console.log('--- 2. CURL TEST_STATIC.HTML ---');
  const c1 = await ssh.execCommand('curl -s -i https://servidor.leanglobal.cl/lg-terracon-qa/test_static.html');
  console.log(c1.stdout.substring(0, 300));

  console.log('--- 3. CURL TEST_SUBDIR.HTML ---');
  const c2 = await ssh.execCommand('curl -s -i https://servidor.leanglobal.cl/lg-terracon-qa/ENAP/reuniones/test_subdir.html');
  console.log(c2.stdout.substring(0, 300));

  // Limpiar pruebas
  await ssh.execCommand('rm -f /var/www/html/lg-terracon-qa/test_static.html /var/www/html/lg-terracon-qa/ENAP/reuniones/test_subdir.html');

  ssh.dispose();
}

main().catch(console.error);
