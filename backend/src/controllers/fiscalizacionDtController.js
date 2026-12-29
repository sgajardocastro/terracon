const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { PDFDocument, rgb, StandardFonts } = require('pdf-lib');
const QRCode = require('qrcode');

const pool = require('../config/postgresPool');
const jwtConfig = require('../config/jwtConfig');
const { buildZipBuffer } = require('../utils/miniZipBuilder');
const { obtenerSelloTiempo } = require('../services/tsaService');
const {
  asegurarHashTfmgFile,
  registrarEventoCustodia,
  guardarTrazoCanvasPng,
  LEAN_DOCS_BASE_DIR,
} = require('../services/trazabilidadCustodiaService');

function normRut(rut) {
  return String(rut || '').replace(/[^0-9Kk]/g, '').toUpperCase();
}

function sanitizePdfText(str) {
  return String(str || '')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, '')
    .trim();
}

function getBaseWebUrl() {
  return (process.env.BASE_URL || 'https://servidor.leanglobal.cl/lg-terracon-dev').replace(/\/$/, '');
}

async function queryExpedientesDt(filtros = {}) {
  const params = [];
  const wheres = ['f.id_doc IS NOT NULL'];

  if (filtros.id_proyecto && Number(filtros.id_proyecto) > 0) {
    params.push(Number(filtros.id_proyecto));
    wheres.push(`s.id_proyecto = $${params.length}`);
  }
  if (filtros.rut_trabajador && normRut(filtros.rut_trabajador)) {
    params.push(`%${normRut(filtros.rut_trabajador)}%`);
    wheres.push(`UPPER(REGEXP_REPLACE(COALESCE(u.rut, ''), '[^0-9Kk]', '', 'g')) LIKE $${params.length}`);
  }
  if (filtros.fecha_desde) {
    params.push(String(filtros.fecha_desde).slice(0, 10));
    wheres.push(`COALESCE(fs.fecha_firma, s.fecha_verif_fin, s.created)::date >= $${params.length}::date`);
  }
  if (filtros.fecha_hasta) {
    params.push(String(filtros.fecha_hasta).slice(0, 10));
    wheres.push(`COALESCE(fs.fecha_firma, s.fecha_verif_fin, s.created)::date <= $${params.length}::date`);
  }

  const sql = `
    WITH base AS (
      SELECT DISTINCT ON (s.id_survey)
        s.id_survey,
        s.id_template,
        s.id_flow,
        s.id_flow_tmpl,
        s.id_proyecto,
        s.estado_srv,
        t.name_template_srv,
        t.codi_template_srv,
        COALESCE(p.nombre_proyecto, 'Administración Central') AS nombre_proyecto,
        COALESCE(TRIM(CONCAT_WS(' ', u.name_frst, u.apellido_pat)), 'Sin titular') AS trabajador_nombre,
        COALESCE(u.rut, 'S/R') AS trabajador_rut,
        COALESCE(NULLIF(TRIM(u.email_particular), ''), NULLIF(TRIM(u.email_alternativo), ''), '') AS email_particular,
        CASE
          WHEN s.id_template = 1 THEN 'CONSENTIMIENTO'
          WHEN s.id_flow_tmpl = 21 AND s.id_template = 109 THEN 'EPP'
          WHEN s.id_flow_tmpl = 21 THEN 'IRL_DS44'
          WHEN s.id_flow_tmpl = 2 THEN 'CHARLA_AST_COLECTIVA'
          ELSE 'INSPECCION_SST'
        END AS categoria,
        COALESCE(
          (SELECT st.id_doc_out FROM tflw_flow_steps st WHERE st.id_flow = s.id_flow AND st.id_doc_out IS NOT NULL ORDER BY st.flow_tmpl_step_orden DESC LIMIT 1),
          (SELECT st.id_doc_in FROM tflw_flow_steps st WHERE st.id_flow = s.id_flow AND st.id_doc_in IS NOT NULL ORDER BY st.flow_tmpl_step_orden DESC LIMIT 1),
          fs.id_doc
        ) AS id_doc,
        fs.codigo_validacion::text AS codigo_validacion,
        COALESCE(fs.fecha_firma, s.fecha_verif_fin, s.created) AS fecha_documento,
        (SELECT COUNT(*)::int FROM tfes_signatures fsx WHERE fsx.id_flow = s.id_flow) AS total_firmas_fes,
        (SELECT COUNT(*)::int FROM tflw_fes_colectiva fc WHERE fc.id_flow = s.id_flow AND fc.estado_fes = true) AS total_firmas_colectiva
      FROM tsrv_survey s
      INNER JOIN tsrv_templates t ON t.id_template = s.id_template
      LEFT JOIN tsrv_tipo_template tt ON tt.id_tipo_srv = t.id_tipo_srv
      LEFT JOIN tpry_proyecto p ON p.id_proyecto = s.id_proyecto
      LEFT JOIN tsec_users u ON u.id_user = s.id_user
      LEFT JOIN LATERAL (
        SELECT fs0.id_doc, fs0.codigo_validacion, fs0.fecha_firma
        FROM tfes_signatures fs0
        WHERE fs0.id_flow = s.id_flow
        ORDER BY fs0.id_fes DESC
        LIMIT 1
      ) fs ON true
      WHERE (s.id_template = 1 OR s.id_flow_tmpl IN (2, 21) OR tt.id_area = 2)
        AND s.estado_srv IN ('APROBADO', 'CERRADA', 'Cerrado', 'VERIFICACION')
      ORDER BY s.id_survey DESC
    )
    SELECT
      b.*,
      f.name_doc_orig,
      f.sha256_hash,
      f.size_bytes,
      (SELECT nl.estado_envio FROM tnot_notification_log nl WHERE nl.id_doc = b.id_doc ORDER BY nl.id_not_log DESC LIMIT 1) AS estado_envio_email,
      (SELECT r.id_doc_acta_pdf FROM tsec_fiscalizacion_dt_ratificaciones r WHERE r.id_doc_auditado = b.id_doc ORDER BY r.id_ratificacion DESC LIMIT 1) AS id_doc_acta_ratificacion,
      (SELECT r.codigo_ratificacion FROM tsec_fiscalizacion_dt_ratificaciones r WHERE r.id_doc_auditado = b.id_doc ORDER BY r.id_ratificacion DESC LIMIT 1) AS codigo_ratificacion
    FROM base b
    INNER JOIN tfmg_file f ON f.id_doc = b.id_doc
    LEFT JOIN tsrv_survey s ON s.id_survey = b.id_survey
    LEFT JOIN tsec_users u ON u.id_user = s.id_user
    LEFT JOIN LATERAL (
      SELECT fs0.fecha_firma FROM tfes_signatures fs0 WHERE fs0.id_flow = s.id_flow ORDER BY fs0.id_fes DESC LIMIT 1
    ) fs ON true
    WHERE ${wheres.join(' AND ')}
    ORDER BY b.fecha_documento DESC
    LIMIT 200;
  `;

  const { rows } = await pool.query(sql, params);
  let filtrados = rows;
  if (filtros.categoria && filtros.categoria !== 'TODOS') {
    filtrados = filtrados.filter((r) => r.categoria === filtros.categoria);
  }
  if (filtros.q) {
    const q = String(filtros.q).trim().toLowerCase();
    filtrados = filtrados.filter((r) =>
      [r.name_template_srv, r.codi_template_srv, r.trabajador_nombre, r.trabajador_rut, r.nombre_proyecto, String(r.id_survey)]
        .some((v) => String(v || '').toLowerCase().includes(q))
    );
  }
  return filtrados;
}

