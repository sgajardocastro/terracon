// Controlador del Parte de Produccion Diaria (PPD) ENAP.
// Tablas propias tppd_enap_* (no toca tppd_diario_actividad de servidumbres).
const pool = require("../config/postgresPool");

const SCH = process.env.DB_SCHEMA || 'sch_leansurvey_dev';
const T = (n) => `${SCH}.tppd_enap_${n}`;
const TOPE_ACTIVIDADES = 11;

const num = (v, def = 0) => {
  const n = Number(String(v ?? '').replace(',', '.'));
  return Number.isFinite(n) ? n : def;
};
const esFecha = (s) => /^\d{4}-\d{2}-\d{2}$/.test(String(s || ''));
const fail = (res, status, error, extra = {}) => res.status(status).json({ error, ...extra });

// ---------- Lectura del documento completo ----------
async function cargarParte(db, where, params) {
  const cab = (await db.query(
    `SELECT id_parte, id_proyecto, id_empresa_cliente, to_char(fecha,'YYYY-MM-DD') AS fecha, folio, estado,
            id_user_supervisor, to_char(hora_inicio,'HH24:MI') AS hora_inicio, to_char(hora_termino,'HH24:MI') AS hora_termino,
            jornada_hh, lat_ref, lon_ref, observaciones, total_hh, total_actividades, total_fotos, id_flow,
            id_archivo_pdf, url_pdf, hash_sha256, approval_exec, fecha_cierre, id_user_cierre, uuid_cliente, created_at, updated_at
     FROM ${T('parte')} ${where}`, params)).rows[0];
  if (!cab) return null;
  const id = cab.id_parte;
  const personas = (await db.query(
    `SELECT pp.id_persona, pp.presente, p.nombre, p.cargo
     FROM ${T('parte_persona')} pp JOIN ${T('persona')} p ON p.id_persona = pp.id_persona
     WHERE pp.id_parte = $1 ORDER BY p.nombre`, [id])).rows;
  const acts = (await db.query(
    `SELECT a.id_actividad, a.orden, a.codigo, m.proceso, m.actividad, a.avance_dia, a.unidad_avance, a.observacion
     FROM ${T('actividad')} a JOIN ${T('maestro_actividad')} m ON m.codigo = a.codigo
     WHERE a.id_parte = $1 ORDER BY a.orden`, [id])).rows;
  const hh = (await db.query(
    `SELECT h.id_actividad, h.id_persona, h.horas FROM ${T('hh')} h
     JOIN ${T('actividad')} a ON a.id_actividad = h.id_actividad WHERE a.id_parte = $1`, [id])).rows;
  for (const a of acts) a.hh = hh.filter(h => h.id_actividad === a.id_actividad).map(h => ({ id_persona: h.id_persona, horas: Number(h.horas) }));
  const recursos = (await db.query(
    `SELECT id_recurso, tipo, nombre, unidad, cantidad FROM ${T('recurso')} WHERE id_parte = $1 ORDER BY tipo, id_recurso`, [id])).rows;
  const fotos = (await db.query(
    `SELECT f.id_foto, f.id_archivo, f.tomada_en, f.latitud, f.longitud, f.precision_m, f.comentario, f.uuid_cliente,
            f.id_actividad, a.orden AS orden_actividad, a.codigo AS codigo_actividad
     FROM ${T('foto')} f LEFT JOIN ${T('actividad')} a ON a.id_actividad = f.id_actividad
     WHERE f.id_parte = $1 ORDER BY f.tomada_en, f.id_foto`, [id])).rows;
  return { cabecera: cab, personas, actividades: acts, recursos, fotos };
}

// ---------- Validaciones (rojo bloquea firma, ambar solo avisa) ----------
function validarDoc(doc) {
  const errores = [], avisos = [];
  const jornada = Number(doc.cabecera.jornada_hh);
  const presentes = doc.personas.filter(p => p.presente);
  const total = {};
  doc.actividades.forEach(a => a.hh.forEach(h => { total[h.id_persona] = (total[h.id_persona] || 0) + h.horas; }));
  presentes.forEach(p => {
    const t = total[p.id_persona] || 0;
    if (t > jornada) errores.push({ codigo: 'HH_EXCEDIDAS', mensaje: `${p.nombre} tiene ${t} HH y la jornada es de ${jornada} HH.`, id_persona: p.id_persona });
    else if (t < jornada) avisos.push({ codigo: 'HH_LIBRES', mensaje: `${p.nombre}: faltan ${jornada - t} HH por asignar (${t} de ${jornada}).`, id_persona: p.id_persona });
  });
  doc.actividades.forEach(a => {
    const n = a.hh.filter(h => h.horas > 0).length;
    if (n === 0) avisos.push({ codigo: 'ACT_SIN_PERSONAL', mensaje: `Actividad ${a.orden} (${a.codigo}): sin personal asignado.`, orden: a.orden });
  });
  doc.fotos.forEach((f, i) => {
    if (!String(f.comentario || '').trim()) errores.push({ codigo: 'FOTO_SIN_COMENTARIO', mensaje: `Foto ${i + 1}: falta el comentario.`, id_foto: f.id_foto });
  });
  if (!doc.actividades.length) avisos.push({ codigo: 'SIN_ACTIVIDADES', mensaje: 'El parte no tiene actividades.' });
  return { errores, avisos, firmable: errores.length === 0 };
}

