const bcrypt = require("bcryptjs");
//const db = require("../config/dbConfig");
const pool = require("../config/postgresPool");
const MessageModel = require("./messageModel");
const messageModel = new MessageModel();

class Usuario {
  constructor() {
    this.pool = pool;
    this.pool.on("error", (err) => console.error(err));
  }

  async getUsuarios(callback) {
    try {
      const sql = "SELECT * FROM tsec_users";
      const respuesta = await this.pool.query(sql);
      return respuesta.rows;
    } catch (err) {
      console.error("Error en getUsuarios:", err);
      throw new Error("Error al obtener usuarios");
    }
  }

  async getUsuarioById(id) {
    try {
      const sql = "SELECT * FROM usuarios WHERE id = $1";
      const respuesta = await this.pool.query(sql, [id]);
      return respuesta.rows[0] || null; // Retorna null si no hay usuario
    } catch (err) {
      console.error("Error en getUsuarioById:", err);
      throw new Error("Error al obtener usuario");
    }
  }

  async postAuth(username, password, is_deleted) {
    const sql = `INSERT INTO public.auth(username, password, is_deleted)
                 VALUES ($1, $2, $3) RETURNING id`;
    try {
      const hashedPassword = await bcrypt.hash(password, 10);
      const { rows } = await this.pool.query(sql, [
        username,
        hashedPassword,
        is_deleted,
      ]);
      return rows[0]?.id || null; // Si no hay fila, devuelve null
    } catch (err) {
      console.error("Error en postAuth:", err);
      throw new Error("Error al crear usuario en auth");
    }
  }

  async postUsuario(
    auth_id,
    empresa_id,
    nombre,
    correo,
    edad,
    altura,
    peso,
    is_deleted
  ) {
    const sql = `INSERT INTO public.usuarios(auth_id, empresa_id, nombre, correo, edad, altura, peso, is_deleted)
                 VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`;
    try {
      const { rows } = await this.pool.query(sql, [
        auth_id,
        empresa_id,
        nombre,
        correo,
        edad,
        altura,
        peso,
        is_deleted,
      ]);
      return rows[0]?.id || null;
    } catch (err) {
      console.error("Error en postUsuario:", err);
      throw new Error("Error al crear usuario");
    }
  }

  async createUsuario(
    username,
    password,
    is_deleted,
    empresa_id,
    nombre,
    correo,
    edad,
    altura,
    peso,
    callback
  ) {
    try {
      const authId = await this.postAuth(username, password, is_deleted);
      const userId = await this.postUsuario(
        authId,
        empresa_id,
        nombre,
        correo,
        edad,
        altura,
        peso,
        is_deleted
      );
      callback(null, { authId, userId });
    } catch (err) {
      callback(err, null);
    }
  }

  async putUsuario(
    id,
    empresa_id,
    nombre,
    correo,
    edad,
    altura,
    peso,
    is_deleted
  ) {
    const sql = `UPDATE public.usuarios
                 SET empresa_id=$2, nombre=$3, correo=$4, edad=$5, altura=$6, peso=$7, is_deleted=$8
                 WHERE id = $1 RETURNING id`;
    try {
      const { rows } = await this.pool.query(sql, [
        id,
        empresa_id,
        nombre,
        correo,
        edad,
        altura,
        peso,
        is_deleted,
      ]);
      if (rows.length === 0) {
        throw new Error("Usuario no encontrado");
      }
      return rows[0].id; // Devuelve el ID del usuario actualizado
    } catch (err) {
      console.error("Error en putUsuario:", err);
      throw new Error("Error al actualizar usuario");
    }
  }

