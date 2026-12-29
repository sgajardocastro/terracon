const pool = require('../config/postgresPool');
const { asegurarHashTfmgFile } = require('../services/trazabilidadCustodiaService');
const { validarTsa } = require('../services/tsaValidateService');

function maskRut(rut) {
  const clean = String(rut || '').trim();
  if (!clean) return 'S/R';
  const parts = clean.split('-');
  if (parts.length === 2 && parts[0].length >= 4) {
    return `${parts[0].slice(0, -3)}***-${parts[1]}`;
  }
  return clean.slice(0, 3) + '***';
}

async function resolverDocumentoPorCodigo(rawInput) {
  const raw = String(rawInput || '').trim();
  if (!raw || raw.length < 6) return null;
  const norm = raw.replace(/[^A-Za-z0-9]/g, '').toUpperCase();

  // 1) tfes_signatures por código corto (10 chars), UUID o hash_pdf
  const { rows: sigRows } = await pool.query(
    `SELECT fs.id_fes, fs.id_doc, fs.id_flow, fs.hash_pdf, fs.codigo_validacion,
            fs.fecha_firma, fs.tsa_token, fs.metodo_autenticacion, fs.aprueba_rechaza,
            u.rut AS firmante_rut,
            TRIM(CONCAT_WS(' ', u.name_frst, u.apellido_pat)) AS firmante_nombre,
            s.id_survey, t.name_template_srv, t.codi_template_srv,
            p.nombre_proyecto
     FROM tfes_signatures fs
     LEFT JOIN tsec_users u ON u.id_user = fs.id_user
     LEFT JOIN tflw_flows fl ON fl.id_flow = fs.id_flow
     LEFT JOIN tsrv_survey s ON s.id_survey = fl.id_survey
     LEFT JOIN tsrv_templates t ON t.id_template = s.id_template
     LEFT JOIN tpry_proyecto p ON p.id_proyecto = s.id_proyecto
     WHERE UPPER(SUBSTRING(REPLACE(fs.codigo_validacion::text, '-', '') FROM 1 FOR 10)) = $1
        OR LOWER(fs.codigo_validacion::text) = LOWER($2)
        OR LOWER(fs.hash_pdf) = LOWER($2)
     ORDER BY fs.id_fes DESC
     LIMIT 1`,
    [norm.slice(0, 10), raw]
  );

  if (sigRows.length && sigRows[0].id_doc) {
    return {
      idDoc: sigRows[0].id_doc,
      tipoOrigen: 'DOCUMENTO_FES',
      sigRow: sigRows[0],
      infoBase: sigRows[0],
    };
  }

  // 2) Ratificaciones DT (código DT-* o SHA-256)
  const { rows: ratRows } = await pool.query(
    `SELECT r.*, s.nombre_fiscalizador, s.unidad_dt, s.numero_cometido, s.origen_acceso
     FROM tsec_fiscalizacion_dt_ratificaciones r
     INNER JOIN tsec_fiscalizacion_dt_sesiones s ON s.id_sesion_dt = r.id_sesion_dt
     WHERE UPPER(r.codigo_ratificacion) = UPPER($1)
        OR LOWER(r.sha256_acta_pdf) = LOWER($1)
     LIMIT 1`,
    [raw]
  );
  if (ratRows.length) {
    return {
      idDoc: ratRows[0].id_doc_acta_pdf,
      tipoOrigen: 'ACTA_RATIFICACION_DT',
      sigRow: null,
      infoBase: {
        id_survey: ratRows[0].id_survey,
        name_template_srv: `Acta de Ratificación Electrónica DT (${ratRows[0].codigo_ratificacion})`,
        codi_template_srv: 'DT-ORD-428-LETRA-E',
        nombre_proyecto: `Unidad DT: ${ratRows[0].unidad_dt}`,
        codigo_validacion: ratRows[0].codigo_ratificacion,
        fecha_firma: ratRows[0].created_at,
        ratificacion: {
          resultado: ratRows[0].resultado_fiscalizacion,
          fiscalizador: ratRows[0].nombre_fiscalizador,
          numero_cometido: ratRows[0].numero_cometido,
          origen_acceso: ratRows[0].origen_acceso,
        },
      },
    };
  }

  // 3) tfmg_file directo por SHA-256 (64 hex chars)
  if (/^[0-9a-f]{64}$/i.test(raw)) {
    const { rows: fRows } = await pool.query(
      'SELECT id_doc, name_doc_orig, fecha_creacion, sha256_hash FROM tfmg_file WHERE LOWER(sha256_hash) = LOWER($1) LIMIT 1',
      [raw]
    );
    if (fRows.length) {
      return {
        idDoc: fRows[0].id_doc,
        tipoOrigen: 'ARCHIVO_TFMG',
        sigRow: null,
        infoBase: {
          name_template_srv: fRows[0].name_doc_orig || `Documento #${fRows[0].id_doc}`,
          codi_template_srv: 'TFMG-SHA256',
          codigo_validacion: fRows[0].sha256_hash,
          fecha_firma: fRows[0].fecha_creacion,
        },
      };
    }
  }

  return null;
}

