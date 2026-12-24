const ColectivaModel = require("../models/colectivaModel");
const { escapeHtml } = require("../services/emailTemplateService");
const colectiva = new ColectivaModel();
const apiPublicPrefix = (process.env.API_PUBLIC_PREFIX || "/lean-services-dev").replace(/\/$/, "");

module.exports = {
  // GET /api/colectiva/catalogo?id_proyecto=X
  catalogo: async (req, res) => {
    try {
      const idProyecto = req.query.id_proyecto ? parseInt(req.query.id_proyecto, 10) : null;
      const data = await colectiva.obtenerCatalogoParticipantes(idProyecto);
      res.status(200).json(data);
    } catch (err) {
      console.error("❌ Error en obtenerCatalogoParticipantes:", err);
      res.status(500).json({ ok: false, error: err.message });
    }
  },

  // POST /api/colectiva/iniciar
  iniciar: async (req, res) => {
    try {
      const { id_survey, id_flow, id_flow_step, participantes, id_user_relator, datos_actividad } = req.body;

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
        id_user_relator,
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

  // DELETE /api/colectiva/participante/:id_fes_colectiva
  excluirParticipante: async (req, res) => {
    try {
      const idFes = parseInt(req.params.id_fes_colectiva, 10);
      if (!idFes) {
        return res.status(400).json({ ok: false, error: "id_fes_colectiva inválido" });
      }
      const resultado = await colectiva.excluirParticipante(idFes);
      res.status(200).json(resultado);
    } catch (err) {
      console.error("❌ Error en excluirParticipante:", err);
      res.status(400).json({ ok: false, error: err.message });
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
      const { id_survey, id_user_relator, pass_fes_relator, observaciones } = req.body;
      const ip_firma = req.headers["x-forwarded-for"] || req.socket.remoteAddress;
      const user_agent = req.headers["user-agent"] || "PWA Relator";

      if (!id_survey || !id_user_relator || !pass_fes_relator) {
        return res.status(400).json({ ok: false, error: "Faltan parámetros requeridos para el cierre" });
      }

      const resultado = await colectiva.cerrarActividadColectiva({
        id_survey,
        id_user_relator,
        pass_fes_relator,
        observaciones,
        ip_firma,
        user_agent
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

        return res.status(200).send(`<!DOCTYPE html>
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
    <p>${escapeHtml(errorMsg)}</p>
    <div class="footer">Terracon Servicios de Ingeniería • Sistema FES DT</div>
  </div>
</body>
</html>`);
      }

      const p = data.participante;
      const act = data.actividad;
      const cuadrilla = Array.isArray(data.cuadrilla) ? data.cuadrilla : [];
      const cuadrillaHtml = cuadrilla.length
        ? cuadrilla.map((m) => `
          <div class="squad-row">
            <span class="squad-name">${escapeHtml(m.nombre_participante)}</span>
            <span class="squad-badge ${m.estado_fes ? "ok" : "wait"}">${m.estado_fes ? "Firmado" : "Pendiente"}</span>
          </div>`).join("")
        : "";

      const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>Confirmación de Asistencia — Terracon</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background: #070b14; color: #f1f5f9; min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 16px; }
    .container { max-width: 480px; width: 100%; background: #0f172a; border: 1px solid rgba(245, 158, 11, 0.22); border-radius: 24px; padding: 24px 20px; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.7); }
    .brand-bar { display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid rgba(255,255,255,0.08); padding-bottom: 14px; margin-bottom: 18px; }
    .brand-title { font-size: 16px; font-weight: 900; letter-spacing: 1.5px; color: #f59e0b; text-transform: uppercase; }
    .badge-dt { background: rgba(16, 185, 129, 0.15); color: #10b981; font-size: 10px; font-weight: 700; padding: 4px 10px; border-radius: 999px; border: 1px solid rgba(16, 185, 129, 0.3); text-transform: uppercase; }
    .section-title { font-size: 11px; font-weight: 700; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px; }
    .info-card { background: #1e293b; border-radius: 14px; padding: 14px 16px; margin-bottom: 16px; border: 1px solid rgba(255,255,255,0.05); }
    .info-row { display: flex; justify-content: space-between; gap: 10px; font-size: 13px; margin-bottom: 6px; }
    .info-row:last-child { margin-bottom: 0; }
    .info-label { color: #94a3b8; font-weight: 500; flex-shrink: 0; }
    .info-val { color: #ffffff; font-weight: 600; text-align: right; word-break: break-word; }
    .worker-card { background: linear-gradient(135deg, rgba(245, 158, 11, 0.1) 0%, rgba(15, 23, 42, 0) 100%); border-left: 3px solid #f59e0b; }
    .squad-box { max-height: 120px; overflow-y: auto; padding: 10px 14px; }
    .squad-row { display: flex; justify-content: space-between; align-items: center; font-size: 12px; padding: 5px 0; border-bottom: 1px solid rgba(255,255,255,0.05); }
    .squad-row:last-child { border-bottom: none; }
    .squad-name { color: #cbd5e1; }
    .squad-badge { font-size: 10px; font-weight: 700; padding: 2px 8px; border-radius: 999px; }
    .squad-badge.ok { background: rgba(16,185,129,0.18); color: #34d399; }
    .squad-badge.wait { background: rgba(148,163,184,0.15); color: #94a3b8; }
    .express-pin-alert { background: rgba(245, 158, 11, 0.12); border: 1px solid rgba(245, 158, 11, 0.35); color: #fde68a; border-radius: 12px; padding: 10px 12px; font-size: 12px; line-height: 1.45; margin-bottom: 14px; text-align: left; }
    .check-row { display: flex; align-items: flex-start; gap: 10px; background: rgba(255,255,255,0.03); border-radius: 10px; padding: 10px 12px; margin-bottom: 16px; text-align: left; font-size: 12px; color: #cbd5e1; line-height: 1.4; }
    .check-row input { margin-top: 2px; width: 17px; height: 17px; accent-color: #f59e0b; flex-shrink: 0; }
    .pin-box { margin-top: 12px; text-align: center; }
    .pin-label { font-size: 13px; font-weight: 600; color: #e2e8f0; margin-bottom: 12px; display: block; }
    .pin-inputs { display: flex; justify-content: center; gap: 12px; margin-bottom: 18px; }
    .pin-digit { width: 52px; height: 58px; background: #1e293b; border: 2px solid rgba(255,255,255,0.15); border-radius: 14px; font-size: 26px; font-weight: 800; color: #f59e0b; text-align: center; outline: none; transition: all 0.2s ease; -webkit-text-security: disc; }
    .pin-digit:focus { border-color: #f59e0b; background: #243248; box-shadow: 0 0 15px rgba(245, 158, 11, 0.3); }
    .btn-sign { width: 100%; background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: #000000; font-size: 14px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; padding: 16px; border: none; border-radius: 14px; cursor: pointer; box-shadow: 0 10px 25px rgba(245, 158, 11, 0.3); }
    .btn-sign:disabled { background: #334155; color: #64748b; cursor: not-allowed; box-shadow: none; }
    .legal-notice { font-size: 10.5px; color: #64748b; text-align: center; margin-top: 16px; line-height: 1.5; }
    #successView { display: none; text-align: center; padding: 20px 0; }
    .check-circle { width: 70px; height: 70px; background: rgba(16, 185, 129, 0.15); border: 2px solid #10b981; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 34px; margin: 0 auto 16px auto; color: #10b981; }
    .success-title { font-size: 20px; font-weight: 800; color: #ffffff; margin-bottom: 8px; }
    .success-desc { font-size: 13px; color: #94a3b8; line-height: 1.5; margin-bottom: 20px; }
  </style>
</head>
<body>
  <div class="container">
    <div id="signView">
      <div class="brand-bar">
        <div class="brand-title">TERRACON</div>
        <div class="badge-dt">FES DT • Ley 19.799</div>
      </div>

      <div class="section-title">Actividad Operacional</div>
      <div class="info-card">
        <div class="info-row">
          <span class="info-label">Documento:</span>
          <span class="info-val">${escapeHtml(act.nombre_template)}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Proyecto / Faena:</span>
          <span class="info-val">${escapeHtml(act.nombre_proyecto)}</span>
        </div>
        ${act.resumen ? `<div class="info-row"><span class="info-label">Tema / Resumen:</span><span class="info-val">${escapeHtml(act.resumen)}</span></div>` : ""}
        <div class="info-row">
          <span class="info-label">Fecha:</span>
          <span class="info-val">${new Date(act.fecha).toLocaleDateString("es-CL")}</span>
        </div>
      </div>

      <div class="section-title">Participante Convocado</div>
      <div class="info-card worker-card">
        <div class="info-row">
          <span class="info-label">Nombre:</span>
          <span class="info-val">${escapeHtml(p.nombre)}</span>
        </div>
        <div class="info-row">
          <span class="info-label">RUT:</span>
          <span class="info-val">${escapeHtml(p.rut || "No indicado")}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Cargo / Empresa:</span>
          <span class="info-val">${escapeHtml(p.cargo_empresa)}</span>
        </div>
      </div>

      ${cuadrillaHtml ? `<div class="section-title">Nómina Convocada (${cuadrilla.length})</div><div class="info-card squad-box">${cuadrillaHtml}</div>` : ""}

      <div class="pin-box">
        ${p.requiere_crear_pin ? `<div class="express-pin-alert"><strong>Enrolamiento Express PIN FES (Ley 19.799 / DT):</strong> Define tu PIN personal de 4 dígitos para registrar tu firma electrónica. Si eres trabajador interno, quedará guardado para futuras actividades.</div>` : ""}
        <label class="check-row">
          <input type="checkbox" id="chkConsent" checked />
          <span>Confirmo mi asistencia y toma de conocimiento de los riesgos y controles expuestos en esta actividad, autorizando mi firma electrónica simple conforme a la Ley N° 19.799 y normativa DT.</span>
        </label>
        <label class="pin-label">${p.requiere_crear_pin ? "Define e ingresa tu PIN FES de 4 dígitos" : "Ingresa tu PIN FES de 4 dígitos"}</label>
        <div class="pin-inputs">
          <input type="password" inputmode="numeric" maxlength="1" class="pin-digit" id="d1" autofocus autocomplete="off" />
          <input type="password" inputmode="numeric" maxlength="1" class="pin-digit" id="d2" autocomplete="off" />
          <input type="password" inputmode="numeric" maxlength="1" class="pin-digit" id="d3" autocomplete="off" />
          <input type="password" inputmode="numeric" maxlength="1" class="pin-digit" id="d4" autocomplete="off" />
        </div>
        <button id="btnSign" class="btn-sign" onclick="ejecutarFirma()">Firmar Asistencia</button>
      </div>

      <div class="legal-notice">
        Trazabilidad criptográfica SHA-256 amparada por Ley N° 19.799, D.S. N° 44 y Dirección del Trabajo (DT).
      </div>
    </div>

    <div id="successView">
      <div class="check-circle">✓</div>
      <div class="success-title">¡Asistencia Firmada!</div>
      <div class="success-desc">
        Tu firma electrónica ha sido registrada exitosamente con fecha, hora y comprobante auditable. Ya puedes cerrar esta ventana.
      </div>
      <div class="info-card">
        <div class="info-row">
          <span class="info-label">Trabajador:</span>
          <span class="info-val" id="resFirmante">${escapeHtml(p.nombre)}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Hora Oficial:</span>
          <span class="info-val" id="resFecha">-</span>
        </div>
        <div class="info-row">
          <span class="info-label">Comprobante:</span>
          <span class="info-val" id="resCodigo">-</span>
        </div>
      </div>
    </div>
  </div>

  <script>
    const digits = [document.getElementById('d1'), document.getElementById('d2'), document.getElementById('d3'), document.getElementById('d4')];
    digits.forEach((el, idx) => {
      el.addEventListener('input', (e) => {
        e.target.value = e.target.value.replace(/[^0-9]/g, '');
        if (e.target.value.length === 1 && idx < 3) digits[idx + 1].focus();
      });
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Backspace' && !e.target.value && idx > 0) digits[idx - 1].focus();
      });
    });

    async function ejecutarFirma() {
      const chk = document.getElementById('chkConsent');
      if (chk && !chk.checked) {
        alert('Debes confirmar la declaración de asistencia y consentimiento FES.');
        return;
      }
      const pin = digits.map(d => d.value).join('');
      if (pin.length !== 4) {
        alert('Por favor ingresa los 4 dígitos numéricos de tu PIN FES');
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
          body: JSON.stringify({ token: '${token}', pass_fes: pin })
        });
        const data = await resp.json();
        if (!resp.ok || !data.ok) throw new Error(data.error || 'Error al registrar firma');
        document.getElementById('signView').style.display = 'none';
        document.getElementById('successView').style.display = 'block';
        document.getElementById('resFirmante').innerText = data.firmante || ${JSON.stringify(p.nombre)};
        document.getElementById('resFecha').innerText = new Date(data.fecha_firma).toLocaleString('es-CL');
        document.getElementById('resCodigo').innerText = data.codigo_comprobante || 'OK';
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
</html>`;

      res.status(200).send(html);
    } catch (err) {
      console.error("❌ Error en renderPaginaFirma:", err);
      res.status(500).send("Error interno al cargar la página de firma.");
    }
  }
};
