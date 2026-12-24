
const pool = require("../config/postgresPool");

const toNumberSafe = (v) => {
  const n = Number(String(v ?? '').replace(',', '.'));
  return Number.isFinite(n) ? n : 0;
};

class PpdController {
  async getJornada(req, res) {
    try {
      const id_proyecto = Number(req.query.id_proyecto);
      const fecha = String(req.query.fecha || '').trim();

      if (!id_proyecto || !fecha) {
        return res.status(400).json({ error: "Parámetros id_proyecto y fecha requeridos" });
      }

      const headerQ = `
        SELECT * FROM sch_leansurvey_qa.tppd_diario_actividad 
        WHERE id_proyecto = $1 AND fecha = $2;
      `;
      const headerRes = await pool.query(headerQ, [id_proyecto, fecha]);
      const cabecera = headerRes.rows[0] || null;

      const detailQ = `
        SELECT d.*, u.name_frst, u.name_sec, u.apellido_pat, u.apellido_mat, u.email
        FROM sch_leansurvey_qa.tppd_diario_actividad_detalle d
        JOIN sch_leansurvey_qa.tppd_diario_actividad c ON c.id_ppd_diario = d.id_ppd_diario
        LEFT JOIN sch_leansurvey_qa.tsec_users u ON u.id_user = d.id_user_supervisor
        WHERE c.id_proyecto = $1 AND c.fecha = $2
        ORDER BY d.codigo_edt, d.id_ppd_detalle;
      `;
      const detailRes = await pool.query(detailQ, [id_proyecto, fecha]);
      const detalles = detailRes.rows;

      const ganttQ = `
        SELECT id_tarea, id_tarea_padre, codigo_edt, nombre_tarea, nivel, unidad, equipos_json, json_data
        FROM sch_leansurvey_qa.tpry_gantt_tarea_v3
        WHERE id_proyecto = $1
        ORDER BY codigo_edt;
      `;
      const ganttRes = await pool.query(ganttQ, [id_proyecto]);
      
      const tareasGantt = ganttRes.rows.map(t => {
        let diarios = t.json_data;
        if (typeof diarios === 'string') {
          try { diarios = JSON.parse(diarios); } catch(e) { diarios = []; }
        }
        if (!Array.isArray(diarios)) diarios = [];
        const entryDia = diarios.find(d => (d.fecha || d.date || d.dia) === fecha) || null;
        
        return {
          id_tarea: t.id_tarea,
          id_tarea_padre: t.id_tarea_padre,
          codigo_edt: t.codigo_edt,
          nombre_tarea: t.nombre_tarea,
          nivel: t.nivel,
          unidad: t.unidad,
          equipos_json: t.equipos_json,
          json_data: diarios,
          plan_dia: entryDia ? toNumberSafe(entryDia.value ?? entryDia.plan ?? entryDia.horasPlanificadas ?? 0) : 0,
          real_dia: entryDia ? toNumberSafe(entryDia.real ?? entryDia.pk_avance_diario ?? entryDia.horasRealizadas ?? 0) : 0,
          entry_dia: entryDia
        };
      });

      return res.status(200).json({
        ok: true,
        fecha,
        id_proyecto,
        cabecera,
        detalles,
        tareasGantt
      });

    } catch (err) {
      console.error("Error en getJornada QA:", err);
      return res.status(500).json({ error: "Error interno al consultar jornada", detalle: err.message });
    }
  }

  async postActividad(req, res) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const {
        id_proyecto,
        id_empresa_cliente,
        fecha,
        id_user_supervisor,
        id_tarea,
        codigo_edt,
        nombre_tarea,
        partida,
        segmento,
        es_programada_gantt = true,
        patrullas = '',
        oleoducto = '',
        linea = '',
        pk_inicio = '',
        pk_final = '',
        km_avance = 0,
        camaras_realizadas = 0,
        camaras_seleccionadas = [],
        horas_realizadas = 0,
        horas_traslado = 0,
        horas_planificadas = 0,
        total_calicatas = 0,
        reposicion_pilar = 0,
        total_hitos_pintados = 0,
        instalacion_senaletica = 0,
        observaciones = '',
        latitud = null,
        longitud = null
      } = req.body;