module.exports = {
  // GET /api/public/marco-normativo
  obtenerMarcoNormativo: async (req, res) => {
    try {
      const { rows } = await pool.query(
        `SELECT ambito, titulo, norma_base, descripcion, url_oficial, orden
         FROM tsst_marco_normativo
         WHERE activo = true
         ORDER BY orden ASC`
      );
      return res.status(200).json({ ok: true, marcos: rows });
    } catch (err) {
      return res.status(500).json({ ok: false, error: err.message });
    }
  },

  // GET /api/public/verificar/:codigo
  verificarDocumento: async (req, res) => {
    try {
      const raw = String(req.params.codigo || '').trim();
      if (!raw || raw.length < 6) {
        return res.status(400).json({ ok: false, valido: false, error: 'Código o hash SHA-256 inválido.' });
      }

      const resolved = await resolverDocumentoPorCodigo(raw);
      if (!resolved || !resolved.idDoc) {
        return res.status(404).json({
          ok: false,
          valido: false,
          error: 'No se encontró ningún documento emitido con ese código o hash SHA-256.',
        });
      }

      const { idDoc, tipoOrigen, sigRow, infoBase } = resolved;
      const meta = await asegurarHashTfmgFile(idDoc);
      let tsaValido = null;
      if (sigRow && sigRow.tsa_token && meta && meta.fullPath) {
        try {
          const tsaRes = await validarTsa(meta.fullPath, sigRow.tsa_token);
          tsaValido = Boolean(tsaRes && tsaRes.valido);
        } catch (_) {
          tsaValido = null;
        }
      }

      const { rows: eventos } = await pool.query(
        `SELECT tipo_evento, actor_nombre, actor_rut, actor_rol, created_at
         FROM tdoc_trazabilidad_eventos
         WHERE id_doc = $1
         ORDER BY created_at ASC, id_evento ASC`,
        [idDoc]
      );

      const valido = Boolean(meta && meta.existe_en_disco && meta.integro);

      return res.status(200).json({
        ok: true,
        valido,
        tipo_origen: tipoOrigen,
        documento: {
          id_doc: idDoc,
          id_survey: (infoBase && infoBase.id_survey) || null,
          titulo: (infoBase && infoBase.name_template_srv) || (meta && meta.name_doc_orig),
          codigo_template: (infoBase && infoBase.codi_template_srv) || null,
          proyecto: (infoBase && infoBase.nombre_proyecto) || 'Terracon Proyectos de Ingeniería SpA',
          codigo_validacion: (infoBase && infoBase.codigo_validacion) || raw,
          fecha_emision: (infoBase && infoBase.fecha_firma) || null,
          sha256_registrado: (meta && meta.sha256_hash) || null,
          sha256_disco: (meta && meta.sha256_disco) || null,
          integridad_binaria_ok: valido,
          tsa_valido: tsaValido,
          size_bytes: (meta && meta.size_bytes_disco) || (meta && meta.size_bytes) || null,
          ratificacion: (infoBase && infoBase.ratificacion) || null,
          pdf_verificado_url: valido ? `/public/verificar/${encodeURIComponent(raw)}/pdf` : null,
        },
        firmantes: eventos.map((e) => ({
          evento: e.tipo_evento,
          nombre: e.actor_nombre,
          rut_enmascarado: maskRut(e.actor_rut),
          rol: e.actor_rol,
          fecha: e.created_at,
        })),
      });
    } catch (err) {
      console.error('Error en verificarDocumento:', err);
      return res.status(500).json({ ok: false, valido: false, error: err.message });
    }
  },

  // GET /api/public/verificar/:codigo/pdf
  verPdfVerificado: async (req, res) => {
    try {
      const raw = String(req.params.codigo || '').trim();
      if (!raw || raw.length < 6) {
        return res.status(400).json({ ok: false, error: 'Código inválido.' });
      }
      const resolved = await resolverDocumentoPorCodigo(raw);
      if (!resolved || !resolved.idDoc) {
        return res.status(404).json({ ok: false, error: 'Documento no encontrado.' });
      }
      const meta = await asegurarHashTfmgFile(resolved.idDoc);
      if (!meta || !meta.existe_en_disco || !meta.fullPath) {
        return res.status(404).json({ ok: false, error: 'Archivo físico no disponible en custodia.' });
      }
      if (!meta.integro) {
        return res.status(409).json({ ok: false, error: 'Discrepancia de integridad SHA-256.' });
      }

      res.setHeader('Content-Type', meta.mimetype || 'application/pdf');
      res.setHeader('Content-Disposition', `inline; filename="Verificado_${resolved.idDoc}.pdf"`);
      res.setHeader('X-Content-SHA256', meta.sha256_disco || '');
      return res.sendFile(meta.fullPath);
    } catch (err) {
      console.error('Error en verPdfVerificado:', err);
      return res.status(500).json({ ok: false, error: err.message });
    }
  },
};
