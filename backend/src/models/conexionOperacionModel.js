// src/models/conexionOperacionModel.js
const pool = require('../config/dbConfig');

const SORT_WHITELIST = {
  fecha_operacion: 'fecha_operacion',
  id_survey_padre: 'id_survey_padre',
  orden: 'orden',
  estado_interno: 'estado_interno',
  nombre_supervisor: 'nombre_supervisor',
  nombre_tecnico: 'nombre_tecnico',
  nro_fila_excel: 'nro_fila_excel',
};

function buildWhereClause(filters = {}, options = {}) {
  const { includeEstado = true } = options;
  const clauses = [];
  const params = [];

  const planMode = String(filters.plan_mode || 'conexion').trim() === 'plan_c' ? 'plan_c' : 'conexion';
  params.push(planMode);
  clauses.push(`plan_mode = $${params.length}`);

  if (filters.id_empresa_cliente) {
    params.push(Number(filters.id_empresa_cliente));
    clauses.push(`id_empresa_cliente = $${params.length}`);
  }

  if (filters.id_proyecto) {
    params.push(Number(filters.id_proyecto));
    clauses.push(`id_proyecto = $${params.length}`);
  }

  const idLoad = Number(filters.id_load || 0);
  if (idLoad > 0) {
    params.push(idLoad);
    clauses.push(`id_load = $${params.length}`);
  } else {
    if (filters.fecha_desde) {
      params.push(String(filters.fecha_desde).slice(0, 10));
      clauses.push(`fecha_operacion >= $${params.length}::date`);
    }
    if (filters.fecha_hasta) {
      params.push(String(filters.fecha_hasta).slice(0, 10));
      clauses.push(`fecha_operacion <= $${params.length}::date`);
    }
  }

  if (includeEstado && filters.estados) {
    const rawList = Array.isArray(filters.estados)
      ? filters.estados
      : String(filters.estados).split(',');
    const cleaned = Array.from(
      new Set(
        rawList
          .map((x) => String(x || '').trim().toUpperCase())
          .filter((x) => x && x !== 'ALL' && x !== 'TODOS')
      )
    );
    if (cleaned.length > 0) {
      if (cleaned.includes('CREADO') && !cleaned.includes('ASIGNADO')) {
        cleaned.push('ASIGNADO');
      }
      params.push(cleaned);
      clauses.push(`estado_ui_key = ANY($${params.length}::text[])`);
    }
  }

  if (filters.q && String(filters.q).trim()) {
    const q = String(filters.q).trim();
    // Si la búsqueda es una fecha DD-MM-YYYY o YYYY-MM-DD, también coincide por search_text
    params.push(q);
    clauses.push(`search_text ILIKE '%' || fn_cnx_norm_text($${params.length}) || '%'`);
  }

  return {
    whereSql: clauses.length ? 'WHERE ' + clauses.join(' AND ') : '',
    params,
  };
}

function mapListRow(r, archivoBaseUrl) {
  const pdfFile = r.pdf_flujo_url ? String(r.pdf_flujo_url).trim() : '';
  const pdfUrl = pdfFile
    ? (pdfFile.startsWith('http') ? pdfFile : `${archivoBaseUrl}/${pdfFile}`)
    : '';
  return {
    id_survey: r.id_survey_padre,
    id_survey_padre: 0,
    id_survey_hijo: r.id_survey_hijo,
    tiene_hijos: Boolean(r.tiene_hijos),
    cant_hijos: Number(r.cant_hijos || 0),
    plan_mode: r.plan_mode,
    id_empresa_cliente: r.id_empresa_cliente,
    id_proyecto: r.id_proyecto,
    id_load: Number(r.id_load || 0),
    nro_fila_excel: r.nro_fila_excel,
    load_nombre_origen: r.load_nombre_origen || '',
    load_fecha_carga_iso: r.load_fecha_carga ? new Date(r.load_fecha_carga).toISOString() : '',
    fecha_tabla: r.fecha_operacion ? String(r.fecha_operacion).slice(0, 10) : '',
    fecha_operacion: r.fecha_operacion ? String(r.fecha_operacion).slice(0, 10) : '',
    fecha_plan_ini: r.fecha_plan_ini ? String(r.fecha_plan_ini).slice(0, 10) : '',
    fecha_plan_fin: r.fecha_plan_fin ? String(r.fecha_plan_fin).slice(0, 10) : '',
    certificadora: r.certificadora || '',
    proyecto: r.proyecto || '',
    ic_sap_mg: r.ic_sap_mg || '',
    orden: r.orden || String(r.id_survey_padre),
    gio: r.gio || '',
    id_user_supervisor: r.id_user_supervisor,
    nombre_supervisor: r.nombre_supervisor || '',
    id_user_tecnico: r.id_user_tecnico,
    nombre_tecnico: r.nombre_tecnico || '',
    contratista: r.contratista || '',
    direccion: r.direccion || '',
    comuna: r.comuna || '',
    direccion_comuna: r.direccion_comuna || '',
    hora_llegada_tecnico: r.hora_llegada_tecnico || '',
    estado_srv: r.estado_srv || '',
    estado_conexion: r.estado_interno || '',
    estado_conexion_detalle: r.estado_interno || '',
    estado_ui_key: r.estado_ui_key || 'OTRO',
    cliente: r.cliente || '',
    fonos: r.fonos || '',
    rut: r.rut || '',
    charla: r.charla || '',
    ats: r.ats || '',
    t_altura: r.t_altura || '',
    observacion: r.observacion || '',
    valor_servicio: r.valor_servicio || '',
    id_doc: r.id_doc || null,
    url_doc_registro: r.url_doc_registro || '',
    pdf_flujo_url: pdfUrl,
    ultimo_cambio_resumen: r.ultimo_cambio_resumen || '',
  };
}

