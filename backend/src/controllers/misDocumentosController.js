const fs = require('fs');
const pool = require('../config/postgresPool');
const {
  asegurarHashTfmgFile,
  registrarEventoCustodia,
} = require('../services/trazabilidadCustodiaService');

async function consultarUniversoUsuario(idUser, rutUsuario = '') {
  const rutNorm = String(rutUsuario || '').replace(/[^0-9Kk]/g, '').toUpperCase();
  const { rows } = await pool.query(
    `
    WITH doc_surveys AS (
      SELECT DISTINCT ON (s.id_survey)
        s.id_survey,
        s.id_template,
        s.id_flow,
        s.id_flow_tmpl,
        s.id_proyecto,
        s.estado_srv,
        s.fecha_verif_fin,
        s.fecha_ejec_fin,
        s.created,
        t.name_template_srv,
        t.codi_template_srv,
        COALESCE(p.nombre_proyecto, 'Administración Central') AS nombre_proyecto,
        CASE
          WHEN s.id_template = 1 THEN 'CONSENTIMIENTO'
          WHEN s.id_flow_tmpl = 21 AND s.id_template = 109 THEN 'EPP'
          WHEN s.id_flow_tmpl = 21 THEN 'IRL_DS44'
          WHEN s.id_flow_tmpl = 2 THEN 'COLECTIVA'
          ELSE 'PROTOCOLO_SST'
        END AS categoria,
        COALESCE(
          (SELECT st.id_doc_out FROM tflw_flow_steps st WHERE st.id_flow = s.id_flow AND st.id_doc_out IS NOT NULL ORDER BY st.flow_tmpl_step_orden DESC LIMIT 1),
          (SELECT st.id_doc_in FROM tflw_flow_steps st WHERE st.id_flow = s.id_flow AND st.id_doc_in IS NOT NULL ORDER BY st.flow_tmpl_step_orden DESC LIMIT 1),
          (SELECT fs.id_doc FROM tfes_signatures fs WHERE fs.id_flow = s.id_flow ORDER BY fs.id_fes DESC LIMIT 1)
        ) AS id_doc,
        (SELECT fs.codigo_validacion::text FROM tfes_signatures fs WHERE fs.id_flow = s.id_flow ORDER BY fs.id_fes DESC LIMIT 1) AS codigo_validacion,
        (SELECT fs.fecha_firma FROM tfes_signatures fs WHERE fs.id_flow = s.id_flow ORDER BY fs.id_fes DESC LIMIT 1) AS fecha_firma,
        irl.estado_ciclo AS irl_estado_ciclo,
        irl.fecha_vencimiento AS irl_fecha_vencimiento,
        irl.tipo_gatillo AS irl_tipo_gatillo,
        irl.version_miper AS irl_version_miper
      FROM tsrv_survey s
      INNER JOIN tsrv_templates t ON t.id_template = s.id_template
      LEFT JOIN tpry_proyecto p ON p.id_proyecto = s.id_proyecto
      LEFT JOIN tsst_irl_registros irl ON irl.id_survey = s.id_survey
      WHERE (
        s.id_user = $1
        OR EXISTS (
          SELECT 1 FROM tfes_signatures fs2
          WHERE fs2.id_flow = s.id_flow AND fs2.id_user = $1
        )
        OR EXISTS (
          SELECT 1 FROM tflw_fes_colectiva fc
          WHERE fc.id_flow = s.id_flow
            AND fc.estado_fes = true
            AND (
              fc.id_usuario = $1
              OR ($2 <> '' AND UPPER(REGEXP_REPLACE(COALESCE(fc.rut_participante, ''), '[^0-9Kk]', '', 'g')) = $2)
            )
        )
      )
      AND (s.estado_srv IN ('APROBADO', 'CERRADA', 'Cerrado', 'VERIFICACION') OR s.id_template = 1)
      ORDER BY s.id_survey DESC
    )
    SELECT
      ds.*,
      f.name_doc_interno,
      f.name_doc_orig,
      f.sha256_hash,
      f.size_bytes,
      (
        SELECT jsonb_build_object(
          'estado_envio', nl.estado_envio,
          'email_destino', nl.email_destino,
          'es_email_particular', nl.es_email_particular,
          'provider_msg_id', nl.provider_msg_id,
          'created_at', nl.created_at
        )
        FROM tnot_notification_log nl
        WHERE nl.id_doc = ds.id_doc
          AND (nl.id_user_destino = $1 OR nl.id_user_destino IS NULL)
        ORDER BY nl.id_not_log DESC
        LIMIT 1
      ) AS envio_email_particular,
      (
        SELECT COUNT(*)::int
        FROM tdoc_trazabilidad_eventos te
        WHERE te.id_doc = ds.id_doc
      ) AS cantidad_eventos_custodia
    FROM doc_surveys ds
    INNER JOIN tfmg_file f ON f.id_doc = ds.id_doc
    WHERE ds.id_doc IS NOT NULL
    ORDER BY COALESCE(ds.fecha_firma, ds.fecha_verif_fin, ds.created) DESC
    LIMIT 200;
    `,
    [Number(idUser), rutNorm]
  );

  return rows;
}

