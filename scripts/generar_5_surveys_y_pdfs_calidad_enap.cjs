const { NodeSSH } = require('../lg-terracon-main/node_modules/node-ssh');
const fs = require('fs');
const path = require('path');

const ssh = new NodeSSH();

async function main() {
  console.log('🔌 Conectando a servidor.leanglobal.cl:1295 vía SSH...');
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

  const qualityTemplates = [
    { idTemplate: 206, codigo: 'TPI-OTC-PRT-ENA02-04', nombre: 'Resistividad' },
    { idTemplate: 207, codigo: 'TPI-OTC-PRT-ENA02-07', nombre: 'Espesor' },
    { idTemplate: 208, codigo: 'TPI-OTC-PRT-ENA02-09', nombre: 'Rugosidad' },
    { idTemplate: 209, codigo: 'TPI-OTC-PRT-ENA02-10', nombre: 'pH' },
    { idTemplate: 210, codigo: 'TPI-OTC-PRT-ENA02-14', nombre: 'Catodica' }
  ];

  const sampleDataByTemplate = {
    206: {
      faena: "Faena C-147-3 Santa Ana",
      supervisor: "Nicolás Gándara Briceño",
      fechaInspeccion: "2026-10-06",
      kmRefEnap: "Km 147.3",
      diametroOleoducto: "10 pulg",
      correlativo: "RES-001",
      condiciones: {
        procedimiento: "TRE-GOP-PRO-007",
        equipo: "Megabras - MTD20KWe",
        certCalibracion: "541114",
        metodoMedicion: "Wenner",
        unidadBase: "20 ohm"
      },
      puntos: [
        { nombre: "Punto 1", pk: "147+300", espaciamiento: "a 1 metro", resistencia: 14.5, resistividad: 91.1, agresividad: "Discreto" },
        { nombre: "Punto 2", pk: "147+320", espaciamiento: "a 2 metros", resistencia: 6.8, resistividad: 85.4, agresividad: "Discreto" },
        { nombre: "Punto 3", pk: "147+340", espaciamiento: "a 1 metro", resistencia: 28.2, resistividad: 177.2, agresividad: "Escaso" },
        { nombre: "Punto 4", pk: "147+360", espaciamiento: "a 4 metros", resistencia: 3.1, resistividad: 77.9, agresividad: "Discreto" }
      ],
      observaciones: "Medición ejecutada bajo suelo húmedo arcilloso. Agresividad clasificada como Discreta a Escasa según tabla Wenner."
    },
    207: {
      faena: "Faena C-147-3 Santa Ana",
      supervisor: "Nicolás Gándara Briceño",
      fechaInspeccion: "2026-10-06",
      kmRefEnap: "Km 147.3",
      diametroOleoducto: "10 pulg",
      correlativo: "ESP-001",
      condiciones: {
        equipo: "Elcometer MTG2",
        certCalibracion: "66627",
        sch: "20",
        espesorNominal: 6.35,
        tipoCaneria: "API 5L X42",
        procedimiento: "TPI-OTC-TPR-ENA02-07",
        minEspesorPermitido: 5.5,
        temperaturaServicio: "Desde -20 °C hasta 60 °C",
        humedadRelativa: "Inferior a 90%"
      },
      mediciones: [
        { pk: "147+300", distancia: 0, h12: 6.32, h3: 6.28, h6: 6.15, h9: 6.30, promedio: 6.26, estado: "Aceptado" },
        { pk: "147+310", distancia: 10, h12: 6.25, h3: 6.20, h6: 6.10, h9: 6.22, promedio: 6.19, estado: "Aceptado" },
        { pk: "147+320", distancia: 20, h12: 6.30, h3: 6.25, h6: 6.18, h9: 6.29, promedio: 6.26, estado: "Aceptado" },
        { pk: "147+330", distancia: 30, h12: 6.28, h3: 6.19, h6: 6.05, h9: 6.21, promedio: 6.18, estado: "Aceptado" },
        { pk: "147+340", distancia: 40, h12: 6.35, h3: 6.30, h6: 6.22, h9: 6.31, promedio: 6.30, estado: "Aceptado" }
      ],
      observaciones: "Espesores residuales superan el mínimo permitido de 5.5 mm en los 4 cuadrantes horarios. Tubería apta para continuidad operativa."
    },
    208: {
      faena: "Faena C-147-3 Santa Ana",
      supervisor: "Nicolás Gándara Briceño",
      fechaInspeccion: "2026-10-06",
      kmRefEnap: "Km 147.3",
      largoInspeccion: 40,
      correlativo: "RUG-001",
      condiciones: {
        procedimiento: "TRE-GOP-PRO-007",
        equipo: "Elcometer 224-WH19342-G",
        certCalibracion: "78219",
        sch: "20",
        espesorNominal: 6.35,
        tipoCaneria: "API 5L X42",
        rangoAceptacion: "50 - 100 µm"
      },
      lecturas: [
        { pk: "147+305", distancia: 5, ang0: 68, ang90: 72, ang180: 65, ang270: 70, promedio: 68.8, estado: "Cumple" },
        { pk: "147+315", distancia: 15, ang0: 74, ang90: 70, ang180: 72, ang270: 76, promedio: 73.0, estado: "Cumple" },
        { pk: "147+325", distancia: 25, ang0: 65, ang90: 69, ang180: 66, ang270: 68, promedio: 67.0, estado: "Cumple" },
        { pk: "147+335", distancia: 35, ang0: 70, ang90: 75, ang180: 71, ang270: 74, promedio: 72.5, estado: "Cumple" }
      ],
      observaciones: "Granallado abrasivo cumpliendo perfil angular Sa 2 1/2. Rugosidad dentro del rango admisible de 50 a 100 micrones en todos los ángulos."
    },
    209: {
      faena: "Faena C-147-3 Santa Ana",
      supervisor: "Nicolás Gándara Briceño",
      fechaInspeccion: "2026-10-06",
      kmRefEnap: "Km 147.3",
      totalMuestras: 6,
      correlativo: "PH-001",
      metodologia: {
        paso_1: "Cumple",
        paso_2: "Cumple",
        paso_3: "Cumple",
        paso_4: "Cumple",
        paso_5: "Cumple",
        paso_6: "Cumple",
        paso_7: "Cumple",
        paso_8: "Cumple",
        paso_9: "Cumple",
        paso_10: "Cumple",
        paso_11: "Cumple"
      },
      muestras: [
        { pk: "147+310", distancia: 10, latDerecho: 7.1, latIzquierdo: 7.0, superficie: 6.9, promedio: 7.0, clasificacion: "Neutro (7)" },
        { pk: "147+330", distancia: 30, latDerecho: 7.2, latIzquierdo: 7.1, superficie: 7.0, promedio: 7.1, clasificacion: "Neutro (7)" }
      ],
      observaciones: "pH del suelo en zanja homogéneo en rango neutro (6.9 a 7.2), sin presencia de acidez corrosiva en laterales ni lecho."
    },
    210: {
      faena: "Faena C-147-3 Santa Ana",
      supervisor: "Nicolás Gándara Briceño",
      fechaPrueba: "2026-10-06",
      kmRefEnap: "Km 147.3",
      pkReferencia: "147+300",
      correlativo: "CAT-001",
      condiciones: {
        procedimiento: "TPI-OTC-PRO-ENA02-019",
        electrodoReferencia: "Cu/CuSO4",
        equipoMedicion: "Multitester",
        marcaModelo: "Uni-T / UT89X",
        norma: "NACE RP0169-2002",
        refNorma: "Apartado 6.2.2.1.2"
      },
      voltajes: [
        { pk: "147+300", medicionMv: -980, condicion: "Protegido", estado: "Aceptada", observacion: "Potencial ON adecuado" },
        { pk: "147+320", medicionMv: -1020, condicion: "Protegido", estado: "Aceptada", observacion: "Potencial ON adecuado" },
        { pk: "147+340", medicionMv: -960, condicion: "Protegido", estado: "Aceptada", observacion: "Potencial ON adecuado" }
      ],
      observaciones: "Potenciales medidos respecto a electrodo Cu/CuSO4 cumplen con creces el criterio NACE RP0169 (mínimo -850 mV polarizado)."
    }
  };

  const results = [];

  for (const item of qualityTemplates) {
    try {
      console.log('--- Creando survey para template ' + item.idTemplate + ' (' + item.codigo + ') ---');
      const resTmpl = await client.query('SELECT id_template, id_flow_tmpl, body_seed, header_seed, approval_seed, id_tipo_srv FROM sch_leansurvey_qa.tsrv_templates WHERE id_template = $1', [item.idTemplate]);
      if (resTmpl.rows.length === 0) {
        throw new Error('Template ' + item.idTemplate + ' no encontrado');
      }
      const tmpl = resTmpl.rows[0];

      // Construir body_exec con los datos de muestra
      const bodyWithSample = JSON.parse(JSON.stringify(tmpl.body_seed));
      const sample = sampleDataByTemplate[item.idTemplate];
      if (bodyWithSample && bodyWithSample.segmentos && bodyWithSample.segmentos[0] && bodyWithSample.segmentos[0].attributes && bodyWithSample.segmentos[0].attributes[0]) {
        bodyWithSample.segmentos[0].attributes[0].default = sample;
      }

      const payload = {
        id_tipo_srv: tmpl.id_tipo_srv,
        id_template: item.idTemplate,
        id_user: 327, // Sergio Gajardo
        id_user_creacion: 327,
        id_empresa_cliente: 3,
        estado_srv: "Completado",
        header_seed: tmpl.header_seed,
        body_seed: tmpl.body_seed,
        approval_seed: tmpl.approval_seed,
        header_exec: tmpl.header_seed,
        body_exec: bodyWithSample,
        approval_exec: tmpl.approval_seed,
        fecha_plan_ini: "2026-10-06",
        fecha_plan_fin: "2026-10-10",
        id_proyecto: 9,
        id_flow_tmpl: tmpl.id_flow_tmpl
      };

      // Llamar al endpoint oficial POST /api/survey
      const resPost = await axios.post('http://localhost:3003/api/survey', payload);
      const idSurvey = resPost.data.idSurvey;
      console.log('Survey creado con éxito: ID ' + idSurvey + ' (' + item.codigo + ')');

      // Asegurar body_exec y estado_srv = 'Completado'
      await client.query('UPDATE sch_leansurvey_qa.tsrv_survey SET body_exec = $1, estado_srv = \\'Completado\\' WHERE id_survey = $2', [JSON.stringify(bodyWithSample), idSurvey]);

      // Generar PDF con Puppeteer
      console.log('Generando PDF Puppeteer para survey ' + idSurvey + '...');
      const pdfPath = await generarPDF(idSurvey);
      console.log('PDF generado exitosamente en: ' + pdfPath);

      results.push({
        idTemplate: item.idTemplate,
        codigo: item.codigo,
        idSurvey: idSurvey,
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

  const remoteScriptPath = '/home/nodeadmin/proyectos/lean-services-qa/generar_muestras_calidad_enap.js';
  console.log('📝 Subiendo script generador al servidor...');
  await ssh.execCommand(`cat << 'EOF' > ${remoteScriptPath}\n${remoteNodeScript}\nEOF`);

  console.log('🚀 Ejecutando generación de surveys y PDFs de Calidad en QA (Puppeteer bajo nodeadmin)...');
  const runRes = await ssh.execCommand(`su - nodeadmin -c "node ${remoteScriptPath}"`);
  console.log('Salida:\n', runRes.stdout);
  if (runRes.stderr) console.error('Stderr:\n', runRes.stderr);

  await ssh.execCommand(`rm -f ${remoteScriptPath}`);

  // Parsear resultados
  const match = runRes.stdout.match(/JSON_RESULT:(.*)/);
  if (match) {
    const list = JSON.parse(match[1]);
    const localDir = path.join(__dirname, '../ENAP/PDFs_Muestra');
    if (!fs.existsSync(localDir)) {
      fs.mkdirSync(localDir, { recursive: true });
    }

    console.log('\n📥 Descargando los 5 PDFs de calidad generados a: ' + localDir);
    for (const item of list) {
      const fileName = `${item.codigo}_Survey_${item.idSurvey}.pdf`;
      const localFile = path.join(localDir, fileName);
      console.log(`⬇️ Descargando ${item.pdfPath} -> ${localFile}...`);
      await ssh.getFile(localFile, item.pdfPath);
      console.log(`✅ Guardado: ${fileName}`);
    }
    console.log('\n🎉 ¡Todos los 5 PDFs de calidad han sido generados y descargados con éxito!');
  }

  ssh.dispose();
  console.log('🔒 Conexión SSH cerrada.');
}

main().catch(err => {
  console.error('❌ Error fatal:', err);
  process.exit(1);
});
