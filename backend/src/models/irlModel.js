const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { v4: uuidv4 } = require("uuid");
const { PDFDocument, rgb, StandardFonts } = require("pdf-lib");
const QRCode = require("qrcode");

const pool = require("../config/postgresPool");
const MessageModel = require("./messageModel");
const Archivo = require("./archivoModel");
const { generarPDF } = require("../services/exportService");
const { obtenerSelloTiempo } = require("../services/tsaService");
const { obtenerPlantillaTerraconHTML } = require("../services/emailTemplateService");

const messageModel = new MessageModel();
const archivoModel = new Archivo();

const VALIDATION_URL = "https://servidor.leanglobal.cl/validador-doc";
const IRL_TEMPLATE_IDS = [109, 126, 127, 128, 129, 131, 132, 133, 135, 136, 137, 138, 139, 140];

function getApiPublicUrl() {
  return (process.env.API_PUBLIC_URL || "https://servidor.leanglobal.cl/lean-services-dev").replace(/\/$/, "");
}

function getBaseWebUrl() {
  return (process.env.BASE_URL || "https://servidor.leanglobal.cl/lg-terracon-dev").replace(/\/$/, "");
}

function sanitizePdfText(str) {
  return String(str ?? "")
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, "")
    .trim();
}

function normalizePinToHash(pass_fes) {
  const raw = String(pass_fes || "").trim();
  if (/^[0-9a-f]{64}$/i.test(raw)) {
    return raw.toLowerCase();
  }
  if (!/^\d{4,8}$/.test(raw) && raw.length < 4) {
    throw new Error("El PIN FES debe contener al menos 4 dígitos.");
  }
  return crypto.createHash("sha256").update(raw).digest("hex");
}

function parseJsonSafe(raw, fallback = null) {
  if (raw == null) return fallback;
  if (typeof raw === "object") return JSON.parse(JSON.stringify(raw));
  try {
    return JSON.parse(raw);
  } catch (_) {
    return fallback;
  }
}

class IrlModel {
  constructor() {
    this.pool = pool;
  }

  /**
   * Catálogo para PanelIrlDs44.vue (Web App Seguridad):
   * - templates_irl: 13 IRL por Cargo + Entrega EPP (id_flow_tmpl = 21)
   * - proyectos: proyectos activos con id_empresa_cliente
   * - empleados: padrón activo de trabajadores
   * - prevencionistas: prevencionistas / supervisores habilitados
   */
  async obtenerCatalogoIrl() {
    const [tmplRes, pryRes, usrRes] = await Promise.all([
      this.pool.query(
        `SELECT id_template, name_template_srv, codi_template_srv, desc_template_srv, id_tipo_srv, id_flow_tmpl
         FROM tsrv_templates
         WHERE id_flow_tmpl = 21 OR id_template = ANY($1::int[])
         ORDER BY (CASE WHEN id_template = 109 THEN 1 ELSE 0 END), name_template_srv ASC`,
        [IRL_TEMPLATE_IDS]
      ),
      this.pool.query(
        `SELECT p.id_proyecto, p.nombre_proyecto, COALESCE(p.id_empresa_cliente, 2) AS id_empresa_cliente,
                COALESCE(e.name_empresa, 'Terracon') AS name_empresa_cliente
         FROM tpry_proyecto p
         LEFT JOIN tpar_empresas e ON p.id_empresa_cliente = e.id_empresa
         WHERE p.id_proyecto > 0
         ORDER BY p.id_proyecto DESC`
      ),
      this.pool.query(
        `SELECT u.id_user,
                TRIM(CONCAT_WS(' ', u.name_frst, u.name_sec, u.apellido_pat, u.apellido_mat)) AS nombre_completo,
                COALESCE(u.rut, '') AS rut,
                COALESCE(NULLIF(TRIM(u.email_alternativo), ''), u.email, '') AS email,
                COALESCE(NULLIF(TRIM(u.json_data->>'cargo'), ''), c.nombre_cargo, 'Operaciones') AS cargo,
                COALESCE(e.name_empresa, 'Terracon') AS empresa,
                (u.pass_hash_fes IS NOT NULL AND TRIM(u.pass_hash_fes) <> '') AS tiene_fes,
                EXISTS (
                  SELECT 1 FROM tsec_user_roles ur
                  WHERE ur.id_user = u.id_user AND ur.id_rol IN (1, 2, 5, 6)
                ) AS es_aprobador
         FROM tsec_users u
         LEFT JOIN tpar_empresas e ON u.id_empresa = e.id_empresa
         LEFT JOIN tsec_cargos c ON u.id_cargo = c.id_cargo
         WHERE COALESCE(u.activo, true) = true
         ORDER BY u.name_frst ASC, u.apellido_pat ASC`
      )
    ]);

    const empleados = usrRes.rows.map((u) => ({
      id_user: u.id_user,
      nombre: u.nombre_completo || `Usuario #${u.id_user}`,
      rut: u.rut,
      email: u.email,
      cargo: u.cargo,
      empresa: u.empresa,
      tiene_fes: Boolean(u.tiene_fes),
      es_aprobador: Boolean(u.es_aprobador)
    }));

    const prevencionistas = empleados.filter(
      (u) => u.es_aprobador || /prevencion|hsec|seguridad|supervisor|admin|gerente/i.test(u.cargo)
    );

    return {
      ok: true,
      templates_irl: tmplRes.rows,
      proyectos: pryRes.rows,
      empleados,
      prevencionistas: prevencionistas.length ? prevencionistas : empleados
    };
  }

