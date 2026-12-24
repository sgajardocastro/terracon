const { NodeSSH } = require('../lg-terracon-main/node_modules/node-ssh');
const ssh = new NodeSSH();

async function main() {
  await ssh.connect({
    host: 'servidor.leanglobal.cl',
    port: 1295,
    username: 'root',
    password: 'lgbl2025.'
  });
  const res = await ssh.execCommand("cat /home/nodeadmin/proyectos/lean-services-qa/src/config/dbConfig.js");
  console.log('dbConfig QA:');
  console.log(res.stdout);

  const resList = await ssh.execCommand("su - postgres -c 'psql -l'");
  console.log('Postgres Databases:');
  console.log(resList.stdout);

  ssh.dispose();
}

main().catch(console.error);
