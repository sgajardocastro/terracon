const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, '../ENAP/gestion/diseno');
const parts = path.join(dir, '_v3_parts');
let h = fs.readFileSync(path.join(dir, 'PPD_Diseno_Propuesta_v3.html'), 'utf8');
const css = fs.readFileSync(path.join(parts, 'v4.css'), 'utf8');
const home = fs.readFileSync(path.join(parts, 'home.html'), 'utf8');
const js = fs.readFileSync(path.join(parts, 'v4.js'), 'utf8');

function rep(a, b, label) {
  if (!h.includes(a)) throw new Error('No encontrado: ' + label);
  h = h.replace(a, () => b);
}
rep('v3 (fotos georreferenciadas + PDF)', 'v4 (inicio, historial y estados)', 'title');
rep('Propuesta v3 - fotos georreferenciadas y PDF.', 'Propuesta v4 - inicio, historial y estados por día. Entra desde Mis partes.', 'sub');
rep('</style>', css + '</style>', 'css');
rep('const S={', 'let S={', 'let S');
rep('p.img=mkImg(seed,st[0],st[1]);S.photos.push(p);return p;', 'p.seed=seed;p.img=mkImg(seed,st[0],st[1]);S.photos.push(p);return p;', 'seed');
rep('<td class="lbl">Fecha de operación:</td><td class="val">${o.fechaDoc}</td>', '<td class="lbl">Fecha de operación:</td><td class="val">${o.fechaOp||o.fechaDoc}</td>', 'fechaOp');
rep('<div class="row"><div class="logo">TERRA<span>CON</span></div>', '<div class="row"><button class="back" onclick="goHome()">&#8592; Mis partes</button>', 'back');
rep('<h2>Parte de Producción Diaria</h2>', '<h2 id="pt_h">Parte de Producción Diaria</h2>', 'h2');
const s = h.indexOf('<small>ENAP Hualp');
if (s < 0) throw new Error('small');
const e = h.indexOf('</small>', s) + 8;
h = h.slice(0, s) + '<small id="pt_s"></small>' + h.slice(e);
rep('id="obs" rows="3"', 'id="obs" rows="3" oninput="S.obs=this.value"', 'obs');
rep('  <!-- selector de actividad -->', home + '\n  <!-- selector de actividad -->', 'home');
rep('<p style="margin-top:8px"><span class="tag">Mobile first</span>',
  '<div class="note"><b>Novedad v4: inicio y estados.</b> La app abre en Mis partes: hoy, el historial y el avance semanal. Un parte firmado queda sellado y solo se abre su PDF. Un parte atrasado sin firmar se puede completar y firmar. Prueba el día pendiente (ámbar) y los firmados (verde).</div>\n  <p style="margin-top:8px"><span class="tag">Mobile first</span>', 'notes');
const k = h.lastIndexOf('renderAll();\n</script>');
if (k < 0) throw new Error('script end');
h = h.slice(0, k) + js + '\nrenderAll();\ngoHome();\n</script>' + h.slice(k + 'renderAll();\n</script>'.length);
fs.writeFileSync(path.join(dir, 'PPD_Diseno_Propuesta_v4.html'), h, 'utf8');
const m = h.match(/<script>([\s\S]*)<\/script>/);
fs.writeFileSync(path.join(parts, '_check4.js'), m[1], 'utf8');
console.log('OK', h.length);
