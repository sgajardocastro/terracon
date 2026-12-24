const { NodeSSH } = require('../lg-terracon-main/node_modules/node-ssh');
const ssh = new NodeSSH();

async function main() {
  await ssh.connect({
    host: 'servidor.leanglobal.cl',
    port: 1295,
    username: 'root',
    password: 'lgbl2025.'
  });
  const sql = `SELECT id_survey, id_template, estado_srv 
               FROM sch_leansurvey_qa.tsrv_survey 
               WHERE id_template IN (202, 203, 204, 205)
               ORDER BY id_survey;`;
  
  const cmd = `su - postgres -c "psql -d postgres -c \\"${sql.replace(/\n/g, ' ')}\\""`;
  const res = await ssh.execCommand(cmd);
  console.log(res.stdout || res.stderr);
  ssh.dispose();
}

main().catch(console.error);
