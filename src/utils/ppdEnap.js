// Logica pura del PPD ENAP (sin dependencias de Vue): fechas, estados, validacion y payload.
export const PPD_ENAP_PROYECTO = Number(process.env.VUE_APP_PPD_ENAP_PROYECTO || 11)
export const TOPE_ACTIVIDADES = 11
export const JORNADA_DEFECTO = 8

export const EQUIPOS = ['Camioneta', 'Excavadora', 'Camión pluma', 'Retroexcavadora', 'Camión cama baja', 'Camión 3/4', 'Placa o rodillo compactador', 'Generador (KVA)', 'Esmeril angular 7"', 'Esmeril angular 4 1/2"', 'Taladro', 'Sierra eléctrica', 'Bomba sumergible 3"', 'Bomba sumergible 4"', 'Bomba sumergible 6"', 'Moto bomba']
export const MATERIALES = ['Primer', 'Cinta INT 665', 'Cinta EXT 665', 'Termocontraible', 'Rock Shield', 'Papel Film', 'Gratas 4 1/2"', 'Gratas 7"', 'Sacos plásticos', 'Chocos 4x4', 'Pertigas', 'Eslinga 2m', 'Tecles cadena 3ton', 'Andamio (cuerpos)', 'Polines 3" a 4"', 'Alambre púa', 'Pino 2x3', 'Pino 2x2', 'Estabilizado', 'Bolones', 'Arena', 'Barreras duras']

const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']

export const pad = (n) => String(n).padStart(2, '0')
export const toYmd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const fromYmd = (s) => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, m - 1, d) }
export const hoyYmd = () => toYmd(new Date())
export const fDate = (d) => `${pad(d.getDate())}-${pad(d.getMonth() + 1)}-${d.getFullYear()}`
export const fTime = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
export const diaLargo = (ymd) => { const d = fromYmd(ymd); return `${DIAS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}` }
export const diaCorto = (ymd) => { const d = fromYmd(ymd); return `${DIAS[d.getDay()].slice(0, 3)} ${pad(d.getDate())}-${MESES[d.getMonth()].slice(0, 3)}` }
export const letraDia = (ymd) => DIAS[fromYmd(ymd).getDay()].slice(0, 1)
export const esFinDeSemana = (ymd) => { const w = fromYmd(ymd).getDay(); return w === 0 || w === 6 }
export const fmt = (n) => (Math.round(Number(n || 0) * 10) / 10).toString().replace('.', ',')

export function uuid() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID()
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => { const r = (Math.random() * 16) | 0; return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16) })
}

/** Linea de tiempo de los ultimos `n` dias (hoy primero) con el estado de cada uno. */
export function construirDias(partes, n = 10, hoy = hoyYmd()) {
  const porFecha = {}
  ;(partes || []).forEach((p) => { porFecha[p.fecha] = p })
  const out = []
  const base = fromYmd(hoy)
  for (let k = 0; k < n; k++) {
    const d = new Date(base); d.setDate(d.getDate() - k)
    const fecha = toYmd(d)
    const p = porFecha[fecha] || null
    let estado
    if (p && p.estado === 'FIRMADO') estado = 'signed'
    else if (k === 0) estado = 'today'
    else if (p) estado = 'pending'
    else estado = esFinDeSemana(fecha) ? 'none' : 'missing'
    out.push({ fecha, estado, parte: p })
  }
  return out
}

export function estadoVacio(id_proyecto, fecha) {
  return {
    id_parte: null, folio: null, estado: 'BORRADOR', id_proyecto, fecha,
    jornada_hh: JORNADA_DEFECTO, hora_inicio: '08:00', hora_termino: '18:00', lat_ref: null, lon_ref: null, observaciones: '',
    uuid_cliente: uuid(), personas: [], actividades: [], equipos: {}, materiales: {}, fotos: []
  }
}

/** Convierte el documento del backend en el estado editable. */
export function estadoDesdeDoc(doc) {
  const c = doc.cabecera
  const acts = (doc.actividades || []).map((a) => ({
    orden: a.orden, codigo: a.codigo, avance_dia: a.avance_dia == null ? '' : String(a.avance_dia), unidad_avance: a.unidad_avance || 'm',
    hh: Object.fromEntries((a.hh || []).map((h) => [h.id_persona, Number(h.horas)]))
  }))
  const equipos = {}; const materiales = {}
  ;(doc.recursos || []).forEach((r) => { (r.tipo === 'EQUIPO' ? equipos : materiales)[r.nombre] = Number(r.cantidad) })
  return {
    id_parte: c.id_parte, folio: c.folio, estado: c.estado, id_proyecto: c.id_proyecto, fecha: c.fecha,
    jornada_hh: Number(c.jornada_hh), hora_inicio: c.hora_inicio || '', hora_termino: c.hora_termino || '',
    lat_ref: c.lat_ref == null ? null : Number(c.lat_ref), lon_ref: c.lon_ref == null ? null : Number(c.lon_ref),
    observaciones: c.observaciones || '', uuid_cliente: c.uuid_cliente || uuid(), url_pdf: c.url_pdf || null, hash_sha256: c.hash_sha256 || null,
    personas: (doc.personas || []).filter((p) => p.presente).map((p) => p.id_persona),
    actividades: acts, equipos, materiales,
    fotos: (doc.fotos || []).map((f) => ({
      uuid_cliente: f.uuid_cliente || uuid(), id_archivo: f.id_archivo, tomada_en: f.tomada_en, latitud: f.latitud == null ? null : Number(f.latitud),
      longitud: f.longitud == null ? null : Number(f.longitud), precision_m: f.precision_m == null ? null : Number(f.precision_m),
      comentario: f.comentario || '', codigo_actividad: f.codigo_actividad || ''
    }))
  }
}

