// src/services/api.js
import axios from 'axios'

const api = axios.create({
  baseURL: process.env.VUE_APP_API_BASE_URL
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers = config.headers || {}
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

function shouldTouchConexionRealtime(config = {}) {
  const method = String(config.method || '').toLowerCase()
  if (!['post', 'put', 'patch'].includes(method)) return false

  const url = String(config.url || '')
  if (!url) return false
  if (url.includes('/realtime/conexion/touch')) return false

  if (url.includes('/survey/UpdSurveyEstado')) return true
  if (url.includes('/survey/UpdSurveyAsignaciones')) return true
  if (url.includes('/survey/UpdUserFlow')) return true
  if (url.includes('/survey/UpdFechaEjecFin/')) return true

  return /^\/?survey\/\d+/.test(url)
}

function extractSurveyIdFromConfig(config = {}) {
  try {
    const url = String(config.url || '')
    const byPath = url.match(/\/survey\/(\d+)/)
    if (byPath) return Number(byPath[1]) || null

    const data = config?.data
    if (!data) return null
    const obj = typeof data === 'string' ? JSON.parse(data) : data
    const id = Number(obj?.id_survey || 0)
    return id > 0 ? id : null
  } catch {
    return null
  }
}

api.interceptors.response.use(
  (response) => {
    if (shouldTouchConexionRealtime(response?.config)) {
      const idSurvey = extractSurveyIdFromConfig(response?.config)
      api.post('/realtime/conexion/touch', {
        eventName: 'pwa.survey.updated',
        id_survey: idSurvey
      }).catch((err) => {
        console.error('No se pudo tocar la version realtime de conexion:', err)
      })
    }

    return response
  },
  (error) => Promise.reject(error)
)

export default api
