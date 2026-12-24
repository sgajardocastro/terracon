const fs = require('fs');
const path = require('path');
const { NodeSSH } = require('../lg-terracon-main/node_modules/node-ssh');

const T = 'https://docs.google.com/document/d/1kawzyJzvlDQHCDUfhCmEtaNSJzvtggVNcFQ27Qn3SSM/edit?tab=t.3nijs34fhgei#heading=';
const ts = (t, h) => `<a href="${T}${h}" target="_blank">[${t}]</a>`;
const L = { a: ts('00:00:08', 'h.9cu25p314t1j'), b: ts('00:02:07', 'h.2naamzgznji4'), c: ts('00:03:39', 'h.q0f7ybikem73'), d: ts('00:04:43', 'h.plrz95oc21n2'), e: ts('00:06:07', 'h.xo4ff54g25iv'), f: ts('00:07:17', 'h.9gre1nza0hqh') };

let logo = '';
const lp = path.join(__dirname, '../lg-terracon-main/src/assets/logo.png');
if (fs.existsSync(lp)) logo = 'data:image/png;base64,' + fs.readFileSync(lp).toString('base64');

const SHOTS = [
  ['maqueta_01_inicio_hoy', 'Inicio: Hoy', 'Fecha, semana, aviso de parte sin firmar y tarjeta del parte de hoy.'],
  ['maqueta_02_historial', 'Historial', 'Partes firmados con su PDF, pendientes editables y días sin faena.'],
  ['maqueta_03_avance', 'Avance', 'HH por día de la semana. La comparación contra la Gantt está pendiente.'],
  ['maqueta_04_jornada', 'Parte: Jornada', 'Supervisor y proyecto desde la sesión, horarios y personal presente.'],
  ['maqueta_05_actividades', 'Parte: Actividades', 'Código del maestro, avance y horas por persona en cada actividad.'],
  ['maqueta_06_matriz', 'Parte: Matriz', 'Resumen de horas por trabajador y actividad.'],
  ['maqueta_07_fotos', 'Parte: Fotos', 'Foto con fecha, hora, coordenadas, actividad y comentario.'],
  ['maqueta_08_firma', 'Parte: Firma', 'Resumen y firma del Supervisor con PIN.']
];
const imgDir = path.join(__dirname, '../ENAP/gestion/reuniones/img');
const anexo = '<h2>Anexo: capturas de la maqueta v4 (vista celular)</h2><p>Capturas de la versión vigente de la maqueta, con datos de ejemplo.</p><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:16px;margin-top:10px">' +
  SHOTS.map(([f, t, d]) => {
    const p = path.join(imgDir, f + '.png');
    const b64 = fs.existsSync(p) ? 'data:image/png;base64,' + fs.readFileSync(p).toString('base64') : '';
    return '<figure style="margin:0;text-align:center"><img src="' + b64 + '" alt="' + t + '" style="width:100%;border:1px solid #e2e8f0;border-radius:14px;box-shadow:0 4px 14px rgba(15,43,72,.12)"><figcaption style="font-size:.8rem;margin-top:6px"><b>' + t + '</b><br><span style="color:#64748b">' + d + '</span></figcaption></figure>';
  }).join('') + '</div>' +
  '<h2>Anexo: PDF generado del parte</h2><p>Ejemplo del documento que se genera al firmar, con datos de ejemplo (parte del lunes 16). <a href="PPD-Ejemplo-20261116.pdf" target="_blank">Abrir el PDF de ejemplo</a></p><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(420px,1fr));gap:16px;margin-top:10px">' +
  [['pdf_01_hoja1', 'Hoja 1: antecedentes, actividades, horas por trabajador, equipos y materiales'], ['pdf_02_hoja2', 'Hoja 2: fotografías georreferenciadas, mapa de ubicación y firma del Supervisor']].map(([f, d]) => {
    const p = path.join(imgDir, f + '.png');
    const b64 = fs.existsSync(p) ? 'data:image/png;base64,' + fs.readFileSync(p).toString('base64') : '';
    return '<figure style="margin:0;text-align:center"><img src="' + b64 + '" alt="' + d + '" style="width:100%;border:1px solid #e2e8f0;border-radius:6px;box-shadow:0 4px 14px rgba(15,43,72,.12)"><figcaption style="font-size:.8rem;margin-top:6px;color:#64748b">' + d + '</figcaption></figure>';
  }).join('') + '</div>';

