/* ================= v3: fotos georreferenciadas + PDF ================= */
const LOGO="__LOGO__";
const GEO={lat:-34.81500,lon:-71.06000};
const pad=n=>String(n).padStart(2,'0');
const fDate=d=>pad(d.getDate())+'-'+pad(d.getMonth()+1)+'-'+d.getFullYear();
const fTime=d=>pad(d.getHours())+':'+pad(d.getMinutes())+':'+pad(d.getSeconds());
S.photos=[];S.signedAt=null;S.sigGps=null;

function mkImg(seed,l1,l2){
  const c=document.createElement('canvas');c.width=640;c.height=480;const g=c.getContext('2d');
  let s=seed*9301+49297;const r=()=>{s=(s*9301+49297)%233280;return s/233280};
  const sky=g.createLinearGradient(0,0,0,260);sky.addColorStop(0,'#8fb8d6');sky.addColorStop(1,'#dbe8f0');g.fillStyle=sky;g.fillRect(0,0,640,480);
  g.fillStyle='#8a9a6b';g.beginPath();g.moveTo(0,300);for(let x=0;x<=640;x+=40)g.lineTo(x,190+r()*60);g.lineTo(640,300);g.fill();
  const gr=g.createLinearGradient(0,250,0,480);gr.addColorStop(0,'#94744f');gr.addColorStop(1,'#4d3a28');g.fillStyle=gr;g.fillRect(0,250,640,230);
  g.fillStyle='#2b2016';g.beginPath();g.moveTo(90,432);g.lineTo(230,290);g.lineTo(520,290);g.lineTo(640,432);g.fill();
  g.fillStyle='#1a1a1c';g.fillRect(150,360,420,26);g.fillStyle='#3d3d44';g.fillRect(150,360,420,8);
  g.fillStyle='#f28c28';for(let k=0;k<4;k++){const x=120+k*130+r()*30;g.fillRect(x,230,6,70);g.fillRect(x-8,226,22,8);}
  g.fillStyle='#e9eef2';g.beginPath();g.arc(520+r()*40,120,26,0,7);g.fill();
  g.fillStyle='rgba(8,20,32,.72)';g.fillRect(0,420,640,60);
  g.fillStyle='#fff';g.font='bold 22px Consolas,monospace';g.fillText(l1,14,446);
  g.font='18px Consolas,monospace';g.fillText(l2,14,470);
  return c.toDataURL('image/jpeg',.72);
}
function stampOf(p){return [fDate(p.t)+'  '+fTime(p.t)+'  TERRACON PPD',p.lat.toFixed(5)+' , '+p.lon.toFixed(5)+'  ±'+p.acc+' m'];}
function addPhoto(t,dLa,dLo,acc,act,c,seed){
  const p={t,lat:GEO.lat+dLa,lon:GEO.lon+dLo,acc,act:act||'',c:c||''};
  const st=stampOf(p);p.img=mkImg(seed,st[0],st[1]);S.photos.push(p);return p;
}
(function seed(){
  const d=new Date();const T=(h,m,s)=>{const x=new Date(d);x.setHours(h,m,s,0);return x;};
  addPhoto(T(10,12,7),0.00012,0.00020,5,'CCFF001','Zanja abierta en el tramo, ancho y profundidad conforme a plano. Pertigas de seguridad instaladas.',3);
  addPhoto(T(13,40,52),0.00041,0.00058,6,'CCFF003','Oleoducto grateado, superficie lista para aplicar primer.',7);
  addPhoto(T(16,5,33),0.00085,0.00131,8,'','Acopio de pertigas y chocos 4x4 en zona de faena.',11);
})();
function capture(kind){
  const t=new Date();
  const p=addPhoto(t,(Math.random()-.3)*0.0012,(Math.random()-.2)*0.0016,3+Math.floor(Math.random()*7),'','',Math.floor(Math.random()*90)+20);
  save();renderPhotos();renderDots();renderSign();
  toast(kind==='cam'?'Foto tomada y georreferenciada. Escribe el comentario.':'Foto agregada desde la galería (hora y GPS tomados de la imagen).');
  setTimeout(()=>{const i=S.photos.length-1;const e=$('pc'+i);if(e){e.scrollIntoView({block:'start'});const ta=$('pcm'+i);if(ta)ta.focus({preventScroll:true});}},40);
}
function delPhoto(i){if(!confirm('¿Eliminar la foto '+(i+1)+'?'))return;S.photos.splice(i,1);save();renderPhotos();renderDots();renderSign();}
function phC(i,v){S.photos[i].c=v;const e=$('pc'+i);if(e)e.classList.toggle('bad',!v.trim());renderDots();renderSign();save();}
function phA(i,v){S.photos[i].act=v;save();}
function actLabel(code){const m=M[code];return m?code+' - '+m.a:'Sin actividad asociada';}
function mapSvg(W,H){
  const ps=S.photos;if(!ps.length)return '<div class="fx">Sin fotos.</div>';
  const la=ps.map(p=>p.lat),lo=ps.map(p=>p.lon);
  const mnLa=Math.min(...la),mxLa=Math.max(...la),mnLo=Math.min(...lo),mxLo=Math.max(...lo);
  const dLa=Math.max(mxLa-mnLa,0.0008),dLo=Math.max(mxLo-mnLo,0.0008);
  const cLa=(mnLa+mxLa)/2,cLo=(mnLo+mxLo)/2,sc=Math.min((W-90)/dLo,(H-80)/dLa);
  const X=v=>W/2+(v-cLo)*sc,Y=v=>H/2-(v-cLa)*sc;
  let grid='';for(let x=0;x<=W;x+=40)grid+='<line x1="'+x+'" y1="0" x2="'+x+'" y2="'+H+'" stroke="#d9e3d9" stroke-width="1"/>';
  for(let y=0;y<=H;y+=40)grid+='<line x1="0" y1="'+y+'" x2="'+W+'" y2="'+y+'" stroke="#d9e3d9" stroke-width="1"/>';
  const srt=[...ps].sort((a,b)=>a.t-b.t);
  const path=srt.map((p,k)=>(k?'L':'M')+X(p.lon).toFixed(1)+','+Y(p.lat).toFixed(1)).join(' ');
  const pins=ps.map((p,i)=>'<g><circle cx="'+X(p.lon).toFixed(1)+'" cy="'+Y(p.lat).toFixed(1)+'" r="13" fill="#f28c28" stroke="#fff" stroke-width="2.5"/><text x="'+X(p.lon).toFixed(1)+'" y="'+(Y(p.lat)+4.5).toFixed(1)+'" text-anchor="middle" font-size="13" font-weight="700" fill="#fff" font-family="Arial">'+(i+1)+'</text><text x="'+X(p.lon).toFixed(1)+'" y="'+(Y(p.lat)+30).toFixed(1)+'" text-anchor="middle" font-size="10.5" fill="#1b3f63" font-family="Consolas,monospace" font-weight="700">'+fTime(p.t)+'</text></g>').join('');
  return '<svg viewBox="0 0 '+W+' '+H+'" width="100%" style="display:block;background:#eef3ee;border-radius:10px;border:1px solid #cbd5e1"><rect width="'+W+'" height="'+H+'" fill="#eef3ee"/>'+grid+'<path d="'+path+'" fill="none" stroke="#1b3f63" stroke-width="3" stroke-dasharray="7 6" opacity=".7"/>'+pins+'<g font-family="Arial" font-weight="700"><circle cx="'+(W-26)+'" cy="26" r="14" fill="#fff" stroke="#1b3f63"/><text x="'+(W-26)+'" y="31" text-anchor="middle" font-size="13" fill="#1b3f63">N</text></g><text x="10" y="'+(H-10)+'" font-size="10" fill="#5d6b79" font-family="Arial">Lat '+cLa.toFixed(4)+'  Lon '+cLo.toFixed(4)+' (centro)</text></svg>';
}
function renderPhotos(){
  const miss=S.photos.filter(p=>!p.c.trim()).length;
  $('ph_alert').innerHTML=miss?'<div class="alert b"><span>'+miss+' foto'+(miss>1?'s':'')+' sin comentario. No se puede firmar hasta completarlo.</span></div>':'';
  $('ph_n').textContent=S.photos.length+' foto'+(S.photos.length===1?'':'s');
  const codes=[...new Set(S.acts.map(a=>a.code).filter(Boolean))];
  $('ph_list').innerHTML=S.photos.length?S.photos.map((p,i)=>{
    const opts='<option value="">Sin actividad asociada</option>'+codes.map(c=>'<option value="'+c+'"'+(p.act===c?' selected':'')+'>'+esc(actLabel(c))+'</option>').join('');
    return '<div class="pcard'+(p.c.trim()?'':' bad')+'" id="pc'+i+'"><img src="'+p.img+'" alt="Foto '+(i+1)+'"><div class="pb">'
    +'<div class="phh"><span>Foto '+(i+1)+'</span><button class="link" onclick="delPhoto('+i+')">Eliminar</button></div>'
    +'<div class="pmeta"><div>Fecha<b>'+fDate(p.t)+'</b></div><div>Hora (h:m:s)<b>'+fTime(p.t)+'</b></div><div>Latitud<b>'+p.lat.toFixed(5)+'</b></div><div>Longitud<b>'+p.lon.toFixed(5)+'</b></div></div>'
    +'<label>Actividad asociada (opcional)</label><select onchange="phA('+i+',this.value)">'+opts+'</select>'
    +'<label style="margin-top:8px">Comentario de la foto (obligatorio)</label><textarea id="pcm'+i+'" oninput="phC('+i+',this.value)" placeholder="Qué se ve en la foto y dónde">'+esc(p.c)+'</textarea>'
    +'</div></div>';}).join(''):'<div class="fx" style="padding-bottom:10px">Aún no hay fotos. Usa Tomar foto.</div>';
  $('ph_map').innerHTML=mapSvg(360,230);
}

