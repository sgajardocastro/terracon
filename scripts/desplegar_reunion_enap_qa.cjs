const { NodeSSH } = require('../lg-terracon-main/node_modules/node-ssh');
const fs = require('fs');
const path = require('path');

const ssh = new NodeSSH();

async function main() {
  console.log('🚀 Iniciando preparación y despliegue del dossier de reunión ENAP...');

  // 1. Cargar Logo Terracon en Base64
  const logoPath = path.join(__dirname, '../lg-terracon-main/src/assets/logo.png');
  let logoBase64 = '';
  if (fs.existsSync(logoPath)) {
    const logoBuffer = fs.readFileSync(logoPath);
    logoBase64 = `data:image/png;base64,${logoBuffer.toString('base64')}`;
    console.log('✅ Logo Terracon cargado y codificado en Base64 (' + (logoBuffer.length / 1024).toFixed(1) + ' KB)');
  }

  // 2. Construir HTML enriquecido y autónomo
  const htmlContent = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Dossier Técnico y Puntos de Seguimiento ENAP | Terracon - Lean Global</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;600&display=swap" rel="stylesheet">
  <script src="https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.min.js"></script>
  <script>
    mermaid.initialize({
      startOnLoad: true,
      theme: 'neutral',
      themeVariables: {
        primaryColor: '#e3f2fd',
        primaryTextColor: '#0d47a1',
        primaryBorderColor: '#1976d2',
        lineColor: '#1565c0',
        secondaryColor: '#f8fafc',
        tertiaryColor: '#ffffff'
      }
    });
  </script>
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
      max-width: 1160px;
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
      max-height: 68px;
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
      font-size: 0.96rem;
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
      margin-bottom: 42px;
    }
    .section:last-child {
      margin-bottom: 0;
    }

    .section-title {
      font-size: 1.2rem;
      font-weight: 800;
      color: var(--primary);
      padding-bottom: 8px;
      border-bottom: 2px solid var(--primary-accent);
      margin-bottom: 18px;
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

    /* Lists */
    .styled-list {
      list-style: none;
      padding-left: 0;
      display: grid;
      gap: 12px;
    }
    .styled-list li {
      position: relative;
      padding-left: 28px;
      font-size: 0.94rem;
      color: #334155;
    }
    .styled-list li::before {
      content: "✓";
      position: absolute;
      left: 4px;
      top: 0;
      font-weight: 800;
      color: #16a34a;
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
    .badge-success {
      background-color: var(--success-bg);
      color: var(--success-text);
      border: 1px solid var(--success-border);
    }
    .badge-warning {
      background-color: var(--warning-bg);
      color: var(--warning-text);
      border: 1px solid var(--warning-border);
    }
    .badge-info {
      background-color: var(--info-bg);
      color: var(--info-text);
      border: 1px solid var(--info-border);
    }

    /* Buttons & Links */
    .btn-link {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      background-color: #e0f2fe;
      color: #0369a1;
      padding: 5px 11px;
      border-radius: 6px;
      font-size: 0.8rem;
      font-weight: 600;
      text-decoration: none;
      transition: all 0.15s ease;
      border: 1px solid #bae6fd;
    }
    .btn-link:hover {
      background-color: #0284c7;
      color: #ffffff;
      border-color: #0284c7;
    }

    .btn-pdf {
      background-color: #fee2e2;
      color: #b91c1c;
      border-color: #fca5a5;
    }
    .btn-pdf:hover {
      background-color: #dc2626;
      color: #ffffff;
      border-color: #dc2626;
    }

    /* Code & Formulas */
    .code-pill {
      font-family: 'JetBrains Mono', monospace;
      font-size: 0.8rem;
      background-color: #f1f5f9;
      color: #0f172a;
      padding: 2px 6px;
      border-radius: 4px;
      border: 1px solid #e2e8f0;
      font-weight: 600;
    }
    .math-block {
      background-color: #f8fafc;
      border-left: 4px solid var(--primary-accent);
      padding: 12px 18px;
      margin: 12px 0;
      font-family: 'Georgia', serif;
      font-style: italic;
      color: #1e293b;
      border-radius: 0 6px 6px 0;
    }

    /* Diagram Box */
    .diagram-card {
      background-color: #ffffff;
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 20px;
      margin: 16px 0;
      box-shadow: inset 0 0 10px rgba(0,0,0,0.02);
      text-align: center;
    }

    /* Decision Grid */
    .decision-row {
      display: grid;
      grid-template-columns: 2fr 3fr 3fr;
      gap: 16px;
      padding: 14px 16px;
      border-bottom: 1px solid var(--border);
      align-items: center;
    }
    .decision-row:nth-child(even) {
      background-color: #f8fafc;
    }
    .decision-header {
      background-color: #0f2b48;
      color: white;
      font-weight: 700;
      font-size: 0.8rem;
      text-transform: uppercase;
      padding: 12px 16px;
      border-radius: 6px 6px 0 0;
    }
    .decision-item-title {
      font-weight: 700;
      color: var(--primary);
    }
    .opt-rec {
      background-color: #f0fdf4;
      border: 1px solid #bbf7d0;
      border-radius: 6px;
      padding: 10px 12px;
      font-size: 0.86rem;
      color: #14532d;
    }
    .opt-alt {
      background-color: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      padding: 10px 12px;
      font-size: 0.86rem;
      color: #475569;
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
        <span>Terracon Proyectos de Ingeniería SpA</span> &bull; <span>Lean Global Platform</span>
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
          <div class="company-title">Terracon Proyectos de Ingeniería &bull; DA Mandante DA 31090486</div>
          <h1 class="main-title">Dossier Técnico y Guía de Trabajo</h1>
          <div class="subtitle">Implementación Suite Completa de Protocolos ENAP y Modelo de Producción PPD</div>
        </div>
        <div class="meta-box">
          <div class="meta-row">
            <span class="meta-label">Contrato:</span>
            <span class="meta-value">Mantenimiento Mayor Hualpén - San Fernando</span>
          </div>
          <div class="meta-row">
            <span class="meta-label">DA Mandante:</span>
            <span class="meta-value"><strong>DA 31090486</strong></span>
          </div>
          <div class="meta-row">
            <span class="meta-label">Fecha:</span>
            <span class="meta-value">13 de Octubre de 2026</span>
          </div>
          <div class="meta-row">
            <span class="meta-label">Participantes:</span>
            <span class="meta-value">Sergio Gajardo (LG) &bull; Lorena López (ENAP/TRC)</span>
          </div>
        </div>
      </div>
    </header>

    <!-- Main Body -->
    <main class="content-body">

      <!-- SECTION 1: OBJETIVOS -->
      <section class="section">
        <h2 class="section-title"><span class="num">1</span> Objetivos de la Sesión de Trabajo</h2>
        <ul class="styled-list">
          <li><strong>Presentar la suite completa de protocolos operativos:</strong> Demostrar los <strong>9 protocolos técnicos oficiales</strong> (4 de Supervisión en Terreno + 5 de Calidad Especializada) ya implementados en plataforma PWA/Web con generación oficial de PDFs idénticos al formato ENAP y flujos FES activos.</li>
          <li><strong>Definir la matriz de atributos de avance:</strong> Acordar qué variables métricas y volumétricas de cada protocolo alimentan de forma directa el cómputo de avance físico real (m³, m lineales, N° de unidades).</li>
          <li><strong>Consensuar el modelo del Parte de Producción Diario (PPD - ENA02-18):</strong> Definir origen de datos (roll-up automático vs carga manual), horario de corte, consolidación de HH/maquinaria y responsable de envío.</li>
          <li><strong>Aprobar la arquitectura de los Flujos de Aprobación FES:</strong> Establecer los cargos y roles determinísticos para firmas in-situ y remotas con la ITO mandante (Marcelo Lara Gambi / P&A).</li>
        </ul>
      </section>

      <!-- SECTION 2: CATASTRO COMPLETO -->
      <section class="section">
        <h2 class="section-title"><span class="num">2</span> Catastro General de Instrumentos ENAP (100% Suite Operativa)</h2>
        <p style="margin-bottom: 14px; font-size: 0.92rem; color: #475569;">
          El contrato abarca <strong>10 instrumentos oficiales</strong>. Los 9 protocolos técnicos ya están construidos, migrados a base de datos QA y verificados con generación Puppeteer:
        </p>

        <div class="diagram-card">
          <div class="mermaid">
graph TD
    subgraph A["1. Supervisión Terreno (Flujo 13)"]
        P01["ENA02-01: Instalación de Faena (ID 202)"]
        P02["ENA02-02: Calicatas de Inspección (ID 203)"]
        P03["ENA02-03: Revestimiento en Frío (ID 204)"]
        P05["ENA02-05: Excavación de Zanja (ID 205)"]
    end
    subgraph B["2. Calidad Especializada (Flujo 14)"]
        P04["ENA02-04: Medición de Resistividad (ID 206)"]
        P07["ENA02-07: Espesor de Oleoducto (ID 207)"]
        P09["ENA02-09: Medición de Rugosidad (ID 208)"]
        P10["ENA02-10: Medición de pH (ID 209)"]
        P14["ENA02-14: Protección Catódica (ID 210)"]
    end
    subgraph C["3. Control Diario y Producción"]
        P18["ENA02-18: Parte de Producción Diario - PPD (En Definición)"]
    end
          </div>
        </div>

        <div class="table-wrapper">
          <table>
            <thead>
              <tr>
                <th style="text-align: center; width: 40px;">#</th>
                <th>Código ENAP</th>
                <th>Nombre del Protocolo</th>
                <th style="text-align: center;">Tmpl</th>
                <th style="text-align: center;">Flujo</th>
                <th>Ejecutor Primario</th>
                <th style="text-align: center;">Estado</th>
                <th style="text-align: center;">Visor Web QA</th>
                <th style="text-align: center;">PDF Muestra</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style="text-align: center; font-weight: 700;">1</td>
                <td><span class="code-pill">TPI-OTC-PRT-ENA02-01</span></td>
                <td><strong>Instalación de Faena</strong></td>
                <td style="text-align: center;">202</td>
                <td style="text-align: center;"><span class="badge badge-info">Flujo 13</span></td>
                <td>Juan Pablo Pérez <em>(Supervisor)</em></td>
                <td style="text-align: center;"><span class="badge badge-success">Activo QA</span></td>
                <td style="text-align: center;"><a href="https://servidor.leanglobal.cl/lg-terracon-qa/verSurveyPrint?idInspeccion=6094" target="_blank" class="btn-link">Web (6094)</a></td>
                <td style="text-align: center;"><a href="PDFs_Muestra/TPI-OTC-PRT-ENA02-01_Survey_6094.pdf" target="_blank" class="btn-link btn-pdf">PDF 6094</a></td>
              </tr>
              <tr>
                <td style="text-align: center; font-weight: 700;">2</td>
                <td><span class="code-pill">TPI-OTC-PRT-ENA02-02</span></td>
                <td><strong>Calicatas de Inspección</strong></td>
                <td style="text-align: center;">203</td>
                <td style="text-align: center;"><span class="badge badge-info">Flujo 13</span></td>
                <td>Juan Pablo Pérez <em>(Supervisor)</em></td>
                <td style="text-align: center;"><span class="badge badge-success">Activo QA</span></td>
                <td style="text-align: center;"><a href="https://servidor.leanglobal.cl/lg-terracon-qa/verSurveyPrint?idInspeccion=6095" target="_blank" class="btn-link">Web (6095)</a></td>
                <td style="text-align: center;"><a href="PDFs_Muestra/TPI-OTC-PRT-ENA02-02_Survey_6095.pdf" target="_blank" class="btn-link btn-pdf">PDF 6095</a></td>
              </tr>
              <tr>
                <td style="text-align: center; font-weight: 700;">3</td>
                <td><span class="code-pill">TPI-OTC-PRT-ENA02-03</span></td>
                <td><strong>Revestimiento en Frío</strong></td>
                <td style="text-align: center;">204</td>
                <td style="text-align: center;"><span class="badge badge-info">Flujo 13</span></td>
                <td>Juan Pablo Pérez <em>(Supervisor)</em></td>
                <td style="text-align: center;"><span class="badge badge-success">Activo QA</span></td>
                <td style="text-align: center;"><a href="https://servidor.leanglobal.cl/lg-terracon-qa/verSurveyPrint?idInspeccion=6096" target="_blank" class="btn-link">Web (6096)</a></td>
                <td style="text-align: center;"><a href="PDFs_Muestra/TPI-OTC-PRT-ENA02-03_Survey_6096.pdf" target="_blank" class="btn-link btn-pdf">PDF 6096</a></td>
              </tr>
              <tr>
                <td style="text-align: center; font-weight: 700;">4</td>
                <td><span class="code-pill">TPI-OTC-PRT-ENA02-05</span></td>
                <td><strong>Excavación de Zanja</strong></td>
                <td style="text-align: center;">205</td>
                <td style="text-align: center;"><span class="badge badge-info">Flujo 13</span></td>
                <td>Juan Pablo Pérez <em>(Supervisor)</em></td>
                <td style="text-align: center;"><span class="badge badge-success">Activo QA</span></td>
                <td style="text-align: center;"><a href="https://servidor.leanglobal.cl/lg-terracon-qa/verSurveyPrint?idInspeccion=6097" target="_blank" class="btn-link">Web (6097)</a></td>
                <td style="text-align: center;"><a href="PDFs_Muestra/TPI-OTC-PRT-ENA02-05_Survey_6097.pdf" target="_blank" class="btn-link btn-pdf">PDF 6097</a></td>
              </tr>
              <tr>
                <td style="text-align: center; font-weight: 700;">5</td>
                <td><span class="code-pill">TPI-OTC-PRT-ENA02-04</span></td>
                <td><strong>Medición de Resistividad</strong></td>
                <td style="text-align: center;">206</td>
                <td style="text-align: center;"><span class="badge badge-info">Flujo 14</span></td>
                <td>Nicolás Gándara <em>(Calidad)</em></td>
                <td style="text-align: center;"><span class="badge badge-success">Activo QA</span></td>
                <td style="text-align: center;"><a href="https://servidor.leanglobal.cl/lg-terracon-qa/verSurveyPrint?idInspeccion=6098" target="_blank" class="btn-link">Web (6098)</a></td>
                <td style="text-align: center;"><a href="PDFs_Muestra/TPI-OTC-PRT-ENA02-04_Survey_6098.pdf" target="_blank" class="btn-link btn-pdf">PDF 6098</a></td>
              </tr>
              <tr>
                <td style="text-align: center; font-weight: 700;">6</td>
                <td><span class="code-pill">TPI-OTC-PRT-ENA02-07</span></td>
                <td><strong>Espesor de Oleoducto</strong></td>
                <td style="text-align: center;">207</td>
                <td style="text-align: center;"><span class="badge badge-info">Flujo 14</span></td>
                <td>Nicolás Gándara <em>(Calidad)</em></td>
                <td style="text-align: center;"><span class="badge badge-success">Activo QA</span></td>
                <td style="text-align: center;"><a href="https://servidor.leanglobal.cl/lg-terracon-qa/verSurveyPrint?idInspeccion=6099" target="_blank" class="btn-link">Web (6099)</a></td>
                <td style="text-align: center;"><a href="PDFs_Muestra/TPI-OTC-PRT-ENA02-07_Survey_6099.pdf" target="_blank" class="btn-link btn-pdf">PDF 6099</a></td>
              </tr>
              <tr>
                <td style="text-align: center; font-weight: 700;">7</td>
                <td><span class="code-pill">TPI-OTC-PRT-ENA02-09</span></td>
                <td><strong>Medición de Rugosidad</strong></td>
                <td style="text-align: center;">208</td>
                <td style="text-align: center;"><span class="badge badge-info">Flujo 14</span></td>
                <td>Nicolás Gándara <em>(Calidad)</em></td>
                <td style="text-align: center;"><span class="badge badge-success">Activo QA</span></td>
                <td style="text-align: center;"><a href="https://servidor.leanglobal.cl/lg-terracon-qa/verSurveyPrint?idInspeccion=6100" target="_blank" class="btn-link">Web (6100)</a></td>
                <td style="text-align: center;"><a href="PDFs_Muestra/TPI-OTC-PRT-ENA02-09_Survey_6100.pdf" target="_blank" class="btn-link btn-pdf">PDF 6100</a></td>
              </tr>
              <tr>
                <td style="text-align: center; font-weight: 700;">8</td>
                <td><span class="code-pill">TPI-OTC-PRT-ENA02-10</span></td>
                <td><strong>Medición de pH y Acidez</strong></td>
                <td style="text-align: center;">209</td>
                <td style="text-align: center;"><span class="badge badge-info">Flujo 14</span></td>
                <td>Nicolás Gándara <em>(Calidad)</em></td>
                <td style="text-align: center;"><span class="badge badge-success">Activo QA</span></td>
                <td style="text-align: center;"><a href="https://servidor.leanglobal.cl/lg-terracon-qa/verSurveyPrint?idInspeccion=6101" target="_blank" class="btn-link">Web (6101)</a></td>
                <td style="text-align: center;"><a href="PDFs_Muestra/TPI-OTC-PRT-ENA02-10_Survey_6101.pdf" target="_blank" class="btn-link btn-pdf">PDF 6101</a></td>
              </tr>
              <tr>
                <td style="text-align: center; font-weight: 700;">9</td>
                <td><span class="code-pill">TPI-OTC-PRT-ENA02-14</span></td>
                <td><strong>Protección Catódica</strong></td>
                <td style="text-align: center;">210</td>
                <td style="text-align: center;"><span class="badge badge-info">Flujo 14</span></td>
                <td>Nicolás Gándara <em>(Calidad)</em></td>
                <td style="text-align: center;"><span class="badge badge-success">Activo QA</span></td>
                <td style="text-align: center;"><a href="https://servidor.leanglobal.cl/lg-terracon-qa/verSurveyPrint?idInspeccion=6102" target="_blank" class="btn-link">Web (6102)</a></td>
                <td style="text-align: center;"><a href="PDFs_Muestra/TPI-OTC-PRT-ENA02-14_Survey_6102.pdf" target="_blank" class="btn-link btn-pdf">PDF 6102</a></td>
              </tr>
              <tr>
                <td style="text-align: center; font-weight: 700;">10</td>
                <td><span class="code-pill">TPI-OTC-PRT-ENA02-18</span></td>
                <td><strong>Parte Producción Diario (PPD)</strong></td>
                <td style="text-align: center;">-</td>
                <td style="text-align: center;"><span class="badge badge-info">Flujo 15</span></td>
                <td>Supervisor / Planificación</td>
                <td style="text-align: center;"><span class="badge badge-warning">En Definición</span></td>
                <td style="text-align: center;"><span style="color: #94a3b8;">Por consensuar</span></td>
                <td style="text-align: center;"><span style="color: #94a3b8;">Etapa siguiente</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- SECTION 3: MATRIZ DE ATRIBUTOS -->
      <section class="section">
        <h2 class="section-title"><span class="num">3</span> Matriz de Atributos para Medición de Avance Real</h2>
        <p style="margin-bottom: 14px; font-size: 0.92rem; color: #475569;">
          Para evitar la doble digitación y garantizar precisión física, la plataforma extrae automáticamente los atributos de avance desde los formularios de terreno:
        </p>

        <div class="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Protocolo</th>
                <th>Atributo Extraído</th>
                <th style="text-align: center;">Unidad</th>
                <th>Lógica de Cálculo Automático en Plataforma</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Calicatas (02)</strong></td>
                <td>Cantidad de Calicatas y Volumen</td>
                <td style="text-align: center;"><span class="code-pill">Und / m³</span></td>
                <td>Sumatoria automática de volumen <em>(Profundidad &times; Ancho &times; Largo)</em> de cada calicata excavada.</td>
              </tr>
              <tr>
                <td><strong>Excavación (05)</strong></td>
                <td>Metraje lineal y Volumen de zanja</td>
                <td style="text-align: center;"><span class="code-pill">m / m³</span></td>
                <td>Diferencia neta de PKs (PK norte - PK sur) y fórmula trapezoidal prismática:
                  <div class="math-block">V = [ (Ancho_sup + Ancho_inf) / 2 ] &times; [ (Prof_sur + Prof_norte) / 2 ] &times; Largo</div>
                </td>
              </tr>
              <tr>
                <td><strong>Revestimiento (03)</strong></td>
                <td>Metros lineales revestidos</td>
                <td style="text-align: center;"><span class="code-pill">m</span></td>
                <td>Longitud neta encintada (Metraje término - Metraje inicio) con prueba Holiday Detector aprobada (12.5 kV).</td>
              </tr>
              <tr>
                <td><strong>Instalación Faena (01)</strong></td>
                <td>% Habilitación infraestructura</td>
                <td style="text-align: center;"><span class="code-pill">% / Hito</span></td>
                <td>Cumplimiento integral del checklist de accesos, baños, jaulas SUSPEL, comedor y oficinas.</td>
              </tr>
              <tr>
                <td><strong>Espesores (07)</strong></td>
                <td>Longitud evaluada y cuadrantes</td>
                <td style="text-align: center;"><span class="code-pill">m / Ptos</span></td>
                <td>Metraje inspeccionado por ultrasonido y verificación de espesor en 4 cuadrantes horarios (12h, 3h, 6h, 9h &ge; 5.5 mm).</td>
              </tr>
              <tr>
                <td><strong>Resistividad (04)</strong></td>
                <td>Sondeos geoeléctricos</td>
                <td style="text-align: center;"><span class="code-pill">Ptos</span></td>
                <td>Cantidad de perfiles Wenner de 4 electrodos ejecutados (&rho; = 2&pi; a R) y clasificación de corrosividad.</td>
              </tr>
              <tr>
                <td><strong>Rugosidad (09)</strong></td>
                <td>Metros lineales granallados</td>
                <td style="text-align: center;"><span class="code-pill">m</span></td>
                <td>Longitud de tubería preparada con perfil de anclaje verificado (50 a 100 &mu;m) pre-aplicación de primer.</td>
              </tr>
              <tr>
                <td><strong>pH (10)</strong></td>
                <td>Ensayos de acidez de suelo</td>
                <td style="text-align: center;"><span class="code-pill">Ensayos</span></td>
                <td>Muestras analizadas en zanja (lateral izquierdo, lateral derecho y lecho) con tira reactiva y agua desmineralizada.</td>
              </tr>
              <tr>
                <td><strong>Catódica (14)</strong></td>
                <td>Puntos / Postes de medición</td>
                <td style="text-align: center;"><span class="code-pill">Ptos</span></td>
                <td>Mediciones de potencial tubo-suelo vs electrodo Cu/CuSO4 (cumpliendo norma NACE &ge; -850 mV).</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- SECTION 4: INTEGRACION GANTT -->
      <section class="section">
        <h2 class="section-title"><span class="num">4</span> Integración con Avance Programado (Línea Base Gantt)</h2>
        <p style="margin-bottom: 12px; font-size: 0.92rem; color: #475569;">
          El avance real alimentado por los protocolos se consolida contra las <strong>Cartas Gantt en MS Project (.mpp)</strong> correspondientes a las faenas activas de ENAP:
        </p>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 12px; margin-bottom: 16px;">
          <div style="background: #f8fafc; border: 1px solid var(--border); border-radius: 6px; padding: 12px;">
            <div style="font-weight: 700; color: var(--primary);">Faena C-147-3</div>
            <div style="font-size: 0.85rem; color: #64748b;">Santa Ana (ET02)</div>
          </div>
          <div style="background: #f8fafc; border: 1px solid var(--border); border-radius: 6px; padding: 12px;">
            <div style="font-weight: 700; color: var(--primary);">Faena C-210-A</div>
            <div style="font-size: 0.85rem; color: #64748b;">Valle Frío - Santa Elena (ET03)</div>
          </div>
          <div style="background: #f8fafc; border: 1px solid var(--border); border-radius: 6px; padding: 12px;">
            <div style="font-weight: 700; color: var(--primary);">Faena C-217-H</div>
            <div style="font-size: 0.85rem; color: #64748b;">Los Quillayes (ET02 Tramo 3)</div>
          </div>
          <div style="background: #f8fafc; border: 1px solid var(--border); border-radius: 6px; padding: 12px;">
            <div style="font-weight: 700; color: var(--primary);">Faena C-266BD1-266E</div>
            <div style="font-size: 0.85rem; color: #64748b;">El Quelmén (ET03)</div>
          </div>
        </div>

        <div class="math-block">
          <strong>Mecanismo de Roll-Up:</strong> % Desviación Diaria = % Avance Físico Real (Protocolos) - % Avance Físico Programado (Gantt EDT Nivel 3)
        </div>
      </section>

      <!-- SECTION 5: FLUJOS FES -->
      <section class="section">
        <h2 class="section-title"><span class="num">5</span> Arquitectura de Flujos de Aprobación FES por Cargo</h2>
        <p style="margin-bottom: 14px; font-size: 0.92rem; color: #475569;">
          Se establecen <strong>3 flujos formales de 3 pasos</strong> con firma electrónica simple (FES) basada en PIN individual:
        </p>

        <div class="diagram-card">
          <div class="mermaid">
sequenceDiagram
    autonumber
    actor Ejecutor as 1. Ejecutor Terreno / Calidad
    actor Revisor as 2. Planificación / Jefatura Terracon
    actor ITO as 3. Inspección Técnica Mandante (ITO P&A)

    Note over Ejecutor: Llena formulario en tablet/PC y firma PIN FES
    Ejecutor->>Revisor: Notificación de Survey pendiente
    Note over Revisor: Valida cubicación, fotos, ensayos y tolerancias
    Revisor->>ITO: Aprobación con firma FES
    Note over ITO: Validación final in-situ (tablet) o remota (web)
    ITO-->>Ejecutor: Survey Cerrado y PDF oficial con sello de integridad
          </div>
        </div>

        <div class="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Flujo</th>
                <th>Ámbito Operacional</th>
                <th>Paso 1: Ejecución (in-situ)</th>
                <th>Paso 2: Revisión Interna</th>
                <th>Paso 3: Validación Mandante</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong style="color: var(--primary);">Flujo 13</strong></td>
                <td><strong>Operaciones Terreno</strong><br><small>IIFF, Calicatas, Revestimiento, Excavación</small></td>
                <td><strong>Supervisor Terreno</strong><br><em>Juan Pablo Pérez</em></td>
                <td><strong>Jefe Terreno / Planificación</strong><br><em>Luciano Ortiz / Lorena López</em></td>
                <td><strong>ITO Mandante (P&A)</strong><br><em>Marcelo Lara Gambi</em></td>
              </tr>
              <tr>
                <td><strong style="color: var(--primary);">Flujo 14</strong></td>
                <td><strong>Calidad Instrumental</strong><br><small>Resistividad, Espesor, Rugosidad, pH, Catódica</small></td>
                <td><strong>Encargado de Calidad</strong><br><em>Nicolás Gándara Briceño</em></td>
                <td><strong>Planificación y Control</strong><br><em>Lorena López Araya</em></td>
                <td><strong>ITO Mandante (P&A)</strong><br><em>Marcelo Lara Gambi</em></td>
              </tr>
              <tr>
                <td><strong style="color: var(--primary);">Flujo 15</strong></td>
                <td><strong>Parte Producción Diario (PPD)</strong><br><small>Consolidado diario de avance, HH y equipos</small></td>
                <td><strong>Supervisor Terreno</strong><br><em>Juan Pablo Pérez</em></td>
                <td><strong>Planificación y Control</strong><br><em>Lorena López Araya</em></td>
                <td><strong>ITO Mandante (P&A)</strong><br><em>Marcelo Lara Gambi</em></td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- SECTION 6: PUNTOS DE DECISION -->
      <section class="section">
        <h2 class="section-title"><span class="num">6</span> Puntos de Decisión Clave para Acordar con Lorena</h2>

        <div class="decision-header">
          <div style="display: grid; grid-template-columns: 2fr 3fr 3fr; gap: 16px;">
            <span>Aspecto Operacional</span>
            <span>Alternativa A (Recomendada)</span>
            <span>Alternativa B</span>
          </div>
        </div>

        <div class="decision-row">
          <div class="decision-item-title">1. Consolidación PPD (ENA02-18)</div>
          <div class="opt-rec">
            <strong>Roll-up automático:</strong> El PPD se precarga con la sumatoria de m³, m y ensayos de los protocolos firmados del día.
          </div>
          <div class="opt-alt">
            <strong>Carga manual:</strong> El supervisor digita manualmente los totales en un formulario independiente de PPD.
          </div>
        </div>

        <div class="decision-row">
          <div class="decision-item-title">2. Horario de Corte Diario</div>
          <div class="opt-rec">
            <strong>19:00 hrs del mismo día:</strong> Permite cerrar protocolos del turno y despachar el PPD para revisión y firma nocturna.
          </div>
          <div class="opt-alt">
            <strong>08:00 hrs del día siguiente:</strong> El consolidado se cierra a primera hora del turno matutino entrante.
          </div>
        </div>

        <div class="decision-row">
          <div class="decision-item-title">3. Modalidad Firma ITO (Marcelo Lara)</div>
          <div class="opt-rec">
            <strong>Firma Mixta:</strong> In-situ con PIN OTP en la tablet de terreno, o remota vía link web seguro si la ITO no está presente.
          </div>
          <div class="opt-alt">
            <strong>Presencial exclusiva:</strong> Únicamente en la tablet de faena con presencia física de la ITO.
          </div>
        </div>

        <div class="decision-row">
          <div class="decision-item-title">4. Sincronización Gantt (.mpp)</div>
          <div class="opt-rec">
            <strong>Carga semanal por Planificación:</strong> Subida del archivo .mpp actualizado cada lunes para reajustar metas programadas.
          </div>
          <div class="opt-alt">
            <strong>Línea base estática congelada:</strong> Se mantiene fija la carta gantt inicial y solo se computan variaciones quincenales.
          </div>
        </div>

        <div class="decision-row">
          <div class="decision-item-title">5. Bloqueo por No Conformidad</div>
          <div class="opt-rec">
            <strong>Bloqueo duro preventivo:</strong> La plataforma impide firmar/enviar el protocolo si no cumple norma (ej: espesor &lt; 5.5 mm).
          </div>
          <div class="opt-alt">
            <strong>Alerta blanda con justificación:</strong> Permite firmar marcando condición "Rechazado" y adjuntando descargo técnico.
          </div>
        </div>

        <div class="decision-row">
          <div class="decision-item-title">6. Desglose Recursos (HH y Maquinaria)</div>
          <div class="opt-rec">
            <strong>PPD Integrado:</strong> Registro de dotación por cuadrilla y horas de excavadora/camión en el mismo formulario del PPD.
          </div>
          <div class="opt-alt">
            <strong>Control separado:</strong> Solo control de avance físico en plataforma; personal y maquinaria se reportan por Excel.
          </div>
        </div>

      </section>

    </main>

    <!-- Footer -->
    <footer class="doc-footer">
      <div>Terracon Proyectos de Ingeniería SpA &bull; DA Mandante DA 31090486</div>
      <div>Plataforma Lean Global Platform &bull; Versión QA Operativa</div>
    </footer>
  </div>

</body>
</html>
`;

  // 3. Guardar localmente
  const localHtmlPath = path.join(__dirname, '../ENAP/ENAP-puntos-seguimiento-20261013.html');
  fs.writeFileSync(localHtmlPath, htmlContent, 'utf8');
  console.log('✅ Archivo local guardado: ' + localHtmlPath);

  // 4. Conectar a servidor SSH
  console.log('🔌 Conectando a servidor.leanglobal.cl:1295 vía SSH...');
  await ssh.connect({
    host: 'servidor.leanglobal.cl',
    port: 1295,
    username: 'root',
    password: 'lgbl2025.'
  });
  console.log('✅ Conexión establecida.');

  // 5. Crear directorios remotos
  const remoteDir = '/var/www/html/lg-terracon-qa/ENAP/reuniones';
  const remotePdfsDir = `${remoteDir}/PDFs_Muestra`;
  console.log(`📁 Creando directorios remotos en ${remoteDir}...`);
  await ssh.execCommand(`mkdir -p "${remotePdfsDir}"`);

  // 6. Subir HTML
  const remoteHtmlPath = `${remoteDir}/ENAP-puntos-seguimiento-20261013.html`;
  console.log(`📤 Subiendo ${localHtmlPath} -> ${remoteHtmlPath}...`);
  await ssh.putFile(localHtmlPath, remoteHtmlPath);
  console.log('✅ HTML subido con éxito.');

  // 7. Subir todos los PDFs de muestra
  const localPdfsDir = path.join(__dirname, '../ENAP/PDFs_Muestra');
  const pdfFiles = fs.readdirSync(localPdfsDir).filter(f => f.endsWith('.pdf'));
  console.log(`\n📥 Subiendo los ${pdfFiles.length} PDFs de muestra a ${remotePdfsDir}...`);
  for (const pdf of pdfFiles) {
    const localPdfPath = path.join(localPdfsDir, pdf);
    const remotePdfPath = `${remotePdfsDir}/${pdf}`;
    await ssh.putFile(localPdfPath, remotePdfPath);
    console.log(`  📄 ${pdf} -> OK`);
  }

  // 8. Ajustar permisos
  console.log('🔒 Configurando permisos 755...');
  await ssh.execCommand(`chmod -R 755 /var/www/html/lg-terracon-qa/ENAP`);

  // 9. Verificar acceso HTTP
  console.log('\n🌐 Verificando acceso HTTP público...');
  const testUrl = 'https://servidor.leanglobal.cl/lg-terracon-qa/ENAP/reuniones/ENAP-puntos-seguimiento-20261013.html';
  const curlRes = await ssh.execCommand(`curl -k -I "${testUrl}"`);
  console.log('Respuesta del servidor para HTML:\n' + curlRes.stdout);

  const testPdfUrl = 'https://servidor.leanglobal.cl/lg-terracon-qa/ENAP/reuniones/PDFs_Muestra/TPI-OTC-PRT-ENA02-01_Survey_6094.pdf';
  const curlPdfRes = await ssh.execCommand(`curl -k -I "${testPdfUrl}"`);
  console.log('Respuesta del servidor para PDF de prueba:\n' + curlPdfRes.stdout);

  ssh.dispose();
  console.log('\n🎉 ¡Despliegue finalizado con éxito!');
  console.log('👉 URL Oficial para tu reunión:');
  console.log(testUrl);
}

main().catch(err => {
  console.error('❌ Error fatal:', err);
  process.exit(1);
});
