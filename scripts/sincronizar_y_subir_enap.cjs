const fs = require('fs');
const path = require('path');
const { NodeSSH } = require('../lg-terracon-main/node_modules/node-ssh');

const ssh = new NodeSSH();

async function main() {
  console.log('📦 1. Sincronizando localmente hacia lg-terracon-main/public/ENAP/ ...');

  const publicEnapDir = path.join(__dirname, '../lg-terracon-main/public/ENAP/reuniones');
  const publicPdfsDir = path.join(publicEnapDir, 'PDFs_Muestra');

  fs.mkdirSync(publicPdfsDir, { recursive: true });

  // Copiar Acta
  const srcActa = path.join(__dirname, '../ENAP/gestion/reuniones/2026-10-13_Acta_Reunion_PPD_y_Protocolos_ENAP.html');
  const destActa = path.join(publicEnapDir, 'Acta-Reunion-20261013.html');
  fs.copyFileSync(srcActa, destActa);
  console.log('✅ Copiado Acta-Reunion-20261013.html a public/');

  // Copiar Puntos
  const srcPuntos = path.join(__dirname, '../ENAP/ENAP-puntos-seguimiento-20261013.html');
  const destPuntos = path.join(publicEnapDir, 'ENAP-puntos-seguimiento-20261013.html');
  fs.copyFileSync(srcPuntos, destPuntos);
  console.log('✅ Copiado ENAP-puntos-seguimiento-20261013.html a public/');

  // Copiar PDFs
  const localPdfsDir = path.join(__dirname, '../ENAP/PDFs_Muestra');
  const pdfs = fs.readdirSync(localPdfsDir).filter(f => f.endsWith('.pdf'));
  for (const pdf of pdfs) {
    fs.copyFileSync(path.join(localPdfsDir, pdf), path.join(publicPdfsDir, pdf));
  }
  console.log(`✅ Copiados ${pdfs.length} PDFs a public/ENAP/reuniones/PDFs_Muestra/`);

  console.log('\n🔌 2. Conectando a servidor.leanglobal.cl:1295 vía SSH...');
  await ssh.connect({
    host: 'servidor.leanglobal.cl',
    port: 1295,
    username: 'root',
    password: 'lgbl2025.'
  });
  console.log('✅ Conexión establecida.');

  // Crear carpetas remotas
  const remoteDir = '/var/www/html/lg-terracon-qa/ENAP/reuniones';
  const remotePdfsDir = `${remoteDir}/PDFs_Muestra`;
  console.log(`📁 Creando ${remotePdfsDir} en el servidor...`);
  await ssh.execCommand(`mkdir -p "${remotePdfsDir}"`);

  // Subir Acta
  console.log('📤 Subiendo Acta-Reunion-20261013.html...');
  await ssh.putFile(destActa, `${remoteDir}/Acta-Reunion-20261013.html`);

  // Subir Puntos de seguimiento
  console.log('📤 Subiendo ENAP-puntos-seguimiento-20261013.html...');
  await ssh.putFile(destPuntos, `${remoteDir}/ENAP-puntos-seguimiento-20261013.html`);

  // Subir PDFs
  console.log(`📤 Subiendo ${pdfs.length} PDFs de muestra...`);
  for (const pdf of pdfs) {
    await ssh.putFile(path.join(localPdfsDir, pdf), `${remotePdfsDir}/${pdf}`);
    console.log(`  📄 ${pdf} -> OK`);
  }

  // Permisos 755
  console.log('🔒 Aplicando permisos chmod -R 755...');
  await ssh.execCommand('chmod -R 755 /var/www/html/lg-terracon-qa/ENAP');

  // Comprobar con curl
  console.log('\n🔍 3. Verificando respuesta HTTP...');
  const testActa = 'https://servidor.leanglobal.cl/lg-terracon-qa/ENAP/reuniones/Acta-Reunion-20261013.html';
  const resActa = await ssh.execCommand(`curl -s -L "${testActa}" | head -n 15`);
  console.log('--- Salida curl Acta-Reunion-20261013.html ---');
  console.log(resActa.stdout);

  const resPdf = await ssh.execCommand(`curl -s -i "https://servidor.leanglobal.cl/lg-terracon-qa/ENAP/reuniones/PDFs_Muestra/TPI-OTC-PRT-ENA02-01_Survey_6094.pdf" | head -n 5`);
  console.log('--- Salida curl PDF muestra ---');
  console.log(resPdf.stdout);

  ssh.dispose();
  console.log('\n🎉 ¡Proceso finalizado! Los archivos están activos y blindados en public/.');
}

main().catch(err => {
  console.error('❌ Error fatal:', err);
  process.exit(1);
});