class PpdEnapController {
  // GET /maestro
  async getMaestro(req, res) {
    try {
      const r = await pool.query(`SELECT codigo, proceso, actividad, contempla, orden FROM ${T('maestro_actividad')} WHERE activo ORDER BY orden`);
      return res.json({ total: r.rows.length, actividades: r.rows });
    } catch (e) { console.error('ppdEnap getMaestro', e); return fail(res, 500, 'Error al leer el maestro', { detalle: e.message }); }
  }

  // GET /personas?id_proyecto=
  async getPersonas(req, res) {
    try {
      const idp = Number(req.query.id_proyecto);
      if (!idp) return fail(res, 400, 'id_proyecto requerido');
      const r = await pool.query(`SELECT id_persona, id_proyecto, nombre, cargo, rut, activo FROM ${T('persona')} WHERE id_proyecto = $1 AND activo ORDER BY nombre`, [idp]);
      return res.json({ personas: r.rows });
    } catch (e) { console.error('ppdEnap getPersonas', e); return fail(res, 500, 'Error al leer la dotacion', { detalle: e.message }); }
  }

  // POST /personas {id_proyecto, nombre, cargo, rut}
  async postPersona(req, res) {
    try {
      const { id_proyecto, nombre, cargo, rut } = req.body || {};
      if (!Number(id_proyecto) || !String(nombre || '').trim()) return fail(res, 400, 'id_proyecto y nombre requeridos');
      const r = await pool.query(
        `INSERT INTO ${T('persona')} (id_proyecto, nombre, cargo, rut) VALUES ($1,$2,$3,$4) RETURNING id_persona, id_proyecto, nombre, cargo, rut, activo`,
        [Number(id_proyecto), String(nombre).trim(), cargo ? String(cargo).trim() : null, rut ? String(rut).trim() : null]);
      return res.status(201).json(r.rows[0]);
    } catch (e) { console.error('ppdEnap postPersona', e); return fail(res, 500, 'Error al crear la persona', { detalle: e.message }); }
  }

  // DELETE /personas/:id_persona  (baja logica)
  async deletePersona(req, res) {
    try {
      const r = await pool.query(`UPDATE ${T('persona')} SET activo = false, updated_at = NOW() WHERE id_persona = $1 RETURNING id_persona`, [Number(req.params.id_persona)]);
      if (!r.rows.length) return fail(res, 404, 'Persona no encontrada');
      return res.json({ ok: true });
    } catch (e) { console.error('ppdEnap deletePersona', e); return fail(res, 500, 'Error al dar de baja la persona', { detalle: e.message }); }
  }

  // GET /partes?id_proyecto=&desde=&hasta=
  async getPartes(req, res) {
    try {
      const idp = Number(req.query.id_proyecto);
      if (!idp) return fail(res, 400, 'id_proyecto requerido');
      const params = [idp]; let w = 'WHERE id_proyecto = $1';
      if (esFecha(req.query.desde)) { params.push(req.query.desde); w += ` AND fecha >= $${params.length}`; }
      if (esFecha(req.query.hasta)) { params.push(req.query.hasta); w += ` AND fecha <= $${params.length}`; }
      const r = await pool.query(
        `SELECT id_parte, to_char(fecha,'YYYY-MM-DD') AS fecha, folio, estado, total_hh, total_actividades, total_fotos, url_pdf, id_archivo_pdf, fecha_cierre
         FROM ${T('parte')} ${w} ORDER BY fecha DESC`, params);
      return res.json({ partes: r.rows });
    } catch (e) { console.error('ppdEnap getPartes', e); return fail(res, 500, 'Error al listar partes', { detalle: e.message }); }
  }

