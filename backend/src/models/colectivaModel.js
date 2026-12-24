const pool = require("../config/postgresPool");
const crypto = require("crypto");
const apiPublicUrl = (process.env.API_PUBLIC_URL || 'https://servidor.leanglobal.cl/lean-services-dev').replace(/\/$/, '');

class ColectivaModel {
  constructor() {
    this.pool = pool;
  }

  /**
   * Inicia el proceso de firma colectiva para una nómina
   */
  async iniciarFirmaColectiva({ id_survey, id_flow, id_flow_step, participantes, datos_actividad }) {
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");

      // 1. Resolver id_flow e id_flow_step si no vienen directamente
      let flowId = id_flow;
      let flowStpId = id_flow_step;

      if (!flowId && id_survey) {
        const { rows: flwRows } = await client.query(
          "SELECT id_flow FROM tflw_flows WHERE id_survey = $1 ORDER BY id_flow DESC LIMIT 1",
          [id_survey]
        );
        if (flwRows.length > 0) {
          flowId = flwRows[0].id_flow;
        }
      }

      if (flowId && !flowStpId) {
        const { rows: stpRows } = await client.query(
          "SELECT id_flow_stp FROM tflw_flow_steps WHERE id_flow = $1 AND flag_equipo = true ORDER BY flow_tmpl_step_orden ASC LIMIT 1",
          [flowId]
        );
        if (stpRows.length > 0) {
          flowStpId = stpRows[0].id_flow_stp;
        }
      }

      // Si aún no hay flowStpId, buscar el primer paso activo
      if (flowId && !flowStpId) {
        const { rows: stpRowsAny } = await client.query(
          "SELECT id_flow_stp FROM tflw_flow_steps WHERE id_flow = $1 ORDER BY flow_tmpl_step_orden ASC LIMIT 1",
          [flowId]
        );
        if (stpRowsAny.length > 0) {
          flowStpId = stpRowsAny[0].id_flow_stp;
        }
      }

      // 2. Limpiar registros pendientes anteriores para este mismo flujo/paso (evita duplicidad)
      if (flowId && flowStpId) {
        await client.query(
          "DELETE FROM tflw_fes_colectiva WHERE id_flow = $1 AND id_flow_step = $2 AND estado_fes = false",
          [flowId, flowStpId]
        );
      }

      // 3. Insertar cada participante con su token UUID unívoco
      const registros = [];

      for (const p of participantes) {
        const idUser = p.id_user ? parseInt(p.id_user, 10) : null;
        const nombre = p.nombre || p.nombre_completo || "";
        const rut = p.rut || "";
        const cargoEmpresa = p.cargo_empresa || p.cargo || "Terracon";
        const esExterno = Boolean(p.es_externo);
        const canal = p.canal_envio || "EMAIL";
        const telefono = p.telefono || null;
        const email = p.email || null;

        const insertQuery = `
          INSERT INTO tflw_fes_colectiva (
            id_flow,
            id_flow_step,
            id_usuario,
            nombre_participante,
            rut_participante,
            cargo_empresa,
            es_externo,
            canal_envio,
            telefono,
            email,
            estado_fes,
            used,
            expires_at,
            created_at,
            updated_at
          ) VALUES (
            $1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
            false, false, NOW() + INTERVAL '24 hours', NOW(), NOW()
          ) RETURNING *;
        `;

        const vals = [
          flowId,
          flowStpId,
          idUser,
          nombre,
          rut,
          cargoEmpresa,
          esExterno,
          canal,
          telefono,
          email
        ];

        const { rows: insRows } = await client.query(insertQuery, vals);
        registros.push(insRows[0]);
      }

      await client.query("COMMIT");

      return {
        ok: true,
        id_survey,
        id_flow: flowId,
        id_flow_step: flowStpId,
        total_participantes: registros.length,
        participantes: registros.map((r) => ({
          id_fes_colectiva: r.id_fes_colectiva,
          token: r.token,
          nombre: r.nombre_participante,
          rut: r.rut_participante,
          cargo: r.cargo_empresa,
          email: r.email,
          enlace_firma: `${apiPublicUrl}/colectiva/firmar/${r.token}`
        }))
      };
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  }

  /**
   * Obtiene datos para renderizar la pantalla de firma del trabajador vía token
   */
  async obtenerDatosFirma(token) {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(token || "").trim());
    if (!isUuid) {
      return { valido: false, motivo: "TOKEN_INVALIDO" };
    }