      if (!id_proyecto || !fecha || !id_user_supervisor || !nombre_tarea) {
        await client.query('ROLLBACK');
        return res.status(400).json({ error: "Campos obligatorios faltantes" });
      }

      const headerQ = `
        INSERT INTO sch_leansurvey_qa.tppd_diario_actividad (id_proyecto, id_empresa_cliente, fecha, codigo_documento, estado)
        VALUES ($1, $2, $3, $4, 'BORRADOR')
        ON CONFLICT (id_proyecto, fecha) DO UPDATE SET updated_at = NOW()
        RETURNING id_ppd_diario;
      `;
      const docCode = `PPD-SONACOL-${fecha}`;
      const headerRes = await client.query(headerQ, [id_proyecto, id_empresa_cliente || 3, fecha, docCode]);
      const id_ppd_diario = headerRes.rows[0].id_ppd_diario;

      let id_ppd_detalle = req.body.id_ppd_detalle ? Number(req.body.id_ppd_detalle) : null;

      if (!id_ppd_detalle) {
        const findQ = `
          SELECT id_ppd_detalle FROM sch_leansurvey_qa.tppd_diario_actividad_detalle
          WHERE id_ppd_diario = $1 AND id_user_supervisor = $2 AND id_tarea = $3
          ORDER BY id_ppd_detalle ASC
          LIMIT 1;
        `;
        const findRes = await client.query(findQ, [id_ppd_diario, id_user_supervisor, String(id_tarea || '')]);
        if (findRes.rows.length) {
          id_ppd_detalle = findRes.rows[0].id_ppd_detalle;
        }
      }

      if (id_ppd_detalle) {
        const updDetailQ = `
          UPDATE sch_leansurvey_qa.tppd_diario_actividad_detalle SET
            codigo_edt = $1, nombre_tarea = $2, partida = $3, segmento = $4,
            patrullas = $5, oleoducto = $6, linea = $7, pk_inicio = $8, pk_final = $9,
            km_avance = $10, camaras_realizadas = $11, camaras_seleccionadas = $12,
            horas_realizadas = $13, horas_traslado = $14, horas_planificadas = $15,
            total_calicatas = $16, reposicion_pilar = $17, total_hitos_pintados = $18,
            instalacion_senaletica = $19, observaciones = $20, latitud = $21, longitud = $22,
            updated_at = NOW()
          WHERE id_ppd_detalle = $23 AND id_ppd_diario = $24
          RETURNING id_ppd_detalle;
        `;
        const updRes = await client.query(updDetailQ, [
          codigo_edt || '', nombre_tarea, partida || '', segmento || 'servidumbre',
          patrullas, oleoducto, linea, pk_inicio, pk_final,
          toNumberSafe(km_avance), Number(camaras_realizadas) || 0, JSON.stringify(camaras_seleccionadas || []),
          toNumberSafe(horas_realizadas), toNumberSafe(horas_traslado), toNumberSafe(horas_planificadas),
          Number(total_calicatas) || 0, Number(reposicion_pilar) || 0, Number(total_hitos_pintados) || 0,
          Number(instalacion_senaletica) || 0, observaciones, latitud, longitud,
          id_ppd_detalle, id_ppd_diario
        ]);
        if (updRes.rows.length) id_ppd_detalle = updRes.rows[0].id_ppd_detalle;
      } else {
        const insDetailQ = `
          INSERT INTO sch_leansurvey_qa.tppd_diario_actividad_detalle (
            id_ppd_diario, id_user_supervisor, id_tarea, codigo_edt, nombre_tarea, partida, segmento,
            es_programada_gantt, patrullas, oleoducto, linea, pk_inicio, pk_final, km_avance,
            camaras_realizadas, camaras_seleccionadas, horas_realizadas, horas_traslado, horas_planificadas,
            total_calicatas, reposicion_pilar, total_hitos_pintados, instalacion_senaletica, observaciones,
            latitud, longitud
          ) VALUES (
            $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26
          ) RETURNING id_ppd_detalle;
        `;
        const insRes = await client.query(insDetailQ, [
          id_ppd_diario, id_user_supervisor, String(id_tarea || ''), codigo_edt || '', nombre_tarea,
          partida || '', segmento || 'servidumbre', Boolean(es_programada_gantt), patrullas,
          oleoducto, linea, pk_inicio, pk_final, toNumberSafe(km_avance), Number(camaras_realizadas) || 0,
          JSON.stringify(camaras_seleccionadas || []), toNumberSafe(horas_realizadas),
          toNumberSafe(horas_traslado), toNumberSafe(horas_planificadas), Number(total_calicatas) || 0,
          Number(reposicion_pilar) || 0, Number(total_hitos_pintados) || 0, Number(instalacion_senaletica) || 0,
          observaciones, latitud, longitud
        ]);
        id_ppd_detalle = insRes.rows[0].id_ppd_detalle;
      }

