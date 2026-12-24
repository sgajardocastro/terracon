const ColectivaModel = require("../models/colectivaModel");
const colectiva = new ColectivaModel();
const apiPublicPrefix = (process.env.API_PUBLIC_PREFIX || '/lean-services-dev').replace(/\/$/, '');

module.exports = {
  // POST /api/colectiva/iniciar
  iniciar: async (req, res) => {
    try {
      const { id_survey, id_flow, id_flow_step, participantes, datos_actividad } = req.body;

      if (!id_survey && !id_flow) {
        return res.status(400).json({ ok: false, error: "Debe indicar id_survey o id_flow" });
      }

      if (!participantes || !Array.isArray(participantes) || participantes.length === 0) {
        return res.status(400).json({ ok: false, error: "Debe incluir al menos un participante en la nómina" });
      }

      const resultado = await colectiva.iniciarFirmaColectiva({
        id_survey,
        id_flow,
        id_flow_step,
        participantes,
        datos_actividad
      });

      res.status(201).json(resultado);
    } catch (err) {
      console.error("❌ Error en iniciarFirmaColectiva:", err);
      res.status(500).json({ ok: false, error: err.message });
    }
  },

  // GET /api/colectiva/estado/:id_survey
  estado: async (req, res) => {
    try {
      const idSurvey = parseInt(req.params.id_survey, 10);
      if (!idSurvey) {
        return res.status(400).json({ ok: false, error: "id_survey inválido" });
      }

      const estado = await colectiva.obtenerEstadoColectiva(idSurvey);
      res.status(200).json(estado);
    } catch (err) {
      console.error("❌ Error en obtenerEstadoColectiva:", err);
      res.status(500).json({ ok: false, error: err.message });
    }
  },

  // POST /api/colectiva/firmar
  firmar: async (req, res) => {
    try {
      const { token, pass_fes } = req.body;
      const ip_firma = req.headers["x-forwarded-for"] || req.socket.remoteAddress;
      const user_agent_firma = req.headers["user-agent"];

      if (!token || !pass_fes) {
        return res.status(400).json({ ok: false, error: "Falta token o PIN FES" });
      }

      const resultado = await colectiva.registrarFirmaTrabajador({
        token,
        pass_fes,
        ip_firma,
        user_agent_firma
      });

      res.status(200).json(resultado);
    } catch (err) {
      console.error("❌ Error en registrarFirmaTrabajador:", err);
      res.status(400).json({ ok: false, error: err.message });
    }
  },

  // POST /api/colectiva/cerrar
  cerrar: async (req, res) => {
    try {
      const { id_survey, id_user_relator, pass_fes_relator } = req.body;

      if (!id_survey || !id_user_relator || !pass_fes_relator) {
        return res.status(400).json({ ok: false, error: "Faltan parámetros requeridos para el cierre" });
      }

      const resultado = await colectiva.cerrarActividadColectiva({
        id_survey,
        id_user_relator,
        pass_fes_relator
      });

      res.status(200).json(resultado);
    } catch (err) {
      console.error("❌ Error en cerrarActividadColectiva:", err);
      res.status(500).json({ ok: false, error: err.message });
    }
  },

  // GET /colectiva/firmar/:token
  renderPaginaFirma: async (req, res) => {
    try {
      const { token } = req.params;
      const data = await colectiva.obtenerDatosFirma(token);

      if (!data.valido) {
        const errorMsg =
          data.motivo === "TOKEN_YA_FIRMADO"
            ? "Tu asistencia a esta actividad ya fue registrada y firmada exitosamente."
            : data.motivo === "TOKEN_EXPIRADO"
            ? "El enlace de firma ha expirado (plazo máximo de 24 horas)."
            : "El enlace de firma no es válido o ha sido dado de baja.";

        return res.status(200).send(`
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Firma Colectiva — Terracon</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #0b0f19; color: #f1f5f9; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; padding: 20px; box-sizing: border-box; }
    .card { background: #131b2e; border: 1px solid rgba(255,255,255,0.08); border-radius: 20px; max-width: 440px; width: 100%; padding: 32px 24px; text-align: center; box-shadow: 0 20px 40px rgba(0,0,0,0.5); }
    .logo { font-size: 20px; font-weight: 900; color: #f59e0b; letter-spacing: 2px; text-transform: uppercase; margin-bottom: 20px; }
    .icon { font-size: 48px; margin-bottom: 16px; }
    h2 { font-size: 20px; font-weight: 700; margin: 0 0 10px 0; color: #ffffff; }
    p { font-size: 14px; color: #94a3b8; line-height: 1.6; margin: 0 0 24px 0; }
    .footer { font-size: 11px; color: #64748b; border-top: 1px solid rgba(255,255,255,0.05); padding-top: 16px; }
  </style>
</head>
<body>
  <div class="card">
    <div class="logo">TERRACON</div>
    <div class="icon">${data.motivo === "TOKEN_YA_FIRMADO" ? "✅" : "⚠️"}</div>
    <h2>${data.motivo === "TOKEN_YA_FIRMADO" ? "Asistencia Confirmada" : "Enlace No Disponible"}</h2>
    <p>${errorMsg}</p>
    <div class="footer">Terracon Servicios de Ingeniería • Sistema FES DT</div>
  </div>
</body>
</html>
        `);
      }

      const p = data.participante;
      const act = data.actividad;

      // Renderizar vista interactiva de firma
      const html = `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>Confirmación de Asistencia — Terracon</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background: #070b14; color: #f1f5f9; min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 16px; }
    .container { max-width: 460px; width: 100%; background: #0f172a; border: 1px solid rgba(245, 158, 11, 0.2); border-radius: 24px; padding: 24px 20px; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.7); }
    .brand-bar { display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid rgba(255,255,255,0.08); padding-bottom: 14px; margin-bottom: 20px; }
    .brand-title { font-size: 16px; font-weight: 900; letter-spacing: 1.5px; color: #f59e0b; text-transform: uppercase; }
    .badge-dt { background: rgba(16, 185, 129, 0.15); color: #10b981; font-size: 10px; font-weight: 700; padding: 4px 10px; border-radius: 999px; border: 1px solid rgba(16, 185, 129, 0.3); text-transform: uppercase; }
    
    .section-title { font-size: 11px; font-weight: 700; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px; }
    .info-card { background: #1e293b; border-radius: 14px; padding: 14px 16px; margin-bottom: 18px; border: 1px solid rgba(255,255,255,0.05); }
    .info-row { display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 6px; }
    .info-row:last-child { margin-bottom: 0; }
    .info-label { color: #64748b; font-weight: 500; }
    .info-val { color: #ffffff; font-weight: 600; text-align: right; }
    
    .worker-card { background: linear-gradient(135deg, rgba(245, 158, 11, 0.08) 0%, rgba(15, 23, 42, 0) 100%); border-left: 3px solid #f59e0b; }
    
    .pin-box { margin-top: 20px; text-align: center; }
    .pin-label { font-size: 13px; font-weight: 600; color: #e2e8f0; margin-bottom: 12px; display: block; }
    .pin-inputs { display: flex; justify-content: center; gap: 12px; margin-bottom: 20px; }
    .pin-digit { width: 52px; height: 58px; background: #1e293b; border: 2px solid rgba(255,255,255,0.15); border-radius: 14px; font-size: 26px; font-weight: 800; color: #f59e0b; text-align: center; outline: none; transition: all 0.2s ease; -webkit-text-security: disc; }
    .pin-digit:focus { border-color: #f59e0b; background: #243248; box-shadow: 0 0 15px rgba(245, 158, 11, 0.3); }
    
    .btn-sign { width: 100%; background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: #000000; font-size: 14px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; padding: 16px; border: none; border-radius: 14px; cursor: pointer; transition: transform 0.15s ease, box-shadow 0.15s ease; box-shadow: 0 10px 25px rgba(245, 158, 11, 0.3); }
    .btn-sign:active { transform: scale(0.98); }
    .btn-sign:disabled { background: #334155; color: #64748b; cursor: not-allowed; box-shadow: none; }
    
    .legal-notice { font-size: 10.5px; color: #475569; text-align: center; margin-top: 18px; line-height: 1.5; }
    
    /* Estado de Éxito */
    #successView { display: none; text-align: center; padding: 20px 0; }
    .check-circle { width: 70px; height: 70px; background: rgba(16, 185, 129, 0.15); border: 2px solid #10b981; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 34px; margin: 0 auto 16px auto; color: #10b981; }
    .success-title { font-size: 20px; font-weight: 800; color: #ffffff; margin-bottom: 8px; }
    .success-desc { font-size: 13px; color: #94a3b8; line-height: 1.5; margin-bottom: 20px; }
  </style>
</head>
<body>

  <div class="container">
    
    <!-- VISTA PRINCIPAL DE FIRMA -->
    <div id="signView">
      <div class="brand-bar">
        <div class="brand-title">TERRACON</div>
        <div class="badge-dt">FES DT • Ley 19.799</div>
      </div>

      <div class="section-title">Actividad Operacional</div>
      <div class="info-card">
        <div class="info-row">
          <span class="info-label">Documento:</span>
          <span class="info-val">${act.nombre_template}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Proyecto / Faena:</span>
          <span class="info-val">${act.nombre_proyecto}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Fecha:</span>
          <span class="info-val">${new Date(act.fecha).toLocaleDateString('es-CL')}</span>
        </div>
      </div>

      <div class="section-title">Participante Convocado</div>
      <div class="info-card worker-card">
        <div class="info-row">
          <span class="info-label">Nombre:</span>
          <span class="info-val">${p.nombre}</span>
        </div>
        <div class="info-row">
          <span class="info-label">RUT:</span>
          <span class="info-val">${p.rut || 'No indicado'}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Cargo / Empresa:</span>
          <span class="info-val">${p.cargo_empresa}</span>
        </div>
      </div>

      <div class="pin-box">
        <label class="pin-label">Ingresa tu PIN FES de 4 dígitos</label>
        <div class="pin-inputs">
          <input type="password" inputmode="numeric" maxlength="1" class="pin-digit" id="d1" autofocus autocomplete="off" />
          <input type="password" inputmode="numeric" maxlength="1" class="pin-digit" id="d2" autocomplete="off" />
          <input type="password" inputmode="numeric" maxlength="1" class="pin-digit" id="d3" autocomplete="off" />
          <input type="password" inputmode="numeric" maxlength="1" class="pin-digit" id="d4" autocomplete="off" />
        </div>

        <button id="btnSign" class="btn-sign" onclick="ejecutarFirma()">
          Firmar Asistencia
        </button>
      </div>

      <div class="legal-notice">
        Al presionar "Firmar Asistencia" confirmas tu participación en la actividad según las directrices de la Dirección del Trabajo (DT).
      </div>
    </div>

    <!-- VISTA DE ÉXITO -->
    <div id="successView">
      <div class="check-circle">✓</div>
      <div class="success-title">¡Asistencia Firmada!</div>
      <div class="success-desc">
        Tu firma electrónica ha sido registrada exitosamente con fecha y hora oficial. Ya puedes cerrar esta ventana.
      </div>
      <div class="info-card">
        <div class="info-row">
          <span class="info-label">Trabajador:</span>
          <span class="info-val" id="resFirmante">${p.nombre}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Timestamp:</span>
          <span class="info-val" id="resFecha">-</span>
        </div>
      </div>
    </div>

  </div>

  <script>
    // Manejo automático de inputs de 4 dígitos
    const digits = [document.getElementById('d1'), document.getElementById('d2'), document.getElementById('d3'), document.getElementById('d4')];
    
    digits.forEach((el, idx) => {
      el.addEventListener('input', (e) => {
        if (e.target.value.length === 1 && idx < 3) {
          digits[idx + 1].focus();
        }
      });
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Backspace' && !e.target.value && idx > 0) {
          digits[idx - 1].focus();
        }
      });
    });

    async function ejecutarFirma() {
      const pin = digits.map(d => d.value).join('');
      if (pin.length !== 4) {
        alert('Por favor ingresa los 4 dígitos de tu PIN FES');
        digits[0].focus();
        return;
      }

      const btn = document.getElementById('btnSign');
      btn.disabled = true;
      btn.innerText = 'Registrando...';

      try {
        const resp = await fetch('${apiPublicPrefix}/api/colectiva/firmar', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            token: '${token}',
            pass_fes: pin
          })
        });

        const data = await resp.json();

        if (!resp.ok || !data.ok) {
          throw new Error(data.error || 'Error al registrar firma');
        }

        // Mostrar pantalla de éxito
        document.getElementById('signView').style.display = 'none';
        document.getElementById('successView').style.display = 'block';
        document.getElementById('resFirmante').innerText = data.firmante || '${p.nombre}';
        document.getElementById('resFecha').innerText = new Date(data.fecha_firma).toLocaleTimeString('es-CL');
      } catch (err) {
        alert(err.message || 'Error al firmar');
        btn.disabled = false;
        btn.innerText = 'Firmar Asistencia';
        digits.forEach(d => d.value = '');
        digits[0].focus();
      }
    }
  </script>
</body>
</html>
      `;

      res.status(200).send(html);
    } catch (err) {
      console.error("❌ Error en renderPaginaFirma:", err);
      res.status(500).send("Error interno al cargar la página de firma.");
    }
  }
};