async function listarOperacion(filters = {}, archivoBaseUrl = '') {
  const page = Math.max(1, Number(filters.page || 1) || 1);
  const pageSize = Math.min(200, Math.max(10, Number(filters.page_size || 50) || 50));
  const offset = (page - 1) * pageSize;

  const sortCol = SORT_WHITELIST[filters.sort_by] || 'fecha_operacion';
  const sortDir = String(filters.sort_dir || 'desc').toLowerCase() === 'asc' ? 'ASC' : 'DESC';

  const { whereSql, params } = buildWhereClause(filters, { includeEstado: true });
  const { whereSql: whereFacetsSql, params: facetParams } = buildWhereClause(filters, { includeEstado: false });

  const limitParamIdx = params.length + 1;
  const offsetParamIdx = params.length + 2;

  const itemsSql = `
    SELECT
      id_survey_padre, id_survey_hijo, tiene_hijos, cant_hijos, plan_mode,
      id_empresa_cliente, id_proyecto, id_load, nro_fila_excel, load_nombre_origen, load_fecha_carga,
      TO_CHAR(fecha_operacion, 'YYYY-MM-DD') AS fecha_operacion,
      TO_CHAR(fecha_plan_ini, 'YYYY-MM-DD') AS fecha_plan_ini,
      TO_CHAR(fecha_plan_fin, 'YYYY-MM-DD') AS fecha_plan_fin,
      certificadora, proyecto, ic_sap_mg, orden, gio,
      id_user_supervisor, nombre_supervisor, id_user_tecnico, nombre_tecnico, contratista,
      direccion, comuna, direccion_comuna, hora_llegada_tecnico,
      estado_srv, estado_interno, estado_ui_key, cliente, fonos, rut,
      charla, ats, t_altura, observacion, valor_servicio,
      id_doc, url_doc_registro, pdf_flujo_url, ultimo_cambio_resumen
    FROM tcnx_operacion_idx
    ${whereSql}
    ORDER BY ${sortCol} ${sortDir} NULLS LAST,
             COALESCE(nro_fila_excel, 999999) ASC,
             id_survey_padre DESC
    LIMIT $${limitParamIdx} OFFSET $${offsetParamIdx}
  `;

  const countSql = `SELECT COUNT(*)::int AS total FROM tcnx_operacion_idx ${whereSql}`;
  const facetsSql = `
    SELECT estado_ui_key, COUNT(*)::int AS cnt
    FROM tcnx_operacion_idx
    ${whereFacetsSql}
    GROUP BY estado_ui_key
  `;

  const [itemsRes, countRes, facetsRes] = await Promise.all([
    pool.query(itemsSql, [...params, pageSize, offset]),
    pool.query(countSql, params),
    pool.query(facetsSql, facetParams),
  ]);

  const total = Number(countRes.rows?.[0]?.total || 0);
  const facets = {};
  for (const row of facetsRes.rows || []) {
    facets[row.estado_ui_key] = Number(row.cnt || 0);
  }

  return {
    items: (itemsRes.rows || []).map((r) => mapListRow(r, archivoBaseUrl)),
    pagination: {
      page,
      page_size: pageSize,
      total,
      total_pages: Math.max(1, Math.ceil(total / pageSize)),
    },
    facets,
  };
}