      const updateTotalsQ = `
        UPDATE sch_leansurvey_qa.tppd_diario_actividad c
        SET 
          total_km = COALESCE(sub.sum_km, 0),
          total_camaras = COALESCE(sub.sum_cam, 0),
          total_hh = COALESCE(sub.sum_hh, 0),
          total_actividades = COALESCE(sub.count_acts, 0),
          updated_at = NOW()
        FROM (
          SELECT id_ppd_diario, 
                 SUM(km_avance) as sum_km,
                 SUM(camaras_realizadas) as sum_cam,
                 SUM(horas_realizadas) as sum_hh,
                 COUNT(*) as count_acts
          FROM sch_leansurvey_qa.tppd_diario_actividad_detalle
          WHERE id_ppd_diario = $1
          GROUP BY id_ppd_diario
        ) sub
        WHERE c.id_ppd_diario = $1;
      `;
      await client.query(updateTotalsQ, [id_ppd_diario]);

      const numTaskId = Number(id_tarea);
      if (Number.isFinite(numTaskId) && numTaskId > 0) {
        const taskQ = `SELECT json_data FROM sch_leansurvey_qa.tpry_gantt_tarea_v3 WHERE id_tarea = $1;`;
        const taskRes = await client.query(taskQ, [numTaskId]);
        if (taskRes.rows.length) {
          let jData = taskRes.rows[0].json_data;
          if (typeof jData === 'string') {
            try { jData = JSON.parse(jData); } catch(e) { jData = []; }
          }
          if (!Array.isArray(jData)) jData = [];

          const realValue = toNumberSafe(km_avance) > 0 ? String(toNumberSafe(km_avance)) : (Number(camaras_realizadas) > 0 ? String(camaras_realizadas) : String(toNumberSafe(horas_realizadas)));
          const entryIdx = jData.findIndex(d => (d.fecha || d.date || d.dia) === fecha);
          
          const newEntry = {
            fecha,
            real: realValue,
            value: toNumberSafe(horas_planificadas),
            pk_avance_diario: String(km_avance || ''),
            pkAvanceDiario: String(km_avance || ''),
            pk_inicio: pk_inicio,
            pk_final: pk_final,
            oleoducto: oleoducto,
            linea: linea,
            horasRealizadas: toNumberSafe(horas_realizadas),
            horas_realizadas: toNumberSafe(horas_realizadas),
            horasTraslado: toNumberSafe(horas_traslado),
            horas_traslado: toNumberSafe(horas_traslado),
            observaciones: observaciones,
            id_user: id_user_supervisor,
            id_ppd_detalle: id_ppd_detalle
          };

          if (entryIdx >= 0) {
            jData[entryIdx] = { ...jData[entryIdx], ...newEntry };
          } else {
            jData.push(newEntry);
          }
          jData.sort((a, b) => String(a.fecha || '').localeCompare(String(b.fecha || '')));

          await client.query(
            `UPDATE sch_leansurvey_qa.tpry_gantt_tarea_v3 SET json_data = $1 WHERE id_tarea = $2;`,
            [JSON.stringify(jData), numTaskId]
          );
        }
      }

