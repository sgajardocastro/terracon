const usuarioModel = require("../models/usuarioModel");
const usuario = new usuarioModel();
const pool = require("../config/postgresPool");
const {
  validarEmailParticularNoCorporativo,
  despacharCopiaLegalTrabajador,
} = require("../services/dtEmailParticularService");
const {
  asegurarHashTfmgFile,
  registrarEventoCustodia,
} = require("../services/trazabilidadCustodiaService");

module.exports = {
  getUsuarios: async (req, res) => {
    try {
      const result = await usuario.getUsuarios(); // Llamada con async/await
      res.status(200).json({ data: result });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
  getUsuarioById: async (req, res) => {
    try {
      const { id } = req.params;
      const usuarioEncontrado = await usuario.getUsuarioById(id); // Llamada sin callback

      if (!usuarioEncontrado) {
        return res.status(404).json({ message: "Usuario no encontrado" });
      }

      res.status(200).json({ data: usuarioEncontrado });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },
  postUsuario: async (req, res) => {
    try {
      const {
        username,
        password,
        is_deleted,
        empresa_id,
        nombre,
        correo,
        edad,
        altura,
        peso,
      } = req.body;

      // 1️⃣ Insertar primero en la tabla "auth" para obtener el auth_id
      const auth_id = await usuario.postAuth(username, password, is_deleted);

      // 2️⃣ Insertar en la tabla "usuarios" con el auth_id obtenido
      const usuarioId = await usuario.postUsuario(
        auth_id,
        empresa_id,
        nombre,
        correo,
        edad,
        altura,
        peso,
        is_deleted
      );

      res
        .status(201)
        .json({ message: "Usuario creado correctamente", usuarioId });
    } catch (err) {
      console.error("Error en postUsuario:", err);
      res.status(500).json({ error: err.message });
    }
  },
  updateUsuario: async (req, res) => {
    try {
      const { id } = req.params;
      const { empresa_id, nombre, correo, edad, altura, peso, is_deleted } =
        req.body;

      // 1️⃣ Buscar usuario actual
      const usuarioActual = await usuario.getUsuarioById(id);
      if (!usuarioActual || usuarioActual.length === 0) {
        return res.status(404).json({ message: "Usuario no encontrado" });
      }

      // 2️⃣ Asignar valores nuevos o mantener los existentes
      const nuevoUsuario = {
        empresa_id: empresa_id ?? usuarioActual.empresa_id,
        nombre: nombre ?? usuarioActual.nombre,
        correo: correo ?? usuarioActual.correo,
        edad: edad ?? usuarioActual.edad,
        altura: altura ?? usuarioActual.altura,
        peso: peso ?? usuarioActual.peso,
        is_deleted: is_deleted ?? usuarioActual.is_deleted,
      };

      // 3️⃣ Actualizar usuario
      const updatedId = await usuario.putUsuario(
        id,
        nuevoUsuario.empresa_id,
        nuevoUsuario.nombre,
        nuevoUsuario.correo,
        nuevoUsuario.edad,
        nuevoUsuario.altura,
        nuevoUsuario.peso,
        nuevoUsuario.is_deleted
      );

      res
        .status(200)
        .json({ message: "Usuario actualizado correctamente", id: updatedId });
    } catch (err) {
      console.error("Error en updateUsuario:", err);
      res.status(500).json({ error: err.message });
    }
  },
  
  postInicioEnrolamiento: async (req, res) => {
    try {
      const { rut, nombre, correo, roles, id_empresa, id_cargo } = req.body;

      // 1) Validaciones básicas
      if (!rut || !nombre || !correo) {
        return res.status(400).json({ message: "Faltan campos requeridos: rut, nombre o correo." });
      }
      if (!Array.isArray(roles) || roles.length === 0) {
        return res.status(400).json({ message: "Debes enviar al menos un rol en un array 'roles'." });
      }

      // 2) Llamada al servicio, ahora con roles
      const resultado = await usuario.iniciarEnrolamiento(rut, nombre, correo, roles, id_empresa, id_cargo ? Number(id_cargo) : null);

      return res.status(201).json({
        message: "Enrolamiento iniciado correctamente",
        data: resultado,
      });
    } catch (err) {
      console.error("Error en postInicioEnrolamiento:", err);
      return res.status(500).json({ error: err.message });
    }
  }
  ,
  postCrearNoEnrolado: async (req, res) => {
    try {
      const {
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
        id_cargo,
        roles,
        id_user_creacion
      } = req.body;

      if (!rut) {
        return res.status(400).json({ message: "Falta el campo requerido: rut." });
      }

      if (!id_empresa) {
        return res.status(400).json({ message: "Debe seleccionar empresa/contratista." });
      }

      if (roles !== undefined && !Array.isArray(roles)) {
        return res
          .status(400)
          .json({ message: "El campo 'roles' debe ser un array (puede ser vacío)." });
      }

      const resultado = await usuario.crearUsuarioNoEnrolado({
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
        id_cargo: id_cargo ? Number(id_cargo) : (json_data && json_data.id_cargo ? Number(json_data.id_cargo) : null),
        roles: Array.isArray(roles) ? roles : [],
        id_user_creacion
      });

      return res.status(201).json({
        message: "Usuario no enrolado creado correctamente",
        data: resultado,
      });
    } catch (err) {
      console.error("Error en postCrearNoEnrolado:", err);
      return res.status(500).json({ error: err.message });
    }
  },
  putEnrolamiento: async (req, res) => {
    try {
      const {
        id_user,
        rut,
        correo,
        name_frst,
        name_sec,
        apellido_pat,
        apellido_mat,
        email_alternativo,
        email_particular,
        modalidad_papel = false,
        motivo_modalidad_papel = null,
        movil,
        pass_hash_fes,
      } = req.body;

      if (!id_user) {
        return res.status(400).json({ message: "Faltan campos requeridos (id_user)." });
      }

      if (modalidad_papel === true || modalidad_papel === 'true') {
        const motivo = String(motivo_modalidad_papel || '').trim();
        if (motivo.length < 10) {
          return res.status(400).json({
            error: "Para optar por modalidad papel debes ingresar una justificación o constancia de al menos 10 caracteres.",
          });
        }
        const resultadoPapel = await usuario.enrolamiento(
          id_user,
          name_frst,
          name_sec,
          apellido_pat,
          apellido_mat,
          null,
          movil,
          null,
          { modalidad_papel: true, motivo_modalidad_papel: motivo }
        );
        await registrarEventoCustodia({
          tipo_documento: 'CONSENTIMIENTO_DT',
          tipo_evento: 'OPCION_MODALIDAD_PAPEL',
          actor_id_user: Number(id_user),
          actor_rut: rut || null,
          actor_nombre: `${name_frst || ''} ${apellido_pat || ''}`.trim() || `Usuario #${id_user}`,
          actor_rol: 'TRABAJADOR',
          ip_origen: req.ip || null,
          user_agent: req.headers['user-agent'] || null,
          metadata_json: { motivo_modalidad_papel: motivo, ord_dt: '428/2026' },
        });
        return res.status(200).json({
          message: "Modalidad papel registrada conforme al Ord. DT N° 428/2026.",
          data: resultadoPapel,
        });
      }

      const rawEmailPart = email_particular || email_alternativo || '';
      const emailPartValidado = await validarEmailParticularNoCorporativo(rawEmailPart, 2);

      if (!pass_hash_fes || !String(pass_hash_fes).trim()) {
        return res.status(400).json({
          error: "Debes definir tu clave numérica FES de 4 dígitos para firmar electrónicamente.",
        });
      }

      const resultado = await usuario.enrolamiento(
        id_user,
        name_frst,
        name_sec,
        apellido_pat,
        apellido_mat,
        emailPartValidado,
        movil,
        pass_hash_fes,
        { email_particular: emailPartValidado, modalidad_papel: false }
      );

      return res.status(200).json({
        message: "Datos guardados. Procede a firmar el Acuerdo de Consentimiento DT para completar el enrolamiento.",
        data: resultado,
      });
    } catch (err) {
      console.error("Error en putEnrolamiento:", err);
      const status = err.statusCode || 500;
      return res.status(status).json({ error: err.message, code: err.code || undefined });
    }
  },
  postFinalizarConsentimientoDt: async (req, res) => {
    try {
      const { id_user, id_survey } = req.body;
      if (!id_user || !id_survey) {
        return res.status(400).json({ error: "Faltan id_user o id_survey." });
      }

      const { rows: srvRows } = await pool.query(
        `SELECT s.id_survey, s.id_flow, s.estado_srv,
                COALESCE(st.id_doc_out, st.id_doc_in) AS id_doc_final,
                fs.codigo_validacion
         FROM tsrv_survey s
         LEFT JOIN tflw_flow_steps st ON st.id_flow = s.id_flow
         LEFT JOIN tfes_signatures fs ON fs.id_flow_stp = st.id_flow_stp
         WHERE s.id_survey = $1 AND s.id_user = $2 AND s.id_template = 1
         ORDER BY st.flow_tmpl_step_orden DESC
         LIMIT 1`,
        [Number(id_survey), Number(id_user)]
      );

      if (!srvRows.length) {
        return res.status(404).json({ error: "No se encontró el survey de consentimiento indicado." });
      }
      const srv = srvRows[0];
      if (!srv.id_doc_final) {
        return res.status(422).json({ error: "El consentimiento aún no tiene documento firmado generado." });
      }

      const docMeta = await asegurarHashTfmgFile(srv.id_doc_final);

      const { rows: usrRows } = await pool.query(
        `UPDATE tsec_users
         SET flag_proc_enrol = false,
             email_particular_verificado = true,
             fecha_consentimiento_dt = NOW(),
             id_survey_consentimiento = $2,
             fecha_actualizacion = NOW()
         WHERE id_user = $1
         RETURNING id_user, rut, email_particular,
                   TRIM(CONCAT_WS(' ', name_frst, apellido_pat)) AS nombre`,
        [Number(id_user), Number(id_survey)]
      );

      const u = usrRows[0];
      await registrarEventoCustodia({
        id_doc: srv.id_doc_final,
        id_survey: Number(id_survey),
        id_flow: srv.id_flow,
        tipo_documento: 'CONSENTIMIENTO_DT',
        tipo_evento: 'FIRMA_TRABAJADOR',
        actor_id_user: Number(id_user),
        actor_rut: (u && u.rut) || null,
        actor_nombre: (u && u.nombre) || `Usuario #${id_user}`,
        actor_rol: 'TRABAJADOR',
        email_destino: (u && u.email_particular) || null,
        sha256_resultado: (docMeta && docMeta.sha256_hash) || null,
        ip_origen: req.ip || null,
        user_agent: req.headers['user-agent'] || null,
        metadata_json: { ord_dt: '428/2026', ley: '19.799' },
      });

      const despacho = await despacharCopiaLegalTrabajador({
        id_user: Number(id_user),
        id_survey: Number(id_survey),
        id_doc: srv.id_doc_final,
        id_flow: srv.id_flow,
        tipo_documento: 'CONSENTIMIENTO_DT',
        nombre_documento: 'Acuerdo de Consentimiento Documentación Laboral Electrónica (Ord. DT 428/2026)',
        codigo_verificacion: srv.codigo_validacion || (docMeta && docMeta.sha256_hash),
        proyecto_nombre: 'Administración Central Terracon',
        evento: 'CONSENTIMIENTO_DT_FIRMADO',
      });

      return res.status(200).json({
        ok: true,
        message: "Enrolamiento completado y consentimiento DT firmado.",
        id_user: Number(id_user),
        id_survey: Number(id_survey),
        id_doc: srv.id_doc_final,
        sha256_hash: (docMeta && docMeta.sha256_hash) || null,
        despacho_email_particular: despacho,
      });
    } catch (err) {
      console.error("Error en postFinalizarConsentimientoDt:", err);
      return res.status(500).json({ error: err.message });
    }
  },
  putCambiarPassFes: async (req, res) => {
    try {
      const { id_user, pass_fes } = req.body;

      if (!id_user || !pass_fes) {
        return res
          .status(400)
          .json({ message: "Faltan campos requeridos (id_user y pass_fes)" });
      }

      // OJO: pass_fes ya viene hasheada desde el front (hashSHA256)
      const resultado = await usuario.UpdPassFes(id_user, pass_fes);

      return res.status(200).json({
        message: "Clave FES actualizada correctamente",
        data: resultado,
      });
    } catch (err) {
      console.error("Error en putCambiarPassFes:", err);
      return res.status(500).json({ error: err.message });
    }
  },
  getEquiposUsuario: async (req, res) => {
    try {
      const { id } = req.params;
      const data = await usuario.getEquiposUsuario(id);
      res.json({ data });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
  postUpdUsuario: async (req, res) => {
    try {
      const {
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
        id_cargo,
        roles,     // array de id_rol
        teams      // array de id_equipo_proyecto
      } = req.body;

      if (!id_user) {
        return res.status(400).json({ message: "Falta el campo requerido: id_user" });
      }

      if (!Array.isArray(roles)) {
        return res
          .status(400)
          .json({ message: "El campo 'roles' debe ser un array (puede ser vacío)." });
      }

      // 1) Datos del usuario
      await usuario.updUsuarioDatos({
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
        id_cargo: id_cargo ? Number(id_cargo) : (json_data && json_data.id_cargo ? Number(json_data.id_cargo) : null)
      });

      // 2) Roles del usuario
      await usuario.updUsuarioRoles(id_user, roles);

      // 3) Equipos del usuario (Pertenencia a Proyectos)
      if (Array.isArray(teams)) {
        await usuario.updUsuarioEquipos(id_user, teams, req.body.id_usuario_modificacion);
      }

      return res.status(200).json({
        message: "Usuario, roles y equipos actualizados correctamente",
        data: { id_user, roles, teams }
      });
    } catch (err) {
      console.error("Error en postUpdUsuario:", err);
      return res.status(500).json({ error: err.message });
    }
  },
  getMailRut: async (req, res) => {
    try {
      const { rut } = req.params

      if (!rut || !rut.trim()) {
        return res.status(400).json({ error: 'rut es requerido' })
      }

      const resultado = await usuario.getMailRut(rut)

      if (!resultado) {
        return res.status(404).json({ error: 'No existe correo asociado al RUT' })
      }

      return res.status(200).json({
        email: resultado.email
      })
    } catch (err) {
      console.error("Error en getMailRut:", err)
      return res.status(500).json({ error: 'Error interno' })
    }
  },
  getUsuarioByRut: async (req, res) => {
    try {
      const { rut } = req.params;
      const data = await usuario.getUserByRut(rut);
      if (!data) return res.status(404).json({ error: "Usuario no encontrado" });
      res.json(data);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
  postVerifyFes: async (req, res) => {
    try {
      const { id_user, pass_fes } = req.body;

      if (!id_user || !pass_fes) {
        return res
          .status(400)
          .json({ message: "Faltan campos requeridos (id_user y pass_fes)" });
      }

      const SignatureModel = require("../models/signatureModel");
      const signature = new SignatureModel();
      await signature.verificarPassFes({ id_user, pass_fes });

      return res.status(200).json({
        success: true,
        message: "Clave FES verificada correctamente"
      });
    } catch (err) {
      console.error("Error en postVerifyFes:", err);
      return res.status(401).json({ error: err.message || "Clave FES incorrecta" });
    }
  }
};