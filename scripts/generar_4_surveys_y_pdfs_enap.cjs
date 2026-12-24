const { NodeSSH } = require('../lg-terracon-main/node_modules/node-ssh');
const fs = require('fs');
const path = require('path');

const ssh = new NodeSSH();

async function main() {
  console.log('🔌 Conectando a servidor.leanglobal.cl:1295...');
  await ssh.connect({
    host: 'servidor.leanglobal.cl',
    port: 1295,
    username: 'root',
    password: 'lgbl2025.'
  });
  console.log('✅ Conexión establecida.');

  // Script remoto que se ejecutará en nodeadmin
  const remoteNodeScript = `
process.env.BASE_URL = 'https://servidor.leanglobal.cl/lg-terracon-qa';
const axios = require('axios');
const { Client } = require('pg');
const { generarPDF } = require('/home/nodeadmin/proyectos/lean-services-qa/src/services/exportService.js');

async function run() {
  const client = new Client({
    user: 'usr_qa',
    host: 'localhost',
    database: 'postgres',
    password: 'pass_qa_123',
    port: 5432,
  });

  await client.connect();

  const surveysToGenerate = [
    { idTemplate: 202, idSurvey: 6094, codigo: 'TPI-OTC-PRT-ENA02-01' },
    { idTemplate: 203, idSurvey: 6095, codigo: 'TPI-OTC-PRT-ENA02-02' },
    { idTemplate: 204, idSurvey: 6096, codigo: 'TPI-OTC-PRT-ENA02-03' },
    { idTemplate: 205, idSurvey: 6097, codigo: 'TPI-OTC-PRT-ENA02-05' }
  ];

  const sampleDataByTemplate = {
    202: {
      faena: "Faena C-147-3 Santa Ana",
      supervisor: "Juan Pablo Perez Larenas",
      fechaInicio: "2026-10-01",
      fechaTermino: "2026-10-05",
      kmRefEnap: "Km 147.3",
      correlativo: "IF-001",
      accesos: {
        requiereMejoramiento: "Si",
        detalles: {
          nivelacion: "Cumple",
          estabilizado: "Cumple",
          cercos: "Cumple",
          retiroZarzas: "Cumple",
          puentes: "No Aplica",
          pasadaAgua: "No Aplica"
        },
        otro: "Camino estabilizado con maicillo compactado"
      },
      prevencion: {
        extintores: "Cumple",
        estacionesAgua: "Cumple",
        banoM1: "Cumple",
        lavaManos: "Cumple",
        banoMujeres: "Cumple",
        estacionEmergencia: "Cumple",
        jaulaSuspel: "Cumple",
        puntosCovid: "Cumple",
        pretilRespel: "Cumple"
      },
      habilitacion: {
        comedor: "Cumple",
        oficinaTecnica: "Cumple",
        bodegaMateriales: "Cumple"
      },
      observaciones: "Instalacion de faena aprobada sin observaciones por la ITO."
    },
    203: {
      faena: "Faena C-147-3 Santa Ana",
      supervisor: "Juan Pablo Perez Larenas",
      fecha: "2026-10-02",
      kmRefEnap: "Km 147.3",
      diametroOleoducto: "10\\"",
      correlativo: "CAL-001",
      checklist: {
        terrenoLibre: "Aplica",
        evaluacionArea: "Aplica",
        deteccionIto: "Aplica",
        marcacionTerreno: "Aplica"
      },
      calicatas: [
        { numero: "CAL-01", pk: "147+300", profundidad: 1.80, ancho: 1.20, largo: 2.50, volumen: 5.40, observaciones: "Oleoducto detectado a 1.45m" },
        { numero: "CAL-02", pk: "147+320", profundidad: 1.90, ancho: 1.20, largo: 2.50, volumen: 5.70, observaciones: "Suelo arcilloso compacto" },
        { numero: "CAL-03", pk: "147+340", profundidad: 1.75, ancho: 1.20, largo: 2.50, volumen: 5.25, observaciones: "Interferencia menor de riego" }
      ],
      observaciones: "Calicatas ejecutadas conforme a procedimiento TRE-GOP-PRO-002."
    },
    204: {
      faena: "Faena C-147-3 Santa Ana",
      supervisor: "Juan Pablo Perez Larenas",
      kmRefEnap: "Km 147.3",
      fechaInicioEnc: "2026-10-03",
      fechaTerminoEnc: "2026-10-04",
      correlativo: "REV-001",
      antecedentes: {
        procedimiento: "TRE-GOP-PRO-009 - Instalacion de revestimientos en caneria",
        tipoRevestimiento: "Primer Polypipe + Cinta 665 Interior (Negra) + Cinta 665 Exterior (Blanca)",
        tipoMantaTermo: "Polypipe PXAR",
        tipoProteccionMecanica: "Malla RockShield",
        certCalibracionDetector: "CERT-HD-2026-089"
      },
      encintado: {
        metrajeInicio: 147300,
        metrajeTermino: 147340,
        largoEncintado: 40
      },
      manta: {
        extremoSur: "Aplica",
        extremoNorte: "Aplica",
        motivoNoAplica: ""
      },
      detector: {
        fechaInspeccion: "2026-10-04",
        marcaEquipo: "Spy 780 Holiday Detector",
        detectanIrregularidades: "No",
        fechaInstalacionProteccion: "2026-10-04"
      },
      observaciones: "Inspeccion de porosidad aprobada al 100% (cero discontinuidades a 12.5 kV)."
    },
    205: {
      faena: "Faena C-147-3 Santa Ana",
      supervisor: "Juan Pablo Perez Larenas",
      kmRefEnap: "Km 147.3",
      fechaInicio: "2026-10-02",
      fechaTermino: "2026-10-04",
      largoExcavacion: 40,
      cordonesDescubiertos: 2,
      condiciones: {
        requiereEntibacion: "No",
        presenciaNapas: "No",
        requiereMartillo: "No",
        terrenoRocoso: "No",
        existeCapaVegetal: "Si",
        requiereRipper: "No",
        reexcavacionSur: "No",
        reexcavacionNorte: "No"
      },
      pks: {
        pkExcavacionSur: "147+300",
        pkExcavacionNorte: "147+340",
        pkReparacionSur: "147+310",
        pkReparacionNorte: "147+330",
        largoReparado: 20
      },
      perfiles: [
        { tramo: "Tramo 1 (147+300 a 147+320)", profSur: 2.10, profNorte: 1.90, anchoSur: 1.80, anchoNorte: 1.40, largo: 20, volumen: 64.00 },
        { tramo: "Tramo 2 (147+320 a 147+340)", profSur: 2.00, profNorte: 1.80, anchoSur: 1.70, anchoNorte: 1.30, largo: 20, volumen: 57.00 }
      ],
      volumenes: {
        volumenTotalExcavado: 121.00,
        volumenProyectado: 115.00,
        volumenSobreExcavacion: 6.00
      },
      observaciones: "Zanja perfilada con taludes 1:0.5 segun mecanica de suelos."
    }
  };

  const results = [];

  for (const item of surveysToGenerate) {
    try {
      console.log('--- Procesando survey ' + item.idSurvey + ' (' + item.codigo + ') ---');
      const resTmpl = await client.query('SELECT body_seed FROM sch_leansurvey_qa.tsrv_templates WHERE id_template = $1', [item.idTemplate]);
      const tmpl = resTmpl.rows[0];

      // Construir body con muestra
      const bodyWithSample = JSON.parse(JSON.stringify(tmpl.body_seed));
      const sample = sampleDataByTemplate[item.idTemplate];
      if (bodyWithSample && bodyWithSample.segmentos && bodyWithSample.segmentos[0] && bodyWithSample.segmentos[0].attributes && bodyWithSample.segmentos[0].attributes[0]) {
        bodyWithSample.segmentos[0].attributes[0].default = sample;
      }

      // Actualizar body_exec explícitamente en BD
      await client.query('UPDATE sch_leansurvey_qa.tsrv_survey SET body_exec = $1, estado_srv = \\'Completado\\' WHERE id_survey = $2', [JSON.stringify(bodyWithSample), item.idSurvey]);

      // Generar PDF con Puppeteer
      console.log('Generando PDF Puppeteer para survey ' + item.idSurvey + '...');
      const pdfPath = await generarPDF(item.idSurvey);
      console.log('PDF generado exitosamente en: ' + pdfPath);

      results.push({
        idTemplate: item.idTemplate,
        codigo: item.codigo,
        idSurvey: item.idSurvey,
        pdfPath
      });
    } catch (err) {
      console.error('Error procesando template ' + item.idTemplate + ':', err.message);
    }
  }

  await client.end();
  console.log('JSON_RESULT:' + JSON.stringify(results));
}

run();
  `;

  const remoteScriptPath = '/home/nodeadmin/proyectos/lean-services-qa/generar_muestras_enap.js';
  console.log('📝 Subiendo script generador al servidor...');
  await ssh.execCommand(`cat << 'EOF' > ${remoteScriptPath}\n${remoteNodeScript}\nEOF`);

  console.log('🚀 Ejecutando generación de surveys y PDFs en QA (Puppeteer bajo nodeadmin)...');
  const runRes = await ssh.execCommand(`su - nodeadmin -c "node ${remoteScriptPath}"`);
  console.log('Salida:', runRes.stdout);
  if (runRes.stderr) console.error('Stderr:', runRes.stderr);

  await ssh.execCommand(`rm -f ${remoteScriptPath}`);

  // Parsear resultados
  const match = runRes.stdout.match(/JSON_RESULT:(.*)/);
  if (match) {
    const list = JSON.parse(match[1]);
    const localDir = path.join(__dirname, '../ENAP/PDFs_Muestra');
    if (!fs.existsSync(localDir)) {
      fs.mkdirSync(localDir, { recursive: true });
    }

    console.log('\n📥 Descargando los 4 PDFs generados a tu carpeta local: ' + localDir);
    for (const item of list) {
      const fileName = `${item.codigo}_Survey_${item.idSurvey}.pdf`;
      const localFile = path.join(localDir, fileName);
      console.log(`⬇️ Descargando ${item.pdfPath} -> ${localFile}...`);
      await ssh.getFile(localFile, item.pdfPath);
      console.log(`✅ Guardado: ${fileName}`);
    }
    console.log('\n🎉 ¡Todos los PDFs han sido generados y descargados con éxito!');
  }

  ssh.dispose();
  console.log('🔒 Conexión SSH cerrada.');
}

main().catch(err => {
  console.error('❌ Error fatal:', err);
  process.exit(1);
});
