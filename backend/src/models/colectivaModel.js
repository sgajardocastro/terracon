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
const { despacharCopiaLegalTrabajador } = require("../services/dtEmailParticularService");
const { registrarEventoCustodia } = require("../services/trazabilidadCustodiaService");

const messageModel = new MessageModel();
const archivoModel = new Archivo();

function getBaseWebUrl() {
  return (process.env.BASE_URL || "https://servidor.leanglobal.cl/lg-terracon-dev").replace(/\/$/, "");
}

const VALIDATION_URL = `${getBaseWebUrl()}/verificar`;

function getApiPublicUrl() {
  return (process.env.API_PUBLIC_URL || "https://servidor.leanglobal.cl/lean-services-dev").replace(/\/$/, "");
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
  if (raw.length < 4) {
    throw new Error("El PIN FES debe contener al menos 4 dígitos.");
  }
  return crypto.createHash("sha256").update(raw).digest("hex");
}

function extraerResumenActividad(bodyExec) {
  if (!bodyExec) return "";
  try {
    const parsed = typeof bodyExec === "string" ? JSON.parse(bodyExec) : bodyExec;
    const segs = Array.isArray(parsed?.segmentos) ? parsed.segmentos : [];
    const textos = [];
    for (const s of segs) {
      for (const a of (s?.attributes || [])) {
        const val = String(a?.value ?? a?.default ?? "").trim();
        if (val && val !== "sysdatehhmm" && val.length > 2 && val.length < 220) {
          textos.push(`${a.label ? a.label.replace(/:\s*$/, "") + ": " : ""}${val}`);
        }
        if (textos.length >= 2) break;
      }
      if (textos.length >= 2) break;
    }
    return textos.join(" | ");
  } catch (_) {
    return "";
  }
}

class ColectivaModel {
  constructor() {
    this.pool = pool;
  }

  /**
   * Catálogo rápido para FirmaColectivaSelector.vue (PWA):
   * - sugeridos_proyecto: integrantes de cuadrillas del proyecto
   * - usuarios_terracon: padrón global activo de Terracon y contratistas registrados
   */
  async obtenerCatalogoParticipantes(id_proyecto = null) {
    const usrQuery = `
      SELECT
        u.id_user,
        TRIM(CONCAT_WS(' ', u.name_frst, u.name_sec, u.apellido_pat, u.apellido_mat)) AS nombre_completo,
        COALESCE(u.rut, '') AS rut,
        COALESCE(NULLIF(TRIM(u.json_data->>'cargo'), ''), c.nombre_cargo, 'Operaciones') AS cargo,
        COALESCE(e.name_empresa, 'Terracon') AS empresa,
        COALESCE(e.flag_externo, false) AS es_externo,
        COALESCE(NULLIF(TRIM(u.email_particular), ''), NULLIF(TRIM(u.email_alternativo), ''), u.email, '') AS email,
        COALESCE(u.movil, '') AS telefono,
        (u.pass_hash_fes IS NOT NULL AND TRIM(u.pass_hash_fes) <> '') AS tiene_fes
      FROM tsec_users u
      LEFT JOIN tpar_empresas e ON u.id_empresa = e.id_empresa
      LEFT JOIN tsec_cargos c ON u.id_cargo = c.id_cargo
      WHERE COALESCE(u.activo, true) = true
      ORDER BY u.name_frst ASC, u.apellido_pat ASC;
    `;
    const { rows: usuarios } = await this.pool.query(usrQuery);

    let sugeridosIds = new Set();
    if (id_proyecto && Number(id_proyecto) > 0) {
      const eqQuery = `
        SELECT DISTINCT m.id_user
        FROM tpry_equipo_proyecto ep
        INNER JOIN tpry_equipo_miembro m ON ep.id_equipo_proyecto = m.id_equipo_proyecto
        WHERE ep.id_proyecto = $1;
      `;
      const { rows: eqRows } = await this.pool.query(eqQuery, [Number(id_proyecto)]);
      eqRows.forEach((r) => sugeridosIds.add(Number(r.id_user)));
    }

    const mapped = usuarios.map((u) => ({
      id_user: u.id_user,
      nombre: u.nombre_completo || `Usuario #${u.id_user}`,
      rut: u.rut,
      cargo_empresa: `${u.cargo} - ${u.empresa}`,
      es_externo: Boolean(u.es_externo),
      email: u.email,
      telefono: u.telefono,
      tiene_fes: Boolean(u.tiene_fes),
      es_sugerido_proyecto: sugeridosIds.has(Number(u.id_user))
    }));

    return {
      ok: true,
      id_proyecto: id_proyecto ? Number(id_proyecto) : null,
      sugeridos_proyecto: mapped.filter((u) => u.es_sugerido_proyecto),
      usuarios_terracon: mapped
    };
  }