  async iniciarEnrolamiento(rut, nombre, correo, roles, id_empresa, id_cargo = null) {
    return new Promise((resolve, reject) => {
      const query = `
        INSERT INTO tsec_users (rut, email, flag_proc_enrol, codi_user, id_empresa, id_cargo)
        VALUES ($1, $2, true, $3, $4, $5)
        RETURNING id_user
      `;

      this.pool.query(query, [rut, correo, correo, id_empresa, id_cargo ? Number(id_cargo) : null], async (err, result) => {
        if (err) {
          return reject(err);
        }

        const id_user = result.rows[0].id_user;


       // 2) Asignar roles
        if (!Array.isArray(roles) || roles.length === 0) {
          return reject(new Error("Se requiere al menos un rol para el enrolamiento"));
        }
        try {
          for (const id_rol of roles) {
            await this.pool.query(
              `INSERT INTO tsec_user_roles (id_user, id_rol)
               VALUES ($1, $2)`,
              [id_user, id_rol]
            );
          }
        } catch (roleErr) {
          return reject(roleErr);
        }



        // Enviar correo de confirmación
        try {
          const cuerpoMensaje = `
            Estimada/o,

              Has sido invitado/a a enrolarte en nuestra Plataforma de Gestión de Protocolos de Terracon, la cual permite la firma electrónica simple (FES) de documentos laborales, conforme a la normativa vigente.

              El acceso a esta plataforma se realiza mediante autenticación con tu correo corporativo Terracon. Para completar tu enrolamiento, por favor sigue estos pasos:

              1. Accede al siguiente enlace de enrolamiento:
                URL: ${(process.env.BASE_URL || 'https://servidor.leanglobal.cl/lg-terracon-dev').replace(/\/$/, '')}/

              2. Inicia sesión con tu correo corporativo y su clave.

              3. Completa el formulario con los siguientes datos:
                - Nombres y apellidos
                - Número de teléfono celular
                - Correo personal alternativo
                - Una clave numérica de 4 dígitos, que será utilizada exclusivamente para firmar electrónicamente.

              Esta clave será encriptada y almacenada de forma segura, y es independiente de tu clave de correo.

              Una vez completado el proceso, recibirás otro correo con el acceso a la plataforma web y móvil.

              Ante cualquier duda, contáctanos a soporte@leanglobal.cl.

              Atentamente,
              Terracon Ingeniería
              Plataforma HSEC
          `;

          await messageModel.enviarYRegistrarCorreo({
            para: correo,
            asunto: `Confirmación de inicio de enrolamiento`,
            cuerpo: cuerpoMensaje
          });

          console.log(`📧 Correo de enrolamiento enviado a ${correo}`);
        } catch (mailError) {
          console.error(`❌ Error al enviar correo a ${correo}:`, mailError.message);
        }

        resolve({ id_insertado: id_user });
      });
    });
  }

  async crearUsuarioNoEnrolado({
    email,
    rut,
    name_frst,
    name_sec,
    apellido_pat,
    apellido_mat,
    movil,
    activo = true,
    json_data = {},
    id_empresa,
    id_cargo = null,
    roles = [],
    id_user_creacion = null
  }) {
    const client = await this.pool.connect();

    try {
      await client.query('BEGIN');

      const safeEmail = email ? String(email).trim() : null;
      const safeRut = rut ? String(rut).trim() : null;
      const codiUser = safeEmail || safeRut;
      const data = {
        ...(json_data || {}),
        no_enrolado: true,
        origen_registro: (json_data && json_data.origen_registro) || 'PERSONAL_CONEXION'
      };

      const { rows } = await client.query(
        `
          INSERT INTO tsec_users (
            email,
            rut,
            name_frst,
            name_sec,
            apellido_pat,
            apellido_mat,
            movil,
            activo,
            id_empresa,
            id_user_creacion,
            fecha_creacion,
            fecha_actualizacion,
            codi_user,
            flag_proc_enrol,
            json_data,
            id_cargo
          )
          VALUES ($1, $2, $3, $4, $5, $6, $7, COALESCE($8, true), $9, $10, NOW(), NOW(), $11, false, $12, $13)
          RETURNING id_user
        `,
        [
          safeEmail,
          safeRut,
          name_frst || null,
          name_sec || null,
          apellido_pat || null,
          apellido_mat || null,
          movil || null,
          activo,
          id_empresa || null,
          id_user_creacion,
          codiUser,
          data,
          id_cargo ? Number(id_cargo) : null
        ]
      );

      const id_user = rows[0].id_user;

      if (Array.isArray(roles) && roles.length > 0) {
        for (const id_rol of roles) {
          await client.query(
            `
              INSERT INTO tsec_user_roles (id_user, id_rol)
              VALUES ($1, $2)
            `,
            [id_user, id_rol]
          );
        }
      }

      await client.query('COMMIT');
      return { id_user };
    } catch (err) {
      await client.query('ROLLBACK');
      console.error('Error en crearUsuarioNoEnrolado:', err);
      throw new Error('Error al crear usuario no enrolado');
    } finally {
      client.release();
    }
  }