module.exports = {
  // POST /api/fiscalizacion-dt/acceso
  accesoFiscalizador: async (req, res) => {
    try {
      const {
        rut_empleador,
        codigo_fiscalizacion,
        rut_fiscalizador,
        nombre_fiscalizador,
        email_fiscalizador = '',
        unidad_dt,
        numero_cometido,
        origen_acceso,
      } = req.body || {};

      if (!rut_empleador || !codigo_fiscalizacion || !rut_fiscalizador || !nombre_fiscalizador || !unidad_dt || !numero_cometido || !origen_acceso) {
        return res.status(400).json({
          ok: false,
          error: 'Debes completar todos los campos obligatorios de acreditación DT (RUT empleador, código, RUT/nombre fiscalizador, unidad DT, N° cometido y origen de acceso).',
        });
      }

      if (!['REMOTO_INTERNET_DT', 'LUGAR_DE_TRABAJO'].includes(origen_acceso)) {
        return res.status(400).json({ ok: false, error: 'Origen de acceso inválido.' });
      }

      const rutEmpNorm = normRut(rut_empleador);
      const codeHash = crypto.createHash('sha256').update(String(codigo_fiscalizacion).trim()).digest('hex');

      const { rows: cfgRows } = await pool.query(
        `SELECT id_empresa, rut_empleador_norm, codigo_acceso_hash
         FROM tsec_fiscalizacion_dt_config
         WHERE activo = true AND rut_empleador_norm = $1
         LIMIT 1`,
        [rutEmpNorm]
      );

      if (!cfgRows.length || cfgRows[0].codigo_acceso_hash.toLowerCase() !== codeHash.toLowerCase()) {
        return res.status(401).json({
          ok: false,
          error: 'RUT del empleador o código de seguridad de fiscalización inválido.',
        });
      }

      const { rows: sesRows } = await pool.query(
        `INSERT INTO tsec_fiscalizacion_dt_sesiones (
          id_empresa, rut_empleador, rut_fiscalizador, nombre_fiscalizador,
          email_fiscalizador, unidad_dt, numero_cometido, origen_acceso,
          ip_origen, user_agent
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
        RETURNING id_sesion_dt, session_uuid, id_empresa, rut_empleador, rut_fiscalizador,
                  nombre_fiscalizador, unidad_dt, numero_cometido, origen_acceso, expires_at`,
        [
          cfgRows[0].id_empresa,
          rutEmpNorm,
          String(rut_fiscalizador).trim(),
          String(nombre_fiscalizador).trim(),
          email_fiscalizador ? String(email_fiscalizador).trim() : null,
          String(unidad_dt).trim(),
          String(numero_cometido).trim(),
          origen_acceso,
          req.ip || null,
          req.headers['user-agent'] || null,
        ]
      );

      const sesion = sesRows[0];
      const token = jwt.sign(
        {
          scope: 'FISCALIZADOR_DT',
          id_sesion_dt: sesion.id_sesion_dt,
          session_uuid: sesion.session_uuid,
          rut_fiscalizador: sesion.rut_fiscalizador,
          nombre_fiscalizador: sesion.nombre_fiscalizador,
          unidad_dt: sesion.unidad_dt,
          numero_cometido: sesion.numero_cometido,
          origen_acceso: sesion.origen_acceso,
        },
        jwtConfig.jwtSecret,
        { expiresIn: '8h' }
      );

      await registrarEventoCustodia({
        tipo_documento: 'FISCALIZACION_DT',
        tipo_evento: 'INGRESO_FISCALIZADOR_DT',
        actor_rut: sesion.rut_fiscalizador,
        actor_nombre: sesion.nombre_fiscalizador,
        actor_rol: 'FISCALIZADOR_DT',
        ip_origen: req.ip || null,
        user_agent: req.headers['user-agent'] || null,
        metadata_json: {
          unidad_dt: sesion.unidad_dt,
          numero_cometido: sesion.numero_cometido,
          origen_acceso: sesion.origen_acceso,
          rut_empleador: rutEmpNorm,
        },
      });

      return res.status(200).json({ ok: true, token, sesion });
    } catch (err) {
      console.error('Error en accesoFiscalizador:', err);
      return res.status(500).json({ ok: false, error: err.message });
    }
  },

  // GET /api/fiscalizacion-dt/expedientes
  listarExpedientes: async (req, res) => {
    try {
      const [expedientes, pryRes] = await Promise.all([
        queryExpedientesDt(req.query || {}),
        pool.query('SELECT id_proyecto, nombre_proyecto FROM tpry_proyecto WHERE id_proyecto > 0 ORDER BY nombre_proyecto ASC'),
      ]);

      return res.status(200).json({
        ok: true,
        sesion: req.fiscalizador,
        proyectos: pryRes.rows,
        total: expedientes.length,
        expedientes: expedientes.map((e) => ({
          ...e,
          total_firmas: (e.total_firmas_fes || 0) + (e.total_firmas_colectiva || 0),
          ratificado_dt: Boolean(e.id_doc_acta_ratificacion),
        })),
      });
    } catch (err) {
      console.error('Error en listarExpedientes DT:', err);
      return res.status(500).json({ ok: false, error: err.message });
    }
  },

  // GET /api/fiscalizacion-dt/archivo/:id_doc
  verArchivoDt: async (req, res) => {
    try {
      const idDoc = Number(req.params.id_doc);
      if (!Number.isFinite(idDoc) || idDoc <= 0) {
        return res.status(400).json({ ok: false, error: 'id_doc inválido.' });
      }
      const meta = await asegurarHashTfmgFile(idDoc);
      if (!meta || !meta.fullPath) {
        return res.status(404).json({ ok: false, error: 'Archivo físico no encontrado.' });
      }

      await registrarEventoCustodia({
        id_doc: idDoc,
        tipo_documento: 'FISCALIZACION_DT',
        tipo_evento: 'CONSULTA_FISCALIZADOR_DT',
        actor_rut: req.fiscalizador.rut_fiscalizador,
        actor_nombre: req.fiscalizador.nombre_fiscalizador,
        actor_rol: 'FISCALIZADOR_DT',
        sha256_resultado: meta.sha256_disco,
        ip_origen: req.ip || null,
        user_agent: req.headers['user-agent'] || null,
        metadata_json: {
          unidad_dt: req.fiscalizador.unidad_dt,
          numero_cometido: req.fiscalizador.numero_cometido,
          origen_acceso: req.fiscalizador.origen_acceso,
        },
      });

      res.setHeader('Content-Type', meta.mimetype || 'application/pdf');
      res.setHeader('Content-Disposition', `inline; filename="${meta.name_doc_orig || `doc_${idDoc}.pdf`}"`);
      res.setHeader('X-Content-SHA256', meta.sha256_disco || '');
      return res.sendFile(meta.fullPath);
    } catch (err) {
      console.error('Error en verArchivoDt:', err);
      return res.status(500).json({ ok: false, error: err.message });
    }
  },

  // GET /api/fiscalizacion-dt/trazabilidad/:id_doc
  trazabilidadDt: async (req, res) => {
    try {
      const idDoc = Number(req.params.id_doc);
      if (!Number.isFinite(idDoc) || idDoc <= 0) {
        return res.status(400).json({ ok: false, error: 'id_doc inválido.' });
      }
      const meta = await asegurarHashTfmgFile(idDoc);
      if (!meta) {
        return res.status(404).json({ ok: false, error: 'Documento no encontrado.' });
      }

      const [evRes, logRes, ratRes] = await Promise.all([
        pool.query(
          `SELECT id_evento, tipo_documento, tipo_evento, actor_nombre, actor_rut, actor_rol,
                  email_destino, sha256_resultado, ip_origen, metadata_json, created_at
           FROM tdoc_trazabilidad_eventos
           WHERE id_doc = $1
           ORDER BY created_at ASC, id_evento ASC`,
          [idDoc]
        ),
        pool.query(
          `SELECT id_not_log, evento, email_destino, es_email_particular, email_transporte_real,
                  override_dev_aplicado, provider_msg_id, estado_envio, created_at
           FROM tnot_notification_log
           WHERE id_doc = $1
           ORDER BY created_at DESC`,
          [idDoc]
        ),
        pool.query(
          `SELECT r.*, s.nombre_fiscalizador, s.rut_fiscalizador, s.unidad_dt, s.numero_cometido
           FROM tsec_fiscalizacion_dt_ratificaciones r
           INNER JOIN tsec_fiscalizacion_dt_sesiones s ON s.id_sesion_dt = r.id_sesion_dt
           WHERE r.id_doc_auditado = $1
           ORDER BY r.created_at DESC`,
          [idDoc]
        ),
      ]);

      return res.status(200).json({
        ok: true,
        id_doc: idDoc,
        integridad: {
          existe_en_disco: Boolean(meta.existe_en_disco),
          integro: Boolean(meta.integro),
          sha256_registrado: meta.sha256_hash,
          sha256_disco: meta.sha256_disco,
          size_bytes: meta.size_bytes_disco || meta.size_bytes,
        },
        eventos: evRes.rows,
        notificaciones_smtp: logRes.rows,
        ratificaciones: ratRes.rows,
      });
    } catch (err) {
      console.error('Error en trazabilidadDt:', err);
      return res.status(500).json({ ok: false, error: err.message });
    }
  },

  // POST /api/fiscalizacion-dt/dossier-zip
  descargarDossierZip: async (req, res) => {
    try {
      const requestedIds = Array.isArray((req.body && req.body.ids_doc))
        ? req.body.ids_doc.map((x) => Number(x)).filter((n) => Number.isFinite(n) && n > 0)
        : [];

      let docs = [];
      if (requestedIds.length) {
        const exp = await queryExpedientesDt({});
        docs = exp.filter((e) => requestedIds.includes(Number(e.id_doc))).slice(0, 50);
      } else {
        docs = (await queryExpedientesDt((req.body && req.body.filtros) || {})).slice(0, 30);
      }

      if (!docs.length) {
        return res.status(400).json({ ok: false, error: 'No hay documentos válidos para empaquetar en el Dossier DT.' });
      }

      const folderMap = {
        CONSENTIMIENTO: '01_Consentimientos_DT428',
        IRL_DS44: '02_IRL_DS44',
        EPP: '03_Entrega_EPP',
        CHARLA_AST_COLECTIVA: '04_Charlas_y_AST',
        INSPECCION_SST: '05_Inspecciones_SST',
      };

      const zipEntries = [];
      const manifestLines = [
        '========================================================================',
        'MANIFIESTO DE INTEGRIDAD CRIPTOGRÁFICA - DOSSIER FISCALIZACIÓN DT',
        'EMPLEADOR: Terracon Proyectos de Ingeniería SpA (RUT 76.921.766-5)',
        'MARCO NORMATIVO: Ley N° 19.799 | Ord. DT N° 428/2026 | D.S. N° 44',
        `FISCALIZADOR: ${req.fiscalizador.nombre_fiscalizador} (RUT ${req.fiscalizador.rut_fiscalizador})`,
        `UNIDAD DT: ${req.fiscalizador.unidad_dt} | N° COMETIDO: ${req.fiscalizador.numero_cometido}`,
        `ORIGEN ACCESO: ${req.fiscalizador.origen_acceso}`,
        `FECHA EMISIÓN DOSSIER: ${new Date().toISOString()}`,
        '========================================================================',
        '',
      ];

      for (const d of docs) {
        const meta = await asegurarHashTfmgFile(d.id_doc);
        if (!meta || !meta.fullPath) continue;
        const buf = fs.readFileSync(meta.fullPath);
        const folder = folderMap[d.categoria] || '06_Otros';
        const safeName = `${d.categoria}_S${d.id_survey}_D${d.id_doc}.pdf`;
        zipEntries.push({ path: `${folder}/${safeName}`, content: buf });
        manifestLines.push(
          `[${folder}/${safeName}] | Survey #${d.id_survey} | Trabajador: ${d.trabajador_nombre} (${d.trabajador_rut}) | SHA-256: ${meta.sha256_disco} | Bytes: ${buf.length} | Integro: ${meta.integro ? 'SI' : 'NO'}`
        );
      }

      if (!zipEntries.length) {
        return res.status(404).json({ ok: false, error: 'Ninguno de los documentos seleccionados tiene binario accesible en disco.' });
      }

      zipEntries.unshift({
        path: '00_MANIFIESTO_INTEGRIDAD_SHA256_DT.txt',
        content: Buffer.from(manifestLines.join('\r\n'), 'utf8'),
      });

      const zipBuf = buildZipBuffer(zipEntries);

      await registrarEventoCustodia({
        id_doc: docs[0].id_doc,
        tipo_documento: 'FISCALIZACION_DT',
        tipo_evento: 'DESCARGA_DOSSIER_DT',
        actor_rut: req.fiscalizador.rut_fiscalizador,
        actor_nombre: req.fiscalizador.nombre_fiscalizador,
        actor_rol: 'FISCALIZADOR_DT',
        sha256_resultado: crypto.createHash('sha256').update(zipBuf).digest('hex'),
        ip_origen: req.ip || null,
        user_agent: req.headers['user-agent'] || null,
        metadata_json: {
          cantidad_archivos: zipEntries.length - 1,
          numero_cometido: req.fiscalizador.numero_cometido,
          ids_doc: docs.map((x) => x.id_doc),
        },
      });

      const zipName = `Dossier_DT_Terracon_${req.fiscalizador.numero_cometido.replace(/[^A-Za-z0-9_-]/g, '_')}.zip`;
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', `attachment; filename="${zipName}"`);
      return res.status(200).send(zipBuf);
    } catch (err) {
      console.error('Error en descargarDossierZip:', err);
      return res.status(500).json({ ok: false, error: err.message });
    }
  },

  // POST /api/fiscalizacion-dt/ratificar (Letra e Ord. DT N° 428/2026)
  ratificarDocumentoDt: async (req, res) => {
    try {
      const {
        id_doc_auditado,
        id_survey = null,
        resultado_fiscalizacion = 'RATIFICADO_CONFORME',
        glosa_conformidad,
        trazo_png_base64,
        codigo_confirmacion,
      } = req.body || {};

      if (!id_doc_auditado || !glosa_conformidad || !String(glosa_conformidad).trim()) {
        return res.status(400).json({ ok: false, error: 'Debes indicar el documento auditado y la glosa de ratificación.' });
      }
      if (!['RATIFICADO_CONFORME', 'RATIFICADO_CON_ALCANCE'].includes(resultado_fiscalizacion)) {
        return res.status(400).json({ ok: false, error: 'Resultado de fiscalización inválido.' });
      }
      if (!trazo_png_base64) {
        return res.status(400).json({ ok: false, error: 'Debes registrar tu firma manuscrita en pantalla para ratificar (Letra e Ord. DT 428).' });
      }

      // Validar código de confirmación (código de fiscalización vigente)
      if (codigo_confirmacion) {
        const confHash = crypto.createHash('sha256').update(String(codigo_confirmacion).trim()).digest('hex');
        const { rows: cfg } = await pool.query(
          'SELECT codigo_acceso_hash FROM tsec_fiscalizacion_dt_config WHERE id_empresa = $1 AND activo = true LIMIT 1',
          [req.fiscalizador.id_empresa || 2]
        );
        if (cfg.length && cfg[0].codigo_acceso_hash.toLowerCase() !== confHash.toLowerCase()) {
          return res.status(401).json({ ok: false, error: 'Código de confirmación de fiscalización incorrecto.' });
        }
      }

      const metaAuditado = await asegurarHashTfmgFile(Number(id_doc_auditado));
      if (!metaAuditado || !metaAuditado.existe_en_disco) {
        return res.status(404).json({ ok: false, error: 'El documento auditado no existe en disco.' });
      }

      // 1) Guardar trazo táctil del fiscalizador en tfmg_file (cero Base64 en BD)
      const trazoInfo = await guardarTrazoCanvasPng({
        dataUrlPng: trazo_png_base64,
        id_user: null,
        prefijo: 'dt_inspector',
      });

      // 2) Generar Acta Oficial PDF A4 de Ratificación Electrónica DT (Letra e)
      const codigoRat = `DT-${uuidv4().replace(/-/g, '').slice(0, 10).toUpperCase()}`;
      const actaFileName = `${uuidv4()}.pdf`;
      const actaFolder = path.join(LEAN_DOCS_BASE_DIR, 'terracon');
      fs.mkdirSync(actaFolder, { recursive: true });
      const actaPath = path.join(actaFolder, actaFileName);

      const pdfDoc = await PDFDocument.create();
      const page = pdfDoc.addPage([595, 842]);
      const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
      const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
      const pngImg = await pdfDoc.embedPng(trazoInfo.buffer);

      const verifyUrl = `${getBaseWebUrl()}/verificar/${codigoRat}`;
      const qrDataUrl = await QRCode.toDataURL(verifyUrl);
      const qrImg = await pdfDoc.embedPng(Buffer.from(qrDataUrl.split(',')[1], 'base64'));

      // Encabezado oficial
      page.drawRectangle({ x: 0, y: 742, width: 595, height: 100, color: rgb(0.0, 0.23, 0.59) });
      page.drawText(sanitizePdfText('ACTA OFICIAL DE RATIFICACION ELECTRONICA - DIRECCION DEL TRABAJO'), {
        x: 38, y: 800, size: 12.5, font: fontBold, color: rgb(1, 1, 1),
      });
      page.drawText(sanitizePdfText('Ordinario DT N° 428/2026 (Letra e)  |  Ley N° 19.799 sobre Documentos Electrónicos'), {
        x: 38, y: 780, size: 9, font, color: rgb(0.86, 0.92, 1),
      });
      page.drawText(sanitizePdfText(`Código de Ratificación: ${codigoRat}   |   Estado: ${resultado_fiscalizacion}`), {
        x: 38, y: 760, size: 9, font: fontBold, color: rgb(1, 0.87, 0.45),
      });

      let y = 706;
      const drawRow = (lbl, val) => {
        page.drawText(sanitizePdfText(lbl), { x: 42, y, size: 8.8, font: fontBold, color: rgb(0.2, 0.25, 0.33) });
        page.drawText(sanitizePdfText(String(val || '—').slice(0, 74)), { x: 200, y, size: 8.8, font, color: rgb(0.06, 0.09, 0.16) });
        y -= 19;
      };

      page.drawText(sanitizePdfText('1. IDENTIFICACION DEL EMPLEADOR Y DEL ACTO DE FISCALIZACION'), {
        x: 42, y, size: 10, font: fontBold, color: rgb(0.0, 0.23, 0.59),
      });
      y -= 20;
      drawRow('Empleador:', 'Terracon Proyectos de Ingeniería SpA (RUT 76.921.766-5)');
      drawRow('Inspector(a) DT:', req.fiscalizador.nombre_fiscalizador);
      drawRow('RUT Inspector(a):', req.fiscalizador.rut_fiscalizador);
      drawRow('Unidad / Inspección DT:', req.fiscalizador.unidad_dt);
      drawRow('N° Cometido / Orden:', req.fiscalizador.numero_cometido);
      drawRow('Origen del Acceso:', req.fiscalizador.origen_acceso);
      drawRow('Fecha / Hora UTC:', new Date().toISOString());

      y -= 14;
      page.drawText(sanitizePdfText('2. DOCUMENTO ELECTRONICO FISCALIZADO E INTEGRIDAD CRIPTOGRAFICA'), {
        x: 42, y, size: 10, font: fontBold, color: rgb(0.0, 0.23, 0.59),
      });
      y -= 20;
      drawRow('ID Documento (tfmg_file):', `#${metaAuditado.id_doc} (${metaAuditado.name_doc_orig || 'PDF'})`);
      drawRow('ID Survey Asociado:', id_survey ? `#${id_survey}` : 'N/A');
      drawRow('SHA-256 Registrado:', (metaAuditado.sha256_hash || '').slice(0, 40) + '...');
      drawRow('SHA-256 Disco En Vivo:', (metaAuditado.sha256_disco || '').slice(0, 40) + '...');
      drawRow('Integridad Binaria:', metaAuditado.integro ? 'VERIFICADA INTEGRA [OK]' : 'DISCREPANCIA [ALERTA]');

      y -= 14;
      page.drawText(sanitizePdfText('3. GLOSA DE RATIFICACION DEL FISCALIZADOR'), {
        x: 42, y, size: 10, font: fontBold, color: rgb(0.0, 0.23, 0.59),
      });
      y -= 16;
      page.drawRectangle({
        x: 42, y: y - 78, width: 511, height: 84,
        borderColor: rgb(0.75, 0.80, 0.88), borderWidth: 1, color: rgb(0.97, 0.98, 1),
      });
      page.drawText(sanitizePdfText(String(glosa_conformidad).slice(0, 320)), {
        x: 52, y: y - 16, size: 9, font, color: rgb(0.08, 0.11, 0.18), maxWidth: 490, lineHeight: 13,
      });

      // Cuadro de firma manuscrita + QR
      page.drawRectangle({
        x: 42, y: 120, width: 511, height: 155,
        borderColor: rgb(0.0, 0.23, 0.59), borderWidth: 1.2, color: rgb(1, 1, 1),
      });
      page.drawImage(qrImg, { x: 56, y: 145, width: 100, height: 100 });
      page.drawImage(pngImg, { x: 210, y: 168, width: 220, height: 80 });
      page.drawLine({ start: { x: 205, y: 162 }, end: { x: 520, y: 162 }, thickness: 0.8, color: rgb(0.3, 0.35, 0.45) });
      page.drawText(sanitizePdfText(`Firma Electrónica Inspector DT: ${req.fiscalizador.nombre_fiscalizador}`), {
        x: 205, y: 148, size: 8.5, font: fontBold, color: rgb(0.1, 0.15, 0.25),
      });
      page.drawText(sanitizePdfText(`RUT: ${req.fiscalizador.rut_fiscalizador}  |  Cometido: ${req.fiscalizador.numero_cometido}`), {
        x: 205, y: 135, size: 8, font, color: rgb(0.3, 0.35, 0.45),
      });

      // Footer
      page.drawRectangle({ x: 0, y: 0, width: 595, height: 32, color: rgb(0.08, 0.11, 0.18) });
      page.drawText(sanitizePdfText(`Verificación pública QR: ${verifyUrl}`), {
        x: 38, y: 12, size: 8, font, color: rgb(1, 1, 1),
      });

      const pdfBytes = await pdfDoc.save();
      fs.writeFileSync(actaPath, pdfBytes);
      const shaActa = crypto.createHash('sha256').update(pdfBytes).digest('hex');

      try {
        await obtenerSelloTiempo(actaPath);
      } catch (_) {}

      const { rows: fActa } = await pool.query(
        `INSERT INTO tfmg_file (
          tipo_doc, mimetype, name_doc_orig, name_doc_interno, path_doc,
          id_user, estado, sha256_hash, size_bytes, id_doc_origen
        ) VALUES ('ACTA_RATIFICACION_DT', 'application/pdf', $1, $2, $3, NULL, 'ACTIVO', $4, $5, $6)
        RETURNING id_doc`,
        [`Acta_Ratificacion_${codigoRat}.pdf`, actaFileName, actaFolder, shaActa, pdfBytes.length, Number(id_doc_auditado)]
      );
      const idDocActa = fActa[0].id_doc;

      const { rows: ratIns } = await pool.query(
        `INSERT INTO tsec_fiscalizacion_dt_ratificaciones (
          codigo_ratificacion, id_sesion_dt, id_doc_auditado, id_survey,
          sha256_doc_auditado, glosa_conformidad, resultado_fiscalizacion,
          id_doc_trazo_inspector, id_doc_acta_pdf, sha256_acta_pdf, ip_origen
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
        RETURNING *`,
        [
          codigoRat,
          req.fiscalizador.id_sesion_dt,
          Number(id_doc_auditado),
          id_survey ? Number(id_survey) : null,
          metaAuditado.sha256_disco,
          String(glosa_conformidad).trim(),
          resultado_fiscalizacion,
          trazoInfo.id_doc,
          idDocActa,
          shaActa,
          req.ip || null,
        ]
      );

      await registrarEventoCustodia({
        id_doc: Number(id_doc_auditado),
        id_doc_anterior: null,
        id_survey: id_survey ? Number(id_survey) : null,
        tipo_documento: 'FISCALIZACION_DT',
        tipo_evento: 'RATIFICACION_FISCALIZADOR_DT',
        actor_rut: req.fiscalizador.rut_fiscalizador,
        actor_nombre: req.fiscalizador.nombre_fiscalizador,
        actor_rol: 'FISCALIZADOR_DT',
        sha256_resultado: shaActa,
        ip_origen: req.ip || null,
        user_agent: req.headers['user-agent'] || null,
        metadata_json: {
          codigo_ratificacion: codigoRat,
          resultado_fiscalizacion,
          id_doc_acta_pdf: idDocActa,
          numero_cometido: req.fiscalizador.numero_cometido,
        },
      });

      await registrarEventoCustodia({
        id_doc: idDocActa,
        id_doc_anterior: Number(id_doc_auditado),
        id_survey: id_survey ? Number(id_survey) : null,
        tipo_documento: 'RATIFICACION_DT',
        tipo_evento: 'CREACION_DOC',
        actor_rut: req.fiscalizador.rut_fiscalizador,
        actor_nombre: req.fiscalizador.nombre_fiscalizador,
        actor_rol: 'FISCALIZADOR_DT',
        sha256_resultado: shaActa,
        ip_origen: req.ip || null,
        metadata_json: { codigo_ratificacion: codigoRat, id_doc_auditado: Number(id_doc_auditado) },
      });

      return res.status(201).json({
        ok: true,
        ratificacion: ratIns[0],
        id_doc_acta_pdf: idDocActa,
        codigo_ratificacion: codigoRat,
        sha256_acta_pdf: shaActa,
        verify_url: verifyUrl,
      });
    } catch (err) {
      console.error('Error en ratificarDocumentoDt:', err);
      const status = err.statusCode || 500;
      return res.status(status).json({ ok: false, error: err.message });
    }
  },
};