  /**
   * Asegura que el survey tenga un flujo colectivo (id_flow_tmpl = 2) instanciado
   */
  async _asegurarFlujoColectivo(client, id_survey, id_user_relator = null) {
    const { rows: srvRows } = await client.query(
      `SELECT s.id_survey, s.id_flow, s.id_flow_tmpl, s.id_proyecto, s.body_exec,
              t.name_template_srv, t.codi_template_srv, p.nombre_proyecto
       FROM tsrv_survey s
       LEFT JOIN tsrv_templates t ON s.id_template = t.id_template
       LEFT JOIN tpry_proyecto p ON s.id_proyecto = p.id_proyecto
       WHERE s.id_survey = $1
       LIMIT 1`,
      [id_survey]
    );
    if (!srvRows.length) {
      throw new Error(`No existe el survey #${id_survey}`);
    }
    const srv = srvRows[0];
    let flowId = srv.id_flow;

    if (!flowId) {
      const { rows: existingFlw } = await client.query(
        "SELECT id_flow FROM tflw_flows WHERE id_survey = $1 ORDER BY id_flow DESC LIMIT 1",
        [id_survey]
      );
      if (existingFlw.length) {
        flowId = existingFlw[0].id_flow;
      }
    }

    if (!flowId) {
      const idFlowTmpl = 2; // FES Colectiva
      const { rows: insFlw } = await client.query(
        `INSERT INTO tflw_flows (id_survey, id_flow_tmpl, flow_tmpl_fase, flag_cargo, fecha_creacion, fecha_inicio)
         VALUES ($1, $2, 'VERIFICACION', false, NOW(), NOW())
         RETURNING id_flow`,
        [id_survey, idFlowTmpl]
      );
      flowId = insFlw[0].id_flow;

      const { rows: tmplSteps } = await client.query(
        `SELECT id_flow_tmpl_step, flow_tmpl_step_orden, flow_tmpl_step_fase, id_rol, cargo, flag_flow_fin, flag_equipo
         FROM tflw_template_steps
         WHERE id_flow_tmpl = $1
         ORDER BY flow_tmpl_step_orden ASC`,
        [idFlowTmpl]
      );

      for (const st of tmplSteps) {
        const stepUser = !st.flag_equipo && id_user_relator ? Number(id_user_relator) : null;
        const estadoInicial = st.flow_tmpl_step_orden === 2
          ? "PENDIENTE"
          : (st.flow_tmpl_step_orden === 3 ? "CIERRE AUTONOMO" : "PENDIENTE");

        await client.query(
          `INSERT INTO tflw_flow_steps (
             id_flow, id_flow_tmpl_step, flow_tmpl_step_orden, estado,
             id_user, id_rol, cargo, flow_step_event, flag_flow_fin, flag_equipo
           ) VALUES ($1, $2, $3, $4, $5, $6, $7, 'CREADO', $8, $9)`,
          [
            flowId,
            st.id_flow_tmpl_step,
            st.flow_tmpl_step_orden,
            estadoInicial,
            stepUser,
            st.id_rol,
            st.cargo || null,
            Boolean(st.flag_flow_fin),
            Boolean(st.flag_equipo)
          ]
        );
      }

      await client.query(
        "UPDATE tsrv_survey SET id_flow = $1, id_flow_tmpl = 2, estado_srv = COALESCE(NULLIF(estado_srv, 'Creado'), 'Ejecución') WHERE id_survey = $2",
        [flowId, id_survey]
      );
    }

    const { rows: stpRows } = await client.query(
      `SELECT id_flow_stp
       FROM tflw_flow_steps
       WHERE id_flow = $1
       ORDER BY (CASE WHEN flag_equipo = true THEN 0 ELSE 1 END), flow_tmpl_step_orden ASC
       LIMIT 1`,
      [flowId]
    );

    return {
      flowId,
      flowStpId: stpRows[0]?.id_flow_stp || null,
      surveyMeta: srv
    };
  }

