const pool = require('../config/postgresPool');

const getObservaciones = async (req, res) => {
  try {
    console.log('GET /api/observaciones requested.');
    const result = await pool.query(
      "SELECT data_json FROM tsrv_trazabilidad WHERE key_name = 'seguridad'"
    );
    if (result.rows.length > 0) {
      return res.json(result.rows[0].data_json);
    }
    return res.json([]);
  } catch (err) {
    console.error('Error fetching observations:', err.message);
    res.status(500).json({ error: 'Failed to retrieve observations.' });
  }
};

const saveObservaciones = async (req, res) => {
  try {
    console.log('POST /api/observaciones requested.');
    const data = req.body;
    await pool.query(
      `INSERT INTO tsrv_trazabilidad (key_name, data_json, updated_at)
       VALUES ('seguridad', $1, NOW())
       ON CONFLICT (key_name)
       DO UPDATE SET data_json = EXCLUDED.data_json, updated_at = NOW()`,
      [JSON.stringify(data)]
    );
    res.json({ message: 'Saved successfully.' });
  } catch (err) {
    console.error('Error saving observations:', err.message);
    res.status(500).json({ error: 'Failed to save observations.' });
  }
};

module.exports = {
  getObservaciones,
  saveObservaciones
};

