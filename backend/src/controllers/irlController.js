const IrlModel = require("../models/irlModel");
const { escapeHtml } = require("../services/emailTemplateService");
const irl = new IrlModel();
const apiPublicPrefix = (process.env.API_PUBLIC_PREFIX || "/lean-services-dev").replace(/\/$/, "");

function renderErrorCard(titulo, mensaje, okIcon = false) {
  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>IRL D.S. N° 44 — Terracon</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #070b14; color: #f1f5f9; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; padding: 20px; box-sizing: border-box; }
    .card { background: #0f172a; border: 1px solid rgba(245,158,11,0.22); border-radius: 22px; max-width: 460px; width: 100%; padding: 32px 24px; text-align: center; box-shadow: 0 20px 45px rgba(0,0,0,0.65); }
    .logo { font-size: 20px; font-weight: 900; color: #f59e0b; letter-spacing: 2px; text-transform: uppercase; margin-bottom: 16px; }
    .icon { font-size: 46px; margin-bottom: 14px; }
    h2 { font-size: 20px; font-weight: 800; margin: 0 0 10px 0; color: #ffffff; }
    p { font-size: 14px; color: #94a3b8; line-height: 1.6; margin: 0 0 22px 0; }
    .footer { font-size: 11px; color: #64748b; border-top: 1px solid rgba(255,255,255,0.06); padding-top: 14px; }
  </style>
</head>
<body>
  <div class="card">
    <div class="logo">TERRACON</div>
    <div class="icon">${okIcon ? "✅" : "⚠️"}</div>
    <h2>${escapeHtml(titulo)}</h2>
    <p>${escapeHtml(mensaje)}</p>
    <div class="footer">Terracon Servicios de Ingeniería • Protocolo IRL D.S. N° 44</div>
  </div>
</body>
</html>`;
}

module.exports = {
  // GET /api/irl/catalogo
  catalogo: async (req, res) => {
    try {
      const data = await irl.obtenerCatalogoIrl();
      res.status(200).json(data);
    } catch (err) {
      console.error("❌ Error en obtenerCatalogoIrl:", err);
      res.status(500).json({ ok: false, error: err.message });
    }
  },

  // GET /api/irl/procesos?id_proyecto=X
  listar: async (req, res) => {
    try {
      const idProyecto = req.query.id_proyecto ? parseInt(req.query.id_proyecto, 10) : null;
      const data = await irl.listarProcesosIrl(idProyecto);
      res.status(200).json(data);
    } catch (err) {
      console.error("❌ Error en listarProcesosIrl:", err);
      res.status(500).json({ ok: false, error: err.message });
    }
  },

  // POST /api/irl/iniciar
  iniciar: async (req, res) => {
    try {
      const {
        id_user_empleado,
        id_template_irl,
        id_user_prevencionista,
        id_proyecto,
        id_empresa_cliente,
        tipo_gatillo = 'INGRESO_INICIAL',
        detalle_gatillo = '',
      } = req.body;
      if (!id_user_empleado || !id_template_irl || !id_user_prevencionista) {
        return res.status(400).json({
          ok: false,
          error: "Debe especificar trabajador (id_user_empleado), protocolo IRL (id_template_irl) y prevencionista (id_user_prevencionista)."
        });
      }
      const resultado = await irl.iniciarProcesoIrl({
        id_user_empleado,
        id_template_irl,
        id_user_prevencionista,
        id_proyecto,
        id_empresa_cliente,
        tipo_gatillo,
        detalle_gatillo,
      });
      res.status(201).json(resultado);
    } catch (err) {
      console.error("❌ Error en iniciarProcesoIrl:", err);
      res.status(err.statusCode || 500).json({ ok: false, error: err.message, code: err.code || undefined });
    }
  },

  // GET /api/irl/kardex-cobertura?id_proyecto=X
  kardexCobertura: async (req, res) => {
    try {
      const idProyecto = req.query.id_proyecto ? parseInt(req.query.id_proyecto, 10) : null;
      const data = await irl.obtenerKardexCobertura(idProyecto);
      res.status(200).json(data);
    } catch (err) {
      console.error("❌ Error en obtenerKardexCobertura:", err);
      res.status(500).json({ ok: false, error: err.message });
    }
  },

  // POST /api/irl/evento-gatillo
  registrarEventoGatillo: async (req, res) => {
    try {
      const { tipo_evento, id_user_trabajador, id_proyecto, nuevo_id_proyecto, nuevo_cargo, nueva_version_miper, motivo } = req.body || {};
      if (!tipo_evento) {
        return res.status(400).json({ ok: false, error: "Debe indicar tipo_evento." });
      }
      const resultado = await irl.procesarEventoGatillo({
        tipo_evento,
        id_user_trabajador,
        id_proyecto,
        nuevo_id_proyecto,
        nuevo_cargo,
        nueva_version_miper,
        motivo,
      });
      res.status(200).json(resultado);
    } catch (err) {
      console.error("❌ Error en registrarEventoGatillo:", err);
      res.status(err.statusCode || 400).json({ ok: false, error: err.message });
    }
  },

  // GET /api/irl/datos-firma/:token
  datosFirma: async (req, res) => {
    try {
      const data = await irl.obtenerDatosFirmaEmpleado(req.params.token);
      res.status(200).json(data);
    } catch (err) {
      res.status(400).json({ ok: false, error: err.message });
    }
  },

  // POST /api/irl/firmar
  firmarEmpleado: async (req, res) => {
    try {
      const { token, email, email_particular, pass_fes, datos_epp, trazo_png_base64 } = req.body;
      if (!token || !pass_fes) {
        return res.status(400).json({ ok: false, error: "Debe proporcionar token y PIN FES." });
      }
      const ip_firma = req.headers["x-forwarded-for"] || req.socket.remoteAddress;
      const user_agent = req.headers["user-agent"] || "Navegador Trabajador";

      const resultado = await irl.firmarEmpleadoIrl({
        token,
        email: email_particular || email,
        pass_fes,
        datos_epp: datos_epp || {},
        trazo_png_base64: trazo_png_base64 || null,
        ip_firma,
        user_agent
      });
      res.status(200).json(resultado);
    } catch (err) {
      console.error("❌ Error en firmarEmpleadoIrl:", err);
      res.status(err.statusCode || 400).json({ ok: false, error: err.message, code: err.code || undefined });
    }
  },

  // POST /api/irl/aprobar
  aprobarPrevencionista: async (req, res) => {
    try {
      const { token, pass_fes, decision, observaciones } = req.body;
      if (!token || !pass_fes) {
        return res.status(400).json({ ok: false, error: "Debe proporcionar token y PIN FES del Prevencionista." });
      }
      const ip_firma = req.headers["x-forwarded-for"] || req.socket.remoteAddress;
      const user_agent = req.headers["user-agent"] || "Navegador Prevencionista";

      const resultado = await irl.aprobarPrevencionistaIrl({
        token,
        pass_fes,
        decision: decision || "APRUEBA",
        observaciones: observaciones || "",
        ip_firma,
        user_agent
      });
      res.status(200).json(resultado);
    } catch (err) {
      console.error("❌ Error en aprobarPrevencionistaIrl:", err);
      res.status(400).json({ ok: false, error: err.message });
    }
  },

  // GET /irl/firmar?token=... (Vista Web Móvil Zero-Install para Trabajador)
  renderFirmaEmpleado: async (req, res) => {
    try {
      const token = req.query.token || req.params.token;
      const data = await irl.obtenerDatosFirmaEmpleado(token);

      if (!data.valido) {
        const yaFirmado = data.motivo === "TOKEN_YA_FIRMADO";
        const msg = yaFirmado
          ? "Tu protocolo IRL D.S. N° 44 ya fue firmado electrónicamente y enviado al Prevencionista para su certificación final."
          : data.motivo === "TOKEN_EXPIRADO"
          ? "El enlace de firma ha expirado (plazo de 72 horas). Solicita un nuevo envío al Prevencionista."
          : "El enlace de firma IRL no es válido.";
        return res.status(200).send(renderErrorCard(yaFirmado ? "Firma Registrada" : "Enlace No Disponible", msg, yaFirmado));
      }

      const emp = data.empleado;
      const prot = data.protocolo;
      const docPrincipalUrl = data.docs_principales[0]?.url || data.docs_complementarios[0]?.url || "";
      const docsAll = [...data.docs_principales, ...data.docs_complementarios].filter((d) => d.url);

      const eppRowsHtml = data.items_epp.map((it) => `
        <div class="epp-row">
          <div class="epp-label">${escapeHtml(it.label)}</div>
          <select class="epp-select" data-epp-key="${escapeHtml(it.key)}">
            ${it.options.map((op) => `<option value="${escapeHtml(op)}" ${String(op) === String(it.value) ? "selected" : ""}>${escapeHtml(op)}</option>`).join("")}
          </select>
        </div>
      `).join("");

      const docsSelectorOptions = docsAll.map((d, idx) =>
        `<option value="${escapeHtml(d.url)}">${idx + 1}. ${escapeHtml(d.label)}</option>`
      ).join("");

      const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0">
  <title>Protocolo IRL D.S. N° 44 — Terracon</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #070b14; color: #f1f5f9; min-height: 100vh; padding: 14px; }
    .shell { max-width: 860px; margin: 0 auto; background: #0f172a; border: 1px solid rgba(245,158,11,0.25); border-radius: 22px; overflow: hidden; box-shadow: 0 25px 50px rgba(0,0,0,0.7); }
    .topbar { background: linear-gradient(135deg, #d97706 0%, #92400e 100%); padding: 18px 22px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; }
    .brand { font-size: 18px; font-weight: 900; letter-spacing: 2px; color: #fff; }
    .pill { background: rgba(0,0,0,0.28); color: #fef3c7; font-size: 11px; font-weight: 700; padding: 5px 12px; border-radius: 999px; }
    .content { padding: 20px; }
    .meta-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 10px; background: #1e293b; border-radius: 14px; padding: 14px; margin-bottom: 16px; font-size: 13px; }
    .meta-item span { display: block; font-size: 11px; color: #94a3b8; text-transform: uppercase; }
    .meta-item strong { color: #fff; }
    .tabs { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 16px; }
    .tab-btn { flex: 1; min-width: 135px; background: #1e293b; color: #cbd5e1; border: 1px solid rgba(255,255,255,0.08); padding: 11px 12px; border-radius: 12px; font-size: 12.5px; font-weight: 700; cursor: pointer; }
    .tab-btn.active { background: #f59e0b; color: #0b0f19; border-color: #f59e0b; }
    .panel { display: none; }
    .panel.active { display: block; }
    .epp-row { display: flex; justify-content: space-between; align-items: center; gap: 12px; background: #1e293b; padding: 10px 14px; border-radius: 10px; margin-bottom: 8px; }
    .epp-label { font-size: 13px; font-weight: 600; color: #e2e8f0; }
    .epp-select { background: #0f172a; color: #f59e0b; border: 1px solid rgba(245,158,11,0.4); border-radius: 8px; padding: 7px 12px; font-weight: 700; }
    .doc-select { width: 100%; background: #1e293b; color: #f8fafc; border: 1px solid rgba(245,158,11,0.35); border-radius: 10px; padding: 10px 12px; font-size: 13px; margin-bottom: 10px; }
    .doc-frame { width: 100%; height: 480px; border: 1px solid rgba(255,255,255,0.12); border-radius: 12px; background: #ffffff; }
    .sign-card { background: #1e293b; border-radius: 16px; padding: 18px; }
    .alert-pin { background: rgba(245,158,11,0.14); border: 1px solid rgba(245,158,11,0.4); color: #fde68a; padding: 11px 13px; border-radius: 10px; font-size: 12.5px; margin-bottom: 14px; line-height: 1.45; }
    .field-lbl { display: block; font-size: 12px; color: #cbd5e1; margin-bottom: 6px; font-weight: 600; }
    .input-txt { width: 100%; background: #0f172a; border: 1px solid rgba(255,255,255,0.15); color: #fff; padding: 12px; border-radius: 10px; font-size: 14px; margin-bottom: 14px; }
    .check-row { display: flex; gap: 10px; align-items: flex-start; font-size: 12.5px; color: #e2e8f0; margin-bottom: 16px; line-height: 1.45; }
    .check-row input { width: 18px; height: 18px; accent-color: #f59e0b; margin-top: 2px; flex-shrink: 0; }
    .btn-submit { width: 100%; background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: #000; font-weight: 900; font-size: 14px; text-transform: uppercase; letter-spacing: 1px; border: none; border-radius: 12px; padding: 16px; cursor: pointer; }
    .btn-submit:disabled { background: #334155; color: #64748b; cursor: not-allowed; }
    #doneBox { display: none; text-align: center; padding: 30px 16px; }
    .ok-badge { width: 72px; height: 72px; border-radius: 50%; background: rgba(16,185,129,0.18); border: 2px solid #10b981; color: #10b981; font-size: 36px; display: flex; align-items: center; justify-content: center; margin: 0 auto 16px; }
  </style>
</head>
<body>
  <div class="shell">
    <div class="topbar">
      <div class="brand">TERRACON • IRL D.S. N° 44</div>
      <div class="pill">Ley N° 19.799 • Doble Firma FES + TSA</div>
    </div>

    <div class="content" id="mainBox">
      <div class="meta-grid">
        <div class="meta-item"><span>Trabajador</span><strong>${escapeHtml(emp.nombre)} (${escapeHtml(emp.rut || "S/R")})</strong></div>
        <div class="meta-item"><span>Protocolo</span><strong>${escapeHtml(prot.nombre_template)}</strong></div>
        <div class="meta-item"><span>Proyecto / Faena</span><strong>${escapeHtml(prot.nombre_proyecto)}</strong></div>
        <div class="meta-item"><span>Prevencionista</span><strong>${escapeHtml(prot.nombre_prevencionista)}</strong></div>
      </div>

      <div class="tabs">
        <button class="tab-btn active" onclick="openTab('tabEpp', this)">1. Registro EPP (${data.items_epp.length})</button>
        <button class="tab-btn" onclick="openTab('tabDocs', this)">2. Lectura IRL (${docsAll.length})</button>
        <button class="tab-btn" onclick="openTab('tabSign', this)">3. Firmar con PIN FES</button>
      </div>

      <div id="tabEpp" class="panel active">
        ${eppRowsHtml || '<p style="color:#94a3b8;font-size:13px;margin-bottom:12px;">Este protocolo no incluye ítems EPP adicionales.</p>'}
        <button class="btn-submit" style="margin-top:12px;" onclick="document.querySelectorAll('.tab-btn')[1].click()">Continuar a Lectura de Documentos IRL →</button>
      </div>

      <div id="tabDocs" class="panel">
        ${docsAll.length ? `
          <select id="docSelector" class="doc-select" onchange="document.getElementById('irlFrame').src = this.value">
            ${docsSelectorOptions}
          </select>
          <iframe id="irlFrame" class="doc-frame" src="${escapeHtml(docPrincipalUrl)}"></iframe>
        ` : '<p style="color:#94a3b8;">Sin anexos HTML asociados.</p>'}
        <button class="btn-submit" style="margin-top:12px;" onclick="document.querySelectorAll('.tab-btn')[2].click()">He Leído los Documentos — Ir a Firmar →</button>
      </div>

      <div id="tabSign" class="panel">
        <div class="sign-card">
          ${emp.requiere_crear_pin ? `<div class="alert-pin"><strong>Enrolamiento Express PIN FES:</strong> Aún no tienes un PIN FES registrado. Ingresa un PIN numérico de 4 dígitos para crear tu firma electrónica personal y firmar este documento.</div>` : ""}
          <label class="field-lbl">Correo Electrónico del Trabajador</label>
          <input type="email" id="inpEmail" class="input-txt" value="${escapeHtml(emp.email || "")}" placeholder="correo@ejemplo.cl" />

          <label class="field-lbl">${emp.requiere_crear_pin ? "Define tu PIN FES personal (4 dígitos)" : "Ingresa tu PIN FES personal (4 dígitos)"}</label>
          <input type="password" id="inpPin" inputmode="numeric" maxlength="6" class="input-txt" placeholder="••••" />

          <label class="check-row">
            <input type="checkbox" id="chkLegal" checked />
            <span>Declaro haber recibido información oportuna, clara y completa sobre los riesgos laborales inherentes a mi cargo, las medidas preventivas y los métodos de trabajo correctos conforme al D.S. N° 44, así como los Elementos de Protección Personal declarados.</span>
          </label>

          <button id="btnFirmar" class="btn-submit" onclick="enviarFirmaIrl()">Estampar Firma Electrónica del Trabajador</button>
        </div>
      </div>
    </div>

    <div id="doneBox">
      <div class="ok-badge">✓</div>
      <h2 style="margin-bottom:8px;">¡Acuse de Recibo IRL Firmado!</h2>
      <p style="color:#94a3b8;font-size:14px;max-width:520px;margin:0 auto 18px;line-height:1.5;">
        Se ha generado el documento PDF sellado con tu Firma Electrónica Simple + Sello de Tiempo TSA y se ha notificado al Prevencionista para su certificación final.
      </p>
      <a id="lnkPdfPaso1" href="#" target="_blank" style="display:inline-block;background:#1e293b;color:#f59e0b;padding:12px 22px;border-radius:10px;text-decoration:none;font-weight:700;border:1px solid rgba(245,158,11,0.35);">Ver PDF Preliminar Firmado (Paso 1)</a>
    </div>
  </div>

  <script>
    function openTab(id, btn) {
      document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.getElementById(id).classList.add('active');
      btn.classList.add('active');
    }

    async function enviarFirmaIrl() {
      if (!document.getElementById('chkLegal').checked) {
        alert('Debes aceptar la declaración legal de toma de conocimiento D.S. N° 44.');
        return;
      }
      const pin = document.getElementById('inpPin').value.trim();
      if (pin.length < 4) {
        alert('Ingresa tu PIN FES de al menos 4 dígitos.');
        return;
      }
      const datos_epp = {};
      document.querySelectorAll('.epp-select').forEach(sel => {
        datos_epp[sel.getAttribute('data-epp-key')] = sel.value;
      });

      const btn = document.getElementById('btnFirmar');
      btn.disabled = true;
      btn.innerText = 'Generando PDF Oficial y Sello TSA...';

      try {
        const resp = await fetch('${apiPublicPrefix}/api/irl/firmar', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            token: ${JSON.stringify(data.token)},
            email: document.getElementById('inpEmail').value.trim(),
            pass_fes: pin,
            datos_epp
          })
        });
        const resData = await resp.json();
        if (!resp.ok || !resData.ok) throw new Error(resData.error || 'No se pudo procesar la firma');

        document.getElementById('mainBox').style.display = 'none';
        document.getElementById('doneBox').style.display = 'block';
        if (resData.pdf_paso_1_url) {
          document.getElementById('lnkPdfPaso1').href = resData.pdf_paso_1_url;
        }
      } catch (err) {
        alert(err.message || 'Error al firmar IRL');
        btn.disabled = false;
        btn.innerText = 'Estampar Firma Electrónica del Trabajador';
      }
    }
  </script>
</body>
</html>`;

      res.status(200).send(html);
    } catch (err) {
      console.error("❌ Error en renderFirmaEmpleado:", err);
      res.status(500).send("Error interno al cargar protocolo IRL.");
    }
  },

  // GET /irl/aprobar?token=... (Vista Web Prevencionista con PDF embebido + Contrafirma FES)
  renderAprobacionPrev: async (req, res) => {
    try {
      const token = req.query.token || req.params.token;
      const data = await irl.obtenerDatosAprobacionPrev(token);

      if (!data.valido) {
        const yaFirmado = data.motivo === "TOKEN_YA_FIRMADO";
        const msg = yaFirmado
          ? "Este protocolo IRL D.S. N° 44 ya cuenta con la certificación y contrafirma del Prevencionista."
          : "El enlace de certificación no es válido o ha expirado.";
        return res.status(200).send(renderErrorCard(yaFirmado ? "IRL Certificado" : "Enlace No Disponible", msg, yaFirmado));
      }

      const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Certificación Prevencionista IRL D.S. 44 — Terracon</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #070b14; color: #f1f5f9; min-height: 100vh; padding: 16px; }
    .shell { max-width: 960px; margin: 0 auto; background: #0f172a; border: 1px solid rgba(245,158,11,0.25); border-radius: 22px; overflow: hidden; box-shadow: 0 25px 50px rgba(0,0,0,0.7); }
    .topbar { background: linear-gradient(135deg, #b45309 0%, #78350f 100%); padding: 18px 24px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; }
    .brand { font-size: 18px; font-weight: 900; color: #fff; letter-spacing: 1.5px; }
    .body { padding: 20px; display: grid; grid-template-columns: 1.35fr 1fr; gap: 18px; }
    @media (max-width: 820px) { .body { grid-template-columns: 1fr; } }
    .pdf-frame { width: 100%; height: 540px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.12); background: #1e293b; }
    .card { background: #1e293b; border-radius: 16px; padding: 18px; }
    .row { display: flex; justify-content: space-between; font-size: 13px; padding: 7px 0; border-bottom: 1px solid rgba(255,255,255,0.06); }
    .row span { color: #94a3b8; }
    .row strong { color: #fff; text-align: right; }
    .lbl { display: block; font-size: 12px; color: #cbd5e1; margin: 14px 0 6px; font-weight: 600; }
    .inp { width: 100%; background: #0f172a; border: 1px solid rgba(255,255,255,0.15); color: #fff; padding: 11px 12px; border-radius: 10px; font-size: 14px; }
    .btn-ok { width: 100%; margin-top: 16px; background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: #fff; font-weight: 800; font-size: 13.5px; text-transform: uppercase; letter-spacing: 0.8px; border: none; border-radius: 12px; padding: 15px; cursor: pointer; }
    .btn-ok:disabled { background: #334155; color: #64748b; cursor: not-allowed; }
    #donePrev { display: none; text-align: center; padding: 36px 20px; }
  </style>
</head>
<body>
  <div class="shell">
    <div class="topbar">
      <div class="brand">TERRACON • CERTIFICACION PREVENCIONISTA (FIRMA 2)</div>
      <div style="font-size:12px;color:#fef3c7;font-weight:700;">Survey #${data.id_survey} • D.S. N° 44</div>
    </div>

    <div class="body" id="formPrev">
      <div>
        ${data.pdf_paso_1_url
          ? `<iframe class="pdf-frame" src="${escapeHtml(data.pdf_paso_1_url)}"></iframe>`
          : `<div class="card">PDF preliminar no disponible para vista previa.</div>`}
      </div>
      <div class="card">
        <div class="row"><span>Protocolo</span><strong>${escapeHtml(data.protocolo.nombre_template)}</strong></div>
        <div class="row"><span>Proyecto</span><strong>${escapeHtml(data.protocolo.nombre_proyecto)}</strong></div>
        <div class="row"><span>Trabajador (Firma 1)</span><strong>${escapeHtml(data.empleado.nombre)} (${escapeHtml(data.empleado.rut || "S/R")})</strong></div>
        <div class="row"><span>Prevencionista</span><strong>${escapeHtml(data.prevencionista.nombre)}</strong></div>

        <label class="lbl">Observaciones de Certificación HSEC</label>
        <textarea id="inpObs" class="inp" rows="3" placeholder="Certificación conforme a D.S. N° 44...">Se certifica inducción IRL D.S. N° 44 y entrega conforme de EPP.</textarea>

        <label class="lbl">PIN FES del Prevencionista (4 dígitos)</label>
        <input type="password" id="inpPinPrev" inputmode="numeric" maxlength="6" class="inp" placeholder="••••" />

        <button id="btnCert" class="btn-ok" onclick="certificarIrl()">Certificar y Estampar Segunda Firma FES + TSA</button>
      </div>
    </div>

    <div id="donePrev">
      <div style="font-size:48px;margin-bottom:10px;">✅</div>
      <h2 style="margin-bottom:8px;">¡Doble Firma IRL D.S. N° 44 Completada!</h2>
      <p style="color:#94a3b8;font-size:14px;margin-bottom:20px;">El documento final ha quedado en estado APROBADO con ambas firmas electrónicas y doble sello de tiempo TSA RFC 3161.</p>
      <a id="lnkFinalPdf" href="#" target="_blank" style="display:inline-block;background:#f59e0b;color:#000;padding:13px 26px;border-radius:10px;text-decoration:none;font-weight:900;">Descargar PDF Oficial Doble Firma</a>
    </div>
  </div>

  <script>
    async function certificarIrl() {
      const pin = document.getElementById('inpPinPrev').value.trim();
      if (pin.length < 4) {
        alert('Ingresa tu PIN FES del Prevencionista.');
        return;
      }
      const btn = document.getElementById('btnCert');
      btn.disabled = true;
      btn.innerText = 'Sellando Documento Final...';
      try {
        const resp = await fetch('${apiPublicPrefix}/api/irl/aprobar', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            token: ${JSON.stringify(data.token)},
            pass_fes: pin,
            decision: 'APRUEBA',
            observaciones: document.getElementById('inpObs').value.trim()
          })
        });
        const resData = await resp.json();
        if (!resp.ok || !resData.ok) throw new Error(resData.error || 'Error al certificar IRL');
        document.getElementById('formPrev').style.display = 'none';
        document.getElementById('donePrev').style.display = 'block';
        if (resData.pdf_url) document.getElementById('lnkFinalPdf').href = resData.pdf_url;
      } catch (err) {
        alert(err.message || 'Error al certificar');
        btn.disabled = false;
        btn.innerText = 'Certificar y Estampar Segunda Firma FES + TSA';
      }
    }
  </script>
</body>
</html>`;

      res.status(200).send(html);
    } catch (err) {
      console.error("❌ Error en renderAprobacionPrev:", err);
      res.status(500).send("Error interno al cargar vista de aprobación IRL.");
    }
  }
};