  /**
   * Inicia o actualiza la nómina de firma colectiva y despacha correos HTML Dark Mode
   */
  async iniciarFirmaColectiva({ id_survey, id_flow, id_flow_step, participantes, id_user_relator, datos_actividad }) {
    const client = await this.pool.connect();
    let registrosParaCorreo = [];
    let metaActividad = {};
    let nombreRelator = datos_actividad?.relator || "Supervisor Terracon";

    try {
      await client.query("BEGIN");

      if (id_user_relator) {
        const { rows: rel } = await client.query(
          "SELECT TRIM(CONCAT_WS(' ', name_frst, apellido_pat)) AS nombre FROM tsec_users WHERE id_user = $1",
          [id_user_relator]
        );
        if (rel[0]?.nombre) nombreRelator = rel[0].nombre;
      }

      const { flowId, flowStpId, surveyMeta } = await this._asegurarFlujoColectivo(client, id_survey, id_user_relator);
      metaActividad = surveyMeta;

      // Preservar participantes que YA firmaron para no perder firmas previas
      const { rows: yaFirmados } = await client.query(
        "SELECT id_usuario, LOWER(TRIM(COALESCE(rut_participante, ''))) AS rut_norm FROM tflw_fes_colectiva WHERE id_flow = $1 AND estado_fes = true",
        [flowId]
      );
      const idsFirmados = new Set(yaFirmados.map((r) => Number(r.id_usuario)).filter(Boolean));
      const rutsFirmados = new Set(yaFirmados.map((r) => r.rut_norm).filter(Boolean));

      // Limpiar solo los pendientes no firmados para refrescar nómina pendiente
      await client.query(
        "DELETE FROM tflw_fes_colectiva WHERE id_flow = $1 AND id_flow_step = $2 AND estado_fes = false",
        [flowId, flowStpId]
      );

      const registros = [];
      for (const p of participantes) {
        const idUser = p.id_user ? parseInt(p.id_user, 10) : null;
        const nombre = String(p.nombre || p.nombre_participante || p.nombre_completo || "").trim();
        const rut = String(p.rut || p.rut_participante || "").trim();
        const rutNorm = rut.toLowerCase();

        if (!nombre) continue;
        if ((idUser && idsFirmados.has(idUser)) || (rutNorm && rutsFirmados.has(rutNorm))) {
          continue; // Ya firmó previamente
        }

        const cargoEmpresa = String(p.cargo_empresa || p.cargo || "Terracon").trim();
        const esExterno = Boolean(p.es_externo);
        const email = p.email ? String(p.email).trim() : null;
        const telefono = p.telefono ? String(p.telefono).trim() : null;
        const canal = email ? "EMAIL" : (p.canal_envio || "LINK_DIRECTO");

        const { rows: insRows } = await client.query(
          `INSERT INTO tflw_fes_colectiva (
             id_flow, id_flow_step, id_usuario, nombre_participante, rut_participante,
             cargo_empresa, es_externo, canal_envio, telefono, email,
             estado_fes, used, expires_at, created_at, updated_at
           ) VALUES (
             $1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
             false, false, NOW() + INTERVAL '24 hours', NOW(), NOW()
           ) RETURNING *`,
          [flowId, flowStpId, idUser, nombre, rut, cargoEmpresa, esExterno, canal, telefono, email]
        );
        registros.push(insRows[0]);
      }

      const { rows: todosActuales } = await client.query(
        "SELECT * FROM tflw_fes_colectiva WHERE id_flow = $1 ORDER BY id_fes_colectiva ASC",
        [flowId]
      );

      await client.query("COMMIT");
      registrosParaCorreo = registros.filter((r) => r.email && r.email.includes("@"));

      // Despacho asíncrono controlado de correos HTML Dark Mode
      const apiPublicUrl = getApiPublicUrl();
      const resumenTema = datos_actividad?.tema || extraerResumenActividad(metaActividad.body_exec) || metaActividad.name_template_srv || "Actividad HSEC en Terreno";
      let correosEnviados = 0;

      for (const r of registrosParaCorreo) {
        const botonUrl = `${apiPublicUrl}/colectiva/firmar/${r.token}`;
        const htmlCorreo = obtenerPlantillaTerraconHTML({
          titulo: `Hola ${r.nombre_participante}`,
          subtitulo: `Has sido convocado/a a registrar tu firma electrónica de asistencia y toma de conocimiento para la siguiente actividad operacional en terreno:`,
          detalles: [
            { etiqueta: "Documento", valor: `${metaActividad.name_template_srv || "Actividad Colectiva"} (${metaActividad.codi_template_srv || "HSEC"})` },
            { etiqueta: "Proyecto / Faena", valor: metaActividad.nombre_proyecto || "Faena Operacional Terracon" },
            { etiqueta: "Tema / Tarea", valor: resumenTema },
            { etiqueta: "Relator Responsable", valor: nombreRelator },
            { etiqueta: "Participante", valor: `${r.nombre_participante} (${r.rut_participante || "S/R"})` }
          ],
          botonTexto: "FIRMAR ASISTENCIA CON PIN FES",
          botonUrl
        });

        try {
          await messageModel.enviarYRegistrarCorreo({
            para: r.email,
            asunto: `Firma de Asistencia Requerida: ${metaActividad.name_template_srv || "Charla / AST"} — Terracon`,
            cuerpo: htmlCorreo,
            isHtml: true
          });
          correosEnviados++;
        } catch (mailErr) {
          console.error(`⚠️ Error enviando correo colectivo a ${r.email}:`, mailErr.message);
        }
      }

      return {
        ok: true,
        id_survey: Number(id_survey),
        id_flow: flowId,
        id_flow_step: flowStpId,
        correos_enviados: correosEnviados,
        total_participantes: todosActuales.length,
        participantes: todosActuales.map((r) => ({
          id_fes_colectiva: r.id_fes_colectiva,
          token: r.token,
          nombre: r.nombre_participante,
          rut: r.rut_participante,
          cargo_empresa: r.cargo_empresa,
          es_externo: r.es_externo,
          email: r.email,
          estado_fes: r.estado_fes,
          fecha_fes: r.fecha_fes,
          enlace_firma: `${apiPublicUrl}/colectiva/firmar/${r.token}`
        }))
      };
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  }

  /**
   * Excluye a un participante que aún no ha firmado (ej. se retiró antes de la actividad)
   */
  async excluirParticipante(id_fes_colectiva) {
    const { rows } = await this.pool.query(
      "DELETE FROM tflw_fes_colectiva WHERE id_fes_colectiva = $1 AND estado_fes = false RETURNING id_fes_colectiva, nombre_participante",
      [Number(id_fes_colectiva)]
    );
    if (!rows.length) {
      throw new Error("No se puede excluir: el participante ya firmó o no existe.");
    }
    return { ok: true, eliminado: rows[0] };
  }

  /**
   * Obtiene datos para renderizar la vista móvil Zero-Install del trabajador
   */
  async obtenerDatosFirma(token) {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(token || "").trim());
    if (!isUuid) {
      return { valido: false, motivo: "TOKEN_INVALIDO" };
    }

    const q = `
      SELECT 
        c.*,
        f.id_survey,
        s.id_template,
        s.body_exec,
        s.created AS fecha_creacion_survey,
        t.name_template_srv,
        t.codi_template_srv,
        p.nombre_proyecto,
        (u.pass_hash_fes IS NOT NULL AND TRIM(u.pass_hash_fes) <> '') AS usuario_tiene_pin
      FROM tflw_fes_colectiva c
      LEFT JOIN tflw_flows f ON c.id_flow = f.id_flow
      LEFT JOIN tsrv_survey s ON f.id_survey = s.id_survey
      LEFT JOIN tsrv_templates t ON s.id_template = t.id_template
      LEFT JOIN tpry_proyecto p ON s.id_proyecto = p.id_proyecto
      LEFT JOIN tsec_users u ON c.id_usuario = u.id_user
      WHERE c.token = $1
      LIMIT 1;
    `;

    const { rows } = await this.pool.query(q, [token]);
    if (!rows.length) {
      return { valido: false, motivo: "TOKEN_NO_EXISTE" };
    }

    const reg = rows[0];
    if (reg.used || reg.estado_fes) {
      return { valido: false, motivo: "TOKEN_YA_FIRMADO", registro: reg };
    }
    if (new Date() > new Date(reg.expires_at)) {
      return { valido: false, motivo: "TOKEN_EXPIRADO", registro: reg };
    }

    const { rows: cuadrilla } = await this.pool.query(
      `SELECT nombre_participante, rut_participante, cargo_empresa, estado_fes
       FROM tflw_fes_colectiva
       WHERE id_flow = $1
       ORDER BY id_fes_colectiva ASC;`,
      [reg.id_flow]
    );

    return {
      valido: true,
      participante: {
        id_fes_colectiva: reg.id_fes_colectiva,
        token: reg.token,
        nombre: reg.nombre_participante,
        rut: reg.rut_participante,
        cargo_empresa: reg.cargo_empresa,
        es_externo: reg.es_externo,
        requiere_crear_pin: !reg.usuario_tiene_pin
      },
      actividad: {
        id_survey: reg.id_survey,
        nombre_template: reg.name_template_srv || "Charla Operacional / AST",
        codigo_template: reg.codi_template_srv || "TPI-PRR-REG",
        nombre_proyecto: reg.nombre_proyecto || "Faena Operacional Terracon",
        resumen: extraerResumenActividad(reg.body_exec),
        fecha: reg.fecha_creacion_survey || reg.created_at
      },
      cuadrilla
    };
  }