    const q = `
      SELECT 
        c.*,
        f.id_survey,
        s.id_template,
        t.nombre_template,
        t.codigo_template,
        s.created_at AS fecha_creacion_survey,
        p.nombre_proyecto,
        st.name_flow_tmpl_step
      FROM tflw_fes_colectiva c
      LEFT JOIN tflw_flows f ON c.id_flow = f.id_flow
      LEFT JOIN tsrv_survey s ON f.id_survey = s.id_survey
      LEFT JOIN tsrv_templates t ON s.id_template = t.id_template
      LEFT JOIN tpry_proyectos p ON s.id_proyecto = p.id_proyecto
      LEFT JOIN tflw_flow_steps st ON c.id_flow_step = st.id_flow_stp
      WHERE c.token = $1
      LIMIT 1;
    `;

    const { rows } = await this.pool.query(q, [token]);
    if (!rows.length) {
      return { valido: false, motivo: "TOKEN_NO_EXISTE" };
    }

    const reg = rows[0];

    // Validar expiración y uso previo
    const ahora = new Date();
    const exp = new Date(reg.expires_at);

    if (reg.used || reg.estado_fes) {
      return { valido: false, motivo: "TOKEN_YA_FIRMADO", registro: reg };
    }

    if (ahora > exp) {
      return { valido: false, motivo: "TOKEN_EXPIRADO", registro: reg };
    }

    // Obtener lista de la cuadrilla (compañeros convocados)
    const { rows: cuadrilla } = await this.pool.query(
      `SELECT nombre_participante, rut_participante, cargo_empresa, estado_fes
       FROM tflw_fes_colectiva
       WHERE id_flow = $1 AND id_flow_step = $2
       ORDER BY id_fes_colectiva ASC;`,
      [reg.id_flow, reg.id_flow_step]
    );

