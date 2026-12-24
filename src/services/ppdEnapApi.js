// Cliente de la API /ppd-enap (backend QA/DEV) y subida de fotos.
import api from '@/services/api'

const B = '/ppd-enap'

export const getMaestro = () => api.get(`${B}/maestro`).then((r) => r.data.actividades)
export const getPersonas = (id_proyecto) => api.get(`${B}/personas`, { params: { id_proyecto } }).then((r) => r.data.personas)
export const postPersona = (p) => api.post(`${B}/personas`, p).then((r) => r.data)
export const getPartes = (id_proyecto, desde, hasta) => api.get(`${B}/partes`, { params: { id_proyecto, desde, hasta } }).then((r) => r.data.partes)
export const getParte = (id_proyecto, fecha) =>
  api.get(`${B}/parte`, { params: { id_proyecto, fecha } }).then((r) => r.data).catch((e) => { if (e?.response?.status === 404) return null; throw e })
export const putParte = (payload) => api.put(`${B}/parte`, payload).then((r) => r.data)
export const firmarParte = (body) => api.post(`${B}/firmar`, body).then((r) => r.data)

export const baseArchivos = () => String(process.env.VUE_APP_API_BASE_URL || api.defaults.baseURL || '').replace(/\/$/, '')
export const urlArchivo = (nombreInterno) => (nombreInterno ? `${baseArchivos()}/archivo/terracon/${nombreInterno}` : '')

/** Sube una imagen (Blob) a /archivo/imagen y devuelve { id_doc, nombre_interno, url }. */
export async function subirFoto(blob, nombre, id_user) {
  const file = new File([blob], nombre, { type: 'image/jpeg' })
  const fd = new FormData()
  fd.append('archivo', file)
  fd.append('tipo_doc', 'PPD_ENAP_FOTO')
  fd.append('mimetype', 'image/jpeg')
  fd.append('name_doc_orig', nombre)
  fd.append('name_doc_interno', '')
  fd.append('path_doc', '/u05/LeanDocs/terracon')
  fd.append('id_user', id_user || 1)
  fd.append('estado', '1')
  const r = await api.post('/archivo/imagen', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
  const a = r.data && r.data.archivo
  if (!a || !a.name_doc_interno) throw new Error('El servidor no devolvió el archivo subido')
  return { id_doc: a.id_doc, nombre_interno: a.name_doc_interno, url: urlArchivo(a.name_doc_interno) }
}

/** Posicion GPS actual (o null si no hay permiso o no responde). */
export function posicionActual(timeoutMs = 8000) {
  return new Promise((resolve) => {
    if (!navigator.geolocation) return resolve(null)
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ latitud: p.coords.latitude, longitud: p.coords.longitude, precision_m: Math.round(p.coords.accuracy || 0) }),
      () => resolve(null),
      { enableHighAccuracy: true, timeout: timeoutMs, maximumAge: 15000 }
    )
  })
}

/** Reduce la imagen y estampa fecha, hora (con segundos) y coordenadas sobre ella. */
export function procesarImagen(file, lineas, maxAncho = 1280, calidad = 0.75) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('No se pudo leer la imagen'))
    reader.onload = (e) => {
      const img = new Image()
      img.onerror = () => reject(new Error('Imagen inválida'))
      img.onload = () => {
        const esc = Math.min(1, maxAncho / img.width)
        const c = document.createElement('canvas')
        c.width = Math.round(img.width * esc); c.height = Math.round(img.height * esc)
        const g = c.getContext('2d')
        g.drawImage(img, 0, 0, c.width, c.height)
        const alto = Math.max(34, Math.round(c.width * 0.045)); const barra = alto * lineas.length + 10
        g.fillStyle = 'rgba(8,20,32,.72)'; g.fillRect(0, c.height - barra, c.width, barra)
        g.fillStyle = '#fff'; g.font = `bold ${Math.round(alto * 0.7)}px Consolas, monospace`
        lineas.forEach((l, i) => g.fillText(l, 12, c.height - barra + alto * (i + 1) - 4))
        c.toBlob((blob) => (blob ? resolve({ blob, dataUrl: c.toDataURL('image/jpeg', calidad) }) : reject(new Error('No se pudo comprimir'))), 'image/jpeg', calidad)
      }
      img.src = e.target.result
    }
    reader.readAsDataURL(file)
  })
}
