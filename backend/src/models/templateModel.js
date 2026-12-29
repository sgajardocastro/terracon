const pool = require("../config/postgresPool");

function getApiPublicUrl() {
  return (process.env.API_PUBLIC_URL || "https://servidor.leanglobal.cl/lean-services-dev").replace(/\/$/, "");
}

class TemplateModel {
  constructor() {
    this.pool = pool;
    this.pool.on("error", (err) => console.error(err));
  }

  async updateAttributes(id_template, attributes) {
    const {
      name_template_srv,
      codi_template_srv,
      desc_template_srv,
      id_tipo_srv,
      flag_cargo
    } = attributes;

    const query = `
      UPDATE tsrv_templates
      SET
        name_template_srv = COALESCE($1, name_template_srv),
        codi_template_srv = COALESCE($2, codi_template_srv),
        desc_template_srv = COALESCE($3, desc_template_srv),
        id_tipo_srv = COALESCE($4, id_tipo_srv),
        flag_cargo = COALESCE($5, flag_cargo)
      WHERE id_template = $6
      RETURNING *;
    `;
    const values = [
      name_template_srv !== undefined ? name_template_srv : null,
      codi_template_srv !== undefined ? codi_template_srv : null,
      desc_template_srv !== undefined ? desc_template_srv : null,
      id_tipo_srv !== undefined ? id_tipo_srv : null,
      flag_cargo !== undefined ? flag_cargo : null,
      id_template
    ];

    try {
      const { rows, rowCount } = await this.pool.query(query, values);
      if (!rowCount) return null;
      return rows[0];
    } catch (error) {
      throw new Error(`Error al actualizar atributos del template: ${error.message}`);
    }
  }

  /**
   * Catálogo liviano para MantenedorSurveysPreview.vue (sin body_seed pesado)
   */
  async listarCatalogoTriVista() {
    const apiPublicUrl = getApiPublicUrl();
    const q = `
      SELECT
        t.id_template,
        t.name_template_srv,
        t.codi_template_srv,
        t.desc_template_srv,
        t.estado,
        t.id_tipo_srv,
        t.id_flow_tmpl,
        COALESCE(t.flag_autonomo, false) AS flag_autonomo,
        COALESCE(t.flag_cargo, false) AS flag_cargo,
        COALESCE((t.body_seed::jsonb->>'isCustom')::boolean, false) AS is_custom,
        COALESCE(jsonb_array_length(COALESCE(t.body_seed::jsonb->'segmentos', '[]'::jsonb)), 0) AS total_segmentos,
        COALESCE(tt.name_tipo_srv, 'Sin Familia') AS name_tipo_srv,
        COALESCE(ar.id_area, 0) AS id_area,
        COALESCE(ar.name_area, 'General') AS name_area,
        COALESCE(ft.flow_tmpl_name, 'Sin Flujo') AS flow_tmpl_name,
        ult.id_survey AS ultimo_id_survey,
        ult.pdf_interno AS ultimo_pdf_interno
      FROM tsrv_templates t
      LEFT JOIN tsrv_tipo_template tt ON tt.id_tipo_srv = t.id_tipo_srv
      LEFT JOIN tpar_area ar ON ar.id_area = tt.id_area
      LEFT JOIN tflw_templates ft ON ft.id_flow_tmpl = t.id_flow_tmpl
      LEFT JOIN LATERAL (
        SELECT
          s.id_survey,
          COALESCE(
            (SELECT f1.name_doc_interno FROM tflw_flow_steps st1 INNER JOIN tfmg_file f1 ON f1.id_doc = st1.id_doc_out WHERE st1.id_flow = s.id_flow AND st1.id_doc_out IS NOT NULL ORDER BY st1.flow_tmpl_step_orden DESC LIMIT 1),
            (SELECT f2.name_doc_interno FROM tflw_flow_steps st2 INNER JOIN tfmg_file f2 ON f2.id_doc = st2.id_doc_in WHERE st2.id_flow = s.id_flow AND st2.id_doc_in IS NOT NULL ORDER BY st2.flow_tmpl_step_orden DESC LIMIT 1)
          ) AS pdf_interno
        FROM tsrv_survey s
        WHERE s.id_template = t.id_template
          AND s.id_flow IS NOT NULL
        ORDER BY (CASE WHEN s.estado_srv = 'APROBADO' THEN 0 ELSE 1 END), s.id_survey DESC
        LIMIT 1
      ) ult ON true
      ORDER BY COALESCE(ar.id_area, 99) ASC, t.id_template ASC;
    `;
    const { rows } = await this.pool.query(q);
    return rows.map((r) => ({
      ...r,
      ultimo_pdf_url: r.ultimo_pdf_interno
        ? `${apiPublicUrl}/api/archivo/terracon/${r.ultimo_pdf_interno}`
        : null,
    }));
  }