/** Convierte el estado editable en el cuerpo de PUT /parte. */
export function payloadDesdeEstado(s) {
  const ordenPorCodigo = {}
  s.actividades.forEach((a) => { if (a.codigo) ordenPorCodigo[a.codigo] = a.orden })
  const recursos = []
  Object.entries(s.equipos || {}).forEach(([nombre, cantidad]) => { if (cantidad > 0) recursos.push({ tipo: 'EQUIPO', nombre, cantidad }) })
  Object.entries(s.materiales || {}).forEach(([nombre, cantidad]) => { if (cantidad > 0) recursos.push({ tipo: 'MATERIAL', nombre, cantidad }) })
  return {
    id_proyecto: s.id_proyecto, fecha: s.fecha, jornada_hh: s.jornada_hh, hora_inicio: s.hora_inicio || null, hora_termino: s.hora_termino || null,
    lat_ref: s.lat_ref, lon_ref: s.lon_ref, observaciones: s.observaciones || null, id_user_supervisor: s.id_user_supervisor || null, uuid_cliente: s.uuid_cliente,
    personas: s.personas,
    actividades: s.actividades.filter((a) => a.codigo).map((a) => ({
      orden: a.orden, codigo: a.codigo, avance_dia: a.avance_dia === '' || a.avance_dia == null ? null : Number(a.avance_dia), unidad_avance: a.unidad_avance || null,
      hh: Object.entries(a.hh || {}).filter(([, h]) => h > 0).map(([id_persona, horas]) => ({ id_persona: Number(id_persona), horas }))
    })),
    recursos,
    fotos: s.fotos.map((f) => ({
      uuid_cliente: f.uuid_cliente, id_archivo: f.id_archivo, tomada_en: f.tomada_en, latitud: f.latitud, longitud: f.longitud, precision_m: f.precision_m,
      comentario: f.comentario || '', orden_actividad: f.codigo_actividad ? ordenPorCodigo[f.codigo_actividad] || null : null
    }))
  }
}

export const horasPersona = (s, id) => s.actividades.reduce((t, a) => t + (a.hh[id] || 0), 0)
export const horasActividad = (s, a) => Object.entries(a.hh || {}).reduce((t, [id, h]) => t + (s.personas.includes(Number(id)) ? h : 0), 0)
export const personasActividad = (s, a) => Object.entries(a.hh || {}).filter(([id, h]) => s.personas.includes(Number(id)) && h > 0).length
export const totalHH = (s) => s.actividades.reduce((t, a) => t + horasActividad(s, a), 0)

/** Misma regla que el backend: errores bloquean la firma, avisos no. */
export function validar(s, personasCat = []) {
  const errores = []; const avisos = []
  const nombre = (id) => (personasCat.find((p) => p.id_persona === id) || {}).nombre || `Persona ${id}`
  s.personas.forEach((id) => {
    const t = horasPersona(s, id)
    if (t > s.jornada_hh) errores.push({ tab: 'matriz', mensaje: `${nombre(id)} tiene ${fmt(t)} HH y la jornada es de ${fmt(s.jornada_hh)} HH.` })
    else if (t < s.jornada_hh) avisos.push({ tab: 'matriz', mensaje: `${nombre(id)}: faltan ${fmt(s.jornada_hh - t)} HH por asignar (${fmt(t)} de ${fmt(s.jornada_hh)}).` })
  })
  s.actividades.forEach((a) => {
    if (!a.codigo) errores.push({ tab: 'actividades', mensaje: `Actividad ${a.orden}: falta elegir el código.` })
    else if (personasActividad(s, a) === 0) avisos.push({ tab: 'actividades', mensaje: `Actividad ${a.orden} (${a.codigo}): sin personal asignado.` })
  })
  s.fotos.forEach((f, i) => { if (!String(f.comentario || '').trim()) errores.push({ tab: 'fotos', mensaje: `Foto ${i + 1}: falta el comentario.` }) })
  if (!s.actividades.length) avisos.push({ tab: 'actividades', mensaje: 'El parte no tiene actividades.' })
  return { errores, avisos, firmable: errores.length === 0 }
}

export async function sha256Hex(texto) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texto))
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('')
}
