const { NodeSSH } = require('../lg-terracon-main/node_modules/node-ssh');
const fs = require('fs');
const path = require('path');

const ssh = new NodeSSH();

async function main() {
  console.log('🚀 Preparando y desplegando Acta de Reunión ENAP...');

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
  <title>Acta de Reunión - PPD y Protocolos ENAP (13-Oct-2026) | Terracon - Lean Global</title>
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
      font-size: 1.6rem;
      font-weight: 800;
      color: var(--primary);
      line-height: 1.25;
      margin-bottom: 4px;
    }
    .subtitle {
      font-size: 0.95rem;
      font-weight: 600;
      color: #475569;
    }
    .meta-box {
      background-color: #f1f5f9;
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 12px 18px;
      font-size: 0.82rem;
      min-width: 310px;
    }
    .meta-row {
      display: flex;
      margin-bottom: 5px;
    }
    .meta-row:last-child {
      margin-bottom: 0;
    }
    .meta-label {
      width: 120px;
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
      font-size: 1rem;
      font-weight: 700;
      color: #1e40af;
      margin-bottom: 8px;
    }
    .key-callout p {
      font-size: 0.92rem;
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
      font-size: 0.96rem;
      font-weight: 700;
      color: var(--primary);
      margin-bottom: 6px;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .agreement-desc {
      font-size: 0.9rem;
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
          <h1 class="main-title">Reunión de Coordinación PPD y Protocolos ENAP</h1>
          <div class="subtitle">Modelo Operativo, Sincronización Gantt y Criterio de Firmas Digitales</div>
        </div>
        <div class="meta-box">
          <div class="meta-row">
            <span class="meta-label">Fecha y Hora:</span>
            <span class="meta-value">13 de Octubre de 2026 &bull; 14:00 hrs</span>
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
            <span class="meta-label">Referencia Web:</span>
            <span class="meta-value"><a href="ENAP-puntos-seguimiento-20261013.html" class="doc-link" target="_blank">Dossier de Puntos</a></span>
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
                <td><strong>Lorena López Araya</strong></td>
                <td>Terracon SpA — Programación y Control de Proyectos</td>
                <td><code>llopez@terracon.cl</code></td>
              </tr>
              <tr>
                <td><strong>Felipe Julio</strong></td>
                <td>Terracon SpA — Dirección de Operaciones / Control</td>
                <td><code>fjulio@terracon.cl</code></td>
              </tr>
              <tr>
                <td><strong>Sergio Gajardo</strong></td>
                <td>Lean Global — Arquitectura de Software y Jefatura de Proyecto</td>
                <td><code>sgajardoc@gmail.com</code></td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- SECTION: HALLAZGO CLAVE -->
      <section class="section">
        <h2 class="section-title"><span class="num">2</span> Resumen Ejecutivo y Definición Arquitectónica Clave</h2>

        <div class="key-callout">
          <h3>💡 Diferenciación Categórica entre Protocolos y Parte de Producción Diario (PPD):</h3>
          <p>
            <strong>1. Los Protocolos Técnicos (Calidad y Supervisión):</strong> NO miden el avance físico cotidiano ni acumulado. Su única función es evidenciar la correcta ejecución técnica y certificar la recepción final ante el mandante (ENAP / Marcelo Lara Gambi de P&A) al finalizar un hito o tramo de cañería.
          </p>
          <p>
            <strong>2. El Parte de Producción Diario (PPD):</strong> Es la <strong>única fuente oficial</strong> que alimenta el avance físico diario y semanal de la obra. En él se consolidan los metros lineales intervenidos, las HH por cuadrilla y las horas de maquinaria empleada.
          </p>
        </div>
      </section>

      <!-- SECTION: ACUERDOS -->
      <section class="section">
        <h2 class="section-title"><span class="num">3</span> Acuerdos y Resoluciones de la Sesión</h2>

        <div class="agreement-card">
          <div class="agreement-title">
            <span class="badge badge-success">Acordado</span> 1. Métrica de Avance Físico en PPD (Metros Lineales)
          </div>
          <div class="agreement-desc">
            El avance físico real se mide y reporta estrictamente en <strong>metros lineales (m)</strong> según las condiciones efectivas del terreno, y <strong>no en función de las horas de mano de obra (HH)</strong> invertidas. El registro de HH por ítem y el uso de maquinaria pesada (retroexcavadoras, camiones tolva) se asientan en el PPD exclusivamente para control de costos y rendimientos internos.
          </div>
        </div>

        <div class="agreement-card">
          <div class="agreement-title">
            <span class="badge badge-success">Acordado</span> 2. Horario de Corte y Alerta Automatizada (10:00 AM)
          </div>
          <div class="agreement-desc">
            Lorena López requiere disponer de la información en oficina a las <strong>10:00 AM del día siguiente</strong>. Se acordó implementar una <strong>alerta automatizada por correo</strong> a las 10:00 AM notificando a Lorena sobre los PPDs pendientes de envío. Se <strong>descarta cualquier bloqueo duro restrictivo</strong> en la plataforma para evitar trabas a los supervisores en faena.
          </div>
        </div>

        <div class="agreement-card">
          <div class="agreement-title">
            <span class="badge badge-warning">En Evaluación</span> 3. Simplificación de Firmas (Rúbrica en Pantalla Touch)
          </div>
          <div class="agreement-desc">
            A propuesta de Sergio Gajardo, se evaluó reemplazar el enrolamiento formal y el PIN OTP de 4 dígitos por una <strong>firma gráfica táctil a mano alzada en pantalla (Canvas/Stylus)</strong> para protocolos de calidad y terreno. Dado que calidad no es fiscalizada por la Dirección del Trabajo (DT) y el mandante no exige procesos criptográficos complejos, esta modalidad agiliza la firma in-situ. Quedó sujeto a verificar la disposición operativa del personal en faena.
          </div>
        </div>

        <div class="agreement-card">
          <div class="agreement-title">
            <span class="badge badge-info">Sesión Viernes</span> 4. Homologación con Cartas Gantt de las 4 Faenas
          </div>
          <div class="agreement-desc">
            La sincronización con las cartas Gantt se efectuará de manera <strong>semanal</strong>. Actualmente las cartas (Santa Ana, Santa Elena, Los Quillayes, El Quelmén) están basadas en días y sufren desajustes continuos al variar los metros reales ejecutados frente a las metas estimadas. Se agendó una sesión de trabajo conjunta para el <strong>Viernes 16 de Octubre a las 12:00 PM</strong> con Felipe Julio y Lorena López para alinear la EDT y probar una Gantt ajustada a volúmenes del PPD.
          </div>
        </div>

        <div class="agreement-card">
          <div class="agreement-title">
            <span class="badge badge-success">Acordado</span> 5. Flujos de Aprobación de Terreno
          </div>
          <div class="agreement-desc">
            Los protocolos de terreno (IIFF, Calicatas, Revestimiento, Excavación) son completados por el Supervisor de Terreno (Juan Pablo Pérez), revisados internamente por Lorena López / Jefatura, y firmados formalmente en conjunto entre Juan Pablo Pérez y Marcelo Lara Gambi (ITO Mandante P&A) como hito de validación de obra.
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
                <th>Compromiso / Tarea</th>
                <th>Responsable</th>
                <th style="text-align: center;">Plazo / Hito</th>
                <th style="text-align: center;">Estado</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style="text-align: center; font-weight: 700;">1</td>
                <td><strong>Agendar Reunión Gantt:</strong> Generar invitación formal de Outlook para la sesión del Viernes a las 12:00 PM (Lorena y Felipe).</td>
                <td>Lorena López</td>
                <td style="text-align: center;">14-Oct-2026</td>
                <td style="text-align: center;"><span class="badge badge-warning">Pendiente</span></td>
              </tr>
              <tr>
                <td style="text-align: center; font-weight: 700;">2</td>
                <td><strong>Envío de Casuística PPD:</strong> Enviar 3 a 5 carpetas de faena reales y el formato Excel oficial del PPD con maquinarias y HH.</td>
                <td>Lorena López</td>
                <td style="text-align: center;">14-Oct-2026</td>
                <td style="text-align: center;"><span class="badge badge-warning">Pendiente</span></td>
              </tr>
              <tr>
                <td style="text-align: center; font-weight: 700;">3</td>
                <td><strong>Alineación Calidad:</strong> Coordinar entre Sergio y Nicolás la aprobación de civiles/mecánicos y umbrales de no conformidad.</td>
                <td>Sergio Gajardo y Nicolás Gándara</td>
                <td style="text-align: center;">15-Oct-2026</td>
                <td style="text-align: center;"><span class="badge badge-warning">Pendiente</span></td>
              </tr>
              <tr>
                <td style="text-align: center; font-weight: 700;">4</td>
                <td><strong>Sesión Técnica Gantt:</strong> Sesión interna de trabajo para alinear la EDT Nivel 3 y probar la carta Gantt adaptada a metros lineales (Sergio no participa).</td>
                <td>Lorena López y Felipe Julio</td>
                <td style="text-align: center;"><strong>Viernes 16-Oct @ 12:00 PM</strong></td>
                <td style="text-align: center;"><span class="badge badge-info">Agendada</span></td>
              </tr>
              <tr>
                <td style="text-align: center; font-weight: 700;">5</td>
                <td><strong>Arquitectura Alerta 10 AM:</strong> Configurar en backend QA la alerta por correo de partes pendientes a Lorena.</td>
                <td>Sergio Gajardo (LG)</td>
                <td style="text-align: center;">16-Oct-2026</td>
                <td style="text-align: center;"><span class="badge badge-warning">En diseño</span></td>
              </tr>
              <tr>
                <td style="text-align: center; font-weight: 700;">6</td>
                <td><strong>Soporte Firma en Pantalla:</strong> Incorporar opción de firma gráfica por canvas táctil en PWA para agilizar terreno.</td>
                <td>Sergio Gajardo (LG)</td>
                <td style="text-align: center;">16-Oct-2026</td>
                <td style="text-align: center;"><span class="badge badge-warning">En diseño</span></td>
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
  const localHtmlPath = path.join(__dirname, '../ENAP/gestion/reuniones/2026-10-13_Acta_Reunion_PPD_y_Protocolos_ENAP.html');
  fs.writeFileSync(localHtmlPath, htmlContent, 'utf8');
  console.log('✅ Acta HTML guardada localmente en: ' + localHtmlPath);

  // 4. Conectar SSH y subir al servidor
  console.log('🔌 Conectando a servidor.leanglobal.cl:1295 vía SSH...');
  await ssh.connect({
    host: 'servidor.leanglobal.cl',
    port: 1295,
    username: 'root',
    password: 'lgbl2025.'
  });
  console.log('✅ Conexión establecida.');

  const remoteHtmlPath = '/var/www/html/lg-terracon-qa/ENAP/reuniones/Acta-Reunion-20261013.html';
  console.log(`📤 Subiendo ${localHtmlPath} -> ${remoteHtmlPath}...`);
  await ssh.putFile(localHtmlPath, remoteHtmlPath);
  console.log('✅ Acta subida exitosamente al servidor.');

  console.log('🔒 Ajustando permisos 755...');
  await ssh.execCommand('chmod 755 /var/www/html/lg-terracon-qa/ENAP/reuniones/Acta-Reunion-20261013.html');

  // 5. Verificar con curl
  const testUrl = 'https://servidor.leanglobal.cl/lg-terracon-qa/ENAP/reuniones/Acta-Reunion-20261013.html';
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