  async enrolamiento(
    id_user,
    name_frst,
    name_sec,
    apellido_pat,
    apellido_mat,
    email_alternativo,
    movil,
    pass_hash_fes
  ) {
    return new Promise((resolve, reject) => {
      const query = `
        UPDATE tsec_users
        SET name_frst = $2,
            name_sec = $3,
            apellido_pat = $4,
            apellido_mat = $5,
            email_alternativo = $6,
            movil = $7,
            pass_hash_fes = $8,
            flag_proc_enrol = false
        WHERE id_user = $1
        RETURNING id_user, email
      `;

      this.pool.query(
        query,
        [
          id_user,
          name_frst,
          name_sec,
          apellido_pat,
          apellido_mat,
          email_alternativo,
          movil,
          pass_hash_fes,
        ],
        async (err, result) => {
          if (err) {
            return reject(err);
          }

          const updatedUser = result.rows[0];

          // Armar el mensaje de confirmación
          const cuerpoMensaje = `
            Hola ${name_frst} ${apellido_pat},

            Te informamos que has completado correctamente tu proceso de enrolamiento en la Plataforma de Gestión de Protocolos de Terracon.

            A partir de ahora, podrás firmar documentos laborales de manera electrónica simple (FES) utilizando tu clave FES personal de 4 dígitos, que fue registrada y almacenada de forma segura.

            Puedes acceder a la plataforma desde los siguientes medios:

            🔗 Acceso Web: ${(process.env.BASE_URL || 'https://servidor.leanglobal.cl/lg-terracon-dev').replace(/\/$/, '')}/
            📱 App Móvil: disponible para Android desde ${(process.env.PWA_BASE_URL || 'https://servidor.leanglobal.cl/pwa-terracon-dev').replace(/\/$/, '')}/
          `;

          try {
            await messageModel.enviarYRegistrarCorreo({
              para: updatedUser.email || email_alternativo,
              asunto: 'Confirmación de enrolamiento en Plataforma Terracon',
              cuerpo: cuerpoMensaje
            });

            console.log(`📧 Correo de confirmación enviado a ${updatedUser.email || email_alternativo}`);
          } catch (mailError) {
            console.error(`❌ Error al enviar correo de confirmación:`, mailError.message);
          }

          resolve({ id_insertado: updatedUser.id_user });
        }
      );
    });
  }

  async UpdPassFes(id_user, pass_hash_fes) {
    return new Promise((resolve, reject) => {
      const query = `
        UPDATE tsec_users
        SET pass_hash_fes = $2
        WHERE id_user = $1
        RETURNING id_user, email, name_frst, apellido_pat
      `;

      this.pool.query(
        query,
        [id_user, pass_hash_fes],
        async (err, result) => {
          if (err) {
            return reject(err);
          }

          if (result.rowCount === 0) {
            return reject(new Error('Usuario no encontrado'));
          }

          const updatedUser = result.rows[0];

          const cuerpoMensaje = `
  Hola ${updatedUser.name_frst} ${updatedUser.apellido_pat},

  Te informamos que tu clave de Firma Electrónica Simple (FES) ha sido actualizada correctamente en la Plataforma de Gestión de Protocolos de Terracon.

  Si tú no realizaste este cambio, contacta de inmediato al área de soporte para revisar tu cuenta.

  Puedes acceder a la plataforma desde los siguientes medios:

  🔗 Acceso Web: ${(process.env.BASE_URL || 'https://servidor.leanglobal.cl/lg-terracon-dev').replace(/\/$/, '')}/
  📱 App Móvil: disponible para Android desde ${(process.env.PWA_BASE_URL || 'https://servidor.leanglobal.cl/pwa-terracon-dev').replace(/\/$/, '')}/

  Saludos cordiales,
  Equipo Terracon
          `;

          try {
            await messageModel.enviarYRegistrarCorreo({
              para: updatedUser.email,
              asunto: 'Actualización de clave FES en Plataforma Terracon',
              cuerpo: cuerpoMensaje
            });

            console.log(`📧 Correo de cambio de FES enviado a ${updatedUser.email}`);
          } catch (mailError) {
            console.error('❌ Error al enviar correo de cambio de FES:', mailError.message);
          }

          resolve({ id_user: updatedUser.id_user });
        }
      );
    });
  }

