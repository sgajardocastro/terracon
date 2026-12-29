const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { v4: uuidv4 } = require('uuid');
const pool = require('../config/postgresPool');

const LEAN_DOCS_BASE_DIR = process.env.STORAGE_ROOT || '/u05/LeanDocs';

function calcularSha256Archivo(fullPath) {
  return new Promise((resolve, reject) => {
    if (!fullPath || !fs.existsSync(fullPath)) {
      return reject(new Error(`Archivo no encontrado en disco: ${fullPath}`));
    }
    const stat = fs.statSync(fullPath);
    const hash = crypto.createHash('sha256');
    const stream = fs.createReadStream(fullPath);
    stream.on('data', (chunk) => hash.update(chunk));
    stream.on('end', () => resolve({ sha256_hash: hash.digest('hex'), size_bytes: stat.size }));
    stream.on('error', reject);
  });
}

function resolverRutaFisicaDoc(archivoRow) {
  if (!archivoRow) return null;
  const rawPath = String(archivoRow.path_doc || '').trim();
  const interno = String(archivoRow.name_doc_interno || '').trim();

  const candidatos = [];
  if (rawPath) {
    candidatos.push(rawPath);
    if (interno && !rawPath.endsWith(interno)) {
      candidatos.push(path.join(rawPath, interno));
    }
    if (!rawPath.startsWith('/')) {
      candidatos.push(path.join(LEAN_DOCS_BASE_DIR, rawPath, interno));
      candidatos.push(path.join(LEAN_DOCS_BASE_DIR, rawPath));
    }
  }
  if (interno) {
    candidatos.push(path.join(LEAN_DOCS_BASE_DIR, 'terracon', interno));
  }

  for (const c of candidatos) {
    try {
      if (c && fs.existsSync(c) && fs.statSync(c).isFile()) {
        return c;
      }
    } catch (_) {
      // ignorar
    }
  }
  return null;
}

async function asegurarHashTfmgFile(id_doc) {
  const numId = Number(id_doc);
  if (!Number.isFinite(numId) || numId <= 0) return null;

  const { rows } = await pool.query(
    'SELECT id_doc, path_doc, name_doc_interno, name_doc_orig, mimetype, sha256_hash, size_bytes FROM tfmg_file WHERE id_doc = $1 LIMIT 1',
    [numId]
  );
  if (!rows.length) return null;

  const doc = rows[0];
  const fullPath = resolverRutaFisicaDoc(doc);
  if (!fullPath) {
    return { ...doc, fullPath: null, sha256_disco: null, integro: false, existe_en_disco: false };
  }

  const { sha256_hash, size_bytes } = await calcularSha256Archivo(fullPath);

  if (!doc.sha256_hash || !doc.size_bytes) {
    await pool.query(
      'UPDATE tfmg_file SET sha256_hash = COALESCE(sha256_hash, $1), size_bytes = COALESCE(size_bytes, $2) WHERE id_doc = $3',
      [sha256_hash, size_bytes, numId]
    );
    doc.sha256_hash = doc.sha256_hash || sha256_hash;
    doc.size_bytes = doc.size_bytes || size_bytes;
  }

  return {
    ...doc,
    fullPath,
    sha256_disco: sha256_hash,
    size_bytes_disco: size_bytes,
    existe_en_disco: true,
    integro: String(doc.sha256_hash).toLowerCase() === String(sha256_hash).toLowerCase(),
  };
}