module.exports = {
  // GET /api/mis-documentos
  listarMisDocumentos: async (req, res) => {
    try {
      const idUser = Number(req.user.id_user);
      const { rows: uRows } = await pool.query(
        `SELECT id_user, rut, email, email_particular, email_particular_verificado,
                modalidad_papel, fecha_consentimiento_dt, id_survey_consentimiento,
                TRIM(CONCAT_WS(' ', name_frst, apellido_pat)) AS nombre,
                COALESCE(json_data->>'cargo', 'Trabajador') AS cargo
         FROM tsec_users
         WHERE id_user = $1
         LIMIT 1`,
        [idUser]
      );
      const perfil = uRows[0] || {};
      const documentos = await consultarUniversoUsuario(idUser, perfil.rut || req.user.rut);

      return res.status(200).json({
        ok: true,
        perfil: {
          id_user: perfil.id_user,
          nombre: perfil.nombre,
          rut: perfil.rut,
          cargo: perfil.cargo,
          email_particular: perfil.email_particular || null,
          email_particular_verificado: Boolean(perfil.email_particular_verificado),
          modalidad_papel: Boolean(perfil.modalidad_papel),
          fecha_consentimiento_dt: perfil.fecha_consentimiento_dt || null,
          id_survey_consentimiento: perfil.id_survey_consentimiento || null,
        },
        total: documentos.length,
        documentos: documentos.map((d) => ({
          id_doc: d.id_doc,
          id_survey: d.id_survey,
          categoria: d.categoria,
          titulo: d.name_template_srv,
          codigo_documento: d.codi_template_srv,
          proyecto: d.nombre_proyecto,
          estado_srv: d.estado_srv,
          fecha_firma: d.fecha_firma || d.fecha_verif_fin || d.fecha_ejec_fin || d.created,
          codigo_validacion: d.codigo_validacion,
          sha256_hash: d.sha256_hash,
          size_bytes: d.size_bytes,
          irl_estado_ciclo: d.irl_estado_ciclo,
          irl_fecha_vencimiento: d.irl_fecha_vencimiento,
          irl_tipo_gatillo: d.irl_tipo_gatillo,
          irl_version_miper: d.irl_version_miper,
          envio_email_particular: d.envio_email_particular,
          cantidad_eventos_custodia: d.cantidad_eventos_custodia || 0,
        })),
      });
    } catch (err) {
      console.error('Error en listarMisDocumentos:', err);
      return res.status(500).json({ ok: false, error: err.message });
    }
  },

  // GET /api/mis-documentos/:id_doc/archivo
  verODescargarDocumento: async (req, res) => {
    try {
      const idUser = Number(req.user.id_user);
      const idDoc = Number(req.params.id_doc);
      if (!Number.isFinite(idDoc) || idDoc <= 0) {
        return res.status(400).json({ ok: false, error: 'id_doc inválido.' });
      }

      const documentos = await consultarUniversoUsuario(idUser, req.user.rut);
      const permitido = documentos.find((d) => Number(d.id_doc) === idDoc);
      if (!permitido) {
        return res.status(403).json({
          ok: false,
          code: 'ACCESO_DENEGADO_BOVEDA_AJENA',
          error: 'No tienes autorización para acceder a este documento (aislamiento de bóveda personal DT 428).',
        });
      }

      const meta = await asegurarHashTfmgFile(idDoc);
      if (!meta || !meta.fullPath) {
        return res.status(404).json({ ok: false, error: 'Archivo físico no encontrado en el almacenamiento.' });
      }

      if (String(req.query.download || '') === '1') {
        await registrarEventoCustodia({
          id_doc: idDoc,
          id_survey: permitido.id_survey,
          id_flow: permitido.id_flow,
          tipo_documento: permitido.categoria,
          tipo_evento: 'DESCARGA_TRABAJADOR',
          actor_id_user: idUser,
          actor_rut: req.user.rut,
          actor_nombre: req.user.nombre || `Usuario #${idUser}`,
          actor_rol: 'TRABAJADOR',
          sha256_resultado: meta.sha256_disco,
          ip_origen: req.ip || null,
          user_agent: req.headers['user-agent'] || null,
        });
        res.setHeader('Content-Disposition', `attachment; filename="${permitido.name_doc_orig || `doc_${idDoc}.pdf`}"`);
      } else {
        res.setHeader('Content-Disposition', `inline; filename="${permitido.name_doc_orig || `doc_${idDoc}.pdf`}"`);
      }

      res.setHeader('Content-Type', meta.mimetype || 'application/pdf');
      res.setHeader('X-Content-SHA256', meta.sha256_disco || '');
      return res.sendFile(meta.fullPath);
    } catch (err) {
      console.error('Error en verODescargarDocumento:', err);
      return res.status(500).json({ ok: false, error: err.message });
    }
  },

  // GET /api/mis-documentos/:id_doc/trazabilidad
  trazabilidadDocumentoPropio: async (req, res) => {
    try {
      const idUser = Number(req.user.id_user);
      const idDoc = Number(req.params.id_doc);
      if (!Number.isFinite(idDoc) || idDoc <= 0) {
        return res.status(400).json({ ok: false, error: 'id_doc inválido.' });
      }

      const documentos = await consultarUniversoUsuario(idUser, req.user.rut);
      const permitido = documentos.find((d) => Number(d.id_doc) === idDoc);
      if (!permitido) {
        return res.status(403).json({
          ok: false,
          code: 'ACCESO_DENEGADO_BOVEDA_AJENA',
          error: 'No tienes autorización para consultar la trazabilidad de este documento.',
        });
      }

      const meta = await asegurarHashTfmgFile(idDoc);
      const [evRes, logRes] = await Promise.all([
        pool.query(
          `SELECT id_evento, tipo_documento, tipo_evento, actor_nombre, actor_rut, actor_rol,
                  email_destino, sha256_resultado, ip_origen, metadata_json, created_at
           FROM tdoc_trazabilidad_eventos
           WHERE id_doc = $1 OR (id_survey IS NOT NULL AND id_survey = $2)
           ORDER BY created_at ASC, id_evento ASC`,
          [idDoc, permitido.id_survey]
        ),
        pool.query(
          `SELECT id_not_log, evento, email_destino, es_email_particular, provider_msg_id,
                  estado_envio, override_dev_aplicado, created_at
           FROM tnot_notification_log
           WHERE id_doc = $1
           ORDER BY created_at DESC`,
          [idDoc]
        ),
      ]);

      return res.status(200).json({
        ok: true,
        id_doc: idDoc,
        integridad: {
          existe_en_disco: Boolean((meta && meta.existe_en_disco)),
          integro: Boolean((meta && meta.integro)),
          sha256_registrado: (meta && meta.sha256_hash) || null,
          sha256_disco: (meta && meta.sha256_disco) || null,
          size_bytes: (meta && meta.size_bytes_disco) || (meta && meta.size_bytes) || null,
        },
        eventos: evRes.rows,
        notificaciones_smtp: logRes.rows,
      });
    } catch (err) {
      console.error('Error en trazabilidadDocumentoPropio:', err);
      return res.status(500).json({ ok: false, error: err.message });
    }
  },
};
