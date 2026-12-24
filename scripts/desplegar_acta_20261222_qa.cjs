const fs = require('fs');
const path = require('path');
const { NodeSSH } = require('../lg-terracon-main/node_modules/node-ssh');

const T = 'https://docs.google.com/document/d/1Ap90X7fWug03vvZwlyC0r6770PcjzgTV52zNxwUOo30/edit?tab=t.10zs93v0demq#heading=';
const ts = (t, h) => `<a href="${T}${h}" target="_blank">[${t}]</a>`;
const L = {
  a: ts('00:01:25', 'h.a03m0zg7k6br'),
  b: ts('00:02:45', 'h.q3n6pwa9yu9z'),
  c: ts('00:03:53', 'h.n8baeaqs0qw'),
  d: ts('00:05:04', 'h.45d2shv7uu0g'),
  e: ts('00:06:05', 'h.nrtyl7axebwr'),
  f: ts('00:07:09', 'h.b1ik41qqti1n'),
  g: ts('00:08:43', 'h.xrb17qqfu057')
};

let logo = '';
const lp = path.join(__dirname, '../lg-terracon-main/src/assets/logo.png');
if (fs.existsSync(lp)) logo = 'data:image/png;base64,' + fs.readFileSync(lp).toString('base64');

const html = `<!DOCTYPE html>
<html lang="es"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Acta de Reunión - Implementación PPD ENAP y Métricas de Avance (22-Dic-2026) | Terracon - Lean Global</title>
<style>
:root{--p:#0f2b48;--a:#1976d2;--t:#1e293b;--m:#64748b;--bg:#f8fafc;--b:#e2e8f0}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Inter,system-ui,Segoe UI,Roboto,Arial,sans-serif;background:var(--bg);color:var(--t);line-height:1.6;padding:24px}
.c{max-width:1100px;margin:auto;background:#fff;border-radius:12px;border:1px solid var(--b);box-shadow:0 4px 25px -4px rgba(0,0,0,.08);overflow:hidden}
.bar{background:linear-gradient(135deg,#0f2b48,#1e3a5f);color:#93c5fd;padding:12px 32px;font-size:.82rem;letter-spacing:.08em;text-transform:uppercase;font-weight:700;display:flex;justify-content:space-between;align-items:center}
.bar button{background:#2563eb;color:#fff;border:0;border-radius:6px;padding:8px 16px;font-weight:600;cursor:pointer}
.hd{padding:28px 36px 22px;border-bottom:2px solid var(--b);display:grid;grid-template-columns:auto 1fr;gap:22px;align-items:center}
.hd img{max-height:60px}
.co{font-size:.78rem;font-weight:800;letter-spacing:.06em;color:var(--a);text-transform:uppercase}
h1{font-size:1.5rem;color:var(--p);line-height:1.25;margin:3px 0}
.sub{font-size:.92rem;font-weight:600;color:#475569}
.meta{margin:18px 36px 0;background:#f1f5f9;border:1px solid var(--b);border-radius:8px;padding:12px 18px;font-size:.85rem;display:grid;grid-template-columns:1fr 1fr;gap:4px 24px}
.meta b{color:#475569}
.body{padding:8px 36px 28px}
h2{font-size:1.15rem;color:var(--p);margin:26px 0 10px;padding-bottom:6px;border-bottom:2px solid var(--b)}
h3{font-size:.98rem;color:var(--p);margin:18px 0 6px}
p,li{font-size:.92rem}
ul,ol{margin:6px 0 6px 22px}
table{width:100%;border-collapse:collapse;margin:8px 0 14px;font-size:.86rem}
th{background:var(--p);color:#fff;text-align:left;padding:8px 10px;font-size:.78rem;text-transform:uppercase;letter-spacing:.03em}
td{padding:8px 10px;border-bottom:1px solid var(--b);vertical-align:top}
tr:nth-child(even) td{background:#f8fafc}
.bd{display:inline-block;padding:2px 10px;border-radius:99px;font-size:.76rem;font-weight:700;white-space:nowrap}
.ok{background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0}.wr{background:#fffbeb;color:#92400e;border:1px solid #fde68a}.in{background:#eff6ff;color:#1e40af;border:1px solid #bfdbfe}
.box{background:#eff6ff;border-left:4px solid var(--a);border-radius:6px;padding:10px 14px;margin:8px 0;font-size:.9rem}
a{color:var(--a);text-decoration:none;font-weight:600}a:hover{text-decoration:underline}
.ft{background:#f1f5f9;border-top:1px solid var(--b);padding:14px 36px;font-size:.78rem;color:var(--m);display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px}
@media print{.bar button{display:none}body{padding:0;background:#fff}.c{border:0;box-shadow:none}}
@media(max-width:720px){.meta{grid-template-columns:1fr}.hd{grid-template-columns:1fr}body{padding:8px}.body,.hd,.ft{padding-left:16px;padding-right:16px}.meta{margin-left:16px;margin-right:16px}}
</style></head><body><div class="c">
<div class="bar"><span>Acta oficial de gobernanza &bull; Contrato ENAP</span><button onclick="window.print()">Imprimir / Guardar PDF</button></div>
<div class="hd">${logo ? '<img src="' + logo + '" alt="Terracon">' : ''}<div><div class="co">Terracon SpA &bull; Lean Global</div><h1>Implementación PPD ENAP — Métricas de Avance, Tolerancias y Soldadura</h1><div class="sub">Servicio de Mantenimiento Mayor del Oleoducto Hualpén - San Fernando, ENAP Refinerías S.A.</div></div></div>
<div class="meta">
<div><b>Fecha y hora:</b> Martes 22-Dic-2026, 16:00 (CLT / GMT-03:00)</div><div><b>Canal:</b> Google Meet</div>
<div><b>DA Mandante:</b> 31090486</div><div><b>Asistentes:</b> Lorena López, Nicolás Gándara (Terracon); Sergio Gajardo (Lean Global)</div>
<div style="grid-column:1/-1"><b>Registros:</b> <a href="https://calendar.google.com/calendar/event?eid=MWc3ZzJpY2FsY2NpZDFtMGxoaGpucG1scTMgc2dhamFyZG9jQG0" target="_blank">Evento Calendar</a> &bull; <a href="https://docs.google.com/document/d/1Ap90X7fWug03vvZwlyC0r6770PcjzgTV52zNxwUOo30/edit?usp=drive_web&tab=t.10zs93v0demq" target="_blank">Transcripción oficial</a> &bull; <a href="https://servidor.leanglobal.cl/lg-terracon-qa/ENAP/reuniones/PPD-Diseno-Propuesta-v4.html" target="_blank">Maqueta PPD vigente (v4)</a></div>
</div>
<div class="body">

<h2>1. Resumen ejecutivo y contexto 360°</h2>
<p>La sesión revisó el estado de desarrollo de las pantallas de inspecciones, calidad, protocolos y parte de producción diaria (PPD), y definió el enfoque para las <b>métricas de avance</b> del contrato ENAP. Se acordó separar la medición en <b>dos pistas diferenciadas</b>: Curva S con margen de tolerancia para procesos regulares proyectables, y un tratamiento especial sin Curva S para <b>soldadura</b>.</p>
<ol>
<li>Estado de pantallas desarrolladas y pendientes clave (nómina de usuarios y métricas de avance).</li>
<li>Comportamiento no lineal de la soldadura (evaluaciones CCO y cortes temporales de flujo).</li>
<li>Modelo dual de métricas: Curva S vs. volúmenes estimados y reales en soldadura.</li>
<li>Margen de tolerancia en excavación y reparación sin exigir justificaciones formales.</li>
<li>Compromiso de prototipo operativo de métricas para el lunes 28 de diciembre a las 10:00 hrs.</li>
</ol>

<h2>2. Acuerdos, decisiones y reglas de arquitectura</h2>
<h3>2.0 Matriz de estado de decisiones</h3>
<table><tr><th>Decisión / regla</th><th>Estado</th><th>Impacto técnico</th></tr>
<tr><td><b>Separación de enfoque para métricas de soldadura</b></td><td><span class="bd ok">Acordada</span></td><td>Dos vistas/modelos: Curva S para procesos proyectables generales y tablero especial (volúmenes estimados vs. reales) para soldadura.</td></tr>
<tr><td><b>Margen de tolerancia en excavaciones y reparaciones</b></td><td><span class="bd ok">Acordada</span></td><td>Incorporar banda de tolerancia entre metros proyectados y reales en el indicador de avance.</td></tr>
<tr><td><b>Exención de justificación por desviaciones operativas</b></td><td><span class="bd ok">Acordada</span></td><td>No se exigirán comentarios ni justificaciones obligatorias cuando los metros reales difieran de la proyección inicial.</td></tr>
</table>

<h3>2.1 Estado de pantallas y pendientes ${L.a}</h3>
<ul>
<li>Se confirmó que las pantallas destinadas a inspecciones, calidad, protocolos y el Parte de Producción Diaria ya están desarrolladas.</li>
<li>Quedan pendientes la <b>carga de la nómina de usuarios participantes</b> (enrolamiento) y la <b>definición visual de las métricas de avance</b>.</li>
</ul>

<h3>2.2 Medición de soldadura y modelo dual ${L.b} ${L.c} ${L.d}</h3>
<ul>
<li>Nicolás Gándara explicó que la soldadura no tiene un avance lineal ni medible por cortes temporales estándar: depende de evaluaciones de la empresa <b>CCO</b> y se ejecuta en tandas variables (ej. de 21 uniones circunferenciales pueden evaluarse 1, 16 o todas).</li>
<li>Adicionalmente, la falta de flujo en el oleoducto por cortes temporales del producto detiene la soldadura de cañería.</li>
<li><b>Acuerdo:</b> se descarta aplicar Curva S a soldadura. Se estructuran dos enfoques: <b>Curva S</b> para procesos regulares proyectables (excavación, limpieza, revestimiento, protocolos paso a paso) y un <b>control especial de volúmenes estimados vs. reales</b> para soldadura.</li>
</ul>

<h3>2.3 Variabilidad en terreno y tolerancias ${L.e} ${L.f} ${L.g}</h3>
<ul>
<li>En las visitas previas a nuevos frentes se proyectan metros de excavación y reparación que difieren de la realidad, ya que el volumen real solo se conoce al concluir la excavación.</li>
<li>Se acordó operar con un <b>margen de tolerancia</b> en las proyecciones y <b>no exigir justificaciones formales</b> por estas desviaciones.</li>
<li>Los protocolos paso a paso restantes permiten medir los avances semanales sin inconvenientes.</li>
</ul>

<h2>3. Compromisos y próximos pasos</h2>
<table><tr><th>#</th><th>Tarea / entregable</th><th>Responsable</th><th>Organización</th><th>Fecha límite</th><th>Estado</th></tr>
<tr><td>1</td><td><b>Desarrollar y presentar prototipo de métricas de avance:</b> modelo dual con Curva S (y tolerancia) para procesos regulares + tablero especial de soldadura.</td><td>Sergio Gajardo</td><td>Lean Global</td><td>Lunes 28-Dic-2026 10:00</td><td><span class="bd in">En curso</span></td></tr>
<tr><td>2</td><td><b>Agendar reunión de revisión del prototipo</b> (1 hora de duración) con Lorena López y Nicolás Gándara.</td><td>Sergio Gajardo</td><td>Lean Global</td><td>Lunes 28-Dic-2026 10:00</td><td><span class="bd wr">Pendiente</span></td></tr>
<tr><td>3</td><td><b>Entrega de nómina de usuarios participantes</b> para ejecutar el enrolamiento en plataforma.</td><td>Nicolás Gándara / Lorena López</td><td>Terracon SpA</td><td>Antes de puesta en marcha</td><td><span class="bd wr">Pendiente</span></td></tr>
</table>

<h2>4. Siguiente reunión e hito de gobernanza</h2>
<ul>
<li><b>Fecha y hora:</b> Lunes 28 de diciembre de 2026, 10:00 hrs (1 hora).</li>
<li><b>Convocados:</b> Lorena López, Nicolás Gándara (Terracon) y Sergio Gajardo (Lean Global).</li>
<li><b>Foco:</b> presentación y validación del prototipo de métricas de avance (Curva S + soldadura), correlación Gantt-PPD-Protocolos y cierre de nómina de usuarios.</li>
</ul>
</div>
<div class="ft"><span>Terracon Proyectos de Ingeniería SpA &bull; DA Mandante 31090486</span><span>Plataforma Lean Global &bull; Acta oficial de gobernanza</span></div>
</div></body></html>`;

