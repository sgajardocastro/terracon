const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, '../ENAP/gestion/diseno');
const parts = path.join(dir, '_v3_parts');
let h = fs.readFileSync(path.join(dir, 'PPD_Diseno_Propuesta_v2.html'), 'utf8');
const css = fs.readFileSync(path.join(parts, 'v3.css'), 'utf8');
const pane = fs.readFileSync(path.join(parts, 'photos_pane.html'), 'utf8');
let js = fs.readFileSync(path.join(parts, 'v3.js'), 'utf8');

const logoPath = path.join(__dirname, '../lg-terracon-main/src/assets/logo.png');
let logo = '';
if (fs.existsSync(logoPath)) logo = 'data:image/png;base64,' + fs.readFileSync(logoPath).toString('base64');
js = js.replace('"__LOGO__"', JSON.stringify(logo));

function rep(a, b, label) {
  if (!h.includes(a)) throw new Error('No encontrado: ' + label);
  h = h.replace(a, () => b);
}
rep('v2 (matriz trabajador x actividad)', 'v3 (fotos georreferenciadas + PDF)', 'title');
rep('</style>', css + '</style>', 'css');
// pane de fotos
const s = h.indexOf('  <!-- FOTOS -->');
const e = h.indexOf('  <!-- FIRMA -->');
if (s < 0 || e < 0) throw new Error('pane fotos');
h = h.slice(0, s) + pane + '\n' + h.slice(e);
rep('<button data-p="4">Fotos</button>', '<button data-p="4">Fotos<span class="dot" id="d4" style="display:none"></span></button>', 'tab4');
rep('  return {errs,warns};', "  S.photos.forEach((p,i)=>{if(!p.c.trim())errs.push({k:'phc',t:`Foto ${i+1}: falta el comentario.`,go:4,i});});\n  return {errs,warns};", 'validate');
rep("set('d5',errs.length,0);", "set('d4',errs.filter(e=>e.go===4).length,0);set('d5',errs.length,0);", 'dots');
rep('renderDots();renderKpi();}', 'renderDots();renderKpi();renderPhotos();}', 'renderAll');
rep("b.disabled=errs.length>0||S.signed;", "b.disabled=!S.signed&&errs.length>0;b.textContent=S.signed?'Abrir PDF del parte':'Firmar y enviar parte';b.onclick=S.signed?openPdf:doSign;", 'signbtn');
// quitar doSign original
const ds = h.indexOf('function doSign(){S.signed=true');
if (ds < 0) throw new Error('doSign');
const de = h.indexOf('\n', ds);
h = h.slice(0, ds) + h.slice(de + 1);
// notas
rep('Propuesta v2 - matriz trabajador x actividad.', 'Propuesta v3 - fotos georreferenciadas y PDF.', 'sub');
rep('<p style="margin-top:8px"><span class="tag">Mobile first</span>',
  '<div class="note"><b>Novedad v3: fotos formales.</b> Cada foto lleva comentario obligatorio, fecha y hora con segundos, coordenadas GPS estampadas en la imagen, actividad asociada y un mapa de dónde se tomó. Prueba Tomar foto.</div>\n  <div class="note"><b>Novedad v3: PDF del parte.</b> En la pestaña Firma, ingresa un PIN de 4 dígitos y pulsa Firmar y enviar parte. Se abre el documento en otra pestaña con el formato corporativo (membrete, secciones numeradas, sello FES con huella SHA-256). Usa Descargar PDF para guardarlo.</div>\n  <p style="margin-top:8px"><span class="tag">Mobile first</span>', 'notes');
// script
rep('renderAll();\n</script>', js + '\nrenderAll();\n</script>', 'script');
const out = path.join(dir, 'PPD_Diseno_Propuesta_v3.html');
fs.writeFileSync(out, h, 'utf8');
// chequeo sintaxis del script
const m = h.match(/<script>([\s\S]*)<\/script>/);
fs.writeFileSync(path.join(parts, '_check.js'), m[1], 'utf8');
console.log('OK', out, h.length, 'logo', logo.length);
