const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');
const dir = path.join(__dirname, '../ENAP/gestion/diseno');
const outDir = path.join(__dirname, '../ENAP/gestion/reuniones/img');
const src = fs.readFileSync(path.join(dir, 'PPD_Diseno_Propuesta_v4.html'), 'utf8');
const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const act = `setTimeout(()=>{
  const sg=DAYS.find(d=>dayState(d)==='signed');const sn=sg.snap;
  const sa=sn.signedAt,fo=sn.fecha,sgp=sn.sigGps;
  const hash='9f2c4e1ab7d03c58e6b19a4d7f0c2e83a5b6d1c9e47f8a203b5c6d7e8f901a2b';
  const bak=S;S=sn;let html;
  try{html=buildPdf({folio:folioOf(fo),fechaDoc:fDate(sa),fechaOp:fDate(fo),fes:'FES-PPD-'+hash.slice(0,12).toUpperCase(),firmaFecha:fDate(sa)+' '+fTime(sa),sigLat:sgp.lat.toFixed(5),sigLon:sgp.lon.toFixed(5),sigAcc:sgp.acc,hash:hash,obs:'Sin novedades en la jornada.'});}finally{S=bak;}
  html=html.replace('</style>','.bar{display:none!important}body{background:#fff!important}</style>');
  document.open();document.write(html);document.close();
},300);`;
const i = src.lastIndexOf('</body>');
const tmp = path.join(dir, '_pdfprint.html');
fs.writeFileSync(tmp, src.slice(0, i) + '<script>' + act + '</script>' + src.slice(i), 'utf8');
const pdf = path.join(outDir, 'PPD-Ejemplo-20261116.pdf');
execFileSync(edge, ['--headless=new', '--disable-gpu', '--no-pdf-header-footer', '--user-data-dir=' + path.join(os.tmpdir(), 'edge_pdfprint'),
  '--virtual-time-budget=4000', '--print-to-pdf=' + pdf,
  'file:///' + tmp.replace(/\\/g, '/').replace(/ /g, '%20')], { timeout: 40000, stdio: 'ignore' });
try { fs.unlinkSync(tmp); } catch (e) {}
console.log(fs.existsSync(pdf) ? 'PDF ' + fs.statSync(pdf).size : 'NO PDF');