  /**
   * Lista procesos IRL DS 44 (id_flow_tmpl = 21) con estados de doble firma y enlaces Magic Link
   */
  async listarProcesosIrl(id_proyecto = null) {
    const apiPublicUrl = getApiPublicUrl();
    const params = [];
    let whereProyecto = "";
    if (id_proyecto && Number(id_proyecto) > 0) {
      params.push(Number(id_proyecto));
      whereProyecto = `AND s.id_proyecto = $${params.length}`;
    }

    const q = `
      SELECT
        s.id_survey,
        s.id_template,
        s.id_proyecto,
        s.id_flow,
        s.estado_srv,
        s.created,
        s.fecha_ejec_fin,
        s.fecha_verif_fin,
        t.name_template_srv,
        t.codi_template_srv,
        p.nombre_proyecto,
        uEmp.id_user AS id_user_empleado,
        TRIM(CONCAT_WS(' ', uEmp.name_frst, uEmp.apellido_pat)) AS nombre_empleado,
        COALESCE(uEmp.rut, '') AS rut_empleado,
        COALESCE(NULLIF(TRIM(uEmp.email_alternativo), ''), uEmp.email, '') AS email_empleado,
        st1.estado AS estado_paso_1,
        st1.fecha_event AS fecha_firma_empleado,
        st2.id_user AS id_user_prevencionista,
        TRIM(CONCAT_WS(' ', uPrev.name_frst, uPrev.apellido_pat)) AS nombre_prevencionista,
        COALESCE(uPrev.rut, '') AS rut_prevencionista,
        st2.estado AS estado_paso_2,
        st2.fecha_event AS fecha_firma_prev,
        tkEmp.token AS token_empleado,
        tkEmp.used AS token_empleado_usado,
        tkPrev.token AS token_prevencionista,
        tkPrev.used AS token_prev_usado,
        docFinal.name_doc_interno AS pdf_interno
      FROM tsrv_survey s
      INNER JOIN tsrv_templates t ON s.id_template = t.id_template
      LEFT JOIN tpry_proyecto p ON s.id_proyecto = p.id_proyecto
      LEFT JOIN tsec_users uEmp ON s.id_user = uEmp.id_user
      LEFT JOIN tflw_flows f ON s.id_flow = f.id_flow
      LEFT JOIN tflw_flow_steps st1 ON st1.id_flow = f.id_flow AND st1.flow_tmpl_step_orden = 1
      LEFT JOIN tflw_flow_steps st2 ON st2.id_flow = f.id_flow AND st2.flow_tmpl_step_orden = 2
      LEFT JOIN tsec_users uPrev ON st2.id_user = uPrev.id_user
      LEFT JOIN LATERAL (
        SELECT token, used FROM tirl_tokens
        WHERE id_survey = s.id_survey AND tipo = 'EMPLEADO'
        ORDER BY id_token DESC LIMIT 1
      ) tkEmp ON true
      LEFT JOIN LATERAL (
        SELECT token, used FROM tirl_tokens
        WHERE id_survey = s.id_survey AND tipo = 'PREVENCIONISTA'
        ORDER BY id_token DESC LIMIT 1
      ) tkPrev ON true
      LEFT JOIN LATERAL (
        SELECT fi.name_doc_interno
        FROM tflw_flow_steps stDoc
        INNER JOIN tfmg_file fi ON fi.id_doc = COALESCE(stDoc.id_doc_out, stDoc.id_doc_in)
        WHERE stDoc.id_flow = f.id_flow
        ORDER BY stDoc.flow_tmpl_step_orden DESC
        LIMIT 1
      ) docFinal ON true
      WHERE s.id_flow_tmpl = 21
      ${whereProyecto}
      ORDER BY s.id_survey DESC
      LIMIT 150;
    `;

    const { rows } = await this.pool.query(q, params);
    return {
      ok: true,
      total: rows.length,
      procesos: rows.map((r) => ({
        ...r,
        enlace_empleado: r.token_empleado ? `${apiPublicUrl}/irl/firmar?token=${r.token_empleado}` : null,
        enlace_prevencionista: r.token_prevencionista ? `${apiPublicUrl}/irl/aprobar?token=${r.token_prevencionista}` : null,
        pdf_url: r.pdf_interno ? `${apiPublicUrl}/api/archivo/terracon/${r.pdf_interno}` : null
      }))
    };
  }

