const { NodeSSH } = require('../lg-terracon-main/node_modules/node-ssh');
const fs = require('fs');
const path = require('path');

const ssh = new NodeSSH();

async function runMigration() {
  console.log('🔌 Conectando a servidor.leanglobal.cl:1295 vía SSH...');
  await ssh.connect({
    host: 'servidor.leanglobal.cl',
    port: 1295,
    username: 'root',
    password: 'lgbl2025.'
  });
  console.log('✅ Conexión SSH establecida con éxito.');

  // 1. Verificar si existen ya los códigos en QA
  const checkCmd = `su - postgres -c "psql -d postgres -c \\"SELECT id_template, codi_template_srv, name_template_srv FROM sch_leansurvey_qa.tsrv_templates WHERE codi_template_srv LIKE 'TPI-OTC-PRT-ENA02%' OR id_flow_tmpl = 13;\\""`;
  const checkRes = await ssh.execCommand(checkCmd);
  console.log('📌 Templates / Flujos ENAP actuales en QA:');
  console.log(checkRes.stdout || checkRes.stderr);

  // 2. Subir el archivo SQL a /tmp y ejecutarlo limpiamente con psql -f
  const localSqlPath = path.join(__dirname, '../gestion/migracion_enap_protocolos_qa.sql');
  const remoteSqlPath = '/tmp/migracion_enap_protocolos_qa.sql';

  console.log(`📤 Subiendo ${localSqlPath} a ${remoteSqlPath}...`);
  await ssh.putFile(localSqlPath, remoteSqlPath);
  console.log('✅ Archivo SQL subido al servidor.');

  console.log('🚀 Ejecutando migración en QA vía psql...');
  const execCmd = `su - postgres -c "psql -d postgres -f ${remoteSqlPath}"`;
  const execRes = await ssh.execCommand(execCmd);
  console.log('📄 Salida de ejecución:');
  console.log(execRes.stdout);
  if (execRes.stderr) {
    console.error('⚠️ Salida STDERR:', execRes.stderr);
  }

  // 3. Verificar templates creados
  console.log('🔍 Verificando templates resultantes en QA...');
  const verifyCmd = `su - postgres -c "psql -d postgres -c \\"SELECT id_template, codi_template_srv, id_flow_tmpl, flag_autonomo, flag_cargo, estado FROM sch_leansurvey_qa.tsrv_templates WHERE codi_template_srv LIKE 'TPI-OTC-PRT-ENA02%' ORDER BY id_template;\\""`;
  const verifyRes = await ssh.execCommand(verifyCmd);
  console.log(verifyRes.stdout || verifyRes.stderr);

  // 4. Verificar pasos del Flujo 13
  console.log('🔍 Verificando pasos del Flujo 13 en QA...');
  const flowCmd = `su - postgres -c "psql -d postgres -c \\"SELECT id_flow_tmpl_step, id_flow_tmpl, flow_tmpl_step_orden, flow_tmpl_step_name, cargo, flow_tmpl_step_fase, flag_flow_fin FROM sch_leansurvey_qa.tflw_template_steps WHERE id_flow_tmpl = 13 ORDER BY flow_tmpl_step_orden;\\""`;
  const flowRes = await ssh.execCommand(flowCmd);
  console.log(flowRes.stdout || flowRes.stderr);

  ssh.dispose();
  console.log('🔒 Conexión SSH cerrada.');
}

runMigration().catch(err => {
  console.error('❌ Error fatal en migración:', err);
  process.exit(1);
});