  /**
   * Registra la firma FES del trabajador (soporta PIN existente o Enrolamiento Express)
   */
  async registrarFirmaTrabajador({ token, pass_fes, ip_firma, user_agent_firma }) {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(token || "").trim());
    if (!isUuid) {
      throw new Error("Token de firma no válido");
    }

    const pinHash = normalizePinToHash(pass_fes);
    const client = await this.pool.connect();

    try {
      await client.query("BEGIN");

      const { rows } = await client.query(
        "SELECT * FROM tflw_fes_colectiva WHERE token = $1 LIMIT 1 FOR UPDATE",
        [token]
      );
      if (!rows.length) {
        throw new Error("Token de firma no válido");
      }

      const reg = rows[0];
      if (reg.used || reg.estado_fes) {
        throw new Error("Este enlace ya fue utilizado para firmar.");
      }
      if (new Date() > new Date(reg.expires_at)) {
        throw new Error("El enlace de firma ha expirado (plazo de 24 horas).");
      }

      if (reg.id_usuario) {
        const { rows: usrRows } = await client.query(
          "SELECT pass_hash_fes FROM tsec_users WHERE id_user = $1 FOR UPDATE",
          [reg.id_usuario]
        );
        const storedHash = String(usrRows[0]?.pass_hash_fes || "").trim();
        if (storedHash) {
          if (storedHash.toLowerCase() !== pinHash && storedHash !== String(pass_fes).trim()) {
            throw new Error("PIN FES incorrecto. Verifica tus 4 dígitos.");
          }
        } else if (usrRows.length) {
          // Enrolamiento express para trabajador interno que aún no tenía PIN FES
          await client.query(
            "UPDATE tsec_users SET pass_hash_fes = $1, flag_proc_enrol = false, fecha_actualizacion = NOW() WHERE id_user = $2",
            [pinHash, reg.id_usuario]
          );
        }
      }

      // Hash comprobante individual auditable DT
      const comprobantePayload = `${reg.token}|${reg.rut_participante || ""}|${reg.nombre_participante}|${pinHash}|${new Date().toISOString()}`;
      const comprobanteHash = crypto.createHash("sha256").update(comprobantePayload).digest("hex");

      const { rows: updRows } = await client.query(
        `UPDATE tflw_fes_colectiva
         SET estado_fes = true,
             fecha_fes = NOW(),
             used = true,
             pass_hash_fes = $1,
             ip_firma = $2,
             user_agent_firma = $3,
             tsa_token = $4,
             updated_at = NOW()
         WHERE token = $5
         RETURNING *;`,
        [pinHash, ip_firma || "127.0.0.1", user_agent_firma || "Navegador Móvil", `SHA256:${comprobanteHash}`, token]
      );

      await client.query("COMMIT");

      await registrarEventoCustodia({
        id_survey: null,
        id_flow: reg.id_flow,
        tipo_documento: "COLECTIVA_SST",
        tipo_evento: "FIRMA_TRABAJADOR",
        actor_id_user: reg.id_usuario || null,
        actor_rut: reg.rut_participante || null,
        actor_nombre: reg.nombre_participante,
        actor_rol: reg.cargo_empresa || "PARTICIPANTE",
        email_destino: reg.email_particular || reg.email || null,
        sha256_resultado: comprobanteHash,
        ip_origen: ip_firma || null,
        user_agent: user_agent_firma || null,
        metadata_json: { id_fes_colectiva: reg.id_fes_colectiva, ord_dt: "82/2025" },
      });

      return {
        ok: true,
        mensaje: "Firma registrada exitosamente.",
        firmante: updRows[0].nombre_participante,
        fecha_firma: updRows[0].fecha_fes,
        codigo_comprobante: comprobanteHash.slice(0, 12).toUpperCase()
      };
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  }