  // GET /parte?id_parte=  |  /parte?id_proyecto=&fecha=
  async getParte(req, res) {
    try {
      let doc;
      if (req.query.id_parte) doc = await cargarParte(pool, 'WHERE id_parte = $1', [Number(req.query.id_parte)]);
      else if (req.query.id_proyecto && esFecha(req.query.fecha)) doc = await cargarParte(pool, 'WHERE id_proyecto = $1 AND fecha = $2', [Number(req.query.id_proyecto), req.query.fecha]);
      else return fail(res, 400, 'Indica id_parte o (id_proyecto y fecha YYYY-MM-DD)');
      if (!doc) return fail(res, 404, 'Parte no encontrado');
      return res.json({ ...doc, validacion: validarDoc(doc) });
    } catch (e) { console.error('ppdEnap getParte', e); return fail(res, 500, 'Error al leer el parte', { detalle: e.message }); }
  }

  // GET /validar?id_parte=
  async getValidacion(req, res) {
    try {
      const doc = await cargarParte(pool, 'WHERE id_parte = $1', [Number(req.query.id_parte)]);
      if (!doc) return fail(res, 404, 'Parte no encontrado');
      return res.json(validarDoc(doc));
    } catch (e) { console.error('ppdEnap getValidacion', e); return fail(res, 500, 'Error al validar', { detalle: e.message }); }
  }

