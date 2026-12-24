const { NodeSSH } = require('../lg-terracon-main/node_modules/node-ssh');
const ssh = new NodeSSH();

async function main() {
  await ssh.connect({
    host: 'servidor.leanglobal.cl',
    port: 1295,
    username: 'root',
    password: 'lgbl2025.'
  });

  console.log('--- Cargos ---');
  const c = await ssh.execCommand("su - postgres -c \"psql -d postgres -c 'SELECT id_cargo, nombre_cargo, id_empresa FROM sch_leansurvey_qa.tsec_cargos ORDER BY id_cargo;'\"");
  console.log(c.stdout);

  console.log('--- Empresas ---');
  const emp = await ssh.execCommand("su - postgres -c \"psql -d postgres -c 'SELECT id_empresa, name_empresa, flag_externo FROM sch_leansurvey_qa.tsec_empresa;'\"");
  console.log(emp.stdout);

  console.log('--- Max id_template ---');
  const tmax = await ssh.execCommand("su - postgres -c \"psql -d postgres -c 'SELECT MAX(id_template) FROM sch_leansurvey_qa.tsrv_templates;'\"");
  console.log(tmax.stdout);

  console.log('--- Familias (tsrv_tipo_template) ---');
  const tfam = await ssh.execCommand("su - postgres -c \"psql -d postgres -c 'SELECT id_tipo_srv, name_tipo_srv, id_area FROM sch_leansurvey_qa.tsrv_tipo_template ORDER BY id_tipo_srv;'\"");
  console.log(tfam.stdout);

  ssh.dispose();
}

main().catch(console.error);