    return {
      valido: true,
      participante: {
        id_fes_colectiva: reg.id_fes_colectiva,
        token: reg.token,
        nombre: reg.nombre_participante,
        rut: reg.rut_participante,
        cargo_empresa: reg.cargo_empresa,
        es_externo: reg.es_externo
      },
      actividad: {
        id_survey: reg.id_survey,
        nombre_template: reg.nombre_template || "Charla de Seguridad / AST",
        codigo_template: reg.codigo_template || "TPI-PRR-REG",
        nombre_proyecto: reg.nombre_proyecto || "Terracon Faena Operacional",
        fecha: reg.created_at
      },
      cuadrilla
    };
  }

  /**
   * Registra la firma FES de un trabajador mediante su PIN
   */
  async registrarFirmaTrabajador({ token, pass_fes, ip_firma, user_agent_firma }) {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(token || "").trim());
    if (!isUuid) {
      throw new Error("Token de firma no válido");
    }

    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");

      // 1. Validar registro
      const { rows } = await client.query(
        "SELECT * FROM tflw_fes_colectiva WHERE token = $1 LIMIT 1 FOR UPDATE",
        [token]
      );

      if (!rows.length) {
        throw new Error("Token de firma no válido");
      }

      const reg = rows[0];

      if (reg.used || reg.estado_fes) {
        throw new Error("Este enlace ya ha sido utilizado para firmar.");
      }

      if (new Date() > new Date(reg.expires_at)) {
        throw new Error("El enlace de firma ha expirado (plazo de 24 horas).");
      }

      // 2. Hash SHA-256 del PIN FES
      const pinStr = String(pass_fes || "").trim();
      if (!pinStr || pinStr.length < 4) {
        throw new Error("El PIN FES debe contener 4 dígitos.");
      }

      const pinHash = crypto.createHash("sha256").update(pinStr).digest("hex");

      // 3. Si el usuario ya existe en tsec_users, verificar si coincide con pass_hash_fes
      if (reg.id_usuario) {
        const { rows: usrRows } = await client.query(
          "SELECT pass_hash_fes FROM tsec_users WHERE id_user = $1",
          [reg.id_usuario]
        );
        if (usrRows.length > 0 && usrRows[0].pass_hash_fes) {
          // Si tiene clave FES registrada, validar
          if (usrRows[0].pass_hash_fes !== pinHash && usrRows[0].pass_hash_fes !== pinStr) {
            throw new Error("PIN FES incorrecto.");
          }
        }
      }

      // 4. Actualizar estado en tflw_fes_colectiva
      const updQuery = `
        UPDATE tflw_fes_colectiva
        SET 
          estado_fes = true,
          fecha_fes = NOW(),
          used = true,
          pass_hash_fes = $1,
          ip_firma = $2,
          user_agent_firma = $3,
          updated_at = NOW()
        WHERE token = $4
        RETURNING *;
      `;

      const { rows: updRows } = await client.query(updQuery, [
        pinHash,
        ip_firma || "127.0.0.1",
        user_agent_firma || "Navegador Móvil",
        token
      ]);

      await client.query("COMMIT");

      return {
        ok: true,
        mensaje: "Firma registrada exitosamente.",
        firmante: updRows[0].nombre_participante,
        fecha_firma: updRows[0].fecha_fes
      };
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  }

  /**
   * Monitor en vivo para el relator en PWA
   */
  async obtenerEstadoColectiva(id_survey) {
    const q = `
      SELECT 
        c.id_fes_colectiva,
        c.token,
        c.id_flow,
        c.id_flow_step,
        c.id_usuario,
        c.nombre_participante,
        c.rut_participante,
        c.cargo_empresa,
        c.es_externo,
        c.canal_envio,
        c.telefono,
        c.email,
        c.estado_fes,
        c.fecha_fes,
        c.used,
        c.created_at
      FROM tflw_fes_colectiva c
      INNER JOIN tflw_flows f ON c.id_flow = f.id_flow
      WHERE f.id_survey = $1
      ORDER BY c.id_fes_colectiva ASC;
    `;

    const { rows } = await this.pool.query(q, [id_survey]);

    const total = rows.length;
    const firmados = rows.filter((r) => r.estado_fes).length;
    const pendientes = total - firmados;

    return {
      id_survey,
      total,
      firmados,
      pendientes,
      porcentaje: total > 0 ? Math.round((firmados / total) * 100) : 0,
      participantes: rows
    };
  }

  /**
   * Cierre formal de la actividad por el Relator
   */
  async cerrarActividadColectiva({ id_survey, id_user_relator, pass_fes_relator }) {
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");

      // 1. Validar PIN del relator
      const pinStr = String(pass_fes_relator || "").trim();
      const pinHash = crypto.createHash("sha256").update(pinStr).digest("hex");

      const { rows: relRows } = await client.query(
        "SELECT id_user, name_frst, apellido_pat, pass_hash_fes FROM tsec_users WHERE id_user = $1",
        [id_user_relator]
      );

      if (!relRows.length) {
        throw new Error("Usuario relator no encontrado.");
      }

      if (relRows[0].pass_hash_fes && relRows[0].pass_hash_fes !== pinHash && relRows[0].pass_hash_fes !== pinStr) {
        throw new Error("PIN FES del Relator incorrecto.");
      }

      // 2. Obtener paso de flujo
      const { rows: flwRows } = await client.query(
        `SELECT f.id_flow, s.id_flow_stp
         FROM tflw_flows f
         INNER JOIN tflw_flow_steps s ON f.id_flow = s.id_flow
         WHERE f.id_survey = $1
         ORDER BY s.flow_tmpl_step_orden DESC
         LIMIT 1;`,
        [id_survey]
      );

      if (flwRows.length > 0) {
        const { id_flow, id_flow_stp } = flwRows[0];

        // 3. Marcar paso como APROBADO por el relator
        await client.query(
          `UPDATE tflw_flow_steps
           SET estado = 'APROBADO',
               id_user = $1,
               flow_step_obs = 'Cierre de Actividad Colectiva y Certificación de Asistencia DT'
           WHERE id_flow_stp = $2;`,
          [id_user_relator, id_flow_stp]
        );

        // 4. Marcar survey y flow completados
        await client.query("UPDATE tflw_flows SET estado = 'COMPLETADO' WHERE id_flow = $1", [id_flow]);
        await client.query("UPDATE tsrv_survey SET estado = 'FINALIZADO' WHERE id_survey = $1", [id_survey]);
      }

      await client.query("COMMIT");

      return {
        ok: true,
        mensaje: "Actividad cerrada y certificada con éxito por el Relator.",
        relator: `${relRows[0].name_frst} ${relRows[0].apellido_pat}`
      };
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  }
}

module.exports = ColectivaModel;