  // PUT /parte  -> guarda el borrador completo (idempotente por proyecto+fecha). Un parte FIRMADO no se edita.
  async putParte(req, res) {
    const b = req.body || {};
    const idp = Number(b.id_proyecto);
    if (!idp || !esFecha(b.fecha)) return fail(res, 400, 'id_proyecto y fecha (YYYY-MM-DD) requeridos');
    const personasIn = Array.isArray(b.personas) ? b.personas.map(Number).filter(Boolean) : [];
    const actsIn = Array.isArray(b.actividades) ? b.actividades : [];
    const recIn = Array.isArray(b.recursos) ? b.recursos : [];
    const fotosIn = Array.isArray(b.fotos) ? b.fotos : [];
    if (actsIn.length > TOPE_ACTIVIDADES) return fail(res, 422, `Maximo ${TOPE_ACTIVIDADES} actividades por parte`);

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const proy = (await client.query(`SELECT id_proyecto, codi_proyecto, id_empresa_cliente FROM ${SCH}.tpry_proyecto WHERE id_proyecto = $1`, [idp])).rows[0];
      if (!proy) { await client.query('ROLLBACK'); return fail(res, 404, 'Proyecto no encontrado'); }

      const ex = (await client.query(`SELECT id_parte, estado FROM ${T('parte')} WHERE id_proyecto = $1 AND fecha = $2 FOR UPDATE`, [idp, b.fecha])).rows[0];
      if (ex && ex.estado === 'FIRMADO') { await client.query('ROLLBACK'); return fail(res, 409, 'El parte ya esta firmado y no se puede modificar'); }

      // Validaciones estructurales
      const codigos = [...new Set(actsIn.map(a => String(a.codigo || '').trim()))].filter(Boolean);
      if (codigos.length) {
        const ok = (await client.query(`SELECT codigo FROM ${T('maestro_actividad')} WHERE codigo = ANY($1)`, [codigos])).rows.map(r => r.codigo);
        const mal = codigos.filter(c => !ok.includes(c));
        if (mal.length) { await client.query('ROLLBACK'); return fail(res, 422, 'Codigos de actividad inexistentes en el maestro', { codigos: mal }); }
      }
      const ordenes = actsIn.map(a => Number(a.orden));
      if (ordenes.some(o => !Number.isInteger(o) || o < 1 || o > TOPE_ACTIVIDADES) || new Set(ordenes).size !== ordenes.length) {
        await client.query('ROLLBACK'); return fail(res, 422, `Cada actividad necesita un orden unico entre 1 y ${TOPE_ACTIVIDADES}`);
      }
      const idsPersona = new Set(personasIn);
      actsIn.forEach(a => (a.hh || []).forEach(h => idsPersona.add(Number(h.id_persona))));
      if (idsPersona.size) {
        const ok = (await client.query(`SELECT id_persona FROM ${T('persona')} WHERE id_proyecto = $1 AND id_persona = ANY($2)`, [idp, [...idsPersona]])).rows.map(r => r.id_persona);
        const mal = [...idsPersona].filter(i => !ok.includes(i));
        if (mal.length) { await client.query('ROLLBACK'); return fail(res, 422, 'Personas que no pertenecen al proyecto', { id_persona: mal }); }
      }
      for (const a of actsIn) for (const h of (a.hh || [])) {
        if (!(num(h.horas, -1) >= 0)) { await client.query('ROLLBACK'); return fail(res, 422, 'Las horas deben ser un numero mayor o igual a 0'); }
      }
      for (const r of recIn) {
        if (!['EQUIPO', 'MATERIAL'].includes(r.tipo) || !String(r.nombre || '').trim() || !(num(r.cantidad) > 0)) {
          await client.query('ROLLBACK'); return fail(res, 422, 'Cada recurso necesita tipo (EQUIPO o MATERIAL), nombre y cantidad mayor a 0');
        }
      }
      for (const f of fotosIn) {
        if (!f.tomada_en || isNaN(new Date(f.tomada_en).getTime())) { await client.query('ROLLBACK'); return fail(res, 422, 'Cada foto necesita tomada_en (fecha y hora validas)'); }
      }

      // Cabecera (upsert)
      let id_parte;
      const jornada = b.jornada_hh !== undefined ? num(b.jornada_hh, 8) : 8;
      const vals = [b.id_user_supervisor ? Number(b.id_user_supervisor) : null, b.hora_inicio || null, b.hora_termino || null, jornada,
        b.lat_ref !== undefined && b.lat_ref !== null && b.lat_ref !== '' ? num(b.lat_ref) : null,
        b.lon_ref !== undefined && b.lon_ref !== null && b.lon_ref !== '' ? num(b.lon_ref) : null, b.observaciones || null];
      if (ex) {
        id_parte = ex.id_parte;
        await client.query(
          `UPDATE ${T('parte')} SET id_user_supervisor=$1, hora_inicio=$2, hora_termino=$3, jornada_hh=$4, lat_ref=$5, lon_ref=$6, observaciones=$7,
             uuid_cliente = COALESCE(uuid_cliente, $9::uuid), updated_at = NOW() WHERE id_parte = $8`, [...vals, id_parte, b.uuid_cliente || null]);
      } else {
        const ymd = b.fecha.replace(/-/g, '');
        const folio = `PPD-${String(proy.codi_proyecto || 'ENAP').replace(/-\d{4}$/, '')}-${ymd}-001`;
        const ins = await client.query(
          `INSERT INTO ${T('parte')} (id_proyecto, id_empresa_cliente, fecha, folio, id_user_supervisor, hora_inicio, hora_termino, jornada_hh, lat_ref, lon_ref, observaciones, uuid_cliente)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12::uuid) RETURNING id_parte`,
          [idp, proy.id_empresa_cliente, b.fecha, folio, ...vals, b.uuid_cliente || null]);
        id_parte = ins.rows[0].id_parte;
      }

      // Hijos: se reemplazan por completo
      await client.query(`DELETE FROM ${T('foto')} WHERE id_parte = $1`, [id_parte]);
      await client.query(`DELETE FROM ${T('recurso')} WHERE id_parte = $1`, [id_parte]);
      await client.query(`DELETE FROM ${T('actividad')} WHERE id_parte = $1`, [id_parte]);
      await client.query(`DELETE FROM ${T('parte_persona')} WHERE id_parte = $1`, [id_parte]);

      for (const idPer of idsPersona) {
        await client.query(`INSERT INTO ${T('parte_persona')} (id_parte, id_persona, presente) VALUES ($1,$2,true)`, [id_parte, idPer]);
      }
      const idPorOrden = {};
      for (const a of actsIn) {
        const r = await client.query(
          `INSERT INTO ${T('actividad')} (id_parte, orden, codigo, avance_dia, unidad_avance, observacion) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id_actividad`,
          [id_parte, Number(a.orden), String(a.codigo).trim(), a.avance_dia === '' || a.avance_dia == null ? null : num(a.avance_dia), a.unidad_avance || null, a.observacion || null]);
        idPorOrden[Number(a.orden)] = r.rows[0].id_actividad;
        for (const h of (a.hh || [])) {
          const horas = num(h.horas);
          if (horas > 0) await client.query(`INSERT INTO ${T('hh')} (id_actividad, id_persona, horas) VALUES ($1,$2,$3) ON CONFLICT (id_actividad, id_persona) DO UPDATE SET horas = EXCLUDED.horas`, [r.rows[0].id_actividad, Number(h.id_persona), horas]);
        }
      }
      for (const r of recIn) {
        await client.query(`INSERT INTO ${T('recurso')} (id_parte, tipo, nombre, unidad, cantidad) VALUES ($1,$2,$3,$4,$5)`, [id_parte, r.tipo, String(r.nombre).trim(), r.unidad || null, num(r.cantidad)]);
      }
      for (const f of fotosIn) {
        const idAct = f.orden_actividad ? (idPorOrden[Number(f.orden_actividad)] || null) : null;
        await client.query(
          `INSERT INTO ${T('foto')} (id_parte, id_actividad, id_archivo, tomada_en, latitud, longitud, precision_m, comentario, uuid_cliente)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9::uuid)`,
          [id_parte, idAct, f.id_archivo || null, f.tomada_en, f.latitud == null || f.latitud === '' ? null : num(f.latitud), f.longitud == null || f.longitud === '' ? null : num(f.longitud),
            f.precision_m == null || f.precision_m === '' ? null : num(f.precision_m), String(f.comentario || ''), f.uuid_cliente || null]);
      }

      // Totales
      await client.query(
        `UPDATE ${T('parte')} SET
           total_hh = COALESCE((SELECT SUM(h.horas) FROM ${T('hh')} h JOIN ${T('actividad')} a ON a.id_actividad = h.id_actividad WHERE a.id_parte = $1), 0),
           total_actividades = (SELECT COUNT(*) FROM ${T('actividad')} WHERE id_parte = $1),
           total_fotos = (SELECT COUNT(*) FROM ${T('foto')} WHERE id_parte = $1)
         WHERE id_parte = $1`, [id_parte]);

      const doc = await cargarParte(client, 'WHERE id_parte = $1', [id_parte]);
      await client.query('COMMIT');
      return res.status(ex ? 200 : 201).json({ ...doc, validacion: validarDoc(doc) });
    } catch (e) {
      try { await client.query('ROLLBACK'); } catch (x) { /* sin accion */ }
      console.error('ppdEnap putParte', e);
      return fail(res, 500, 'Error al guardar el parte', { detalle: e.message });
    } finally { client.release(); }
  }

  // POST /firmar {id_parte, id_user, nuevaFirma, pdfDocName, id_archivo_pdf, hash_sha256}
  async firmar(req, res) {
    const { id_parte, id_user, nuevaFirma, pdfDocName, id_archivo_pdf, hash_sha256 } = req.body || {};
    if (!Number(id_parte)) return fail(res, 400, 'id_parte requerido');
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const bloq = (await client.query(`SELECT id_parte, estado, approval_exec FROM ${T('parte')} WHERE id_parte = $1 FOR UPDATE`, [Number(id_parte)])).rows[0];
      if (!bloq) { await client.query('ROLLBACK'); return fail(res, 404, 'Parte no encontrado'); }
      if (bloq.estado === 'FIRMADO') { await client.query('ROLLBACK'); return fail(res, 409, 'El parte ya esta firmado'); }
      const doc = await cargarParte(client, 'WHERE id_parte = $1', [Number(id_parte)]);
      const val = validarDoc(doc);
      if (!val.firmable) { await client.query('ROLLBACK'); return fail(res, 422, 'El parte tiene errores que impiden la firma', { validacion: val }); }

      let exec = bloq.approval_exec;
      if (typeof exec === 'string') { try { exec = JSON.parse(exec); } catch (e) { exec = []; } }
      if (!Array.isArray(exec)) exec = [];
      if (nuevaFirma) {
        const rol = String(nuevaFirma?.firma?.rol || 'SUP_TERRENO').trim().toUpperCase();
        exec = exec.filter(i => String((i?.firma ?? i)?.rol || '').trim().toUpperCase() !== rol);
        exec.push(nuevaFirma);
      }
      const upd = await client.query(
        `UPDATE ${T('parte')} SET estado='FIRMADO', approval_exec=$1::jsonb, url_pdf=COALESCE($2,url_pdf), id_archivo_pdf=COALESCE($3,id_archivo_pdf),
           hash_sha256=COALESCE($4,hash_sha256), fecha_cierre=NOW(), id_user_cierre=$5, updated_at=NOW()
         WHERE id_parte=$6 RETURNING id_parte, folio, estado, fecha_cierre, hash_sha256`,
        [JSON.stringify(exec), pdfDocName || null, id_archivo_pdf || null, hash_sha256 || null, id_user ? Number(id_user) : null, Number(id_parte)]);
      await client.query('COMMIT');
      return res.json({ ok: true, message: 'Parte firmado', parte: upd.rows[0], validacion: val });
    } catch (e) {
      try { await client.query('ROLLBACK'); } catch (x) { /* sin accion */ }
      console.error('ppdEnap firmar', e);
      return fail(res, 500, 'Error al firmar el parte', { detalle: e.message });
    } finally { client.release(); }
  }
}

module.exports = new PpdEnapController();
module.exports._validarDoc = validarDoc;