  /**
   * Actualiza los datos básicos de un usuario en tsec_users
   * Se usa para la edición desde la WEB (Enrolamiento)
   */
  async updUsuarioDatos({
    id_user,
    email,
    rut,
    name_frst,
    name_sec,
    apellido_pat,
    apellido_mat,
    movil,
    activo,
    json_data,
    id_empresa,
    id_cargo
  }) {
    const sql = `
      UPDATE tsec_users
      SET
        rut           = COALESCE($2, rut),
        email         = COALESCE($3, email),
        name_frst     = COALESCE($4, name_frst),
        name_sec      = COALESCE($5, name_sec),
        apellido_pat  = COALESCE($6, apellido_pat),
        apellido_mat  = COALESCE($7, apellido_mat),
        movil         = COALESCE($8, movil),
        activo        = COALESCE($9, activo),
        json_data     = COALESCE($10, json_data),
        id_empresa    = (CASE WHEN $13::boolean THEN $11::integer ELSE id_empresa END),
        id_cargo      = COALESCE($12, id_cargo),
        fecha_actualizacion = NOW()
      WHERE id_user = $1
      RETURNING id_user;
    `;

    try {
      const { rows } = await this.pool.query(sql, [
        id_user,
        rut,
        email,
        name_frst,
        name_sec,
        apellido_pat,
        apellido_mat,
        movil,
        activo,
        json_data,
        id_empresa != null ? Number(id_empresa) : null,
        id_cargo !== undefined && id_cargo !== null ? Number(id_cargo) : null,
        id_empresa !== undefined
      ]);

      if (rows.length === 0) {
        throw new Error('Usuario no encontrado');
      }

      return rows[0].id_user;
    } catch (err) {
      console.error('Error en updUsuarioDatos:', err);
      throw new Error('Error al actualizar datos de usuario');
    }
  }

  /**
   * Actualiza los roles de un usuario:
   *  - Borra todos los roles actuales
   *  - Inserta los nuevos roles recibidos
   */
  async updUsuarioRoles(id_user, rolesIds) {
    const client = await this.pool.connect();

    try {
      await client.query('BEGIN');

      // 1) Borrar roles actuales
      await client.query(
        'DELETE FROM tsec_user_roles WHERE id_user = $1',
        [id_user]
      );

      // 2) Insertar nuevos roles (si viene alguno)
      if (Array.isArray(rolesIds) && rolesIds.length > 0) {
        for (const id_rol of rolesIds) {
          await client.query(
            `
              INSERT INTO tsec_user_roles (id_user, id_rol)
              VALUES ($1, $2)
            `,
            [id_user, id_rol]
          );
        }
      }

      await client.query('COMMIT');

      return { id_user, roles: rolesIds };
    } catch (err) {
      await client.query('ROLLBACK');
      console.error('Error en updUsuarioRoles:', err);
      throw new Error('Error al actualizar roles del usuario');
    } finally {
      client.release();
    }
  }

  /**
   * Obtiene equipos activos del usuario.
   */
  async getEquiposUsuario(id_user) {
    const sql = `
      SELECT DISTINCT ON (em.id_equipo_proyecto)
        em.id_equipo_proyecto,
        ep.id_proyecto,
        ep.nombre_equipo
      FROM tpry_equipo_miembro em
      INNER JOIN tpry_equipo_proyecto ep
        ON ep.id_equipo_proyecto = em.id_equipo_proyecto
      WHERE em.id_user = $1
        AND em.activo = true
      ORDER BY em.id_equipo_proyecto, em.id_equipo_miembro DESC
    `;

    try {
      const { rows } = await this.pool.query(sql, [id_user]);
      return rows;
    } catch (err) {
      console.error("Error en getEquiposUsuario:", err);
      throw new Error("Error al obtener equipos del usuario");
    }
  }

