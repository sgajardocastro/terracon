const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');
const dir = path.join(__dirname, '../ENAP/gestion/diseno');
const outDir = path.join(__dirname, '../ENAP/gestion/reuniones/img');
fs.mkdirSync(outDir, { recursive: true });
const src = fs.readFileSync(path.join(dir, 'PPD_Diseno_Propuesta_v4.html'), 'utf8');
const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

const pages = [['pdf_01_hoja1', 1], ['pdf_02_hoja2', 2]];
for (const [name, n] of pages) {
  const hide = n === 1 ? '.paper+.paper{display:none!important}' : '.bar+.paper{display:none!important}';
  const act = `setTimeout(()=>{
    const sg=DAYS.find(d=>dayState(d)==='signed');const sn=sg.snap;
    const sa=sn.signedAt,fo=sn.fecha,sgp=sn.sigGps;
    const hash='9f2c4e1ab7d03c58e6b19a4d7f0c2e83a5b6d1c9e47f8a203b5c6d7e8f901a2b';
    const bak=S;S=sn;let html;
    try{html=buildPdf({folio:folioOf(fo),fechaDoc:fDate(sa),fechaOp:fDate(fo),fes:'FES-PPD-'+hash.slice(0,12).toUpperCase(),firmaFecha:fDate(sa)+' '+fTime(sa),sigLat:sgp.lat.toFixed(5),sigLon:sgp.lon.toFixed(5),sigAcc:sgp.acc,hash:hash,obs:'Sin novedades en la jornada.'});}finally{S=bak;}
    html=html.replace('</style>','.bar{display:none!important}body{background:#fff!important}.paper{margin:0 auto!important;box-shadow:none!important}${hide}</style>');
    document.open();document.write(html);document.close();
  },300);`;
  const i = src.lastIndexOf('</body>');
  const tmp = path.join(dir, '_shotpdf.html');
  fs.writeFileSync(tmp, src.slice(0, i) + '<script>' + act + '</script>' + src.slice(i), 'utf8');
  const png = path.join(outDir, name + '.png');
  try {
    execFileSync(edge, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--user-data-dir=' + path.join(os.tmpdir(), 'edge_shotpdf'),
      '--window-size=800,1130', '--virtual-time-budget=4000', '--screenshot=' + png,
      'file:///' + tmp.replace(/\\/g, '/').replace(/ /g, '%20')], { timeout: 40000, stdio: 'ignore' });
  } catch (e) { console.log(name, 'ERROR', e.message); }
  console.log(name, fs.existsSync(png) ? fs.statSync(png).size : 'NO FILE');
}
try { fs.unlinkSync(path.join(dir, '_shotpdf.html')); } catch (e) {}