async function obtenerDetalleOperacion(idSurveyPadre) {
  const id = Number(idSurveyPadre || 0);
  if (!id) return null;

  const [padreRes, hijosRes] = await Promise.all([
    pool.query(
      `SELECT s.*,
              TRIM(CONCAT_WS(' ', u.name_frst, u.apellido_pat, u.apellido_mat)) AS nombre_supervisor_asignado
       FROM tsrv_survey s
       LEFT JOIN tsec_users u ON u.id_user = s.id_user
       WHERE s.id_survey = $1`,
      [id]
    ),
    pool.query(
      `SELECT s.*,
              TRIM(CONCAT_WS(' ', u.name_frst, u.apellido_pat, u.apellido_mat)) AS nombre_tecnico_asignado
       FROM tsrv_survey s
       LEFT JOIN tsec_users u ON u.id_user = s.id_user
       WHERE s.id_survey_padre = $1
       ORDER BY s.id_survey ASC`,
      [id]
    ),
  ]);

  const padre = padreRes.rows?.[0] || null;
  if (!padre) return null;
  const hijos = hijosRes.rows || [];

  const surveyIds = [padre.id_survey, ...hijos.map((h) => h.id_survey)].filter(Boolean);
  const flowIds = Array.from(
    new Set([padre.id_flow, ...hijos.map((h) => h.id_flow)].filter(Boolean).map(Number))
  );

  let flujos = [];
  if (flowIds.length > 0 || surveyIds.length > 0) {
    const flowsRes = await pool.query(
      `SELECT id_flow, id_survey, id_flow_tmpl, flow_tmpl_fase, fecha_creacion, fecha_inicio, fecha_cierre, flag_cargo
       FROM tflw_flows
       WHERE id_flow = ANY($1::int[]) OR id_survey = ANY($2::int[])`,
      [flowIds, surveyIds]
    );
    const allFlowIds = Array.from(
      new Set([...flowIds, ...(flowsRes.rows || []).map((f) => Number(f.id_flow))].filter(Boolean))
    );
    let stepsRows = [];
    if (allFlowIds.length > 0) {
      const stepsRes = await pool.query(
        `SELECT st.*, f_out.name_doc_interno AS doc_out_name, f_in.name_doc_interno AS doc_in_name
         FROM tflw_flow_steps st
         LEFT JOIN tfmg_file f_out ON f_out.id_doc = st.id_doc_out
         LEFT JOIN tfmg_file f_in ON f_in.id_doc = st.id_doc_in
         WHERE st.id_flow = ANY($1::int[])
         ORDER BY st.id_flow, st.flow_tmpl_step_orden ASC, st.id_flow_stp ASC`,
        [allFlowIds]
      );
      stepsRows = stepsRes.rows || [];
    }

    const stepsByFlow = new Map();
    for (const st of stepsRows) {
      const fid = Number(st.id_flow);
      if (!stepsByFlow.has(fid)) stepsByFlow.set(fid, []);
      stepsByFlow.get(fid).push(st);
    }

    flujos = (flowsRes.rows || []).map((fl) => ({
      ...fl,
      steps: stepsByFlow.get(Number(fl.id_flow)) || [],
    }));
  }

  // Historial consolidado de estados (Padre + Hijos) ordenado descendente
  const historial = [];
  const collectHist = (row, rolLabel) => {
    const arr = row?.body_exec?.historial_estados;
    if (!Array.isArray(arr)) return;
    for (const evt of arr) {
      if (!evt || typeof evt !== 'object') continue;
      historial.push({
        ...evt,
        id_survey: row.id_survey,
        tipo_registro: rolLabel,
      });
    }
  };
  collectHist(padre, 'Padre (Supervisor)');
  for (const h of hijos) collectHist(h, 'Hijo (Técnico)');
  historial.sort((a, b) => String(b.fecha || '').localeCompare(String(a.fecha || '')));

  return {
    padre,
    hijos,
    flujos,
    historial_estados: historial,
  };
}

