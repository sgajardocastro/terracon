// src/controllers/conexionOperacionController.js
const model = require('../models/conexionOperacionModel');

function resolveArchivoBaseUrl(req) {
  const host = req.get('x-forwarded-host') || req.get('host') || 'servidor.leanglobal.cl';
  const proto = req.get('x-forwarded-proto') || req.protocol || 'https';
  const basePath = String(process.env.BASE_API_PATH || req.baseUrl.replace(/\/api\/conexion$/, '') || '');
  // Detectar QA/DEV según puerto o path si no viene BASE_API_PATH
  let prefix = basePath;
  if (!prefix) {
    const port = String(process.env.PORT || '');
    if (port === '3003' || String(req.originalUrl || '').includes('lean-services-qa')) {
      prefix = '/lean-services-qa';
    } else if (port === '3002' || String(req.originalUrl || '').includes('lean-services-dev')) {
      prefix = '/lean-services-dev';
    }
  }
  return `${proto}://${host}${prefix}/api/archivo/terracon`;
}

module.exports = {
  listarOperacion: async (req, res) => {
    try {
      const archivoBaseUrl = resolveArchivoBaseUrl(req);
      const result = await model.listarOperacion(req.query || {}, archivoBaseUrl);
      return res.status(200).json(result);
    } catch (err) {
      console.error('Error en listarOperacion:', err);
      return res.status(500).json({ error: err.message || 'Error al listar operación' });
    }
  },

  obtenerDetalleOperacion: async (req, res) => {
    try {
      const id = Number(req.params?.id_survey_padre || 0);
      if (!id) {
        return res.status(400).json({ error: 'id_survey_padre inválido' });
      }
      const result = await model.obtenerDetalleOperacion(id);
      if (!result) {
        return res.status(404).json({ error: 'Orden no encontrada' });
      }
      return res.status(200).json(result);
    } catch (err) {
      console.error('Error en obtenerDetalleOperacion:', err);
      return res.status(500).json({ error: err.message || 'Error al obtener detalle' });
    }
  },

  listarCargas: async (req, res) => {
    try {
      const rows = await model.listarCargas(req.query || {});
      return res.status(200).json(rows);
    } catch (err) {
      console.error('Error en listarCargas:', err);
      return res.status(500).json({ error: err.message || 'Error al listar cargas' });
    }
  },

  exportarOperacion: async (req, res) => {
    try {
      const archivoBaseUrl = resolveArchivoBaseUrl(req);
      const result = await model.exportarOperacion(req.query || {}, archivoBaseUrl);
      return res.status(200).json(result);
    } catch (err) {
      console.error('Error en exportarOperacion:', err);
      return res.status(500).json({ error: err.message || 'Error al exportar operación' });
    }
  },
};

