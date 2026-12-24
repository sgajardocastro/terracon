const pool = require("../config/postgresPool");

class TequEquipoModel {
  constructor() {
    this.pool = pool;
    this.pool.on("error", (err) => console.error(err));
  }

  async getEquipos() {
    try {
      const sql = "SELECT * FROM TEQU_EQUIPO";
      const respuesta = await this.pool.query(sql);
      return respuesta.rows;
    } catch (err) {
      console.error("Error en getEquipos:", err);
      throw new Error("Error al obtener equipos");
    }
  }

  async getEquipoById(id) {
    try {
      const sql = "SELECT * FROM TEQU_EQUIPO WHERE id_equipo = $1";
      const respuesta = await this.pool.query(sql, [id]);
      return respuesta.rows[0] || null;
    } catch (err) {
      console.error("Error en getEquipoById:", err);
      throw new Error("Error al obtener equipo");
    }
  }

  async createEquipo(data) {
    const {
      marca,
      modelo,
      numero_serie,
      tipo_equipo,
      json_data,
      id_usuario_creacion,
      fotos_ids,
      observaciones,
      estado
    } = data;

    const sql = `
      INSERT INTO TEQU_EQUIPO (
        marca,
        modelo,
        numero_serie,
        tipo_equipo,
        json_data,
        id_usuario_creacion,
        fotos_ids,
        observaciones,
        estado
      ) VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8, $9)
      RETURNING *
    `;

    try {
      const { rows } = await this.pool.query(sql, [
        marca,
        modelo,
        numero_serie,
        tipo_equipo,
        json_data || {},
        id_usuario_creacion,
        JSON.stringify(fotos_ids || []),
        observaciones,
        estado || 'Abierto'
      ]);
      return rows[0];
    } catch (err) {
      console.error("Error en createEquipo:", err);
      if (err.code === '23505') { // Unique violation for numero_serie
         throw new Error("El número de serie ya existe");
      }
      throw new Error("Error al crear equipo: " + err.message);
    }
  }

  async updateEquipo(id, data) {
    // Dynamic update query
    const fields = [];
    const values = [];
    let idx = 1;

    // Mapping requested fields to columns
    const mappings = {
        marca: 'marca',
        modelo: 'modelo',
        numero_serie: 'numero_serie',
        tipo_equipo: 'tipo_equipo',
        json_data: 'json_data',
        fotos_ids: 'fotos_ids',
        observaciones: 'observaciones',
        estado: 'estado'
    };

    for (const key in data) {
        if (mappings[key]) {
            if (key === 'fotos_ids') {
                fields.push(`${mappings[key]} = $${idx}::jsonb`);
                values.push(JSON.stringify(data[key]));
            } else {
                fields.push(`${mappings[key]} = $${idx}`);
                values.push(data[key]);
            }
            idx++;
        }
    }

    if (fields.length === 0) return null;

    values.push(id);
    const sql = `
      UPDATE TEQU_EQUIPO
      SET ${fields.join(', ')}
      WHERE id_equipo = $${idx}
      RETURNING *
    `;

    try {
      const { rows } = await this.pool.query(sql, values);
      return rows[0];
    } catch (err) {
      console.error("Error en updateEquipo:", err);
        if (err.code === '23505') {
            throw new Error("El número de serie ya existe");
        }
      throw new Error("Error al actualizar equipo");
    }
  }

    async deleteEquipo(id) {
    // Logical delete usually? But specification says 'Cerrado' state is managed by logic.
    // Assuming hard delete or logical delete is not strictly requested but good to have
    // For now, let's implement a hard delete but typically we shouldn't.
    // User requested "mantenedores" (CRUD), so I will provide delete.
    try {
        const sql = "DELETE FROM TEQU_EQUIPO WHERE id_equipo = $1 RETURNING id_equipo";
        const { rows } = await this.pool.query(sql, [id]);
        return rows.length > 0;
    } catch (err) {
        console.error("Error en deleteEquipo:", err);
        throw new Error("Error al eliminar equipo");
    }
  }

  // Helper to update status
    async updateEstado(id, nuevoEstado) {
        try {
            const sql = "UPDATE TEQU_EQUIPO SET estado = $1 WHERE id_equipo = $2 RETURNING *";
            const {rows} = await this.pool.query(sql, [nuevoEstado, id]);
            return rows[0];
        } catch (err) {
            console.error("Error en updateEstado:", err);
            throw err;
        }
    }
}

module.exports = TequEquipoModel;