  /**
   * Inicia proceso IRL DS 44:
   * 1) Crea tsrv_survey (id_flow_tmpl = 21) + tflw_flows + 2 tflw_flow_steps
   * 2) Genera Magic Link EMPLEADO (72h) en tirl_tokens
   * 3) Envía Correo 1 HTML Dark Mode al trabajador
   */
  async iniciarProcesoIrl({ id_user_empleado, id_template_irl, id_user_prevencionista, id_proyecto = null, id_empresa_cliente = null }) {
    const client = await this.pool.connect();
    let tokenRow = null;
    let emp = null;
    let prev = null;
    let tmpl = null;
    let pry = null;
    let idSurvey = null;
    let idFlow = null;

    try {
      await client.query("BEGIN");

      const { rows: tmplRows } = await client.query(
        "SELECT id_template, name_template_srv, codi_template_srv, id_tipo_srv, body_seed FROM tsrv_templates WHERE id_template = $1 LIMIT 1",
        [Number(id_template_irl)]
      );
      if (!tmplRows.length) throw new Error(`Template IRL #${id_template_irl} no encontrado.`);
      tmpl = tmplRows[0];

      const { rows: empRows } = await client.query(
        `SELECT id_user, TRIM(CONCAT_WS(' ', name_frst, apellido_pat)) AS nombre, rut,
                COALESCE(NULLIF(TRIM(email_alternativo), ''), email, '') AS email,
                COALESCE(json_data->>'cargo', 'Trabajador') AS cargo
         FROM tsec_users WHERE id_user = $1 LIMIT 1`,
        [Number(id_user_empleado)]
      );
      if (!empRows.length) throw new Error("Trabajador seleccionado no existe.");
      emp = empRows[0];

      const { rows: prevRows } = await client.query(
        `SELECT id_user, TRIM(CONCAT_WS(' ', name_frst, apellido_pat)) AS nombre, rut,
                COALESCE(NULLIF(TRIM(email_alternativo), ''), email, '') AS email
         FROM tsec_users WHERE id_user = $1 LIMIT 1`,
        [Number(id_user_prevencionista)]
      );
      if (!prevRows.length) throw new Error("Prevencionista seleccionado no existe.");
      prev = prevRows[0];

      // Resolver proyecto y empresa cliente válidos para garantizar INNER JOIN en procesosSurveyDetail
      let pryQuery = "SELECT id_proyecto, nombre_proyecto, COALESCE(id_empresa_cliente, 2) AS id_empresa_cliente FROM tpry_proyecto WHERE id_proyecto > 0 ORDER BY id_proyecto DESC LIMIT 1";
      let pryParams = [];
      if (id_proyecto && Number(id_proyecto) > 0) {
        pryQuery = "SELECT id_proyecto, nombre_proyecto, COALESCE(id_empresa_cliente, 2) AS id_empresa_cliente FROM tpry_proyecto WHERE id_proyecto = $1 LIMIT 1";
        pryParams = [Number(id_proyecto)];
      }
      const { rows: pryRows } = await client.query(pryQuery, pryParams);
      if (!pryRows.length) throw new Error("No se encontró un proyecto válido.");
      pry = pryRows[0];

      const empresaClienteFinal = Number(id_empresa_cliente || pry.id_empresa_cliente || 2);
      const bodyObj = parseJsonSafe(tmpl.body_seed, { isCustom: true, segmentos: [] });
      const bodyJson = JSON.stringify(bodyObj);

      const { rows: srvIns } = await client.query(
        `INSERT INTO tsrv_survey (
           id_tipo_srv, id_template, id_user, id_user_creacion, id_empresa_cliente,
           estado_srv, body_seed, body_exec, fecha_plan_ini, fecha_plan_fin,
           id_proyecto, id_flow_tmpl
         ) VALUES (
           $1, $2, $3, $4, $5,
           'VERIFICACION', $6::jsonb, $6::jsonb, NOW(), NOW() + INTERVAL '3 days',
           $7, 21
         ) RETURNING id_survey`,
        [
          tmpl.id_tipo_srv,
          tmpl.id_template,
          emp.id_user,
          prev.id_user,
          empresaClienteFinal,
          bodyJson,
          pry.id_proyecto
        ]
      );
      idSurvey = srvIns[0].id_survey;

      const { rows: flwIns } = await client.query(
        `INSERT INTO tflw_flows (id_survey, id_flow_tmpl, flow_tmpl_fase, flag_cargo, fecha_creacion, fecha_inicio)
         VALUES ($1, 21, 'VERIFICACION', false, NOW(), NOW())
         RETURNING id_flow`,
        [idSurvey]
      );
      idFlow = flwIns[0].id_flow;

      const { rows: tmplSteps } = await client.query(
        `SELECT id_flow_tmpl_step, flow_tmpl_step_orden, id_rol, cargo, flag_flow_fin
         FROM tflw_template_steps
         WHERE id_flow_tmpl = 21
         ORDER BY flow_tmpl_step_orden ASC`
      );

      for (const st of tmplSteps) {
        const isPaso1 = Number(st.flow_tmpl_step_orden) === 1;
        await client.query(
          `INSERT INTO tflw_flow_steps (
             id_flow, id_flow_tmpl_step, flow_tmpl_step_orden, estado,
             id_user, id_rol, cargo, flow_step_event, flag_flow_fin, flag_equipo
           ) VALUES ($1, $2, $3, $4, $5, $6, $7, 'CREADO', $8, false)`,
          [
            idFlow,
            st.id_flow_tmpl_step,
            st.flow_tmpl_step_orden,
            isPaso1 ? "PENDIENTE" : "EN ESPERA",
            isPaso1 ? emp.id_user : prev.id_user,
            st.id_rol,
            st.cargo || null,
            Boolean(st.flag_flow_fin)
          ]
        );
      }

      await client.query("UPDATE tsrv_survey SET id_flow = $1 WHERE id_survey = $2", [idFlow, idSurvey]);

      const { rows: tkIns } = await client.query(
        `INSERT INTO tirl_tokens (
           id_user, id_template, id_user_prev, id_proyecto, id_survey, id_flow, tipo, expires_at
         ) VALUES ($1, $2, $3, $4, $5, $6, 'EMPLEADO', NOW() + INTERVAL '72 hours')
         RETURNING *`,
        [emp.id_user, tmpl.id_template, prev.id_user, pry.id_proyecto, idSurvey, idFlow]
      );
      tokenRow = tkIns[0];

      await client.query("COMMIT");
    } catch (err) {
      await client.query("ROLLBACK");
      client.release();
      throw err;
    }
    client.release();

    const apiPublicUrl = getApiPublicUrl();
    const enlaceEmpleado = `${apiPublicUrl}/irl/firmar?token=${tokenRow.token}`;
    let correoEnviado = false;

    if (emp.email && emp.email.includes("@")) {
      const htmlCorreo = obtenerPlantillaTerraconHTML({
        titulo: `Hola ${emp.nombre}`,
        subtitulo: "El área de Seguridad y Salud Ocupacional (HSEC) de Terracon te ha enviado tu protocolo de Información de Riesgos Laborales (IRL — D.S. N° 44) y registro de EPP para revisión y firma electrónica:",
        detalles: [
          { etiqueta: "Protocolo Legal", valor: `${tmpl.name_template_srv} (${tmpl.codi_template_srv || "IRL-DS44"})` },
          { etiqueta: "Proyecto / Faena", valor: pry.nombre_proyecto },
          { etiqueta: "Trabajador", valor: `${emp.nombre} (${emp.rut || "S/R"})` },
          { etiqueta: "Prevencionista a Cargo", valor: prev.nombre },
          { etiqueta: "Vigencia del Enlace", valor: "72 horas (Token de un solo uso)" }
        ],
        botonTexto: "REVISAR DOCUMENTOS Y FIRMAR IRL",
        botonUrl: enlaceEmpleado
      });

      try {
        await messageModel.enviarYRegistrarCorreo({
          para: emp.email,
          asunto: `Firma Requerida D.S. N° 44 (IRL): ${tmpl.name_template_srv} — Terracon`,
          cuerpo: htmlCorreo,
          isHtml: true
        });
        correoEnviado = true;
      } catch (mailErr) {
        console.error("⚠️ Error enviando Correo 1 IRL:", mailErr.message);
      }
    }

    return {
      ok: true,
      id_survey: idSurvey,
      id_flow: idFlow,
      token_empleado: tokenRow.token,
      enlace_empleado: enlaceEmpleado,
      correo_enviado: correoEnviado,
      destinatario: emp.email || null
    };
  }

  /**
   * Obtiene datos completos para la vista móvil Zero-Install del trabajador (GET /irl/firmar?token=...)
   */
  async obtenerDatosFirmaEmpleado(token) {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(token || "").trim());
    if (!isUuid) return { valido: false, motivo: "TOKEN_INVALIDO" };

    const { rows } = await this.pool.query(
      `SELECT tk.*,
              s.body_exec, s.estado_srv,
              t.name_template_srv, t.codi_template_srv,
              p.nombre_proyecto,
              TRIM(CONCAT_WS(' ', u.name_frst, u.name_sec, u.apellido_pat, u.apellido_mat)) AS nombre_empleado,
              COALESCE(u.rut, '') AS rut_empleado,
              COALESCE(NULLIF(TRIM(u.email_alternativo), ''), u.email, '') AS email_empleado,
              COALESCE(u.json_data->>'cargo', 'Trabajador') AS cargo_empleado,
              (u.pass_hash_fes IS NOT NULL AND TRIM(u.pass_hash_fes) <> '') AS tiene_pin_fes,
              TRIM(CONCAT_WS(' ', up.name_frst, up.apellido_pat)) AS nombre_prevencionista
       FROM tirl_tokens tk
       INNER JOIN tsrv_survey s ON tk.id_survey = s.id_survey
       INNER JOIN tsrv_templates t ON tk.id_template = t.id_template
       LEFT JOIN tpry_proyecto p ON tk.id_proyecto = p.id_proyecto
       INNER JOIN tsec_users u ON tk.id_user = u.id_user
       LEFT JOIN tsec_users up ON tk.id_user_prev = up.id_user
       WHERE tk.token = $1 AND tk.tipo = 'EMPLEADO'
       LIMIT 1`,
      [token]
    );

    if (!rows.length) return { valido: false, motivo: "TOKEN_NO_EXISTE" };
    const reg = rows[0];
    if (reg.used) return { valido: false, motivo: "TOKEN_YA_FIRMADO", registro: reg };
    if (new Date() > new Date(reg.expires_at)) return { valido: false, motivo: "TOKEN_EXPIRADO", registro: reg };

