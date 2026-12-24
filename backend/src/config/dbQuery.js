const client = require('./dbConfig');

async function dbQuery(request, query, withwhere = true) {
  try {
    let sql = query;

    if (withwhere) {
      const where = generarWhere(request);
      console.log("🟡 WHERE generado:", where);
      sql = "SELECT vw$123.* FROM (" + sql + ") vw$123 " + where;
    }

    if (request.limit && request.offset) {
      sql += ` OFFSET ${request.offset} LIMIT ${request.limit}`;
    }

    console.log("🟢 SQL final XXXXXX:", sql);

    const result = await client.query(sql); // <-- línea 17
    return result.rows;
  } catch (err) {
    console.error("❌ Error en dbQuery:", err);
    throw new Error(err.message);
  }
}

function generarWhere(request) {
  let where = "";
  const filters = [];

  if (request && typeof request === "object") {
    for (const key of Object.keys(request)) {
      if (["limit", "offset"].includes(key)) continue;

      let val = request[key];

      // Filtrar undefined/null reales
      if (val === undefined || val === null) continue;

      // Convertir a string
      const valString = String(val).trim();

      // Filtrar valores vacíos o inválidos
      if (
        valString === "" ||
        valString.toLowerCase() === "null" ||
        valString.toLowerCase() === "undefined"
      ) {
        continue;
      }

      filters.push(`${key}='${valString}'`);
    }

    if (filters.length > 0) {
      where = " WHERE " + filters.join(" AND ");
    }
  }

  return where;
}

/*async function dbQuery(request, query, withwhere = true) {
    try {
        let sql = query;

        console.log("🟢 Ya estamos en dbQuery. withwhere:", withwhere);

        if (withwhere) {
            sql = "SELECT vw$123.* FROM (" + sql + ") vw$123 " + generarWhere(request);
        }

        console.log("🟢 Request recibido:", request);
        console.log("🟢 SQL generado:", sql);

        if (request.limit && request.offset) {
            sql += ` OFFSET ${request.offset} LIMIT ${request.limit}`;
        }

        console.log("🟢 SQL final con paginación:", sql);

        const result = await client.query(sql);
        return result.rows;

    } catch (err) {
        console.error("❌ Error en dbQuery:", err);
        throw new Error(err.message);
    }
}

function generarWhere(request) {
  let where = "";
  const filters = [];

  if (request && typeof request === 'object') {
    for (const key of Object.keys(request)) {
      if (["limit", "offset"].includes(key)) continue;

      let val = request[key];

      // ⚠️ Filtrar undefined o null reales
      if (val === undefined || val === null) {
        console.log(`⚠️ Ignorando filtro: ${key}=undefined/null`);
        continue;
      }

      // ⚠️ Convertir siempre a string para evaluar
      const valString = String(val).trim();

      // ⚠️ Filtrar strings vacíos o marcadores nulos
      if (
        valString === '' ||
        valString.toLowerCase() === 'null' ||
        valString.toLowerCase() === 'undefined'
      ) {
        console.log(`⚠️ Ignorando filtro inválido: ${key}='${val}'`);
        continue;
      }

      // ✅ Si pasa el filtro, se incluye en la consulta
      filters.push(`${key}='${valString}'`);
    }

    if (filters.length > 0) {
      where = " WHERE " + filters.join(" AND ");
    }
  }

  console.log("✅ WHERE generado:", where);
  return where;
}*/

module.exports = { dbQuery };