const html = `<!DOCTYPE html>
<html lang="es"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Acta de Reunión - Validación de la maqueta del PPD ENAP (17-Nov-2026) | Terracon - Lean Global</title>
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
.box.w{background:#fffbeb;border-color:#f59e0b}
a{color:var(--a);text-decoration:none;font-weight:600}a:hover{text-decoration:underline}
.ft{background:#f1f5f9;border-top:1px solid var(--b);padding:14px 36px;font-size:.78rem;color:var(--m);display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px}
@media print{.bar button{display:none}body{padding:0;background:#fff}.c{border:0;box-shadow:none}}
@media(max-width:720px){.meta{grid-template-columns:1fr}.hd{grid-template-columns:1fr}body{padding:8px}.body,.hd,.ft{padding-left:16px;padding-right:16px}.meta{margin-left:16px;margin-right:16px}}
</style></head><body><div class="c">
<div class="bar"><span>Acta oficial de gobernanza &bull; Contrato ENAP</span><button onclick="window.print()">Imprimir / Guardar PDF</button></div>
<div class="hd">${logo ? '<img src="' + logo + '" alt="Terracon">' : ''}<div><div class="co">Terracon SpA &bull; Lean Global</div><h1>Validación de la Maqueta del Parte de Producción Diaria (PPD)</h1><div class="sub">Servicio de Mantenimiento Mayor del Oleoducto Hualpén - San Fernando, ENAP Refinerías S.A.</div></div></div>
<div class="meta">
<div><b>Fecha y hora:</b> Martes 17-Nov-2026, 18:11 (CLT / GMT-03:00)</div><div><b>Canal:</b> Google Meet</div>
<div><b>DA Mandante:</b> 31090486</div><div><b>Asistentes:</b> Nicolás Gándara (Terracon), Sergio Gajardo (Lean Global)</div>
<div style="grid-column:1/-1"><b>Registros:</b> <a href="https://docs.google.com/document/d/1kawzyJzvlDQHCDUfhCmEtaNSJzvtggVNcFQ27Qn3SSM/edit?usp=drive_web&tab=t.3nijs34fhgei" target="_blank">Transcripción oficial</a> &bull; <a href="https://servidor.leanglobal.cl/lg-terracon-qa/ENAP/reuniones/PPD-Diseno-Propuesta-v4.html" target="_blank">Maqueta vigente (v4)</a></div>
</div>
<div class="body">

<h2>1. Resumen ejecutivo y contexto 360°</h2>
<p>La sesión tuvo como propósito la <b>presentación y validación de la maqueta del Parte de Producción Diaria</b>, con calendario de partes, llenado detallado, fotografías georreferenciadas, funcionamiento sin conexión y firma con PIN. <b>Nicolás Gándara aprobó la maqueta.</b></p>
<ol><li>Calendario de partes: días firmados en verde y PDF por día.</li><li>Llenado: proyecto fijo, supervisor desde la sesión, horarios, coordenada y personal presente.</li><li>Actividades, horas, equipos y fotografías con telemetría.</li><li>Operación sin conexión con sincronización automática.</li><li>Aprobación y compromisos de enrolamiento.</li></ol>

<h2>2. Acuerdos, decisiones y reglas de arquitectura</h2>
<h3>2.0 Matriz de estado de decisiones</h3>
<table><tr><th>Decisión / regla</th><th>Estado</th><th>Impacto técnico</th></tr>
<tr><td><b>Aprobación del diseño y estructura general de la maqueta del PPD</b></td><td><span class="bd ok">Acordada</span></td><td>La maqueta v4 es la referencia para implementar el PPD en la PWA.</td></tr>
<tr><td><b>Operación sin conexión con sincronización automática al reconectarse</b></td><td><span class="bd ok">Acordada</span></td><td>Cola local de partes y fotos, y envío automático al recuperar señal.</td></tr></table>

<h3>2.1 Maqueta: calendario y PDF ${L.b} ${L.c}</h3>
<ul><li>Calendario semanal con los días firmados en verde. Al elegir un día se abre su PDF con inicio, actividades, horas totales y su distribución entre los participantes, además de herramientas, materiales, observaciones y fotografías.</li>
<li>Cada foto registra fecha, hora, minuto, segundo, coordenadas, actividad, comentario y un mapa de ubicación.</li>
<li>Según las notas, el documento cierra con un pie de firma para tres personas (ver punto abierto 1 de la sección 2.6).</li></ul>

<h3>2.2 Llenado del parte y registro de personal ${L.d}</h3>
<ul><li>Con el parte del lunes 16 como ejemplo: el <b>proyecto es fijo</b> y el <b>supervisor</b> es quien inició sesión.</li>
<li>Se registran hora de inicio, hora de término, coordenada de referencia y personal presente, con opción de agregar a quienes falten.</li></ul>

<h3>2.3 Actividades, operación sin conexión y equipos ${L.e} ${L.f}</h3>
<ul><li>Hay actividades predeterminadas (inicio de faena, grateado) y se pueden agregar otras con su código del maestro.</li>
<li>Ante la consulta de Nicolás por la conectividad en terreno, Sergio confirmó que el sistema opera sin internet y envía automáticamente los archivos pendientes al volver la señal.</li>
<li>Se mostró la asignación de horas por trabajador (turnos de 8 horas) y la incorporación de equipos como retroexcavadoras.</li></ul>

<h3>2.4 Fotografías y firma con PIN ${L.f}</h3>
<p>La sección de fotos muestra fecha, latitud, longitud, actividad asociada y comentarios. La firma se hace con un código PIN. Las notas describen el comentario como opcional; en la maqueta es obligatorio (ver punto abierto 2 de la sección 2.6).</p>

<h3>2.5 Aprobación de la maqueta ${L.f}</h3>
<p>Nicolás evaluó la maqueta y la aprobó. Se comprometió a reenviar el correo que había rebotado, con ejemplos de otros protocolos y los datos necesarios para su enrolamiento.</p>

<h3>2.6 Puntos abiertos detectados por Lean Global al redactar la minuta</h3>
<div class="box w">No se resolvieron en la reunión y requieren confirmación.</div>
<table><tr><th>#</th><th>Punto abierto</th><th>Detalle</th></tr>
<tr><td>1</td><td><b>Firmas del documento</b></td><td>Las notas hablan de tres firmas. El acuerdo del 13-Nov establece que firma solo el Supervisor, y la maqueta v4 tiene un solo firmante. Confirmar qué se mostró.</td></tr>
<tr><td>2</td><td><b>Comentario de la foto</b></td><td>Opcional según las notas; obligatorio en la maqueta.</td></tr>
<tr><td>3</td><td><b>Jornada y horas</b></td><td>Cuántas HH es la jornada completa y si se aceptan horas extra.</td></tr>
<tr><td>4</td><td><b>Actividades por parte</b></td><td>El Excel tiene 10 columnas de matriz y 11 filas de actividades. Definir el tope real.</td></tr>
<tr><td>5</td><td><b>Unidad de avance</b></td><td>Qué unidad lleva cada actividad y cuáles no llevan avance.</td></tr>
<tr><td>6</td><td><b>Soldadura y END</b></td><td>Campos pendientes del prototipo de Nicolás.</td></tr>
<tr><td>7</td><td><b>PIN sin conexión</b></td><td>Definir si se puede validar el PIN sin señal.</td></tr>
<tr><td>8</td><td><b>Avance vs Gantt</b></td><td>Fórmula pendiente desde la reunión del 13-Nov.</td></tr></table>

<h2>3. Compromisos y próximos pasos</h2>
<h3>3.1 Acordados en la reunión</h3>
<table><tr><th>#</th><th>Tarea / entregable</th><th>Responsable</th><th>Organización</th><th>Fecha</th><th>Estado</th></tr>
<tr><td>1</td><td><b>Reenviar el correo de protocolos y datos de enrolamiento</b> (el anterior rebotó).</td><td>Nicolás Gándara</td><td>Terracon</td><td>No definida</td><td><span class="bd wr">Pendiente</span></td></tr>
</table>
<h3>3.2 Acciones derivadas propuestas por Lean Global (no mencionadas en la reunión)</h3>
<table><tr><th>#</th><th>Tarea / entregable</th><th>Responsable</th><th>Estado</th></tr>
<tr><td>2</td><td>Implementar el PPD en la PWA según la maqueta v4 (calendario, formulario por actividad, fotos georreferenciadas, PDF).</td><td>Sergio Gajardo</td><td><span class="bd in">Por planificar</span></td></tr>
<tr><td>3</td><td>Implementar operación sin conexión: almacenamiento local, cola de sincronización y estado visible de pendiente.</td><td>Sergio Gajardo</td><td><span class="bd in">Por planificar</span></td></tr>
<tr><td>4</td><td>Cargar el maestro de 74 códigos de actividad y generar el PDF en el servidor con el estándar de GSP.</td><td>Sergio Gajardo</td><td><span class="bd in">Por planificar</span></td></tr>
<tr><td>5</td><td>Enrolar a Nicolás Gándara, Juan Pablo Pérez y Marcelo Lara en QA (depende del punto 1).</td><td>Sergio Gajardo</td><td><span class="bd wr">Bloqueado por punto 1</span></td></tr>
<tr><td>6</td><td>Resolver con Nicolás los puntos abiertos de la sección 2.6.</td><td>Sergio Gajardo / Nicolás Gándara</td><td><span class="bd wr">Pendiente</span></td></tr></table>
<h3>3.3 Arrastre de la reunión del 13-Nov</h3>
<ul><li>Correo de Cristian Aguilera: resuelto (<code>caguilera@terracon.cl</code>, según el correo de Lorena López del 19-Oct).</li><li>Datos de enrolamiento y prototipo/PDF de Nicolás: siguen pendientes, porque el correo rebotó.</li></ul>

<h2>4. Siguiente reunión e hito de gobernanza</h2>
<ul><li><b>Fecha:</b> por confirmar. Estaba tentativa una inducción el viernes 20-Nov.</li>
<li><b>Convocados:</b> Nicolás Gándara y Sergio Gajardo.</li>
<li><b>Foco:</b> definir los puntos abiertos, revisar protocolos y datos de enrolamiento, y planificar la implementación del PPD en la PWA.</li></ul>
${anexo}
</div>
<div class="ft"><span>Terracon Proyectos de Ingeniería SpA &bull; DA Mandante 31090486</span><span>Plataforma Lean Global &bull; Acta oficial de gobernanza</span></div>
</div></body></html>`;

