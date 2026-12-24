const db = require('../config/dbConfig');
const bcrypt = require('bcryptjs');

class AuthModel {
  // Validar las credenciales del usuario durante el inicio de sesión
  async login(username, password) {
    try {
      // Verificar si el usuario existe
      const sql = `SELECT * FROM tsec_users WHERE codi_user = $1`;
      const result = await db.query(sql, [username]);
      if (result.rows.length === 0) {
        throw new Error('Usuario no encontrado');
      }

      const user = result.rows[0];

      // Comparar la contraseña proporcionada con la almacenada
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        throw new Error('Contraseña incorrecta');
      }

      return { id: user.id, username: user.username }; // Devuelve los detalles del usuario
    } catch (err) {
      throw new Error(err.message);
    }
  }

  async getUserByEmail(email) {
    const sql = `SELECT * FROM tsec_users WHERE codi_user = $1`;
    const result = await db.query(sql, [email]);

    if (result.rows.length === 0) {
      return null;
    }
    return result.rows[0];
  }
}

module.exports = new AuthModel();