  /**
   * Actualiza pertenencia del usuario a equipos (activa/desactiva histórico).
   */
  async updUsuarioEquipos(id_user, teamsIds, id_usuario_modificacion) {
    const client = await this.pool.connect();
    const idUsuario = Number(id_user);
    const idUsuarioMod = id_usuario_modificacion ?? null;
    const equiposFinales = Array.from(
      new Set((teamsIds || []).map((id) => Number(id)).filter(Number.isFinite))
    );

    try {
      await client.query("BEGIN");

      // Trae historial de membresía por usuario en cualquier equipo
      const { rows } = await client.query(
        `
          SELECT
            id_equipo_miembro,
            id_equipo_proyecto,
            activo
          FROM tpry_equipo_miembro
          WHERE id_user = $1
          ORDER BY id_equipo_miembro DESC
        `,
        [idUsuario]
      );

      // Mapa por equipo tomando el último registro encontrado
      const porEquipo = new Map();
      for (const row of rows) {
        const idEquipo = Number(row.id_equipo_proyecto);
        if (!porEquipo.has(idEquipo)) {
          porEquipo.set(idEquipo, {
            id_equipo_miembro: row.id_equipo_miembro,
            activo: row.activo === true || row.activo === "t" || row.activo === 1,
          });
        }
      }

      const setFinal = new Set(equiposFinales);

      // Desactiva equipos que hoy están activos y no quedaron seleccionados
      const miembrosADesactivar = [];
      for (const [idEquipo, info] of porEquipo.entries()) {
        if (info.activo && !setFinal.has(idEquipo)) {
          miembrosADesactivar.push(info.id_equipo_miembro);
        }
      }

      if (miembrosADesactivar.length > 0) {
        await client.query(
          `
            UPDATE tpry_equipo_miembro
            SET
              activo = false,
              fecha_salida = COALESCE(fecha_salida, CURRENT_DATE),
              fecha_actualizacion = CURRENT_TIMESTAMP,
              id_usuario_modificacion = $2
            WHERE id_equipo_miembro = ANY($1::int[])
          `,
          [miembrosADesactivar, idUsuarioMod]
        );
      }

      // Activa o crea membresías para el set final
      for (const id_equipo_proyecto of setFinal) {
        const info = porEquipo.get(id_equipo_proyecto);

        if (!info) {
          await client.query(
            `
              INSERT INTO tpry_equipo_miembro (
                id_equipo_proyecto,
                id_user,
                fecha_ingreso,
                fecha_salida,
                activo,
                fecha_creacion,
                fecha_actualizacion,
                id_usuario_creacion,
                id_usuario_modificacion
              )
              VALUES (
                $1, $2,
                CURRENT_DATE,
                NULL,
                true,
                CURRENT_TIMESTAMP,
                CURRENT_TIMESTAMP,
                $3,
                $3
              )
            `,
            [id_equipo_proyecto, idUsuario, idUsuarioMod]
          );
        } else if (!info.activo) {
          await client.query(
            `
              UPDATE tpry_equipo_miembro
              SET
                activo = true,
                fecha_salida = NULL,
                fecha_actualizacion = CURRENT_TIMESTAMP,
                id_usuario_modificacion = $2
              WHERE id_equipo_miembro = $1
            `,
            [info.id_equipo_miembro, idUsuarioMod]
          );
        }
      }

      await client.query("COMMIT");
      return { id_user: idUsuario, teams: equiposFinales };
    } catch (err) {
      await client.query("ROLLBACK");
      console.error("Error en updUsuarioEquipos:", err);
      throw new Error("Error al actualizar equipos del usuario");
    } finally {
      client.release();
    }
  }

  async getMailRut(rut) {
    try {
      const rutNorm = String(rut).trim().toUpperCase()

      const sql = `
        SELECT email
        FROM tsec_users
        WHERE UPPER(rut) = $1
        LIMIT 1
      `

      const respuesta = await this.pool.query(sql, [rutNorm])
      return respuesta.rows[0] || null
    } catch (err) {
      console.error("Error en getMailRut:", err)
      throw new Error("Error al obtener email por rut")
    }
  }

  async getUserByRut(rut) {
    try {
      const rutNorm = String(rut).trim().toUpperCase();
      const sql = `
        SELECT u.*, e.name_empresa as nombre_empresa, u.json_data->>'cargo' as cargo_ext
        FROM tsec_users u
        LEFT JOIN tpar_empresas e ON u.id_empresa = e.id_empresa
        WHERE UPPER(u.rut) = $1
        LIMIT 1
      `;
      const result = await this.pool.query(sql, [rutNorm]);
      return result.rows[0] || null;
    } catch (err) {
      console.error("Error en getUserByRut:", err);
      throw err;
    }
  }

}

module.exports = Usuario;
