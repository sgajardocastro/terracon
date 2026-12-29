const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const pool = require("../config/postgresPool");

function computeFileMeta(pathDoc, nameDocInterno) {
  try {
    const candidates = [];
    if (pathDoc) {
      candidates.push(pathDoc);
      if (nameDocInterno && !String(pathDoc).endsWith(nameDocInterno)) {
        candidates.push(path.join(pathDoc, nameDocInterno));
      }
    }
    if (nameDocInterno) {
      candidates.push(path.join(process.env.STORAGE_ROOT || '/u05/LeanDocs', 'terracon', nameDocInterno));
    }
    for (const c of candidates) {
      if (c && fs.existsSync(c) && fs.statSync(c).isFile()) {
        const buf = fs.readFileSync(c);
        return {
          sha256_hash: crypto.createHash('sha256').update(buf).digest('hex'),
          size_bytes: buf.length
        };
      }
    }
  } catch (_) {}
  return { sha256_hash: null, size_bytes: null };
}

class Archivo {
  constructor() {
    this.pool = pool;
    this.pool.on("error", (err) => console.error(err));
  }

  async insertarTfmgFile(
    tipo_doc,
    mimetype,
    name_doc_orig,
    name_doc_interno,
    path_doc,
    id_user,
    estado
  ) {
    const meta = computeFileMeta(path_doc, name_doc_interno);
    const sql = `INSERT INTO tfmg_file (
                tipo_doc,
                mimetype,
                name_doc_orig,
                name_doc_interno,
                path_doc,
                id_user,
                estado,
                sha256_hash,
                size_bytes
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
            RETURNING id_doc, fecha_creacion, name_doc_orig, name_doc_interno, sha256_hash, size_bytes`;
    try {
      const { rows } = await this.pool.query(sql, [
        tipo_doc,
        mimetype,
        name_doc_orig,
        name_doc_interno,
        path_doc,
        id_user,
        estado,
        meta.sha256_hash,
        meta.size_bytes,
      ]);
      return rows[0] || null;
    } catch (err) {
      console.error("Error en postArchivo:", err);
      throw new Error("Error al crear archivo");
    }
  }

  async guardarArchivoDesdeRutaTransaccional(data) {
    const meta = computeFileMeta(data.path_doc, data.name_doc_interno);
    const query = `
      INSERT INTO tfmg_file (
        tipo_doc,
        mimetype,
        name_doc_orig,
        name_doc_interno,
        path_doc,
        id_user,
        estado,
        sha256_hash,
        size_bytes
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING id_doc;
    `;

    const values = [
      data.tipo_doc,
      data.mimetype,
      data.name_doc_orig,
      data.name_doc_interno,
      data.path_doc,
      data.id_user,
      data.estado,
      meta.sha256_hash,
      meta.size_bytes
    ];

    const result = await this.pool.query(query, values);
    return result.rows[0].id_doc;
  }

  async insertarTfmgCnxLoad(data) {
    const {
      id_doc,
      id_user,
      fecha_proyectada_ejecucion,
      cant_total_excel,
      cant_cargados,
      cant_rechazados,
      flag_recarga,
      geoloc_lat,
      geoloc_lng,
      estado_carga,
      observaciones
    } = data;

    const query = `
      INSERT INTO tfmg_cnx_load (
        id_doc,
        id_user,
        fecha_proyectada_ejecucion,
        cant_total_excel,
        cant_cargados,
        cant_rechazados,
        flag_recarga,
        geoloc_lat,
        geoloc_lng,
        estado_carga,
        observaciones
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
      RETURNING
        id_load,
        id_doc,
        id_user,
        fecha_carga,
        fecha_proyectada_ejecucion,
        cant_total_excel,
        cant_cargados,
        cant_rechazados,
        flag_recarga,
        geoloc_lat,
        geoloc_lng,
        estado_carga,
        observaciones
    `;

    const values = [
      id_doc,
      id_user,
      fecha_proyectada_ejecucion,
      cant_total_excel,
      cant_cargados,
      cant_rechazados,
      flag_recarga,
      geoloc_lat,
      geoloc_lng,
      estado_carga,
      observaciones
    ];

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  async getArchivoById(id) {
    try {
      const cleanId = String(id || '').trim();
      const sql = 'SELECT * FROM tfmg_file WHERE id_doc::text = $1 OR name_doc_interno = $1';
      const { rows } = await this.pool.query(sql, [cleanId]);
      return rows[0];
    } catch (err) {
      console.error("Error en getArchivoById:", err);
      return null;
    }
  }

}

module.exports = Archivo;