async function listarCargas(filters = {}) {
  const params = [];
  const clauses = [];

  const planMode = String(filters.plan_mode || 'conexion').trim() === 'plan_c' ? 'plan_c' : 'conexion';
  if (planMode === 'plan_c') {
    clauses.push(`UPPER(COALESCE(l.observaciones, '')) LIKE '%[PLAN_C]%'`);
  } else {
    clauses.push(`UPPER(COALESCE(l.observaciones, '')) NOT LIKE '%[PLAN_C]%'`);
  }

  if (filters.fecha_desde) {
    params.push(String(filters.fecha_desde).slice(0, 10) + ' 00:00:00');
    clauses.push(`l.fecha_carga >= $${params.length}::timestamp`);
  }
  if (filters.fecha_hasta) {
    params.push(String(filters.fecha_hasta).slice(0, 10) + ' 23:59:59.999');
    clauses.push(`l.fecha_carga <= $${params.length}::timestamp`);
  }

  const idxClauses = ['id_load > 0'];
  if (filters.id_empresa_cliente) {
    params.push(Number(filters.id_empresa_cliente));
    idxClauses.push(`id_empresa_cliente = $${params.length}`);
  }
  if (filters.id_proyecto) {
    params.push(Number(filters.id_proyecto));
    idxClauses.push(`id_proyecto = $${params.length}`);
  }

  const sql = `
    SELECT
      l.id_load,
      l.id_doc,
      l.id_user,
      l.fecha_carga,
      l.fecha_proyectada_ejecucion,
      l.cant_total_excel,
      l.cant_cargados,
      l.cant_rechazados,
      l.estado_carga,
      l.observaciones,
      f.name_doc_orig,
      f.name_doc_interno,
      f.path_doc,
      COALESCE(cnt.total_idx, 0)::int AS total_asignaciones_idx
    FROM tfmg_cnx_load l
    LEFT JOIN tfmg_file f ON f.id_doc = l.id_doc
    LEFT JOIN (
      SELECT id_load, COUNT(*)::int AS total_idx
      FROM tcnx_operacion_idx
      WHERE ${idxClauses.join(' AND ')}
      GROUP BY id_load
    ) cnt ON cnt.id_load = l.id_load
    WHERE ${clauses.join(' AND ')}
    ORDER BY l.fecha_carga DESC, l.id_load DESC
  `;

  const res = await pool.query(sql, params);
  return (res.rows || []).map((r) => {
    const countIdx = Number(r.total_asignaciones_idx || 0);
    const fallback = Number(r.cant_cargados || 0) || Number(r.cant_total_excel || 0) || 0;
    return {
      ...r,
      total_asignaciones: countIdx > 0 ? countIdx : fallback,
    };
  });
}

async function exportarOperacion(filters = {}, archivoBaseUrl = '') {
  const { whereSql, params } = buildWhereClause(filters, { includeEstado: true });
  const sql = `
    SELECT
      id_survey_padre, id_survey_hijo, tiene_hijos, cant_hijos, plan_mode,
      id_empresa_cliente, id_proyecto, id_load, nro_fila_excel, load_nombre_origen, load_fecha_carga,
      TO_CHAR(fecha_operacion, 'YYYY-MM-DD') AS fecha_operacion,
      TO_CHAR(fecha_plan_ini, 'YYYY-MM-DD') AS fecha_plan_ini,
      TO_CHAR(fecha_plan_fin, 'YYYY-MM-DD') AS fecha_plan_fin,
      certificadora, proyecto, ic_sap_mg, orden, gio,
      id_user_supervisor, nombre_supervisor, id_user_tecnico, nombre_tecnico, contratista,
      direccion, comuna, direccion_comuna, hora_llegada_tecnico,
      estado_srv, estado_interno, estado_ui_key, cliente, fonos, rut,
      charla, ats, t_altura, observacion, valor_servicio,
      id_doc, url_doc_registro, pdf_flujo_url, ultimo_cambio_resumen
    FROM tcnx_operacion_idx
    ${whereSql}
    ORDER BY fecha_operacion DESC NULLS LAST,
             COALESCE(nro_fila_excel, 999999) ASC,
             id_survey_padre DESC
    LIMIT 25000
  `;

  const res = await pool.query(sql, params);
  const items = (res.rows || []).map((r) => mapListRow(r, archivoBaseUrl));
  return { items, total: items.length };
}

module.exports = {
  listarOperacion,
  obtenerDetalleOperacion,
  listarCargas,
  exportarOperacion,
};

