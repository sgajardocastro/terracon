const fs = require('fs');
const path = require('path');
const { NodeSSH } = require('../lg-terracon-main/node_modules/node-ssh');

const ssh = new NodeSSH();

async function main() {
  console.log('🚀 Preparando y desplegando Acta de Reunión ENAP 13-Nov-2026...');

  // 1. Cargar Logo Terracon en Base64
  const logoPath = path.join(__dirname, '../lg-terracon-main/src/assets/logo.png');
  let logoBase64 = '';
  if (fs.existsSync(logoPath)) {
    const logoBuffer = fs.readFileSync(logoPath);
    logoBase64 = `data:image/png;base64,${logoBuffer.toString('base64')}`;
  }

  // 2. Construir HTML enriquecido del Acta
  const htmlContent = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Acta de Reunión - Detalle ENAP / PPD y Calidad (13-Nov-2026) | Terracon - Lean Global</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;600&display=swap" rel="stylesheet">
  <style>
    :root {
      --primary: #0f2b48;
      --primary-accent: #1976d2;
      --secondary: #2c3e50;
      --text: #1e293b;
      --text-muted: #64748b;
      --bg-page: #f8fafc;
      --bg-card: #ffffff;
      --border: #e2e8f0;
      --success-bg: #ecfdf5;
      --success-text: #065f46;
      --success-border: #a7f3d0;
      --warning-bg: #fffbeb;
      --warning-text: #92400e;
      --warning-border: #fde68a;
      --info-bg: #eff6ff;
      --info-text: #1e40af;
      --info-border: #bfdbfe;
    }

    * { box-sizing: border-box; margin: 0; padding: 0; }

    body {
      font-family: 'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background-color: var(--bg-page);
      color: var(--text);
      line-height: 1.6;
      padding: 24px;
      -webkit-font-smoothing: antialiased;
    }

    .container {
      max-width: 1140px;
      margin: 0 auto;
      background-color: var(--bg-card);
      border-radius: 12px;
      box-shadow: 0 4px 25px -4px rgba(0, 0, 0, 0.08), 0 2px 8px -2px rgba(0, 0, 0, 0.04);
      border: 1px solid var(--border);
      overflow: hidden;
    }

    /* Top Bar */
    .top-action-bar {
      background: linear-gradient(135deg, #0f2b48 0%, #1e3a5f 100%);
      color: #ffffff;
      padding: 12px 32px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid rgba(255,255,255,0.12);
    }
    .top-action-bar .brand {
      font-size: 0.85rem;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      font-weight: 700;
      color: #93c5fd;
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .top-action-bar .actions button {
      background-color: #2563eb;
      color: white;
      border: none;
      padding: 8px 18px;
      border-radius: 6px;
      font-weight: 600;
      font-size: 0.82rem;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transition: all 0.15s ease;
    }
    .top-action-bar .actions button:hover {
      background-color: #1d4ed8;
      box-shadow: 0 2px 8px rgba(37,99,235,0.3);
    }

    /* Header */
    .doc-header {
      padding: 32px 36px 24px 36px;
      border-bottom: 2px solid #e2e8f0;
      background: linear-gradient(to bottom, #fcfdff 0%, #ffffff 100%);
    }
    .header-grid {
      display: grid;
      grid-template-columns: auto 1fr auto;
      gap: 24px;
      align-items: center;
    }
    .header-logo img {
      max-height: 64px;
      object-fit: contain;
    }
    .company-title {
      font-size: 0.78rem;
      font-weight: 800;
      letter-spacing: 0.06em;
      color: var(--primary-accent);
      text-transform: uppercase;
      margin-bottom: 4px;
    }
    .main-title {
      font-size: 1.55rem;
      font-weight: 800;
      color: var(--primary);
      line-height: 1.25;
      margin-bottom: 4px;
    }
    .subtitle {
      font-size: 0.93rem;
      font-weight: 600;
      color: #475569;
    }
    .meta-box {
      background-color: #f1f5f9;
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 12px 18px;
      font-size: 0.82rem;
      min-width: 320px;
    }
    .meta-row {
      display: flex;
      margin-bottom: 5px;
    }
    .meta-row:last-child {
      margin-bottom: 0;
    }
    .meta-label {
      width: 125px;
      font-weight: 700;
      color: #475569;
    }
    .meta-value {
      font-weight: 600;
      color: #0f172a;
    }

    /* Content Layout */
    .content-body {
      padding: 32px 36px 48px 36px;
    }

    .section {
      margin-bottom: 38px;
    }
    .section:last-child {
      margin-bottom: 0;
    }

    .section-title {
      font-size: 1.18rem;
      font-weight: 800;
      color: var(--primary);
      padding-bottom: 8px;
      border-bottom: 2px solid var(--primary-accent);
      margin-bottom: 16px;
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .section-title .num {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 28px;
      height: 28px;
      background: var(--primary);
      color: white;
      border-radius: 6px;
      font-size: 0.88rem;
      font-weight: 700;
    }

    /* Key Finding Callout */
    .key-callout {
      background: linear-gradient(to right, #eff6ff, #f8fafc);
      border-left: 5px solid #2563eb;
      border-radius: 0 8px 8px 0;
      padding: 18px 22px;
      margin: 18px 0;
    }
    .key-callout h3 {
      font-size: 0.98rem;
      font-weight: 700;
      color: #1e40af;
      margin-bottom: 8px;
    }
    .key-callout p {
      font-size: 0.91rem;
      color: #334155;
      margin-bottom: 6px;
    }
    .key-callout p:last-child {
      margin-bottom: 0;
    }

    /* Tables */
    .table-wrapper {
      overflow-x: auto;
      margin: 16px 0;
      border-radius: 8px;
      border: 1px solid var(--border);
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.88rem;
      text-align: left;
    }
    thead {
      background-color: #0f2b48;
      color: #ffffff;
    }
    thead th {
      padding: 12px 14px;
      font-weight: 700;
      font-size: 0.8rem;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    tbody tr {
      border-bottom: 1px solid var(--border);
      transition: background-color 0.1s ease;
    }
    tbody tr:nth-child(even) {
      background-color: #f8fafc;
    }
    tbody tr:hover {
      background-color: #f1f5f9;
    }
    tbody td {
      padding: 11px 14px;
      vertical-align: middle;
      color: #1e293b;
    }

    /* Badges */
    .badge {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 4px 10px;
      border-radius: 9999px;
      font-size: 0.74rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.03em;
    }
    .badge-success { background-color: var(--success-bg); color: var(--success-text); border: 1px solid var(--success-border); }
    .badge-warning { background-color: var(--warning-bg); color: var(--warning-text); border: 1px solid var(--warning-border); }
    .badge-info { background-color: var(--info-bg); color: var(--info-text); border: 1px solid var(--info-border); }

    /* Action Cards */
    .agreement-card {
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 16px 20px;
      margin-bottom: 14px;
      background-color: #ffffff;
      box-shadow: 0 1px 3px rgba(0,0,0,0.03);
    }
    .agreement-title {
      font-size: 0.95rem;
      font-weight: 700;
      color: var(--primary);
      margin-bottom: 6px;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .agreement-desc {
      font-size: 0.89rem;
      color: #475569;
    }

    /* Links */
    .doc-link {
      color: #0284c7;
      text-decoration: none;
      font-weight: 600;
    }
    .doc-link:hover {
      text-decoration: underline;
    }

    .timestamp-link {
      font-family: 'JetBrains Mono', monospace;
      font-size: 0.78rem;
      background-color: #f1f5f9;
      color: #0369a1;
      padding: 2px 6px;
      border-radius: 4px;
      text-decoration: none;
      border: 1px solid #cbd5e1;
      margin-right: 6px;
      font-weight: 600;
    }
    .timestamp-link:hover {
      background-color: #0284c7;
      color: #ffffff;
    }

    /* Footer */
    .doc-footer {
      background-color: #f1f5f9;
      border-top: 1px solid var(--border);
      padding: 18px 36px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 0.8rem;
      color: #64748b;
    }

    @media print {
      body { padding: 0; background-color: #ffffff; }
      .container { border: none; box-shadow: none; max-width: 100%; }
      .top-action-bar { display: none !important; }
      .section { page-break-inside: avoid; }
      thead { background-color: #0f2b48 !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    }
  </style>
</head>
<body>

  <div class="container">
    <!-- Top Action Bar -->
    <div class="top-action-bar">
      <div class="brand">
        <span>Terracon Proyectos de Ingeniería SpA</span> &bull; <span>Acta Oficial de Reunión</span>
      </div>
      <div class="actions">
        <button onclick="window.print()">
          <svg width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M6 9V2h12v7M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2m-12 0v4h12v-4M6 14h.01"></path></svg>
          Imprimir / Guardar en PDF
        </button>
      </div>
    </div>

    <!-- Header -->
    <header class="doc-header">
      <div class="header-grid">
        <div class="header-logo">
          ${logoBase64 ? `<img src="${logoBase64}" alt="Terracon Logo" />` : ''}
        </div>
        <div>
          <div class="company-title">Acta Oficial &bull; DA Mandante DA 31090486</div>
          <h1 class="main-title">Revisión Detalle ENAP: PPD y Protocolos de Calidad</h1>
          <div class="subtitle">Evaluación de Prototipo, Autenticación y Puesta en Marcha Faena Santa Margarita</div>
        </div>
        <div class="meta-box">
          <div class="meta-row">
            <span class="meta-label">Fecha y Hora:</span>
            <span class="meta-value">13 de Noviembre de 2026 &bull; 10:30 hrs</span>
          </div>
          <div class="meta-row">
            <span class="meta-label">Contrato:</span>
            <span class="meta-value">Mantenimiento Mayor Hualpén - San Fernando</span>
          </div>
          <div class="meta-row">
            <span class="meta-label">Mandante:</span>
            <span class="meta-value">ENAP Refinerías S.A.</span>
          </div>
          <div class="meta-row">
            <span class="meta-label">Transcripción:</span>
            <span class="meta-value"><a href="https://docs.google.com/document/d/1G9N1FzXyTP1YabqgICWP2CSG-YzLK0xhq6jQ7Ax_84A/edit?usp=drive_web&tab=t.prwo1zbuadz2" class="doc-link" target="_blank">Registro Google Docs</a></span>
          </div>
        </div>
      </div>
    </header>

    <!-- Main Body -->
    <main class="content-body">

      <!-- SECTION: ASISTENTES -->
      <section class="section">
        <h2 class="section-title"><span class="num">1</span> Asistentes y Participantes</h2>
        <div class="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Organización / Cargo</th>
                <th>Correo Electrónico</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Nicolás Gándara Briceño</strong></td>
                <td>Terracon SpA — Encargado de Calidad / Subrogante Planificación</td>
                <td><code>ngandara@terracon.cl</code></td>
              </tr>
              <tr>
                <td><strong>Sergio Gajardo</strong></td>
                <td>Lean Global — Arquitectura de Software y Jefatura de Proyecto</td>
                <td><code>sgajardoc@gmail.com</code></td>
              </tr>
            </tbody>
          </table>
        </div>
        <p style="font-size: 0.85rem; color: #64748b; margin-top: 6px;">
          <em>Comité / Destinatarios Mencionados:</em> Lorena López (Vacaciones), Felipe Julio (Operaciones), Cristian Aguilera (Administrador de Contrato), Juan Pablo Pérez (Supervisor Faena), Marcelo Lara Gambi (ITO ENAP).
        </p>
      </section>

      <!-- SECTION: RESUMEN EJECUTIVO -->
      <section class="section">
        <h2 class="section-title"><span class="num">2</span> Resumen Ejecutivo y Contexto 360°</h2>

        <div class="key-callout">
          <h3>💡 Hitos Clave y Acuerdos de la Sesión:</h3>
          <p>
            <strong>1. Prototipo de Producción y Calidad:</strong> Nicolás presentó un prototipo beta de PPD y protocolos técnicos desarrollado internamente con IA (superando JotForm). Se acordó el traspaso de la carpeta y PDF de muestra para homologar campos en la PWA.
          </p>
          <p>
            <strong>2. Regla de Autenticación:</strong> Whitelist estricta con dominios <code>@terracon.cl</code> (validación contra servidor de correo sin almacenar claves) y <code>@gmail.com</code>. Se descartó <code>@enap.cl</code> por trabas burocráticas.
          </p>
          <p>
            <strong>3. Firma en PPD:</strong> Se determinó que los trabajadores de cuadrilla <strong>NO</strong> firman; la firma recae de forma exclusiva en el Supervisor de Terreno (Juan Pablo Pérez).
          </p>
          <p>
            <strong>4. Faena Santa Margarita:</strong> Se programa enrolamiento e inducción técnica hacia finales de la próxima semana antes del retorno de Lorena López.
          </p>
        </div>
      </section>

      <!-- SECTION: ACUERDOS -->
      <section class="section">
        <h2 class="section-title"><span class="num">3</span> Acuerdos, Decisiones de Negocio y Reglas de Arquitectura</h2>

        <div class="agreement-card">
          <div class="agreement-title">
            <span class="badge badge-success">Acordado</span> 
            <a href="https://docs.google.com/document/d/1G9N1FzXyTP1YabqgICWP2CSG-YzLK0xhq6jQ7Ax_84A/edit?tab=t.prwo1zbuadz2#heading=h.kmu9p75vi5j7" target="_blank" class="timestamp-link">[00:18:53]</a>
            1. Whitelist de Autenticación (@terracon.cl y @gmail.com)
          </div>
          <div class="agreement-desc">
            La autenticación en la plataforma operará exclusivamente bajo dos dominios: <code>@terracon.cl</code> (validación directa contra servidor IMAP/SMTP sin almacenamiento de credenciales) y <code>@gmail.com</code> para personal externo. Se descartó oficialmente el dominio corporativo <code>@enap.cl</code> para evitar demoras burocráticas con TI del mandante estatal.
          </div>
        </div>

        <div class="agreement-card">
          <div class="agreement-title">
            <span class="badge badge-success">Acordado</span>
            <a href="https://docs.google.com/document/d/1G9N1FzXyTP1YabqgICWP2CSG-YzLK0xhq6jQ7Ax_84A/edit?tab=t.prwo1zbuadz2#heading=h.rp1046f8fkl9" target="_blank" class="timestamp-link">[00:21:38]</a>
            2. Firma Exclusiva del Supervisor en Parte de Producción (PPD)
          </div>
          <div class="agreement-desc">
            Los trabajadores de cuadrilla (maestros M1, soldadores, operadores) no efectúan firmas colectivas en el PPD. La responsabilidad legal y técnica de la jornada recae de manera exclusiva en el <strong>Supervisor de Terreno</strong> (Juan Pablo Pérez u homólogo), simplificando drásticamente el proceso in-situ.
          </div>
        </div>

        <div class="agreement-card">
          <div class="agreement-title">
            <span class="badge badge-success">Acordado</span>
            <a href="https://docs.google.com/document/d/1G9N1FzXyTP1YabqgICWP2CSG-YzLK0xhq6jQ7Ax_84A/edit?tab=t.prwo1zbuadz2#heading=h.222f7pdw8hch" target="_blank" class="timestamp-link">[00:06:59]</a>
            3. Homologación con Prototipo Beta de Nicolás (PPD y Calidad)
          </div>
          <div class="agreement-desc">
            Nicolás presentó un prototipo con campos detallados de soldadura, Ensayos No Destructivos (END), maquinaria, camiones, insumos y registro fotográfico. Nicolás compartirá la carpeta comprimida del servidor interno y el PDF generado para adoptar estos atributos en la versión final de la PWA oficial.
          </div>
        </div>

        <div class="agreement-card">
          <div class="agreement-title">
            <span class="badge badge-info">Sesión Viernes</span>
            <a href="https://docs.google.com/document/d/1G9N1FzXyTP1YabqgICWP2CSG-YzLK0xhq6jQ7Ax_84A/edit?tab=t.prwo1zbuadz2#heading=h.qnbe6prwp5ep" target="_blank" class="timestamp-link">[00:23:45]</a>
            4. Calendario de Enrolamiento y Pruebas (Faena Santa Margarita)
          </div>
          <div class="agreement-desc">
            Nicolás enviará sus antecedentes el lunes 16-Nov para su alta en el sistema. Considerando que el miércoles tiene prueba hidrostática extensa y el jueves terreno, se fijó una sesión de inducción técnica remota para el <strong>Viernes 20 de Noviembre</strong>.
          </div>
        </div>

        <div class="agreement-card">
          <div class="agreement-title">
            <span class="badge badge-warning">En Análisis</span>
            <a href="https://docs.google.com/document/d/1G9N1FzXyTP1YabqgICWP2CSG-YzLK0xhq6jQ7Ax_84A/edit?tab=t.prwo1zbuadz2#heading=h.ollgmsf0lnd8" target="_blank" class="timestamp-link">[00:24:50]</a>
            5. Modelo de Medición de Avance vs Carta Gantt
          </div>
          <div class="agreement-desc">
            Se constató la relatividad entre las fechas de la Carta Gantt y los rendimientos reales no lineales en oleoductos. Se acordó definir una metodología de consistencia técnica para evitar falsas alertas por variaciones de terreno o condiciones climáticas.
          </div>
        </div>

      </section>

      <!-- SECTION: ACTION ITEMS -->
      <section class="section">
        <h2 class="section-title"><span class="num">4</span> Matriz de Compromisos y Próximos Pasos (Action Items)</h2>

        <div class="table-wrapper">
          <table>
            <thead>
              <tr>
                <th style="width: 30px; text-align: center;">#</th>
                <th>Compromiso / Entregable</th>
                <th>Responsable</th>
                <th>Organización</th>
                <th style="text-align: center;">Plazo / Hito</th>
                <th style="text-align: center;">Estado</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style="text-align: center; font-weight: 700;">1</td>
                <td><strong>Envío de Datos de Enrolamiento:</strong> Proporcionar RUT, nombre y correo oficial para alta FES en BD.</td>
                <td>Nicolás Gándara</td>
                <td>Terracon</td>
                <td style="text-align: center;">Lunes 16-Nov-2026</td>
                <td style="text-align: center;"><span class="badge badge-warning">Pendiente</span></td>
              </tr>
              <tr>
                <td style="text-align: center; font-weight: 700;">2</td>
                <td><strong>Envío de Prototipo y PDF Muestra:</strong> Compartir carpeta comprimida y PDF de referencia para homologación.</td>
                <td>Nicolás Gándara</td>
                <td>Terracon</td>
                <td style="text-align: center;">Lunes 16-Nov-2026</td>
                <td style="text-align: center;"><span class="badge badge-warning">Pendiente</span></td>
              </tr>
              <tr>
                <td style="text-align: center; font-weight: 700;">3</td>
                <td><strong>Contacto Administrador:</strong> Facilitar correo oficial de Cristian Aguilera para sumarlo al comité.</td>
                <td>Nicolás Gándara</td>
                <td>Terracon</td>
                <td style="text-align: center;">Inmediato</td>
                <td style="text-align: center;"><span class="badge badge-warning">Pendiente</span></td>
              </tr>
              <tr>
                <td style="text-align: center; font-weight: 700;">4</td>
                <td><strong>Emisión y Despacho de Minuta:</strong> Redactar y enviar acta a Lorena, Felipe, Cristian y Nicolás.</td>
                <td>Sergio Gajardo</td>
                <td>Lean Global</td>
                <td style="text-align: center;">13-Nov-2026</td>
                <td style="text-align: center;"><span class="badge badge-success">Listo</span></td>
              </tr>
              <tr>
                <td style="text-align: center; font-weight: 700;">5</td>
                <td><strong>Habilitación Perfil Calidad:</strong> Configurar rol de Encargado de Calidad para Nicolás en BD QA.</td>
                <td>Sergio Gajardo</td>
                <td>Lean Global</td>
                <td style="text-align: center;">17-Nov-2026</td>
                <td style="text-align: center;"><span class="badge badge-info">En curso</span></td>
              </tr>
              <tr>
                <td style="text-align: center; font-weight: 700;">6</td>
                <td><strong>Sesión de Inducción Técnica:</strong> Sesión de 20 min con Nicolás para revisar protocolos en QA.</td>
                <td>Sergio Gajardo</td>
                <td>Lean Global</td>
                <td style="text-align: center;"><strong>Viernes 20-Nov @ 11:30</strong></td>
                <td style="text-align: center;"><span class="badge badge-info">Agendada</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

    </main>

    <!-- Footer -->
    <footer class="doc-footer">
      <div>Terracon Proyectos de Ingeniería SpA &bull; DA Mandante DA 31090486</div>
      <div>Plataforma Lean Global Platform &bull; Acta Oficial de Gobernanza</div>
    </footer>
  </div>

</body>
</html>
`;

  // 3. Guardar HTML localmente en ENAP/gestion/reuniones
  const localHtmlPath = path.join(__dirname, '../ENAP/gestion/reuniones/2026-11-13_Acta_Reunion_Detalle_ENAP_PPD_Calidad.html');
  fs.writeFileSync(localHtmlPath, htmlContent, 'utf8');
  console.log('✅ Acta HTML guardada localmente en: ' + localHtmlPath);

  // 4. Copiar a lg-terracon-main/public/ENAP/reuniones/Acta-Reunion-20261113.html para blindaje contra despliegues
  const publicDir = path.join(__dirname, '../lg-terracon-main/public/ENAP/reuniones');
  fs.mkdirSync(publicDir, { recursive: true });
  const publicHtmlPath = path.join(publicDir, 'Acta-Reunion-20261113.html');
  fs.copyFileSync(localHtmlPath, publicHtmlPath);
  console.log('✅ Acta HTML copiada a public: ' + publicHtmlPath);

  // 5. Conectar SSH y subir al servidor
  console.log('🔌 Conectando a servidor.leanglobal.cl:1295 vía SSH...');
  await ssh.connect({
    host: 'servidor.leanglobal.cl',
    port: 1295,
    username: 'root',
    password: 'lgbl2025.'
  });
  console.log('✅ Conexión establecida.');

  const remoteHtmlPath = '/var/www/html/lg-terracon-qa/ENAP/reuniones/Acta-Reunion-20261113.html';
  console.log(`📤 Subiendo ${localHtmlPath} -> ${remoteHtmlPath}...`);
  await ssh.putFile(localHtmlPath, remoteHtmlPath);
  console.log('✅ Acta subida exitosamente al servidor.');

  console.log('🔒 Ajustando permisos 755...');
  await ssh.execCommand('chmod 755 /var/www/html/lg-terracon-qa/ENAP/reuniones/Acta-Reunion-20261113.html');

  // 6. Verificar con curl
  const testUrl = 'https://servidor.leanglobal.cl/lg-terracon-qa/ENAP/reuniones/Acta-Reunion-20261113.html';
  const curlRes = await ssh.execCommand(`curl -k -I "${testUrl}"`);
  console.log('Respuesta del servidor HTTP:\n' + curlRes.stdout);

  ssh.dispose();
  console.log('\n🎉 ¡Acta desplegada y publicada con éxito!');
  console.log('👉 URL Oficial del Acta: ' + testUrl);
}

main().catch(err => {
  console.error('❌ Error fatal:', err);
  process.exit(1);
});
