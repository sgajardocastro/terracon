const { getScopeVersion, getScopeChanges, touchScopeWithMeta } = require("../services/realtimeVersionService");

const CONEXION_SCOPE = "conexion";

module.exports = {
  getConexionVersion: async (_req, res) => {
    try {
      const version = getScopeVersion(CONEXION_SCOPE);
      return res.status(200).json(version);
    } catch (err) {
      console.error("Error en getConexionVersion:", err);
      return res.status(500).json({ error: err.message });
    }
  },
  getConexionChanges: async (req, res) => {
    try {
      const sinceTs = Number(req.query?.since || 0) || 0;
      const limit = Number(req.query?.limit || 100) || 100;
      const data = getScopeChanges(CONEXION_SCOPE, { sinceTs, limit });
      return res.status(200).json(data);
    } catch (err) {
      console.error("Error en getConexionChanges:", err);
      return res.status(500).json({ error: err.message });
    }
  },
  postTouchConexionVersion: async (req, res) => {
    try {
      const eventName = req.body?.eventName || req.body?.event || null;
      const version = touchScopeWithMeta(CONEXION_SCOPE, eventName, {
        id_survey: req.body?.id_survey,
        patch: req.body?.patch,
      });
      return res.status(200).json({
        message: "Version de conexion actualizada",
        version,
      });
    } catch (err) {
      console.error("Error en postTouchConexionVersion:", err);
      return res.status(500).json({ error: err.message });
    }
  },
};