  /**
   * Monitor en tiempo real para el relator
   */
  async obtenerEstadoColectiva(id_survey) {
    const apiPublicUrl = getApiPublicUrl();
    const q = `
      SELECT 
        c.id_fes_colectiva,
        c.token,
        c.id_flow,
        c.id_flow_step,
        c.id_usuario,
        c.nombre_participante,
        c.rut_participante,
        c.cargo_empresa,
        c.es_externo,
        c.canal_envio,
        c.telefono,
        c.email,
        c.estado_fes,
        c.fecha_fes,
        LEFT(COALESCE(c.pass_hash_fes, ''), 12) AS hash_fes_corto,
        c.used,
        c.created_at,
        s.estado_srv,
        flOut.name_doc_interno AS pdf_final_interno
      FROM tflw_fes_colectiva c
      INNER JOIN tflw_flows f ON c.id_flow = f.id_flow
      INNER JOIN tsrv_survey s ON f.id_survey = s.id_survey
      LEFT JOIN LATERAL (
        SELECT fi.name_doc_interno
        FROM tflw_flow_steps st
        INNER JOIN tfmg_file fi ON fi.id_doc = COALESCE(st.id_doc_out, st.id_doc_in)
        WHERE st.id_flow = f.id_flow
        ORDER BY st.flow_tmpl_step_orden DESC
        LIMIT 1
      ) flOut ON true
      WHERE f.id_survey = $1
      ORDER BY c.id_fes_colectiva ASC;
    `;

    const { rows } = await this.pool.query(q, [id_survey]);
    const total = rows.length;
    const firmados = rows.filter((r) => r.estado_fes).length;
    const pendientes = total - firmados;
    const estadoSurvey = rows[0]?.estado_srv || null;
    const pdfInterno = rows[0]?.pdf_final_interno || null;

    return {
      id_survey: Number(id_survey),
      estado_srv: estadoSurvey,
      cerrado: estadoSurvey === "APROBADO",
      pdf_url: pdfInterno ? `${apiPublicUrl}/api/archivo/terracon/${pdfInterno}` : null,
      total,
      firmados,
      pendientes,
      porcentaje: total > 0 ? Math.round((firmados / total) * 100) : 0,
      participantes: rows.map((r) => ({
        ...r,
        enlace_firma: `${apiPublicUrl}/colectiva/firmar/${r.token}`
      }))
    };
  }