  /**
   * Detalle completo (incluyendo body_seed + pasos de flujo + último PDF real) para VisorTriVistaSurvey.vue
   */
  async obtenerDetalleTriVista(id_template) {
    const apiPublicUrl = getApiPublicUrl();
    const { rows } = await this.pool.query(
      `SELECT
         t.id_template,
         t.name_template_srv,
         t.codi_template_srv,
         t.desc_template_srv,
         t.estado,
         t.id_tipo_srv,
         t.id_flow_tmpl,
         COALESCE(t.flag_autonomo, false) AS flag_autonomo,
         COALESCE(t.flag_cargo, false) AS flag_cargo,
         t.body_seed,
         COALESCE(tt.name_tipo_srv, 'Sin Familia') AS name_tipo_srv,
         COALESCE(ar.name_area, 'General') AS name_area,
         COALESCE(ft.flow_tmpl_name, 'Sin Flujo') AS flow_tmpl_name
       FROM tsrv_templates t
       LEFT JOIN tsrv_tipo_template tt ON tt.id_tipo_srv = t.id_tipo_srv
       LEFT JOIN tpar_area ar ON ar.id_area = tt.id_area
       LEFT JOIN tflw_templates ft ON ft.id_flow_tmpl = t.id_flow_tmpl
       WHERE t.id_template = $1
       LIMIT 1`,
      [Number(id_template)]
    );
    if (!rows.length) return null;
    const tmpl = rows[0];

    const [stepsRes, ultRes] = await Promise.all([
      tmpl.id_flow_tmpl
        ? this.pool.query(
            `SELECT fts.flow_tmpl_step_orden, fts.id_rol, COALESCE(r.name_rol, 'Rol #' || fts.id_rol) AS name_rol,
                    fts.cargo, fts.flag_flow_fin, fts.flag_equipo
             FROM tflw_template_steps fts
             LEFT JOIN tsec_roles r ON r.id_rol = fts.id_rol
             WHERE fts.id_flow_tmpl = $1
             ORDER BY fts.flow_tmpl_step_orden ASC`,
            [tmpl.id_flow_tmpl]
          )
        : Promise.resolve({ rows: [] }),
      this.pool.query(
        `SELECT
           s.id_survey,
           s.estado_srv,
           COALESCE(
             (SELECT f1.name_doc_interno FROM tflw_flow_steps st1 INNER JOIN tfmg_file f1 ON f1.id_doc = st1.id_doc_out WHERE st1.id_flow = s.id_flow AND st1.id_doc_out IS NOT NULL ORDER BY st1.flow_tmpl_step_orden DESC LIMIT 1),
             (SELECT f2.name_doc_interno FROM tflw_flow_steps st2 INNER JOIN tfmg_file f2 ON f2.id_doc = st2.id_doc_in WHERE st2.id_flow = s.id_flow AND st2.id_doc_in IS NOT NULL ORDER BY st2.flow_tmpl_step_orden DESC LIMIT 1)
           ) AS pdf_interno
         FROM tsrv_survey s
         WHERE s.id_template = $1 AND s.id_flow IS NOT NULL
         ORDER BY (CASE WHEN s.estado_srv = 'APROBADO' THEN 0 ELSE 1 END), s.id_survey DESC
         LIMIT 1`,
        [Number(id_template)]
      ),
    ]);

    let bodyObj = tmpl.body_seed;
    if (typeof bodyObj === "string") {
      try { bodyObj = JSON.parse(bodyObj); } catch (_) {}
    }

    const ult = ultRes.rows[0] || null;
    return {
      ...tmpl,
      body_seed: bodyObj || { segmentos: [] },
      flow_steps: stepsRes.rows,
      ultimo_id_survey: ult ? ult.id_survey : null,
      ultimo_estado_srv: ult ? ult.estado_srv : null,
      ultimo_pdf_url: ult && ult.pdf_interno
        ? `${apiPublicUrl}/api/archivo/terracon/${ult.pdf_interno}`
        : null,
    };
  }
}

module.exports = TemplateModel;
