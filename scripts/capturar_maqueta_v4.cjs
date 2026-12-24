const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');
const dir = path.join(__dirname, '../ENAP/gestion/diseno');
const outDir = path.join(__dirname, '../ENAP/gestion/reuniones/img');
fs.mkdirSync(outDir, { recursive: true });
const src = fs.readFileSync(path.join(dir, 'PPD_Diseno_Propuesta_v4.html'), 'utf8');
const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

const shots = [
  ['maqueta_01_inicio_hoy', 'NAV=0;goHome();'],
  ['maqueta_02_historial', 'NAV=1;goHome();'],
  ['maqueta_03_avance', 'NAV=2;goHome();'],
  ['maqueta_04_jornada', 'openDay(0);go(0);'],
  ['maqueta_05_actividades', 'openDay(0);S.open=1;renderActs();go(1);'],
  ['maqueta_06_matriz', 'openDay(0);go(2);'],
  ['maqueta_07_fotos', 'openDay(0);go(4);'],
  ['maqueta_08_firma', 'openDay(0);go(5);']
];
const css = '<style>.notes{display:none!important}html,body{padding:0!important;margin:0!important;background:#fff!important;overflow:hidden!important}.wrap{display:block!important;max-width:none!important;margin:0!important}.phone{position:static!important;margin:0!important;width:390px!important;height:820px!important}</style>';
const info = [];
for (const [name, act] of shots) {
  const i = src.lastIndexOf('</body>');
  const html = src.slice(0, i) + css + '<script>' + act + '</script>' + src.slice(i);
  const tmp = path.join(dir, '_shot.html');
  fs.writeFileSync(tmp, html, 'utf8');
  const png = path.join(outDir, name + '.png');
  try {
    execFileSync(edge, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--user-data-dir=' + path.join(os.tmpdir(), 'edge_shot'),
      '--window-size=390,820', '--virtual-time-budget=3000', '--screenshot=' + png,
      'file:///' + tmp.replace(/\\/g, '/').replace(/ /g, '%20')], { timeout: 40000, stdio: 'ignore' });
  } catch (e) { info.push(name + ' ERROR ' + e.message); continue; }
  info.push(name + ' ' + (fs.existsSync(png) ? fs.statSync(png).size : 'NO FILE'));
}
try { fs.unlinkSync(path.join(dir, '_shot.html')); } catch (e) {}
console.log(info.join('\n'));
