// src/services/conexionOperacionService.js
import apiAxios from '@/services/api'

function cleanParams(params = {}) {
  const out = {}
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === '') continue
    out[k] = v
  }
  return out
}

export async function fetchOperacionConexion(params = {}) {
  const { data } = await apiAxios.get('/conexion/operacion', {
    params: cleanParams(params),
  })
  return data
}

export async function fetchOperacionDetalle(idSurveyPadre) {
  const id = Number(idSurveyPadre || 0)
  if (!id) throw new Error('id_survey_padre inválido')
  const { data } = await apiAxios.get(`/conexion/operacion/${id}/detalle`)
  return data
}

export async function fetchCargasConexion(params = {}) {
  const { data } = await apiAxios.get('/conexion/cargas', {
    params: cleanParams(params),
  })
  return Array.isArray(data) ? data : []
}

export async function fetchOperacionExport(params = {}) {
  const { data } = await apiAxios.get('/conexion/operacion/export', {
    params: cleanParams(params),
  })
  return data
}
