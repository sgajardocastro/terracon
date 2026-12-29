// services/enrolamientoService.js
const pool = require("../config/postgresPool");
const surveyModel = require("../models/surveyModel");
const survey = new surveyModel();
const flujoModel = require("../models/flujoModel");
const flujoM = new flujoModel();
const { generarYGuardarPDFCore } = require('../controllers/exportarController');
const { registrarEventoCustodia, asegurarHashTfmgFile } = require('./trazabilidadCustodiaService');

async function crearConsentimientoEnrolamiento({ id_user, rut }) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 0) Obtener datos reales del trabajador para interpolación legal Ord. DT 428/2026
    const { rows: usrRows } = await client.query(
      `SELECT id_user, rut, name_frst, name_sec, apellido_pat, apellido_mat,
              COALESCE(NULLIF(TRIM(email_particular), ''), NULLIF(TRIM(email_alternativo), ''), '') AS email_particular,
              modalidad_papel
       FROM tsec_users
       WHERE id_user = $1
       LIMIT 1`,
      [Number(id_user)]
    );

    if (!usrRows.length) {
      throw new Error("Usuario no encontrado para generar consentimiento.");
    }
    const usr = usrRows[0];
    if (usr.modalidad_papel) {
      throw new Error("El usuario optó por modalidad papel y no requiere consentimiento electrónico.");
    }
    const nombreCompleto = [usr.name_frst, usr.name_sec, usr.apellido_pat, usr.apellido_mat]
      .filter(Boolean)
      .join(" ")
      .trim() || `Usuario #${id_user}`;
    const rutFinal = usr.rut || rut || "";
    const emailParticular = usr.email_particular || "(no informado)";

    // 1) Buscar template de consentimiento (id_template = 1)
    const { rows: tmplRows } = await client.query(`
      SELECT 
        id_template,
        id_tipo_srv,
        header_seed,
        body_seed,
        approval_seed,
        id_flow_tmpl,
        id_empresa_cliente
      FROM tsrv_templates
      WHERE id_template = 1
      LIMIT 1
    `);

    if (!tmplRows.length) {
      throw new Error("No se encontró template CONSENTIMIENTO (id_template=1)");
    }

    const tmpl = tmplRows[0];

    const hoy = new Date();
    const dia = String(hoy.getDate()).padStart(2, "0");
    const mes = String(hoy.getMonth() + 1).padStart(2, "0");
    const anio = hoy.getFullYear();
    const fechaStr = `${dia}/${mes}/${anio}`;

    let bodySeedObj = tmpl.body_seed;
    if (typeof bodySeedObj === "string") {
      try {
        bodySeedObj = JSON.parse(bodySeedObj);
      } catch (_) {}
    }

    const reemplazarTokensRec = (nodo) => {
      if (!nodo) return;
      if (Array.isArray(nodo)) {
        nodo.forEach(reemplazarTokensRec);
      } else if (typeof nodo === "object") {
        for (const k of Object.keys(nodo)) {
          const v = nodo[k];
          if (typeof v === "string") {
            nodo[k] = v
              .replace(/\{\{DD\/MM\/YYYY\}\}/g, fechaStr)
              .replace(/DD\/MM\/YYYY/g, fechaStr)
              .replace(/\{\{NOMBRE_TRABAJADOR\}\}/g, nombreCompleto)
              .replace(/\{\{RUT_TRABAJADOR\}\}/g, rutFinal)
              .replace(/\{\{EMAIL_PARTICULAR\}\}/g, emailParticular);
          } else {
            reemplazarTokensRec(v);
          }
        }
      }
    };

    if (bodySeedObj && typeof bodySeedObj === "object") {
      reemplazarTokensRec(bodySeedObj);
    }

    const bodySeedFinal =
      typeof bodySeedObj === "string"
        ? bodySeedObj
        : JSON.stringify(bodySeedObj);

    const fechaISO = hoy.toISOString().split("T")[0];

    // 2) Crear survey de consentimiento
    const nuevoIdSurvey = await survey.postSurvey({
      id_tipo_srv: tmpl.id_tipo_srv,
      id_template: tmpl.id_template,
      id_user: id_user,
      id_user_creacion: id_user,
      id_empresa_cliente: tmpl.id_empresa_cliente || 2,
      estado_srv: "Creado",
      header_seed: tmpl.header_seed,
      body_seed: bodySeedFinal,
      approval_seed: tmpl.approval_seed,
      header_exec: tmpl.header_seed,
      body_exec: bodySeedFinal,
      approval_exec: tmpl.approval_seed,
      fecha_plan_ini: fechaISO,
      fecha_plan_fin: fechaISO,
      fecha_real_ini: null,
      fecha_real_fin: null,
      fecha_upload: null,
      latitud: null,
      longitud: null,
      id_proyecto: -1,
      id_flow_tmpl: tmpl.id_flow_tmpl,
      id_personalizado: null,
    });

    const id_survey =
      typeof nuevoIdSurvey === "object"
        ? nuevoIdSurvey.id_survey
        : nuevoIdSurvey;

    await client.query("COMMIT");

    // 3) Generar PDF real fuera de la transacción SQL para que Puppeteer lea el survey recién creado
    const pdfInfo = await generarYGuardarPDFCore(id_survey);
    const docHash = await asegurarHashTfmgFile(pdfInfo.id_doc);

    // 4) Instanciar flujo de aprobación usando ese documento como idDocIn
    const resultFlujo = await flujoM.instanciarFlujo({
      idSurvey: id_survey,
      idDocIn: pdfInfo.id_doc,
    });

    const id_flow = resultFlujo.idFlow || resultFlujo.id_flow;

    const { rows: pasos } = await pool.query(
      `SELECT id_flow_stp, id_rol, flag_equipo
         FROM tflw_flow_steps
        WHERE id_flow = $1
        ORDER BY flow_tmpl_step_orden ASC
        LIMIT 1`,
      [id_flow]
    );

    if (!pasos.length) {
      throw new Error("No se encontró el primer paso del flujo para el consentimiento");
    }

    const paso = pasos[0];

    await survey.updateSurveyUserFlow({
      id_flow_stp: paso.id_flow_stp,
      id_user_flujo: id_user,
      flag_equipo: paso.flag_equipo,
    });

    if (typeof survey.marcarSurveyVerificacionSimple === "function") {
      await survey.marcarSurveyVerificacionSimple(id_survey, {
        latitud: null,
        longitud: null,
      });
    }

    await pool.query(
      "UPDATE tsec_users SET id_survey_consentimiento = $2 WHERE id_user = $1",
      [Number(id_user), Number(id_survey)]
    );

    await registrarEventoCustodia({
      id_doc: pdfInfo.id_doc,
      id_survey,
      id_flow,
      tipo_documento: 'CONSENTIMIENTO_DT',
      tipo_evento: 'CREACION_DOC',
      actor_id_user: id_user,
      actor_rut: rutFinal,
      actor_nombre: nombreCompleto,
      actor_rol: 'TRABAJADOR',
      email_destino: emailParticular,
      sha256_resultado: (docHash && docHash.sha256_hash) || null,
      metadata_json: { id_template: 1, ord_dt: '428/2026' },
    });

    return {
      id_survey,
      id_flow,
      detalles: [
        {
          id_flow_stp: paso.id_flow_stp,
          id_flow,
          id_doc_in: pdfInfo.id_doc,
          name_doc_interno_in: pdfInfo.name_doc_interno,
          name_doc_orig_in: pdfInfo.name_doc_orig,
          id_rol: paso.id_rol,
          flag_equipo: paso.flag_equipo,
          estado: "PENDIENTE",
        },
      ],
    };
  } catch (err) {
    try { await client.query("ROLLBACK"); } catch (_) {}
    console.error("❌ Error en crearConsentimientoEnrolamiento:", err);
    throw err;
  } finally {
    client.release();
  }
}

module.exports = {
  crearConsentimientoEnrolamiento,
};