/* ---------- PDF ---------- */
async function sha256(txt){
  try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(txt));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');}
  catch(e){let o='';for(let k=0;o.length<64;k++){let h=2166136261+k;for(const ch of txt){h^=ch.charCodeAt(0);h=Math.imul(h,16777619);}o+=(h>>>0).toString(16).padStart(8,'0');}return o.slice(0,64);}
}
function buildPdf(o){
  const P=pres();const tot=S.acts.reduce((t,a)=>t+actTot(a),0);
  const css=`
  @page{size:A4 portrait;margin:8mm 10mm 10mm 10mm}
  *{box-sizing:border-box;margin:0;padding:0;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif}
  body{background:#5b6672;color:#1e293b;font-size:11px;line-height:1.35}
  .bar{position:sticky;top:0;z-index:10;background:#0f2a43;color:#fff;padding:10px 18px;display:flex;gap:12px;align-items:center;justify-content:space-between;font-size:13px}
  .bar button{border:0;border-radius:8px;padding:9px 16px;font-weight:700;font-size:13px;cursor:pointer;background:#f28c28;color:#fff}
  .bar button.s{background:rgba(255,255,255,.16)}
  .paper{width:210mm;margin:16px auto;background:#fff;padding:10mm;box-shadow:0 8px 30px rgba(0,0,0,.35)}
  .header-table{width:100%;border-collapse:collapse;margin-bottom:8px;border-bottom:2px solid #0f2a43}
  .header-table td{padding-bottom:6px;vertical-align:middle}
  .logo-img{max-width:140px;max-height:52px;object-fit:contain}
  .company-name{font-size:14px;font-weight:800;color:#0f2a43;letter-spacing:.5px;text-transform:uppercase}
  .company-sub{font-size:9px;color:#475569;margin-top:1px}
  .badge-doc{display:inline-block;background:#0f2a43;color:#f8fafc;font-size:10px;font-weight:700;padding:4px 8px;border-radius:4px;text-transform:uppercase;letter-spacing:.5px;margin-bottom:3px}
  .folio{font-family:"Courier New",monospace;font-size:12.5px;font-weight:800;color:#d9730d}
  .sh{background:#f1f5f9;border-left:3px solid #f28c28;padding:4px 8px;font-size:10.5px;font-weight:800;text-transform:uppercase;color:#0f2a43;letter-spacing:.5px;margin-top:9px;margin-bottom:4px}
  table.g{width:100%;border-collapse:collapse;margin-bottom:6px}
  table.g td,table.g th{padding:4px 6px;border:1px solid #cbd5e1;font-size:10px;vertical-align:middle}
  .lbl{background:#f8fafc;font-weight:700;color:#475569;width:20%;text-transform:uppercase;font-size:9px}
  .val{width:30%;color:#0f172a;font-weight:600}
  table.g thead th{background:#0f2a43;color:#f8fafc;font-size:9px;font-weight:700;text-transform:uppercase;text-align:center}
  table.g td.c{text-align:center}table.g td.n{text-align:center;font-weight:800;color:#0f2a43}
  table.g tfoot td{background:#f1f5f9;font-weight:800;text-align:center}
  .cd{font-family:"Courier New",monospace;font-weight:800;color:#b45309}
  .z{color:#b0bac4}.hi{background:#fde4e4;color:#a92f2f;font-weight:800}.lo{background:#fff0c9;color:#7a5600;font-weight:800}.ok{background:#e0f5ec;color:#157a4c;font-weight:800}
  .two{display:flex;gap:8px}.two>div{flex:1}
  .phg{display:flex;flex-wrap:wrap;gap:3mm}
  .phb{width:calc(50% - 1.5mm);border:1px solid #cbd5e1;border-radius:4px;overflow:hidden;break-inside:avoid;page-break-inside:avoid}
  .phb img{width:100%;display:block}
  .phc{padding:5px 7px;font-size:9px;color:#334155;line-height:1.35}
  .phc b{color:#0f2a43}.mono{font-family:"Courier New",monospace}
  .sig{width:100%;border-collapse:collapse;margin-top:10px;break-inside:avoid;page-break-inside:avoid}
  .sig td{border:1px solid #cbd5e1;padding:8px;vertical-align:top;width:50%}
  .sh2{font-size:9px;font-weight:800;text-transform:uppercase;color:#166534;display:flex;justify-content:space-between;margin-bottom:6px}
  .seal{background:#f0fdf4;border:1px dashed #86efac;border-radius:6px;padding:7px;text-align:center;margin-bottom:6px}
  .seal .t{font-size:11px;font-weight:800;color:#166534;text-transform:uppercase}
  .seal .c{font-family:"Courier New",monospace;font-size:9.5px;font-weight:700;color:#0f172a;margin-top:2px}
  .seal .l{font-size:8px;color:#15803d;margin-top:2px}
  .sd{font-size:9px;color:#334155;line-height:1.4}
  .hash{font-family:"Courier New",monospace;font-size:7.5px;word-break:break-all;color:#475569;margin-top:3px}
  .foot{margin-top:12px;padding-top:6px;border-top:1px solid #cbd5e1;text-align:center;font-size:8px;color:#64748b;line-height:1.4}
  @media print{body{background:#fff}.bar{display:none}.paper{width:auto;margin:0;padding:0;box-shadow:none}.paper+.paper{page-break-before:always}}`;
  const head=(sub)=>`<table class="header-table"><tr>
    <td style="width:150px">${LOGO?'<img class="logo-img" src="'+LOGO+'">':'<div style="font-weight:900;font-size:18px;color:#0f2a43">TERRA<span style="color:#f28c28">CON</span></div>'}</td>
    <td style="padding-left:10px"><div class="company-name">Terracon Proyectos de Ingeniería SpA</div>
      <div class="company-sub">Servicio de Mantenimiento Mayor del Oleoducto Hualpén - San Fernando</div>
      <div class="company-sub">ENAP Refinerías S.A. - Dirección de Almacenamiento y Oleoductos - DA Mandante 31090486</div></td>
    <td style="width:215px;text-align:right"><div class="badge-doc">Parte de Producción Diaria</div>
      <div class="folio">FOLIO: ${o.folio}</div>
      <div style="font-size:9px;color:#475569;margin-top:2px">Fecha emisión: <strong>${o.fechaDoc}</strong>${sub?' - '+sub:''}</div></td></tr></table>`;
  const actRows=S.acts.map((a,i)=>{const m=M[a.code]||{};return `<tr><td class="n">${i+1}</td><td class="cd">${esc(a.code||'---')}</td><td>${esc(m.a||'Sin código')}<div style="font-size:8.5px;color:#64748b">${esc(m.p||'')}</div></td><td class="c">${actN(a)}</td><td class="c"><b>${fmt(actTot(a))}</b></td><td class="c">${a.av?esc(a.av):'<span class="z">-</span>'}</td></tr>`;}).join('');
  const mxHead=S.acts.map((a,i)=>`<th>${i+1}<div style="font-size:7.5px;font-weight:600">${esc(a.code||'---')}</div></th>`).join('');
  const mxRows=P.map(w=>{const t=personTot(w.id);const cls=t>S.jornada?'hi':(t<S.jornada?'lo':'ok');
    return `<tr><td><b>${esc(w.n)}</b><div style="font-size:8.5px;color:#64748b">${esc(w.c)}</div></td>${S.acts.map(a=>{const v=a.hh[w.id];return `<td class="c ${v?'':'z'}">${v?fmt(v):'-'}</td>`;}).join('')}<td class="c ${cls}">${fmt(t)}</td></tr>`;}).join('');
  const mxFoot=`<tr><td style="text-align:left">TOTAL HH</td>${S.acts.map(a=>`<td>${fmt(actTot(a))}</td>`).join('')}<td>${fmt(tot)}</td></tr>`;
  const list=(obj)=>Object.keys(obj).length?Object.keys(obj).map((k,i)=>`<tr><td class="n">${i+1}</td><td>${esc(k)}</td><td class="c"><b>${obj[k]}</b></td></tr>`).join(''):'<tr><td colspan="3" class="c z">Sin registros</td></tr>';
  const photos=S.photos.map((p,i)=>`<div class="phb"><img src="${p.img}"><div class="phc"><b>Foto ${i+1}</b> &middot; <span class="mono">${fDate(p.t)} ${fTime(p.t)}</span><br>GPS: <span class="mono">${p.lat.toFixed(5)}, ${p.lon.toFixed(5)}</span> (±${p.acc} m)<br>Actividad: ${esc(actLabel(p.act))}<br><i>${esc(p.c)}</i></div></div>`).join('');
  return `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><title>${o.folio} - Parte de Producción Diaria</title><style>${css}</style></head><body>
  <div class="bar"><span>Vista del PDF generado: <b>${o.folio}</b> &mdash; en producción se genera en el servidor</span><span><button class="s" onclick="window.close()">Cerrar</button> <button onclick="window.print()">Descargar PDF</button></span></div>

  <div class="paper">${head('')}
    <div class="sh">1. Antecedentes del servicio y la jornada</div>
    <table class="g">
      <tr><td class="lbl">Mandante:</td><td class="val"><b>ENAP Refinerías S.A.</b></td><td class="lbl">DA Mandante:</td><td class="val cd">31090486</td></tr>
      <tr><td class="lbl">Faena:</td><td class="val">Santa Margarita (C-215G / C-215H)</td><td class="lbl">Fecha de operación:</td><td class="val">${o.fechaDoc}</td></tr>
      <tr><td class="lbl">Supervisor de terreno:</td><td class="val">Juan Pablo Pérez</td><td class="lbl">Jornada de referencia:</td><td class="val">${fmt(S.jornada)} HH por persona</td></tr>
      <tr><td class="lbl">Personal presente:</td><td class="val">${P.length} personas</td><td class="lbl">HH totales / actividades:</td><td class="val">${fmt(tot)} HH / ${S.acts.length}</td></tr>
    </table>

    <div class="sh">2. Actividades ejecutadas en la jornada</div>
    <table class="g"><thead><tr><th style="width:6%">N°</th><th style="width:13%">Código</th><th>Actividad operativa</th><th style="width:9%">Personas</th><th style="width:9%">HH</th><th style="width:11%">Avance del día</th></tr></thead><tbody>${actRows}</tbody></table>

    <div class="sh">3. Distribución de horas hombre (HH) por trabajador y actividad</div>
    <table class="g"><thead><tr><th style="text-align:left">Trabajador / cargo</th>${mxHead}<th>Total HH</th></tr></thead><tbody>${mxRows}</tbody><tfoot>${mxFoot}</tfoot></table>

    <div class="sh">4. Equipos, herramientas y materiales del día</div>
    <div class="two">
      <div><table class="g"><thead><tr><th style="width:12%">N°</th><th>Equipos, herramientas y fletes</th><th style="width:16%">Cant.</th></tr></thead><tbody>${list(S.eq)}</tbody></table></div>
      <div><table class="g"><thead><tr><th style="width:12%">N°</th><th>Materiales e insumos</th><th style="width:16%">Cant.</th></tr></thead><tbody>${list(S.ma)}</tbody></table></div>
    </div>
    <div class="sh">5. Observaciones de proceso</div>
    <table class="g"><tr><td style="min-height:28px;height:34px">${o.obs?esc(o.obs):'<span class="z">Sin observaciones</span>'}</td></tr></table>
  </div>

  <div class="paper">${head('Registro fotográfico')}
    <div class="sh">6. Registro fotográfico georreferenciado (${S.photos.length} fotos)</div>
    <div class="phg">${photos||'<div class="z">Sin fotos</div>'}</div>
    <div class="sh">7. Ubicación de las fotografías</div>
    <div style="border:1px solid #cbd5e1;border-radius:4px;padding:6px">${mapSvg(680,300)}
      <div style="font-size:8px;color:#64748b;margin-top:3px">Mapa esquemático construido con las coordenadas GPS de cada fotografía. Los números corresponden al N° de foto; la hora indica h:m:s de captura.</div></div>

    <div class="sh">8. Firma de cierre de jornada</div>
    <table class="sig"><tr>
      <td><div class="sh2"><span>Certificación digital Supervisor de Terreno</span><span>Cierre de jornada</span></div>
        <div class="seal"><div class="t">Firma electrónica simple (FES)</div><div class="c">${o.fes}</div><div class="l">Validado con clave secreta PIN y trazabilidad criptográfica SHA-256</div></div>
        <div class="sd"><b>Supervisor:</b> Juan Pablo Pérez<br><b>Cargo:</b> Supervisor de Terreno - Terracon<br><b>Fecha y hora de firma:</b> <span class="mono">${o.firmaFecha}</span><br><b>GPS de firma:</b> <span class="mono">${o.sigLat}, ${o.sigLon}</span> (±${o.sigAcc} m)<br><span style="font-size:8px;color:#166534">Certificado conforme a Ley N° 19.799 sobre documentos electrónicos</span></div></td>
      <td><div class="sh2" style="color:#475569"><span>Trazabilidad del documento</span><span>SHA-256</span></div>
        <div class="sd">Huella digital del contenido del parte (actividades, dotación, equipos, fotografías y comentarios):</div>
        <div class="hash">${o.hash}</div>
        <div class="sd" style="margin-top:8px">Cualquier modificación posterior al contenido invalida la huella. El parte no requiere firma de la cuadrilla (acuerdo de coordinación 13-11-2026).</div></td>
    </tr></table>
    <div class="foot">Documento oficial generado y archivado en el dossier operacional del contrato ENAP en la plataforma LeanGlobal - Terracon.<br>Verificación de validez: <b>https://servidor.leanglobal.cl/lg-terracon-qa/validador-doc</b> (dirección de ejemplo en la maqueta)</div>
  </div>
  </body></html>`;
}
async function openPdf(){
  const w=window.open('','_blank');
  if(!w){toast('El navegador bloqueó la ventana. Permite ventanas emergentes para ver el PDF.');return;}
  w.document.write('<title>Generando PDF...</title><body style="font-family:Arial;padding:40px;color:#0f2a43"><h2>Generando PDF del parte...</h2>');
  const sa=S.signedAt||new Date();const sg=S.sigGps||{lat:GEO.lat,lon:GEO.lon,acc:7};
  const obs=($('obs')||{}).value||'';
  const payload=JSON.stringify({j:S.jornada,w:pres().map(x=>[x.id,x.n,x.c]),a:S.acts,eq:S.eq,ma:S.ma,ph:S.photos.map(p=>[p.t,p.lat,p.lon,p.acc,p.act,p.c]),obs,sa});
  const hash=await sha256(payload);
  const ymd=sa.getFullYear()+pad(sa.getMonth()+1)+pad(sa.getDate());
  const html=buildPdf({folio:'PPD-ENAP-SM-'+ymd+'-001',fechaDoc:fDate(sa),fes:'FES-PPD-'+hash.slice(0,12).toUpperCase(),firmaFecha:fDate(sa)+' '+fTime(sa),sigLat:sg.lat.toFixed(5),sigLon:sg.lon.toFixed(5),sigAcc:sg.acc,hash:hash,obs:obs});
  w.document.open();w.document.write(html);w.document.close();
}
function doSign(){
  const pins=[...document.querySelectorAll('.pin input')].map(i=>i.value);
  if(pins.some(v=>v===''))return toast('Ingresa tu PIN de 4 dígitos (en la maqueta sirve cualquiera)');
  S.signedAt=new Date();S.sigGps={lat:GEO.lat+0.0002,lon:GEO.lon+0.0003,acc:7};S.signed=true;save();renderSign();
  toast(S.online?'Parte firmado y enviado. Abriendo el PDF...':'Sin señal: firmado, se enviará al recuperar conexión. Abriendo el PDF...');
  openPdf();
}