async function main() {
  const local = path.join(__dirname, '../ENAP/gestion/reuniones/2026-11-17_Acta_Reunion_Validacion_Maqueta_PPD.html');
  fs.writeFileSync(local, html, 'utf8');
  const pubDir = path.join(__dirname, '../lg-terracon-main/public/ENAP/reuniones');
  fs.mkdirSync(pubDir, { recursive: true });
  fs.copyFileSync(local, path.join(pubDir, 'Acta-Reunion-20261117.html'));
  console.log('HTML local y copia public listos');

  const ssh = new NodeSSH();
  await ssh.connect({ host: 'servidor.leanglobal.cl', port: 1295, username: 'root', password: 'lgbl2025.' });
  const remote = '/var/www/html/lg-terracon-qa/ENAP/reuniones/Acta-Reunion-20261117.html';
  await ssh.putFile(local, remote);
  const pdfLocal = path.join(imgDir, 'PPD-Ejemplo-20261116.pdf');
  if (fs.existsSync(pdfLocal)) {
    fs.copyFileSync(pdfLocal, path.join(pubDir, 'PPD-Ejemplo-20261116.pdf'));
    await ssh.putFile(pdfLocal, '/var/www/html/lg-terracon-qa/ENAP/reuniones/PPD-Ejemplo-20261116.pdf');
    await ssh.execCommand('chmod 755 /var/www/html/lg-terracon-qa/ENAP/reuniones/PPD-Ejemplo-20261116.pdf');
  }
  await ssh.execCommand('chmod 755 ' + remote);
  const url = 'https://servidor.leanglobal.cl/lg-terracon-qa/ENAP/reuniones/Acta-Reunion-20261117.html';
  const r = await ssh.execCommand('curl -k -I "' + url + '"');
  console.log(r.stdout);
  ssh.dispose();
  console.log('URL: ' + url);
}
main().catch(e => { console.error(e); process.exit(1); });
