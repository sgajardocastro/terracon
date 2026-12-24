/**
 * Generador canónico de plantillas HTML Dark Mode B2B para correos (leanglobal_email_standards)
 * Color institucional Terracon: #d97706 (Ámbar Corporativo)
 */
function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function obtenerPlantillaTerraconHTML({
  titulo,
  subtitulo,
  detalles = [],
  notaLegal = 'Documento laboral electrónico amparado por Ley N° 19.799, D.S. N° 44 y normativa vigente de la Dirección del Trabajo (DT).',
  botonTexto,
  botonUrl,
  primaryColor = '#d97706'
}) {
  const filasHtml = Array.isArray(detalles) && detalles.length
    ? `<table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
        ${detalles.map(d => `
          <tr>
            <td style="padding:7px 0;color:#94a3b8;font-size:13px;border-bottom:1px solid rgba(255,255,255,0.06);width:38%;">${escapeHtml(d.etiqueta)}</td>
            <td style="padding:7px 0;color:#f8fafc;font-size:13px;font-weight:600;text-align:right;border-bottom:1px solid rgba(255,255,255,0.06);">${escapeHtml(d.valor)}</td>
          </tr>
        `).join('')}
       </table>`
    : '';

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(titulo)}</title>
</head>
<body style="font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;background-color:#08090c;color:#e2e8f0;margin:0;padding:0;">
  <div style="width:100%;background-color:#08090c;padding:32px 12px;box-sizing:border-box;">
    <div style="max-width:600px;margin:0 auto;background:#0f1116;border:1px solid rgba(245,158,11,0.22);border-radius:20px;overflow:hidden;box-shadow:0 20px 45px rgba(0,0,0,0.6);">
      <div style="background:linear-gradient(135deg,${primaryColor} 0%,#b45309 100%);padding:28px 32px;text-align:center;">
        <div style="font-size:24px;font-weight:900;color:#ffffff;letter-spacing:2.5px;text-transform:uppercase;">TERRACON</div>
        <div style="font-size:11px;font-weight:700;color:#fef3c7;letter-spacing:1.2px;text-transform:uppercase;margin-top:4px;">Gestión HSEC &amp; Documentación Laboral Electrónica DT</div>
      </div>
      <div style="padding:32px 28px;">
        <div style="font-size:20px;font-weight:800;color:#ffffff;margin-bottom:10px;">${escapeHtml(titulo)}</div>
        <div style="font-size:14px;color:#cbd5e1;line-height:1.6;margin-bottom:22px;">${escapeHtml(subtitulo)}</div>
        ${filasHtml ? `<div style="background:#14171f;border:1px solid rgba(255,255,255,0.07);border-radius:14px;padding:18px 20px;margin-bottom:24px;">${filasHtml}</div>` : ''}
        ${botonTexto && botonUrl ? `
        <div style="text-align:center;margin:28px 0 18px 0;">
          <a href="${escapeHtml(botonUrl)}" target="_blank" style="display:inline-block;background:${primaryColor};color:#ffffff !important;font-weight:800;font-size:13px;text-decoration:none;padding:15px 32px;border-radius:10px;text-transform:uppercase;letter-spacing:1px;box-shadow:0 6px 20px rgba(217,119,6,0.4);">${escapeHtml(botonTexto)}</a>
        </div>
        <div style="font-size:11px;color:#64748b;text-align:center;word-break:break-all;margin-bottom:14px;">
          Enlace directo: <a href="${escapeHtml(botonUrl)}" style="color:#f59e0b;">${escapeHtml(botonUrl)}</a>
        </div>` : ''}
        <div style="font-size:11.5px;color:#94a3b8;background:rgba(16,185,129,0.08);border:1px solid rgba(16,185,129,0.22);border-radius:10px;padding:12px 14px;line-height:1.5;">
          ${escapeHtml(notaLegal)}
        </div>
      </div>
      <div style="background:#0b0c10;padding:20px 28px;text-align:center;border-top:1px solid rgba(255,255,255,0.05);">
        <div style="font-size:11px;font-weight:700;color:#6b7280;text-transform:uppercase;">Terracon Servicios de Ingeniería • LeanGlobal Platform</div>
        <p style="font-size:10.5px;color:#4b5563;margin:5px 0 0 0;">Mensaje automático con enlace criptográfico personal e intransferible.</p>
      </div>
    </div>
  </div>
</body>
</html>`;
}

module.exports = { obtenerPlantillaTerraconHTML, escapeHtml };