      await client.query('COMMIT');
      return res.status(200).json({
        ok: true,
        message: "Actividad guardada y sincronizada con éxito",
        id_ppd_diario,
        id_ppd_detalle
      });

    } catch (err) {
      await client.query('ROLLBACK');
      console.error("Error en postActividad QA:", err);
      return res.status(500).json({ error: "Error al guardar actividad", detalle: err.message });
    } finally {
      client.release();
    }
  }

  async firmarPpd(req, res) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const { id_ppd_diario, id_proyecto, fecha, nuevaFirma, pdfDocName, id_user } = req.body;

      if (!id_ppd_diario && (!id_proyecto || !fecha)) {
        await client.query('ROLLBACK');
        return res.status(400).json({ error: "id_ppd_diario o (id_proyecto y fecha) requerido" });
      }

      let whereClause = "WHERE id_ppd_diario = $1";
      let params = [Number(id_ppd_diario)];
      if (!id_ppd_diario) {
        whereClause = "WHERE id_proyecto = $1 AND fecha = $2";
        params = [Number(id_proyecto), String(fecha).trim()];
      }

      const getQ = `SELECT id_ppd_diario, approval_exec FROM sch_leansurvey_qa.tppd_diario_actividad ${whereClause};`;
      const getRes = await client.query(getQ, params);
      if (!getRes.rows.length) {
        await client.query('ROLLBACK');
        return res.status(404).json({ error: "Parte diario no encontrado" });
      }

      const pId = getRes.rows[0].id_ppd_diario;
      let currentExec = getRes.rows[0].approval_exec;
      if (typeof currentExec === 'string') {
        try { currentExec = JSON.parse(currentExec); } catch(e) { currentExec = []; }
      }
      if (!Array.isArray(currentExec)) currentExec = [];

      if (nuevaFirma) {
        const rol = nuevaFirma?.firma?.rol || 'AVAN_APRB';
        currentExec = currentExec.filter(item => {
          const f = item?.firma ?? item;
          return String(f?.rol || '').trim().toUpperCase() !== String(rol).trim().toUpperCase();
        });
        currentExec.push(nuevaFirma);
      }

      const updQ = `
        UPDATE sch_leansurvey_qa.tppd_diario_actividad SET
          estado = 'APROBADO',
          url_pdf = $1,
          approval_exec = $2,
          fecha_cierre = NOW(),
          id_user_cierre = $3,
          updated_at = NOW()
        WHERE id_ppd_diario = $4
        RETURNING *;
      `;
      const updRes = await client.query(updQ, [
        pdfDocName || null,
        JSON.stringify(currentExec),
        id_user ? Number(id_user) : null,
        pId
      ]);

      await client.query('COMMIT');
      return res.status(200).json({
        ok: true,
        message: "Parte diario firmado y aprobado con éxito",
        cabecera: updRes.rows[0]
      });
    } catch (err) {
      await client.query('ROLLBACK');
      console.error("Error en firmarPpd QA:", err);
      return res.status(500).json({ error: "Error al firmar parte diario", detalle: err.message });
    } finally {
      client.release();
    }
  }

  async reabrirPpd(req, res) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const { id_ppd_diario, id_proyecto, fecha, id_user } = req.body;

      if (!id_ppd_diario && (!id_proyecto || !fecha)) {
        await client.query('ROLLBACK');
        return res.status(400).json({ error: "id_ppd_diario o (id_proyecto y fecha) requerido" });
      }

      let whereClause = "WHERE id_ppd_diario = $1";
      let params = [Number(id_ppd_diario)];
      if (!id_ppd_diario) {
        whereClause = "WHERE id_proyecto = $1 AND fecha = $2";
        params = [Number(id_proyecto), String(fecha).trim()];
      }

      const updQ = `
        UPDATE sch_leansurvey_qa.tppd_diario_actividad SET
          estado = 'BORRADOR',
          url_pdf = NULL,
          approval_exec = '[]'::jsonb,
          fecha_cierre = NULL,
          id_user_cierre = NULL,
          updated_at = NOW()
        ${whereClause}
        RETURNING *;
      `;
      const updRes = await client.query(updQ, params);
      if (!updRes.rows.length) {
        await client.query('ROLLBACK');
        return res.status(404).json({ error: "Parte diario no encontrado" });
      }

      await client.query('COMMIT');
      return res.status(200).json({
        ok: true,
        message: "Parte diario reabierto a BORRADOR con éxito",
        cabecera: updRes.rows[0]
      });
    } catch (err) {
      await client.query('ROLLBACK');
      console.error("Error en reabrirPpd QA:", err);
      return res.status(500).json({ error: "Error al reabrir parte diario", detalle: err.message });
    } finally {
      client.release();
    }
  }

  async getDiario(req, res) {
    try {
      const id_proyecto = Number(req.query.id_proyecto);
      const fecha = String(req.query.fecha || '').trim();

      if (!id_proyecto || !fecha) {
        return res.status(400).json({ error: "Parámetros id_proyecto y fecha requeridos" });
      }

      const q = `
        SELECT 
          c.id_ppd_diario, c.id_proyecto, c.fecha, c.correlativo_contrato, c.codigo_documento, c.estado,
          c.total_km, c.total_camaras, c.total_hh, c.total_actividades, c.url_pdf, c.approval_exec,
          d.id_ppd_detalle, d.id_user_supervisor, d.id_tarea, d.codigo_edt, d.nombre_tarea,
          d.partida, d.segmento, d.es_programada_gantt, d.patrullas, d.oleoducto, d.linea,
          d.pk_inicio, d.pk_final, d.km_avance, d.camaras_realizadas, d.camaras_seleccionadas,
          d.horas_realizadas, d.horas_traslado, d.horas_planificadas, d.total_calicatas,
          d.reposicion_pilar, d.total_hitos_pintados, d.instalacion_senaletica, d.observaciones,
          d.latitud, d.longitud,
          u.name_frst, u.name_sec, u.apellido_pat, u.apellido_mat, u.email
        FROM sch_leansurvey_qa.tppd_diario_actividad c
        LEFT JOIN sch_leansurvey_qa.tppd_diario_actividad_detalle d ON d.id_ppd_diario = c.id_ppd_diario
        LEFT JOIN sch_leansurvey_qa.tsec_users u ON u.id_user = d.id_user_supervisor
        WHERE c.id_proyecto = $1 AND c.fecha = $2
        ORDER BY d.codigo_edt, d.id_ppd_detalle;
      `;

      const result = await pool.query(q, [id_proyecto, fecha]);
      if (!result.rows.length) {
        return res.status(200).json({ ok: true, encontrado: false, cabecera: null, actividades: [] });
      }

      const first = result.rows[0];
      const cabecera = {
        id_ppd_diario: first.id_ppd_diario,
        id_proyecto: first.id_proyecto,
        fecha: first.fecha,
        correlativo_contrato: first.correlativo_contrato,
        codigo_documento: first.codigo_documento,
        estado: first.estado,
        total_km: first.total_km,
        total_camaras: first.total_camaras,
        total_hh: first.total_hh,
        total_actividades: first.total_actividades,
        url_pdf: first.url_pdf,
        approval_exec: first.approval_exec
      };

      const actividades = result.rows.filter(r => r.id_ppd_detalle != null).map(r => ({
        id_ppd_detalle: r.id_ppd_detalle,
        id_user_supervisor: r.id_user_supervisor,
        supervisor_nombre: [r.name_frst, r.name_sec, r.apellido_pat].filter(Boolean).join(' ') || r.email || 'Supervisor',
        id_tarea: r.id_tarea,
        codigo_edt: r.codigo_edt,
        nombre_tarea: r.nombre_tarea,
        partida: r.partida,
        segmento: r.segmento,
        es_programada_gantt: r.es_programada_gantt,
        patrullas: r.patrullas,
        oleoducto: r.oleoducto,
        linea: r.linea,
        pk_inicio: r.pk_inicio,
        pk_final: r.pk_final,
        km_avance: r.km_avance,
        camaras_realizadas: r.camaras_realizadas,
        camaras_seleccionadas: r.camaras_seleccionadas,
        horas_realizadas: r.horas_realizadas,
        horas_traslado: r.horas_traslado,
        horas_planificadas: r.horas_planificadas,
        total_calicatas: r.total_calicatas,
        reposicion_pilar: r.reposicion_pilar,
        total_hitos_pintados: r.total_hitos_pintados,
        instalacion_senaletica: r.instalacion_senaletica,
        observaciones: r.observaciones,
        latitud: r.latitud,
        longitud: r.longitud
      }));

      return res.status(200).json({
        ok: true,
        encontrado: true,
        cabecera,
        actividades
      });

    } catch (err) {
      console.error("Error en getDiario QA:", err);
      return res.status(500).json({ error: "Error al obtener reporte diario", detalle: err.message });
    }
  }

  async getResumen(req, res) {
    try {
      const id_proyecto = Number(req.query.id_proyecto);
      const fecha_desde = req.query.fecha_desde ? String(req.query.fecha_desde).trim() : null;
      const fecha_hasta = req.query.fecha_hasta ? String(req.query.fecha_hasta).trim() : null;

      if (!id_proyecto) {
        return res.status(400).json({ error: "Parámetro id_proyecto requerido" });
      }

      let whereClause = "WHERE c.id_proyecto = $1";
      const params = [id_proyecto];

      if (fecha_desde && fecha_hasta) {
        params.push(fecha_desde, fecha_hasta);
        whereClause += " AND c.fecha BETWEEN $2 AND $3";
      }

      const q = `
        SELECT 
          c.id_ppd_diario, c.id_proyecto, c.fecha, c.correlativo_contrato, c.codigo_documento, c.estado,
          c.total_km, c.total_camaras, c.total_hh, c.total_actividades, c.url_pdf, c.approval_exec,
          JSON_AGG(
            JSON_BUILD_OBJECT(
              'id_ppd_detalle', d.id_ppd_detalle,
              'id_tarea', d.id_tarea,
              'codigo_edt', d.codigo_edt,
              'nombre_tarea', d.nombre_tarea,
              'partida', d.partida,
              'segmento', d.segmento,
              'patrullas', d.patrullas,
              'oleoducto', d.oleoducto,
              'linea', d.linea,
              'pk_inicio', d.pk_inicio,
              'pk_final', d.pk_final,
              'km_avance', d.km_avance,
              'camaras_realizadas', d.camaras_realizadas,
              'horas_realizadas', d.horas_realizadas,
              'horas_traslado', d.horas_traslado,
              'observaciones', d.observaciones,
              'latitud', d.latitud,
              'longitud', d.longitud,
              'supervisor_nombre', COALESCE(NULLIF(CONCAT_WS(' ', u.name_frst, u.apellido_pat), ''), u.email, 'Supervisor')
            ) ORDER BY d.codigo_edt, d.id_ppd_detalle
          ) FILTER (WHERE d.id_ppd_detalle IS NOT NULL) as actividades
        FROM sch_leansurvey_qa.tppd_diario_actividad c
        LEFT JOIN sch_leansurvey_qa.tppd_diario_actividad_detalle d ON d.id_ppd_diario = c.id_ppd_diario
        LEFT JOIN sch_leansurvey_qa.tsec_users u ON u.id_user = d.id_user_supervisor
        ${whereClause}
        GROUP BY c.id_ppd_diario, c.correlativo_contrato
        ORDER BY c.fecha DESC;
      `;

      const result = await pool.query(q, params);
      return res.status(200).json({
        ok: true,
        datos: result.rows
      });

    } catch (err) {
      console.error("Error en getResumen QA:", err);
      return res.status(500).json({ error: "Error al obtener resumen de PPDs", detalle: err.message });
    }
  }

  async deleteActividad(req, res) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      let id_ppd_detalle = req.params.id_ppd_detalle ? Number(req.params.id_ppd_detalle) : null;
      const { id_proyecto, fecha, id_tarea, id_user_supervisor } = req.query;

      let item = null;
      if (id_ppd_detalle && Number.isFinite(id_ppd_detalle) && id_ppd_detalle > 0) {
        const getQ = `
          SELECT d.*, c.fecha, c.id_proyecto 
          FROM sch_leansurvey_qa.tppd_diario_actividad_detalle d
          JOIN sch_leansurvey_qa.tppd_diario_actividad c ON c.id_ppd_diario = d.id_ppd_diario
          WHERE d.id_ppd_detalle = $1;
        `;
        const getRes = await client.query(getQ, [id_ppd_detalle]);
        if (getRes.rows.length) item = getRes.rows[0];
      } else if (id_proyecto && fecha && id_tarea) {
        const getQ = `
          SELECT d.*, c.fecha, c.id_proyecto 
          FROM sch_leansurvey_qa.tppd_diario_actividad_detalle d
          JOIN sch_leansurvey_qa.tppd_diario_actividad c ON c.id_ppd_diario = d.id_ppd_diario
          WHERE c.id_proyecto = $1 AND c.fecha = $2 AND d.id_tarea = $3
          ${id_user_supervisor ? 'AND d.id_user_supervisor = $4' : ''}
          ORDER BY d.id_ppd_detalle DESC
          LIMIT 1;
        `;
        const params = id_user_supervisor ? [Number(id_proyecto), fecha, String(id_tarea), Number(id_user_supervisor)] : [Number(id_proyecto), fecha, String(id_tarea)];
        const getRes = await client.query(getQ, params);
        if (getRes.rows.length) item = getRes.rows[0];
      }

      if (!item) {
        await client.query('ROLLBACK');
        return res.status(200).json({ ok: true, message: "No había actividad para eliminar" });
      }

      await client.query(`DELETE FROM sch_leansurvey_qa.tppd_diario_actividad_detalle WHERE id_ppd_detalle = $1;`, [item.id_ppd_detalle]);

      const updateTotalsQ = `
        UPDATE sch_leansurvey_qa.tppd_diario_actividad c
        SET 
          total_km = COALESCE(sub.sum_km, 0),
          total_camaras = COALESCE(sub.sum_cam, 0),
          total_hh = COALESCE(sub.sum_hh, 0),
          total_actividades = COALESCE(sub.count_acts, 0),
          updated_at = NOW()
        FROM (
          SELECT id_ppd_diario, 
                 SUM(km_avance) as sum_km,
                 SUM(camaras_realizadas) as sum_cam,
                 SUM(horas_realizadas) as sum_hh,
                 COUNT(*) as count_acts
          FROM sch_leansurvey_qa.tppd_diario_actividad_detalle
          WHERE id_ppd_diario = $1
          GROUP BY id_ppd_diario
        ) sub
        WHERE c.id_ppd_diario = $1;
      `;
      await client.query(updateTotalsQ, [item.id_ppd_diario]);

      const numTaskId = Number(item.id_tarea);
      if (Number.isFinite(numTaskId) && numTaskId > 0) {
        const taskQ = `SELECT json_data FROM sch_leansurvey_qa.tpry_gantt_tarea_v3 WHERE id_tarea = $1;`;
        const taskRes = await client.query(taskQ, [numTaskId]);
        if (taskRes.rows.length) {
          let jData = taskRes.rows[0].json_data;
          if (typeof jData === 'string') {
            try { jData = JSON.parse(jData); } catch(e) { jData = []; }
          }
          if (Array.isArray(jData)) {
            const fechaStr = typeof item.fecha === 'string' ? item.fecha.substring(0, 10) : item.fecha.toISOString().substring(0, 10);
            jData = jData.filter(d => (d.fecha || d.date || d.dia) !== fechaStr);
            await client.query(
              `UPDATE sch_leansurvey_qa.tpry_gantt_tarea_v3 SET json_data = $1 WHERE id_tarea = $2;`,
              [JSON.stringify(jData), numTaskId]
            );
          }
        }
      }

      await client.query('COMMIT');
      return res.status(200).json({ ok: true, message: "Actividad eliminada correctamente", id_ppd_detalle: item.id_ppd_detalle });

    } catch (err) {
      await client.query('ROLLBACK');
      console.error("Error en deleteActividad QA:", err);
      return res.status(500).json({ error: "Error al eliminar actividad", detalle: err.message });
    } finally {
      client.release();
    }
  }
}

module.exports = new PpdController();