async function main() {
  const local = path.join(__dirname, '../ENAP/gestion/reuniones/2026-12-22_Acta_Reunion_Implementacion_PPD_ENAP.html');
  fs.writeFileSync(local, html, 'utf8');
  const pubDir = path.join(__dirname, '../lg-terracon-main/public/ENAP/reuniones');
  fs.mkdirSync(pubDir, { recursive: true });
  fs.copyFileSync(local, path.join(pubDir, 'Acta-Reunion-20261222.html'));
  console.log('HTML local y copia public listos');

  const ssh = new NodeSSH();
  await ssh.connect({ host: 'servidor.leanglobal.cl', port: 1295, username: 'root', password: 'lgbl2025.' });
  const remote = '/var/www/html/lg-terracon-qa/ENAP/reuniones/Acta-Reunion-20261222.html';
  await ssh.putFile(local, remote);
  await ssh.execCommand('chmod 755 ' + remote);
  const url = 'https://servidor.leanglobal.cl/lg-terracon-qa/ENAP/reuniones/Acta-Reunion-20261222.html';
  const r = await ssh.execCommand('curl -k -I "' + url + '"');
  console.log(r.stdout);
  ssh.dispose();
  console.log('URL: ' + url);
}
main().catch(e => { console.error(e); process.exit(1); });