  /**
   * Cierre formal de la actividad colectiva por el Relator:
   * 1) Valida PIN FES del Relator
   * 2) Cierra pasos del flujo y aprueba survey
   * 3) Compila PDF A4 consolidado con Puppeteer (verSurveyPrint.vue lee matriz completa de tflw_fes_colectiva)
   * 4) Estampa Cuadro FES de Certificación del Relator + Código QR + Pie DT con pdf-lib (nuevo archivo UUID, sin mutar in-place)
   * 5) Sella con SHA-256 + TSA RFC 3161 y persiste en tfmg_file y tfes_signatures
   */
  async cerrarActividadColectiva({ id_survey, id_user_relator, pass_fes_relator, observaciones = "", ip_firma = "127.0.0.1", user_agent = "PWA Relator" }) {
    const pinHash = normalizePinToHash(pass_fes_relator);
    const client = await this.pool.connect();

    let relator = null;
    let flowId = null;
    let cierreStepId = null;

    try {
      await client.query("BEGIN");

      const { rows: relRows } = await client.query(
        `SELECT id_user, name_frst, apellido_pat, rut, COALESCE(json_data->>'cargo', 'Supervisor / Relator') AS cargo, pass_hash_fes
         FROM tsec_users WHERE id_user = $1 LIMIT 1`,
        [id_user_relator]
      );
      if (!relRows.length) {
        throw new Error("Usuario relator no encontrado.");
      }
      relator = relRows[0];

      const storedHash = String(relator.pass_hash_fes || "").trim();
      if (!storedHash) {
        throw new Error("El relator no tiene PIN FES registrado.");
      }
      if (storedHash.toLowerCase() !== pinHash && storedHash !== String(pass_fes_relator).trim()) {
        throw new Error("PIN FES del Relator incorrecto.");
      }

      const { flowId: fId } = await this._asegurarFlujoColectivo(client, id_survey, id_user_relator);
      flowId = fId;

      const { rows: countRows } = await client.query(
        "SELECT COUNT(*)::int AS total, COUNT(*) FILTER (WHERE estado_fes = true)::int AS firmados FROM tflw_fes_colectiva WHERE id_flow = $1",
        [flowId]
      );
      const { total, firmados } = countRows[0];
      if (total === 0) {
        throw new Error("Debe convocar al menos un participante antes de cerrar la actividad.");
      }
      if (firmados === 0) {
        throw new Error("Aún no hay ningún participante con firma registrada.");
      }

      // Actualizar pasos del flujo a APROBADO para que Puppeteer los refleje
      await client.query(
        `UPDATE tflw_flow_steps
         SET estado = 'APROBADO',
             id_user = CASE WHEN flag_equipo = true THEN id_user ELSE COALESCE(id_user, $1) END,
             fecha_event = NOW(),
             flow_step_obs = CASE
               WHEN flow_tmpl_step_orden = 3 THEN $2
               ELSE COALESCE(flow_step_obs, 'Actividad colectiva ejecutada en terreno')
             END
         WHERE id_flow = $3`,
        [
          id_user_relator,
          observaciones || `Cierre certificado DT por Relator (${firmados}/${total} asistentes firmados)`,
          flowId
        ]
      );

      const { rows: stpCierre } = await client.query(
        "SELECT id_flow_stp FROM tflw_flow_steps WHERE id_flow = $1 ORDER BY flow_tmpl_step_orden DESC LIMIT 1",
        [flowId]
      );
      cierreStepId = stpCierre[0].id_flow_stp;

      await client.query(
        "UPDATE tflw_flows SET fecha_inicio = COALESCE(fecha_inicio, NOW()), fecha_cierre = NOW() WHERE id_flow = $1",
        [flowId]
      );
      const nombreRelatorTx = `${relator.name_frst || ""} ${relator.apellido_pat || ""}`.trim();
      const codigoPre = uuidv4().replace(/-/g, "").slice(0, 10).toUpperCase();
      const approvalEntry = [{
        orden: 3,
        id_user: Number(id_user_relator),
        rol: "Supervisor",
        nombre: nombreRelatorTx,
        rut: relator.rut || "-",
        fecha: new Date().toLocaleString("es-CL", { timeZone: "America/Santiago" }),
        metodo_autenticacion: "PIN FES + TSA DT",
        codigo: codigoPre,
        aprueba_rechaza: "APRUEBA",
        observaciones: observaciones || `Cierre certificado DT por Relator (${firmados}/${total} asistentes firmados)`
      }];

      await client.query(
        `UPDATE tsrv_survey
         SET estado_srv = 'APROBADO',
             approval_exec = $2::jsonb,
             fecha_real_ini = COALESCE(fecha_real_ini, NOW()),
             fecha_ejec_fin = COALESCE(fecha_ejec_fin, NOW()),
             fecha_verif_fin = NOW()
         WHERE id_survey = $1`,
        [id_survey, JSON.stringify(approvalEntry)]
      );

      await client.query("COMMIT");
    } catch (err) {
      await client.query("ROLLBACK");
      client.release();
      throw err;
    }
    client.release();

    // Fase documental fuera de la transacción SQL para que Puppeteer lea los datos recién confirmados
    const basePdfPath = await generarPDF(id_survey);
    const folder = path.dirname(basePdfPath);
    const baseUuidName = `${uuidv4()}.pdf`;
    const baseUuidPath = path.join(folder, baseUuidName);
    fs.renameSync(basePdfPath, baseUuidPath);

    const idDocIn = await archivoModel.guardarArchivoDesdeRutaTransaccional({
      tipo_doc: "DOCUMENTO",
      mimetype: "application/pdf",
      name_doc_orig: path.basename(basePdfPath),
      name_doc_interno: baseUuidName,
      path_doc: baseUuidPath,
      id_user: id_user_relator,
      estado: "CREADO"
    });

    // Estampar Cuadro FES del Relator + QR + Footer en un NUEVO archivo id_doc_out (Inmutabilidad id_doc_in -> id_doc_out)
    const finalUuid = uuidv4();
    const finalFileName = `${finalUuid}.pdf`;
    const finalPdfPath = path.join(folder, finalFileName);
    const codigoDisplay = finalUuid.replace(/-/g, "").slice(0, 10).toUpperCase();
    const apiPublicUrl = getApiPublicUrl();

    const pdfDoc = await PDFDocument.load(fs.readFileSync(baseUuidPath));
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    const qrDataUrl = await QRCode.toDataURL(`${getBaseWebUrl()}/verificar/${codigoDisplay}`);
    const qrImage = await pdfDoc.embedPng(Buffer.from(qrDataUrl.split(",")[1], "base64"));

    // Agregar página final limpia de Certificación de Cierre Colectivo DT
    const certPage = pdfDoc.addPage([595, 842]);
    certPage.drawRectangle({ x: 40, y: 745, width: 515, height: 48, color: rgb(0.08, 0.11, 0.18) });
    certPage.drawText(sanitizePdfText("CERTIFICACION DE CIERRE - FIRMA COLECTIVA ELECTRONICA (LEY 19.799 / DT)"), {
      x: 54, y: 772, size: 10.5, font: fontBold, color: rgb(0.96, 0.62, 0.04)
    });
    certPage.drawText(sanitizePdfText(`Protocolo / Survey N° ${id_survey}  |  Código Verificación: ${codigoDisplay}`), {
      x: 54, y: 756, size: 8.5, font, color: rgb(1, 1, 1)
    });

    certPage.drawRectangle({
      x: 40, y: 585, width: 515, height: 140,
      borderColor: rgb(0.15, 0.23, 0.35), borderWidth: 1.2, color: rgb(0.98, 0.99, 1)
    });
    certPage.drawImage(qrImage, { x: 52, y: 605, width: 100, height: 100 });

    const nombreRelator = `${relator.name_frst || ""} ${relator.apellido_pat || ""}`.trim();
    const lines = [
      `Relator / Responsable: ${nombreRelator}`,
      `RUT Firmante: ${relator.rut || "No registrado"}`,
      `Cargo: ${relator.cargo || "Supervisor"}`,
      `Fecha y Hora Cierre: ${new Date().toLocaleString("es-CL", { timeZone: "America/Santiago" })}`,
      `Autenticación: PIN FES SHA-256 + Sello de Tiempo TSA RFC 3161`,
      `Estado: APRUEBA Y CERTIFICA NOMINA DE ASISTENCIA [OK]`,
      `Observación: ${(observaciones || "Certificación conforme a D.S. N° 44 y Ley 19.799").slice(0, 70)}`,
      `UUID Documento: ${finalUuid}`
    ];
    let yTxt = 706;
    lines.forEach((ln, idx) => {
      certPage.drawText(sanitizePdfText(ln), {
        x: 166,
        y: yTxt,
        size: idx === 0 ? 9.5 : 8.5,
        font: idx === 0 || idx === 5 ? fontBold : font,
        color: rgb(0.07, 0.09, 0.15)
      });
      yTxt -= 14;
    });

    // Barra de pie de validación
    certPage.drawRectangle({ x: 0, y: 0, width: 595, height: 34, color: rgb(0.16, 0.24, 0.40) });
    certPage.drawText(sanitizePdfText(`Documento laboral electrónico firmado en Plataforma Terracon - Verificación: ${VALIDATION_URL} | Código: ${codigoDisplay}`), {
      x: 30, y: 13, size: 7.8, font, color: rgb(1, 1, 1)
    });

    fs.writeFileSync(finalPdfPath, await pdfDoc.save());
    const hash_pdf = crypto.createHash("sha256").update(fs.readFileSync(finalPdfPath)).digest("hex");

    let tsa_token = null;
    try {
      tsa_token = await obtenerSelloTiempo(finalPdfPath);
    } catch (tsaErr) {
      console.warn("⚠️ TSA warning en cierre colectivo:", tsaErr.message);
    }

    const idDocOut = await archivoModel.guardarArchivoDesdeRutaTransaccional({
      tipo_doc: "PDF",
      mimetype: "application/pdf",
      name_doc_orig: baseUuidName,
      name_doc_interno: finalFileName,
      path_doc: finalPdfPath,
      id_user: id_user_relator,
      estado: "CREADO"
    });

    const { rows: fesIns } = await this.pool.query(
      `INSERT INTO tfes_signatures (
         id_flow_stp, id_flow, id_user, id_doc, hash_pdf, codigo_validacion,
         observaciones, aprueba_rechaza, ip_firma, user_agent, metodo_autenticacion, tsa_token
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,'APRUEBA',$8,$9,'PIN_FES_COLECTIVA_DT',$10)
       RETURNING id_fes`,
      [
        cierreStepId,
        flowId,
        id_user_relator,
        idDocOut,
        hash_pdf,
        finalUuid,
        observaciones || "Cierre de Actividad Colectiva DT",
        ip_firma,
        user_agent,
        tsa_token
      ]
    );

    await this.pool.query(
      `UPDATE tflw_flow_steps
       SET id_doc_in = COALESCE(id_doc_in, $1),
           id_doc_out = $2,
           id_fes = CASE WHEN id_flow_stp = $3 THEN $4 ELSE id_fes END
       WHERE id_flow = $5`,
      [idDocIn, idDocOut, cierreStepId, fesIns[0].id_fes, flowId]
    );

    await registrarEventoCustodia({
      id_doc: idDocOut,
      id_doc_anterior: idDocIn,
      id_survey: Number(id_survey),
      id_flow: flowId,
      tipo_documento: "COLECTIVA_SST",
      tipo_evento: "FIRMA_RELATOR",
      actor_id_user: Number(id_user_relator),
      actor_rut: relator.rut || null,
      actor_nombre: nombreRelator,
      actor_rol: relator.cargo || "RELATOR",
      sha256_resultado: hash_pdf,
      ip_origen: ip_firma,
      user_agent,
      metadata_json: { codigo_display: codigoDisplay, id_fes: fesIns[0].id_fes },
    });

    // Despacho automático de copia PDF final a email_particular de cada participante firmado (Ord. DT 428/2026)
    try {
      const { rows: firmadosRows } = await this.pool.query(
        `SELECT id_usuario, nombre_participante, rut_participante, email, email_particular
         FROM tflw_fes_colectiva
         WHERE id_flow = $1 AND estado_fes = true`,
        [flowId]
      );
      for (const fm of firmadosRows) {
        await despacharCopiaLegalTrabajador({
          id_user: fm.id_usuario || null,
          email_override_externo: fm.email_particular || fm.email || null,
          rut_externo: fm.rut_participante,
          nombre_externo: fm.nombre_participante,
          id_survey: Number(id_survey),
          id_doc: idDocOut,
          id_flow: flowId,
          tipo_documento: "COLECTIVA_SST",
          nombre_documento: `Acta Actividad Colectiva SST (Survey #${id_survey})`,
          codigo_verificacion: codigoDisplay,
          evento: "COLECTIVA_CERRADA_COPIA_DT428",
        });
      }
    } catch (mailBatchErr) {
      console.warn("⚠️ Error en despacho copia colectiva DT428:", mailBatchErr.message);
    }

    return {
      ok: true,
      id_survey: Number(id_survey),
      id_flow: flowId,
      id_doc_in: idDocIn,
      id_doc_out: idDocOut,
      id_fes: fesIns[0].id_fes,
      hash_pdf,
      tiene_tsa: Boolean(tsa_token),
      relator: nombreRelator,
      pdf_url: `${apiPublicUrl}/api/archivo/terracon/${finalFileName}`,
      mensaje: "Actividad colectiva cerrada, firmada y sellada con PDF oficial DT."
    };
  }
}

module.exports = ColectivaModel;