    const baseWebUrl = getBaseWebUrl();
    const apiPublicUrl = getApiPublicUrl();
    const body = parseJsonSafe(reg.body_exec, { segmentos: [] });
    const segmentos = Array.isArray(body?.segmentos) ? body.segmentos : [];

    const itemsEpp = [];
    const docsPrincipales = [];
    const docsComplementarios = [];

    segmentos.forEach((seg, sIdx) => {
      (seg?.attributes || []).forEach((attr, aIdx) => {
        if (attr?.type === "comboBox") {
          const opts = (attr?.values?.options || ["SI", "NO", "NA"]).map((o) =>
            typeof o === "object" ? (o.value || o.label || o.id) : String(o)
          );
          itemsEpp.push({
            key: `s${sIdx}_a${aIdx}`,
            sIdx,
            aIdx,
            label: attr?.values?.quest || attr?.label || `Ítem EPP #${itemsEpp.length + 1}`,
            value: attr?.values?.selected || attr?.default || attr?.value || "SI",
            options: opts
          });
        } else if (attr?.type === "verDoc") {
          let url = "";
          if (attr.src) {
            url = attr.src.startsWith("http")
              ? attr.src
              : `${baseWebUrl}/${String(attr.src).replace(/^\//, "")}`;
          } else if (attr.id_doc) {
            url = `${apiPublicUrl}/api/tfmg-archivos/${attr.id_doc}/descargar`;
          }
          const itemDoc = {
            label: attr.label || "Documento Normativo",
            url
          };
          if (sIdx <= 1 && docsPrincipales.length === 0) {
            docsPrincipales.push(itemDoc);
          } else {
            docsComplementarios.push(itemDoc);
          }
        }
      });
    });