async function registrarEventoCustodia({
  id_doc = null,
  id_doc_anterior = null,
  id_survey = null,
  id_flow = null,
  tipo_documento = 'PROTOCOLO_SST',
  tipo_evento,
  actor_id_user = null,
  actor_rut = null,
  actor_nombre = 'Sistema Terracon',
  actor_rol = 'SISTEMA',
  email_destino = null,
  sha256_resultado = null,
  ip_origen = null,
  user_agent = null,
  metadata_json = {},
}, clientOrPool = null) {
  const db = clientOrPool || pool;
  if (!tipo_evento) return null;
  try {
    const { rows } = await db.query(
      `INSERT INTO tdoc_trazabilidad_eventos (
        id_doc, id_doc_anterior, id_survey, id_flow,
        tipo_documento, tipo_evento,
        actor_id_user, actor_rut, actor_nombre, actor_rol,
        email_destino, sha256_resultado, ip_origen, user_agent, metadata_json
      ) VALUES (
        $1, $2, $3, $4,
        $5, $6,
        $7, $8, $9, $10,
        $11, $12, $13, $14, $15::jsonb
      )
      RETURNING id_evento, created_at`,
      [
        id_doc ? Number(id_doc) : null,
        id_doc_anterior ? Number(id_doc_anterior) : null,
        id_survey ? Number(id_survey) : null,
        id_flow ? Number(id_flow) : null,
        String(tipo_documento || 'PROTOCOLO_SST').slice(0, 60),
        String(tipo_evento).slice(0, 60),
        actor_id_user ? Number(actor_id_user) : null,
        actor_rut ? String(actor_rut).slice(0, 25) : null,
        String(actor_nombre || 'Sistema Terracon').slice(0, 180),
        String(actor_rol || 'SISTEMA').slice(0, 80),
        email_destino ? String(email_destino).slice(0, 180) : null,
        sha256_resultado ? String(sha256_resultado).slice(0, 64) : null,
        ip_origen ? String(ip_origen).slice(0, 80) : null,
        user_agent ? String(user_agent).slice(0, 500) : null,
        JSON.stringify(metadata_json || {}),
      ]
    );
    return rows[0];
  } catch (err) {
    console.error('[CUSTODIA DT428] Error registrando evento:', err.message);
    return null;
  }
}

async function guardarTrazoCanvasPng({ dataUrlPng, id_user = null, prefijo = 'firma' }) {
  const raw = String(dataUrlPng || '').trim();
  const match = raw.match(/^data:image\/png;base64,([A-Za-z0-9+/=\s]+)$/i);
  if (!match) {
    const err = new Error('El trazo táctil debe enviarse como imagen PNG válida.');
    err.statusCode = 400;
    throw err;
  }

  const buffer = Buffer.from(match[1].replace(/\s+/g, ''), 'base64');
  // Verificar cabecera mágica PNG (89 50 4E 47) y tamaño mínimo anti-vacío
  if (
    buffer.length < 350 ||
    buffer[0] !== 0x89 ||
    buffer[1] !== 0x50 ||
    buffer[2] !== 0x4e ||
    buffer[3] !== 0x47
  ) {
    const err = new Error('El trazo de firma está vacío o corrupto. Por favor dibuja tu firma.');
    err.statusCode = 400;
    throw err;
  }

  const now = new Date();
  const yyyy = String(now.getFullYear());
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const folder = path.join(LEAN_DOCS_BASE_DIR, 'terracon', 'firmas', yyyy, mm);
  fs.mkdirSync(folder, { recursive: true });

  const fileName = `${prefijo}_${uuidv4()}.png`;
  const fullPath = path.join(folder, fileName);
  fs.writeFileSync(fullPath, buffer);

  const sha256_hash = crypto.createHash('sha256').update(buffer).digest('hex');

  const { rows } = await pool.query(
    `INSERT INTO tfmg_file (
      tipo_doc, mimetype, name_doc_orig, name_doc_interno, path_doc,
      id_user, estado, sha256_hash, size_bytes
    ) VALUES ('TRAZO_FES', 'image/png', $1, $2, $3, $4, 'ACTIVO', $5, $6)
    RETURNING id_doc`,
    [fileName, fileName, folder, id_user ? Number(id_user) : null, sha256_hash, buffer.length]
  );

  return {
    id_doc: rows[0].id_doc,
    fullPath,
    fileName,
    buffer,
    sha256_hash,
    size_bytes: buffer.length,
  };
}

module.exports = {
  calcularSha256Archivo,
  resolverRutaFisicaDoc,
  asegurarHashTfmgFile,
  registrarEventoCustodia,
  guardarTrazoCanvasPng,
  LEAN_DOCS_BASE_DIR,
};
