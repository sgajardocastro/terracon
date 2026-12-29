const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const pool = require('../config/postgresPool');
const jwtConfig = require('../config/jwtConfig');

function decryptWithSecret(encryptedHex, secret) {
  const key = crypto.scryptSync(secret, 'salt', 32);
  const iv = Buffer.alloc(16, 0);
  const decipher = crypto.createDecipheriv('aes-256-cbc', key, iv);
  let decrypted = decipher.update(encryptedHex, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
}

function decryptTerraconToken(rawToken) {
  const clean = String(rawToken || '').trim();
  if (!clean) throw new Error('Token vacío');

  // Si ya es un JWT estándar (header.payload.signature)
  if (/^[A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+$/.test(clean)) {
    return clean;
  }

  // Intentar desencriptar con secreto principal de authController.js
  const secrets = [jwtConfig.jwtEncryptSecret, jwtConfig.legacyJwtEncryptSecret].filter(Boolean);
  for (const s of secrets) {
    try {
      const dec = decryptWithSecret(clean, s);
      if (/^[A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+$/.test(dec)) {
        return dec;
      }
    } catch (_) {
      // probar siguiente secreto
    }
  }
  throw new Error('No se pudo desencriptar el token de sesión');
}

function verifyJwtFlexible(jwtStr) {
  const secrets = [jwtConfig.jwtSecret, jwtConfig.legacyJwtSecret].filter(Boolean);
  let lastErr = null;
  for (const s of secrets) {
    try {
      return jwt.verify(jwtStr, s);
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error('Token inválido');
}

function extractBearerToken(req) {
  const authHeader = req.headers.authorization || req.headers.Authorization || '';
  if (typeof authHeader === 'string' && authHeader.toLowerCase().startsWith('bearer ')) {
    return authHeader.slice(7).trim();
  }
  if (req.query && typeof req.query.access_token === 'string' && req.query.access_token.trim()) {
    return req.query.access_token.trim();
  }
  return '';
}

function requireAuthUser(req, res, next) {
  try {
    const raw = extractBearerToken(req);
    if (!raw) {
      return res.status(401).json({ ok: false, error: 'Autenticación requerida (Bearer token ausente).' });
    }
    const jwtStr = decryptTerraconToken(raw);
    const decoded = verifyJwtFlexible(jwtStr);

    if (decoded.scope === 'FISCALIZADOR_DT') {
      return res.status(403).json({ ok: false, error: 'Token de fiscalizador no habilitado para bóveda personal de trabajador.' });
    }

    const idUser = Number(decoded.id_user || decoded.sub || 0);
    if (!Number.isFinite(idUser) || idUser <= 0) {
      return res.status(401).json({ ok: false, error: 'Token sin identificador de usuario válido.' });
    }

    req.user = {
      id_user: idUser,
      rut: decoded.rut || '',
      email: decoded.email || '',
      nombre: decoded.nombre || '',
      id_empresa: decoded.id_empresa || 2,
      flag_proc_enrol: Boolean(decoded.flag_proc_enrol),
    };
    return next();
  } catch (err) {
    return res.status(401).json({ ok: false, error: 'Sesión inválida o expirada.', detalle: err.message });
  }
}

async function requireFiscalizadorDt(req, res, next) {
  try {
    const raw = extractBearerToken(req);
    if (!raw) {
      return res.status(401).json({ ok: false, error: 'Token de sesión DT requerido.' });
    }
    const jwtStr = verifyJwtFlexible(raw);
    if (jwtStr.scope !== 'FISCALIZADOR_DT' || !jwtStr.id_sesion_dt) {
      return res.status(403).json({ ok: false, error: 'Credencial no autorizada para el Portal de Fiscalización DT.' });
    }

    const { rows } = await pool.query(
      `SELECT id_sesion_dt, session_uuid, id_empresa, rut_empleador, rut_fiscalizador,
              nombre_fiscalizador, email_fiscalizador, unidad_dt, numero_cometido,
              origen_acceso, expires_at
       FROM tsec_fiscalizacion_dt_sesiones
       WHERE id_sesion_dt = $1
       LIMIT 1`,
      [Number(jwtStr.id_sesion_dt)]
    );

    if (!rows.length) {
      return res.status(401).json({ ok: false, error: 'Sesión de fiscalización DT no encontrada.' });
    }
    if (new Date() > new Date(rows[0].expires_at)) {
      return res.status(401).json({ ok: false, error: 'Sesión de fiscalización DT expirada. Vuelve a acreditarte.' });
    }

    req.fiscalizador = rows[0];
    return next();
  } catch (err) {
    return res.status(401).json({ ok: false, error: 'Sesión DT inválida o expirada.', detalle: err.message });
  }
}

module.exports = {
  decryptTerraconToken,
  verifyJwtFlexible,
  extractBearerToken,
  requireAuthUser,
  requireFiscalizadorDt,
};