    return {
      valido: true,
      token: reg.token,
      id_survey: reg.id_survey,
      empleado: {
        id_user: reg.id_user,
        nombre: reg.nombre_empleado,
        rut: reg.rut_empleado,
        email: reg.email_empleado,
        cargo: reg.cargo_empleado,
        requiere_crear_pin: !reg.tiene_pin_fes
      },
      protocolo: {
        nombre_template: reg.name_template_srv,
        codigo_template: reg.codi_template_srv || "IRL-DS44",
        nombre_proyecto: reg.nombre_proyecto || "Faena Operacional Terracon",
        nombre_prevencionista: reg.nombre_prevencionista || "Prevencionista HSEC"
      },
      items_epp: itemsEpp,
      docs_principales: docsPrincipales,
      docs_complementarios: docsComplementarios
    };
  }

  /**
   * Paso 1: Firma FES del Trabajador + Generación PDF v1 + Cuadro FES Superior + TSA #1 + Correo 2 al Prevencionista
   */
  async firmarEmpleadoIrl({ token, email, pass_fes, datos_epp = {}, ip_firma = "127.0.0.1", user_agent = "Navegador Trabajador" }) {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(token || "").trim());
    if (!isUuid) throw new Error("Token IRL inválido.");

    const pinHash = normalizePinToHash(pass_fes);
    const client = await this.pool.connect();

    let reg = null;
    let step1Id = null;
    let step2Id = null;
    let tokenPrev = null;

    try {
      await client.query("BEGIN");

      const { rows } = await client.query(
        `SELECT tk.*,
                s.body_exec,
                t.name_template_srv, t.codi_template_srv,
                p.nombre_proyecto,
                u.name_frst, u.apellido_pat, u.rut,
                COALESCE(NULLIF(TRIM(u.email_alternativo), ''), u.email, '') AS email_empleado,
                COALESCE(u.json_data->>'cargo', 'Trabajador') AS cargo_empleado,
                u.pass_hash_fes,
                TRIM(CONCAT_WS(' ', up.name_frst, up.apellido_pat)) AS nombre_prev,
                COALESCE(NULLIF(TRIM(up.email_alternativo), ''), up.email, '') AS email_prev
         FROM tirl_tokens tk
         INNER JOIN tsrv_survey s ON tk.id_survey = s.id_survey
         INNER JOIN tsrv_templates t ON tk.id_template = t.id_template
         LEFT JOIN tpry_proyecto p ON tk.id_proyecto = p.id_proyecto
         INNER JOIN tsec_users u ON tk.id_user = u.id_user
         INNER JOIN tsec_users up ON tk.id_user_prev = up.id_user
         WHERE tk.token = $1 AND tk.tipo = 'EMPLEADO'
         LIMIT 1
         FOR UPDATE OF tk`,
        [token]
      );

      if (!rows.length) throw new Error("Token de firma IRL no existe.");
      reg = rows[0];
      if (reg.used) throw new Error("Este enlace ya fue firmado por el trabajador.");
      if (new Date() > new Date(reg.expires_at)) throw new Error("El enlace IRL ha expirado (72 horas).");

      if (email && reg.email_empleado && String(email).trim().toLowerCase() !== String(reg.email_empleado).trim().toLowerCase()) {
        throw new Error("El correo ingresado no coincide con el trabajador convocado.");
      }

      const storedHash = String(reg.pass_hash_fes || "").trim();
      if (storedHash) {
        if (storedHash.toLowerCase() !== pinHash && storedHash !== String(pass_fes).trim()) {
          throw new Error("PIN FES del trabajador incorrecto.");
        }
      } else {
        // Enrolamiento express del trabajador
        await client.query(
          "UPDATE tsec_users SET pass_hash_fes = $1, flag_proc_enrol = false, fecha_actualizacion = NOW() WHERE id_user = $2",
          [pinHash, reg.id_user]
        );
      }

      // Actualizar EPP en body_exec
      const bodyObj = parseJsonSafe(reg.body_exec, { isCustom: true, segmentos: [] });
      if (Array.isArray(bodyObj?.segmentos)) {
        bodyObj.segmentos.forEach((seg, sIdx) => {
          (seg?.attributes || []).forEach((attr, aIdx) => {
            if (attr?.type === "comboBox") {
              const key = `s${sIdx}_a${aIdx}`;
              const nuevoVal = datos_epp[key] || datos_epp[attr?.values?.quest] || attr?.values?.selected || attr?.default || "SI";
              attr.value = nuevoVal;
              attr.default = nuevoVal;
              if (attr.values && typeof attr.values === "object") {
                attr.values.selected = nuevoVal;
              }
            }
          });
        });
      }

      const nombreEmp = `${reg.name_frst || ""} ${reg.apellido_pat || ""}`.trim();
      const fechaHumana = new Date().toLocaleString("es-CL", { timeZone: "America/Santiago" });
      const approvalPaso1 = [{
        orden: 1,
        id_user: Number(reg.id_user),
        rol: "Trabajador",
        nombre: nombreEmp,
        rut: reg.rut || "-",
        fecha: fechaHumana,
        metodo_autenticacion: "PIN FES + Magic Link DT",
        codigo: reg.token.slice(0, 8).toUpperCase(),
        aprueba_rechaza: "APRUEBA",
        observaciones: "Acuse de recibo conforme de Riesgos Laborales (D.S. N° 44) y entrega de EPP"
      }];

      await client.query(
        `UPDATE tsrv_survey
         SET body_exec = $1::jsonb,
             approval_exec = $2::jsonb,
             fecha_real_ini = COALESCE(fecha_real_ini, NOW()),
             fecha_real_fin = NOW(),
             fecha_ejec_fin = NOW()
         WHERE id_survey = $3`,
        [JSON.stringify(bodyObj), JSON.stringify(approvalPaso1), reg.id_survey]
      );

      const { rows: stRows } = await client.query(
        "SELECT id_flow_stp, flow_tmpl_step_orden FROM tflw_flow_steps WHERE id_flow = $1 ORDER BY flow_tmpl_step_orden ASC",
        [reg.id_flow]
      );
      step1Id = stRows.find((s) => Number(s.flow_tmpl_step_orden) === 1)?.id_flow_stp;
      step2Id = stRows.find((s) => Number(s.flow_tmpl_step_orden) === 2)?.id_flow_stp;

      await client.query(
        `UPDATE tflw_flow_steps
         SET estado = 'APROBADO',
             fecha_event = NOW(),
             flow_step_obs = 'Acuse de recibo IRL DS 44 firmado por trabajador'
         WHERE id_flow_stp = $1`,
        [step1Id]
      );

      await client.query(
        "UPDATE tirl_tokens SET used = true, used_at = NOW(), ip_firma = $1, user_agent = $2 WHERE id_token = $3",
        [ip_firma, user_agent, reg.id_token]
      );

      const { rows: tkPrevIns } = await client.query(
        `INSERT INTO tirl_tokens (
           id_user, id_template, id_user_prev, id_proyecto, id_survey, id_flow, tipo, expires_at
         ) VALUES ($1, $2, $3, $4, $5, $6, 'PREVENCIONISTA', NOW() + INTERVAL '72 hours')
         RETURNING *`,
        [reg.id_user, reg.id_template, reg.id_user_prev, reg.id_proyecto, reg.id_survey, reg.id_flow]
      );
      tokenPrev = tkPrevIns[0];

      await client.query("COMMIT");
    } catch (err) {
      await client.query("ROLLBACK");
      client.release();
      throw err;
    }
    client.release();

    // Fase documental Paso 1 (Fuera de transacción para que Puppeteer lea body_exec + paso 1 aprobado)
    const basePdfPath = await generarPDF(reg.id_survey);
    const folder = path.dirname(basePdfPath);
    const baseUuidName = `${uuidv4()}.pdf`;
    const baseUuidPath = path.join(folder, baseUuidName);
    fs.renameSync(basePdfPath, baseUuidPath);

    const idDocBase = await archivoModel.guardarArchivoDesdeRutaTransaccional({
      tipo_doc: "DOCUMENTO",
      mimetype: "application/pdf",
      name_doc_orig: path.basename(basePdfPath),
      name_doc_interno: baseUuidName,
      path_doc: baseUuidPath,
      id_user: reg.id_user,
      estado: "CREADO"
    });

    const paso1Uuid = uuidv4();
    const paso1FileName = `${paso1Uuid}.pdf`;
    const paso1PdfPath = path.join(folder, paso1FileName);
    const codigoPaso1 = paso1Uuid.replace(/-/g, "").slice(0, 10).toUpperCase();
    const apiPublicUrl = getApiPublicUrl();

    const pdfDoc = await PDFDocument.load(fs.readFileSync(baseUuidPath));
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    const qrDataUrl = await QRCode.toDataURL(`${apiPublicUrl}/api/archivo/terracon/${paso1FileName}`);
    const qrImage = await pdfDoc.embedPng(Buffer.from(qrDataUrl.split(",")[1], "base64"));

    // Página dedicada de Doble Firma Electrónica DS 44 (595 x 842)
    const certPage = pdfDoc.addPage([595, 842]);
    certPage.drawRectangle({ x: 40, y: 745, width: 515, height: 52, color: rgb(0.08, 0.11, 0.18) });
    certPage.drawText(sanitizePdfText("HOJA DE CERTIFICACION Y DOBLE FIRMA ELECTRONICA - D.S. N° 44 / LEY 19.799"), {
      x: 52, y: 775, size: 10.2, font: fontBold, color: rgb(0.96, 0.62, 0.04)
    });
    certPage.drawText(sanitizePdfText(`Protocolo: ${reg.name_template_srv}  |  Survey N° ${reg.id_survey}`), {
      x: 52, y: 758, size: 8.5, font, color: rgb(1, 1, 1)
    });

    // Cuadro Superior (y = 490, height = 190): FIRMA 1 — TRABAJADOR
    certPage.drawRectangle({
      x: 40, y: 490, width: 515, height: 190,
      borderColor: rgb(0.06, 0.65, 0.45), borderWidth: 1.4, color: rgb(0.97, 1, 0.98)
    });
    certPage.drawRectangle({ x: 40, y: 654, width: 515, height: 26, color: rgb(0.06, 0.45, 0.33) });
    certPage.drawText(sanitizePdfText("FIRMA 1 - TRABAJADOR (ACUSE DE RECIBO DE RIESGOS LABORALES Y EPP)"), {
      x: 52, y: 663, size: 9, font: fontBold, color: rgb(1, 1, 1)
    });
    certPage.drawImage(qrImage, { x: 52, y: 525, width: 105, height: 105 });

    const nombreEmp = `${reg.name_frst || ""} ${reg.apellido_pat || ""}`.trim();
    const linesEmp = [
      `Trabajador Firmante: ${nombreEmp}`,
      `RUT: ${reg.rut || "No registrado"}   |   Cargo: ${reg.cargo_empleado || "Trabajador"}`,
      `Proyecto / Faena: ${reg.nombre_proyecto || "Terracon"}`,
      `Fecha y Hora Firma: ${new Date().toLocaleString("es-CL", { timeZone: "America/Santiago" })}`,
      `Autenticación: Magic Link Corporativo + PIN FES SHA-256 + Sello TSA RFC 3161`,
      `Declaración: Toma conocimiento íntegro de IRL D.S. N° 44 y recepción de EPP [OK]`,
      `Código Validación Paso 1: ${codigoPaso1}`,
      `UUID Documento v1: ${paso1Uuid}`
    ];
    let yEmp = 634;
    linesEmp.forEach((ln, idx) => {
      certPage.drawText(sanitizePdfText(ln), {
        x: 168, y: yEmp, size: idx === 0 ? 9.5 : 8.2,
        font: idx === 0 || idx === 5 ? fontBold : font,
        color: rgb(0.07, 0.1, 0.15)
      });
      yEmp -= 16;
    });

    // Cuadro Inferior Reservado (y = 240, height = 195): FIRMA 2 — PREVENCIONISTA
    certPage.drawRectangle({
      x: 40, y: 240, width: 515, height: 195,
      borderColor: rgb(0.65, 0.70, 0.78), borderWidth: 1.1, color: rgb(0.98, 0.98, 0.99)
    });
    certPage.drawRectangle({ x: 40, y: 409, width: 515, height: 26, color: rgb(0.28, 0.33, 0.41) });
    certPage.drawText(sanitizePdfText("FIRMA 2 - PREVENCIONISTA / REPRESENTANTE DEL EMPLEADOR (D.S. N° 44)"), {
      x: 52, y: 418, size: 9, font: fontBold, color: rgb(1, 1, 1)
    });
    certPage.drawText(sanitizePdfText("PENDIENTE DE CERTIFICACION POR ESPECIALISTA EN PREVENCION DE RIESGOS"), {
      x: 110, y: 332, size: 9, font: fontBold, color: rgb(0.45, 0.50, 0.58)
    });

    fs.writeFileSync(paso1PdfPath, await pdfDoc.save());
    const hashPdfPaso1 = crypto.createHash("sha256").update(fs.readFileSync(paso1PdfPath)).digest("hex");

    let tsaPaso1 = null;
    try {
      tsaPaso1 = await obtenerSelloTiempo(paso1PdfPath);
    } catch (tsaErr) {
      console.warn("⚠️ TSA warning IRL Paso 1:", tsaErr.message);
    }

    const idDocPaso1 = await archivoModel.guardarArchivoDesdeRutaTransaccional({
      tipo_doc: "PDF",
      mimetype: "application/pdf",
      name_doc_orig: baseUuidName,
      name_doc_interno: paso1FileName,
      path_doc: paso1PdfPath,
      id_user: reg.id_user,
      estado: "CREADO"
    });

    const { rows: fes1 } = await this.pool.query(
      `INSERT INTO tfes_signatures (
         id_flow_stp, id_flow, id_user, id_doc, hash_pdf, codigo_validacion,
         observaciones, aprueba_rechaza, ip_firma, user_agent, metodo_autenticacion, tsa_token
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,'APRUEBA',$8,$9,'PIN_FES_IRL_TRABAJADOR',$10)
       RETURNING id_fes`,
      [
        step1Id,
        reg.id_flow,
        reg.id_user,
        idDocPaso1,
        hashPdfPaso1,
        paso1Uuid,
        "Acuse de recibo IRL DS 44 y EPP por Trabajador",
        ip_firma,
        user_agent,
        tsaPaso1
      ]
    );

    // Cadena de custodia documental estricta: Paso 1 (idDocBase -> idDocPaso1), Paso 2 recibe id_doc_in = idDocPaso1 y pasa a PENDIENTE
    await this.pool.query(
      "UPDATE tflw_flow_steps SET id_doc_in = $1, id_doc_out = $2, id_fes = $3 WHERE id_flow_stp = $4",
      [idDocBase, idDocPaso1, fes1[0].id_fes, step1Id]
    );
    await this.pool.query(
      "UPDATE tflw_flow_steps SET estado = 'PENDIENTE', id_doc_in = $1 WHERE id_flow_stp = $2",
      [idDocPaso1, step2Id]
    );

    // Despachar Correo 2 HTML Dark Mode al Prevencionista
    const enlacePrev = `${apiPublicUrl}/irl/aprobar?token=${tokenPrev.token}`;
    let correoPrevEnviado = false;
    if (reg.email_prev && reg.email_prev.includes("@")) {
      const htmlPrev = obtenerPlantillaTerraconHTML({
        titulo: `Certificación IRL Pendiente — ${nombreEmp}`,
        subtitulo: "El trabajador ya revisó la documentación normativa, registró su entrega de EPP y estampó su Firma Electrónica Simple (Paso 1). Se requiere tu contrafirma como Prevencionista para perfeccionar el cumplimiento del D.S. N° 44:",
        detalles: [
          { etiqueta: "Protocolo", valor: `${reg.name_template_srv} (Survey #${reg.id_survey})` },
          { etiqueta: "Proyecto / Faena", valor: reg.nombre_proyecto || "Terracon" },
          { etiqueta: "Trabajador Firmante", valor: `${nombreEmp} (${reg.rut || "S/R"})` },
          { etiqueta: "Hash SHA-256 Paso 1", valor: `${hashPdfPaso1.slice(0, 18)}...` }
        ],
        botonTexto: "REVISAR PDF Y CERTIFICAR IRL (FIRMA 2)",
        botonUrl: enlacePrev
      });

      try {
        await messageModel.enviarYRegistrarCorreo({
          para: reg.email_prev,
          asunto: `Contrafirma Prevencionista Requerida (IRL D.S. 44): ${nombreEmp} — Terracon`,
          cuerpo: htmlPrev,
          isHtml: true
        });
        correoPrevEnviado = true;
      } catch (mailErr) {
        console.error("⚠️ Error enviando Correo 2 Prevencionista IRL:", mailErr.message);
      }
    }

    return {
      ok: true,
      id_survey: reg.id_survey,
      id_flow: reg.id_flow,
      id_doc_paso_1: idDocPaso1,
      id_fes_trabajador: fes1[0].id_fes,
      hash_pdf_paso_1: hashPdfPaso1,
      tiene_tsa_paso_1: Boolean(tsaPaso1),
      pdf_paso_1_url: `${apiPublicUrl}/api/archivo/terracon/${paso1FileName}`,
      token_prevencionista: tokenPrev.token,
      enlace_prevencionista: enlacePrev,
      correo_prev_enviado: correoPrevEnviado
    };
  }

  /**
   * Obtiene datos para la vista de aprobación del Prevencionista (GET /irl/aprobar?token=...)
   */
  async obtenerDatosAprobacionPrev(token) {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(token || "").trim());
    if (!isUuid) return { valido: false, motivo: "TOKEN_INVALIDO" };

    const { rows } = await this.pool.query(
      `SELECT tk.*,
              s.estado_srv,
              t.name_template_srv, t.codi_template_srv,
              p.nombre_proyecto,
              TRIM(CONCAT_WS(' ', uEmp.name_frst, uEmp.apellido_pat)) AS nombre_empleado,
              COALESCE(uEmp.rut, '') AS rut_empleado,
              TRIM(CONCAT_WS(' ', uPrev.name_frst, uPrev.apellido_pat)) AS nombre_prevencionista,
              COALESCE(uPrev.rut, '') AS rut_prevencionista,
              st1.fecha_event AS fecha_firma_empleado,
              fi.name_doc_interno AS pdf_paso_1_interno
       FROM tirl_tokens tk
       INNER JOIN tsrv_survey s ON tk.id_survey = s.id_survey
       INNER JOIN tsrv_templates t ON tk.id_template = t.id_template
       LEFT JOIN tpry_proyecto p ON tk.id_proyecto = p.id_proyecto
       INNER JOIN tsec_users uEmp ON tk.id_user = uEmp.id_user
       INNER JOIN tsec_users uPrev ON tk.id_user_prev = uPrev.id_user
       LEFT JOIN tflw_flow_steps st1 ON st1.id_flow = tk.id_flow AND st1.flow_tmpl_step_orden = 1
       LEFT JOIN tflw_flow_steps st2 ON st2.id_flow = tk.id_flow AND st2.flow_tmpl_step_orden = 2
       LEFT JOIN tfmg_file fi ON fi.id_doc = COALESCE(st2.id_doc_in, st1.id_doc_out)
       WHERE tk.token = $1 AND tk.tipo = 'PREVENCIONISTA'
       LIMIT 1`,
      [token]
    );

    if (!rows.length) return { valido: false, motivo: "TOKEN_NO_EXISTE" };
    const reg = rows[0];
    if (reg.used) return { valido: false, motivo: "TOKEN_YA_FIRMADO", registro: reg };
    if (new Date() > new Date(reg.expires_at)) return { valido: false, motivo: "TOKEN_EXPIRADO", registro: reg };

    const apiPublicUrl = getApiPublicUrl();
    return {
      valido: true,
      token: reg.token,
      id_survey: reg.id_survey,
      empleado: {
        nombre: reg.nombre_empleado,
        rut: reg.rut_empleado,
        fecha_firma: reg.fecha_firma_empleado
      },
      prevencionista: {
        id_user: reg.id_user_prev,
        nombre: reg.nombre_prevencionista,
        rut: reg.rut_prevencionista
      },
      protocolo: {
        nombre_template: reg.name_template_srv,
        codigo_template: reg.codi_template_srv || "IRL-DS44",
        nombre_proyecto: reg.nombre_proyecto || "Faena Operacional Terracon"
      },
      pdf_paso_1_url: reg.pdf_paso_1_interno
        ? `${apiPublicUrl}/api/archivo/terracon/${reg.pdf_paso_1_interno}`
        : null
    };
  }

  /**
   * Paso 2: Contrafirma FES del Prevencionista sobre PDF v1 -> genera PDF v2 final (Doble Firma + Doble TSA)
   */
  async aprobarPrevencionistaIrl({ token, pass_fes, decision = "APRUEBA", observaciones = "", ip_firma = "127.0.0.1", user_agent = "Navegador Prevencionista" }) {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(token || "").trim());
    if (!isUuid) throw new Error("Token de aprobación IRL inválido.");

    const decNorm = String(decision || "APRUEBA").toUpperCase() === "RECHAZA" ? "RECHAZA" : "APRUEBA";
    const pinHash = normalizePinToHash(pass_fes);
    const client = await this.pool.connect();

    let reg = null;
    let step2 = null;

    try {
      await client.query("BEGIN");

      const { rows } = await client.query(
        `SELECT tk.*,
                s.approval_exec,
                t.name_template_srv,
                p.nombre_proyecto,
                uPrev.name_frst, uPrev.apellido_pat, uPrev.rut,
                COALESCE(uPrev.json_data->>'cargo', 'Prevencionista de Riesgos HSEC') AS cargo_prev,
                uPrev.pass_hash_fes
         FROM tirl_tokens tk
         INNER JOIN tsrv_survey s ON tk.id_survey = s.id_survey
         INNER JOIN tsrv_templates t ON tk.id_template = t.id_template
         LEFT JOIN tpry_proyecto p ON tk.id_proyecto = p.id_proyecto
         INNER JOIN tsec_users uPrev ON tk.id_user_prev = uPrev.id_user
         WHERE tk.token = $1 AND tk.tipo = 'PREVENCIONISTA'
         LIMIT 1
         FOR UPDATE OF tk`,
        [token]
      );

      if (!rows.length) throw new Error("Token de aprobación IRL no encontrado.");
      reg = rows[0];
      if (reg.used) throw new Error("Este enlace de aprobación ya fue procesado.");
      if (new Date() > new Date(reg.expires_at)) throw new Error("El enlace de aprobación ha expirado.");

      const storedHash = String(reg.pass_hash_fes || "").trim();
      if (!storedHash) {
        throw new Error("El Prevencionista no posee PIN FES enrolado.");
      }
      if (storedHash.toLowerCase() !== pinHash && storedHash !== String(pass_fes).trim()) {
        throw new Error("PIN FES del Prevencionista incorrecto.");
      }

      const { rows: st2Rows } = await client.query(
        `SELECT st.id_flow_stp, st.id_doc_in, fi.path_doc, fi.name_doc_interno
         FROM tflw_flow_steps st
         LEFT JOIN tfmg_file fi ON fi.id_doc = st.id_doc_in
         WHERE st.id_flow = $1 AND st.flow_tmpl_step_orden = 2
         LIMIT 1`,
        [reg.id_flow]
      );
      if (!st2Rows.length || !st2Rows[0].path_doc) {
        throw new Error("No se encontró el PDF firmado por el trabajador (id_doc_in del Paso 2).");
      }
      step2 = st2Rows[0];

      await client.query(
        "UPDATE tirl_tokens SET used = true, used_at = NOW(), ip_firma = $1, user_agent = $2 WHERE id_token = $3",
        [ip_firma, user_agent, reg.id_token]
      );

      if (decNorm === "RECHAZA") {
        await client.query(
          "UPDATE tflw_flow_steps SET estado = 'RECHAZADO', fecha_event = NOW(), flow_step_obs = $1 WHERE id_flow_stp = $2",
          [observaciones || "Observado por Prevencionista", step2.id_flow_stp]
        );
        await client.query(
          "UPDATE tsrv_survey SET estado_srv = 'RECHAZADO' WHERE id_survey = $1",
          [reg.id_survey]
        );
        await client.query("COMMIT");
        client.release();
        return { ok: true, id_survey: reg.id_survey, decision: "RECHAZA", estado_srv: "RECHAZADO" };
      }

      await client.query("COMMIT");
    } catch (err) {
      await client.query("ROLLBACK");
      client.release();
      throw err;
    }
    client.release();

    // Estampar FIRMA 2 (Prevencionista) sobre una copia nueva UUID del PDF Paso 1 (Inmutabilidad idDocPaso1 -> idDocFinal)
    const folder = path.dirname(step2.path_doc);
    const finalUuid = uuidv4();
    const finalFileName = `${finalUuid}.pdf`;
    const finalPdfPath = path.join(folder, finalFileName);
    const codigoFinal = finalUuid.replace(/-/g, "").slice(0, 10).toUpperCase();
    const apiPublicUrl = getApiPublicUrl();

    const pdfDoc = await PDFDocument.load(fs.readFileSync(step2.path_doc));
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    const qrFinalUrl = await QRCode.toDataURL(`${apiPublicUrl}/api/archivo/terracon/${finalFileName}`);
    const qrFinalImg = await pdfDoc.embedPng(Buffer.from(qrFinalUrl.split(",")[1], "base64"));

    const pages = pdfDoc.getPages();
    const certPage = pages[pages.length - 1];

    // Sobrescribir limpiamente el Cuadro Inferior (y = 240, height = 195) con la Certificación del Prevencionista
    certPage.drawRectangle({
      x: 40, y: 240, width: 515, height: 195,
      borderColor: rgb(0.85, 0.47, 0.02), borderWidth: 1.4, color: rgb(1, 0.99, 0.96)
    });
    certPage.drawRectangle({ x: 40, y: 409, width: 515, height: 26, color: rgb(0.71, 0.33, 0.04) });
    certPage.drawText(sanitizePdfText("FIRMA 2 - PREVENCIONISTA / REPRESENTANTE DEL EMPLEADOR (CERTIFICADO D.S. N° 44)"), {
      x: 52, y: 418, size: 8.8, font: fontBold, color: rgb(1, 1, 1)
    });
    certPage.drawImage(qrFinalImg, { x: 52, y: 278, width: 105, height: 105 });

    const nombrePrev = `${reg.name_frst || ""} ${reg.apellido_pat || ""}`.trim();
    const fechaHumana = new Date().toLocaleString("es-CL", { timeZone: "America/Santiago" });
    const linesPrev = [
      `Especialista / Aprobador: ${nombrePrev}`,
      `RUT: ${reg.rut || "No registrado"}   |   Cargo: ${reg.cargo_prev}`,
      `Fecha y Hora Certificación: ${fechaHumana}`,
      `Autenticación: PIN FES SHA-256 + Segundo Sello de Tiempo TSA RFC 3161`,
      `Estado Legal: CERTIFICA CUMPLIMIENTO IRL D.S. N° 44 Y ENTREGA EPP [APROBADO]`,
      `Observación: ${(observaciones || "Doble firma electrónica conforme a D.S. N° 44 y Ley 19.799").slice(0, 68)}`,
      `Código Validación Final: ${codigoFinal}`,
      `UUID Documento Final: ${finalUuid}`
    ];
    let yPrev = 388;
    linesPrev.forEach((ln, idx) => {
      certPage.drawText(sanitizePdfText(ln), {
        x: 168, y: yPrev, size: idx === 0 ? 9.5 : 8.2,
        font: idx === 0 || idx === 4 ? fontBold : font,
        color: rgb(0.07, 0.1, 0.15)
      });
      yPrev -= 16;
    });

    // Barra de pie de validación oficial DT
    certPage.drawRectangle({ x: 0, y: 0, width: 595, height: 34, color: rgb(0.08, 0.11, 0.18) });
    certPage.drawText(sanitizePdfText(`Documento laboral electrónico con Doble Firma FES + TSA - Verificación: ${VALIDATION_URL} | Código: ${codigoFinal}`), {
      x: 26, y: 13, size: 7.6, font, color: rgb(1, 1, 1)
    });

    fs.writeFileSync(finalPdfPath, await pdfDoc.save());
    const hashPdfFinal = crypto.createHash("sha256").update(fs.readFileSync(finalPdfPath)).digest("hex");

    let tsaFinal = null;
    try {
      tsaFinal = await obtenerSelloTiempo(finalPdfPath);
    } catch (tsaErr) {
      console.warn("⚠️ TSA warning IRL Paso 2:", tsaErr.message);
    }

    const idDocFinal = await archivoModel.guardarArchivoDesdeRutaTransaccional({
      tipo_doc: "PDF",
      mimetype: "application/pdf",
      name_doc_orig: step2.name_doc_interno,
      name_doc_interno: finalFileName,
      path_doc: finalPdfPath,
      id_user: reg.id_user_prev,
      estado: "CREADO"
    });

    const { rows: fes2 } = await this.pool.query(
      `INSERT INTO tfes_signatures (
         id_flow_stp, id_flow, id_user, id_doc, hash_pdf, codigo_validacion,
         observaciones, aprueba_rechaza, ip_firma, user_agent, metodo_autenticacion, tsa_token
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,'APRUEBA',$8,$9,'PIN_FES_IRL_PREVENCIONISTA',$10)
       RETURNING id_fes`,
      [
        step2.id_flow_stp,
        reg.id_flow,
        reg.id_user_prev,
        idDocFinal,
        hashPdfFinal,
        finalUuid,
        observaciones || "Certificación Prevencionista IRL DS 44",
        ip_firma,
        user_agent,
        tsaFinal
      ]
    );

    const prevApprovals = Array.isArray(parseJsonSafe(reg.approval_exec, [])) ? parseJsonSafe(reg.approval_exec, []) : [];
    prevApprovals.push({
      orden: 2,
      id_user: Number(reg.id_user_prev),
      rol: "Prevencionista",
      nombre: nombrePrev,
      rut: reg.rut || "-",
      fecha: fechaHumana,
      metodo_autenticacion: "PIN FES + TSA DT",
      codigo: codigoFinal,
      aprueba_rechaza: "APRUEBA",
      observaciones: observaciones || "Certificación Prevencionista IRL DS 44"
    });

    await this.pool.query(
      `UPDATE tflw_flow_steps
       SET estado = 'APROBADO',
           fecha_event = NOW(),
           flow_step_obs = $1,
           id_doc_out = $2,
           id_fes = $3
       WHERE id_flow_stp = $4`,
      [observaciones || "Certificado por Prevencionista IRL DS 44", idDocFinal, fes2[0].id_fes, step2.id_flow_stp]
    );
    await this.pool.query(
      "UPDATE tflw_flows SET fecha_cierre = NOW() WHERE id_flow = $1",
      [reg.id_flow]
    );
    await this.pool.query(
      "UPDATE tsrv_survey SET estado_srv = 'APROBADO', approval_exec = $1::jsonb, fecha_verif_fin = NOW() WHERE id_survey = $2",
      [JSON.stringify(prevApprovals), reg.id_survey]
    );

    return {
      ok: true,
      id_survey: reg.id_survey,
      id_flow: reg.id_flow,
      id_doc_in: step2.id_doc_in,
      id_doc_out: idDocFinal,
      id_fes_prevencionista: fes2[0].id_fes,
      hash_pdf_final: hashPdfFinal,
      tiene_tsa_final: Boolean(tsaFinal),
      estado_srv: "APROBADO",
      pdf_url: `${apiPublicUrl}/api/archivo/terracon/${finalFileName}`
    };
  }
}

module.exports = IrlModel;
