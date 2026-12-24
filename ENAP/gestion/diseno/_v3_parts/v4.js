/* ================= v4: inicio, historial y estados por día ================= */
S.fecha=new Date();S.obs='';
const WD=['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];
const MO=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const dLong=d=>WD[d.getDay()]+' '+d.getDate()+' de '+MO[d.getMonth()];
const dShort=d=>WD[d.getDay()].slice(0,3)+' '+pad(d.getDate())+'-'+MO[d.getMonth()].slice(0,3);
const ymdOf=d=>d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate());
const folioOf=d=>'PPD-ENAP-SM-'+ymdOf(d)+'-001';
let DAYS=[],CUR=-1,NAV=0;

function newPhoto(t,dLa,dLo,acc,act,c,seed){
  const p={t,lat:GEO.lat+dLa,lon:GEO.lon+dLo,acc,act:act||'',c:c||'',seed};
  const st=stampOf(p);p.img=mkImg(seed,st[0],st[1]);return p;
}
function mkSnap(d,v,signed){
  const T=(h,m,s)=>{const x=new Date(d);x.setHours(h,m,s,0);return x;};
  const VAR=[
    [{code:'AAPP001',av:'',hh:{1:8}},{code:'CCFF001',av:'18',hh:{2:8,4:8,8:8}},{code:'CCFF002',av:'',hh:{3:8,5:8,6:8,7:8}}],
    [{code:'AAPP001',av:'',hh:{1:8,2:8}},{code:'CCFF003',av:'24',hh:{3:8,4:8,5:8,6:8}},{code:'RRFF001',av:'',hh:{7:8,8:8}}],
    [{code:'AAPP001',av:'',hh:{1:8,2:8}},{code:'CCFF001',av:'14',hh:{3:8,4:8,5:8}},{code:'RRFF002',av:'30',hh:{6:8,7:8,8:8}}]
  ];
  const acts=JSON.parse(JSON.stringify(VAR[v%3]));
  if(!signed){ /* parte atrasado: deja horas sin asignar para mostrar los avisos */
    delete acts[2].hh[8];
  }
  const photos=[
    newPhoto(T(9,48,12),0.0002+v*0.0001,0.0003,5,acts[1].code,'Avance de la actividad principal del día, vista general del frente.',20+v),
    newPhoto(T(14,22,40),0.0006,0.0009+v*0.0001,7,acts[2].code,'Trabajos de la segunda cuadrilla, sector contiguo.',31+v)
  ];
  const sn={jornada:8,maxAct:10,signed:!!signed,online:true,fecha:new Date(d),obs:'',open:0,
    workers:S.workers.map(w=>({...w})),acts,eq:{"Excavadora":1,"Camioneta":2},ma:{"Pertigas":4,"Chocos 4x4":6},photos,
    signedAt:signed?T(18,10+v*7,20+v):null,sigGps:signed?{lat:GEO.lat+0.0002,lon:GEO.lon+0.0003,acc:6}:null};
  return sn;
}
(function build(){
  const today=new Date();
  DAYS.push({d:today,state:'today',snap:S});
  let pendingDone=false;
  for(let k=1;k<=9;k++){
    const d=new Date(today);d.setDate(d.getDate()-k);
    const dow=d.getDay();
    if(dow===0||dow===6){DAYS.push({d,state:'none',snap:null});continue;}
    if(!pendingDone){pendingDone=true;DAYS.push({d,state:'pending',snap:mkSnap(d,k,false)});}
    else DAYS.push({d,state:'signed',snap:mkSnap(d,k,true)});
  }
})();
const dayState=day=>day.snap&&day.snap.signed?'signed':day.state;
function withS(sn,f){const b=S;S=sn;try{return f();}finally{S=b;}}
function stats(sn){
  const on=new Set(sn.workers.filter(w=>w.on).map(w=>w.id));let hh=0;
  sn.acts.forEach(a=>Object.keys(a.hh).forEach(id=>{if(on.has(+id))hh+=a.hh[id];}));
  return {pers:on.size,hh,acts:sn.acts.length,ph:sn.photos.length,av:sn.acts.reduce((t,a)=>t+(parseFloat(a.av)||0),0)};
}
function chipOf(st){return st==='signed'?'<span class="chip c-ok">Firmado</span>':st==='pending'?'<span class="chip c-w">Falta firmar</span>':st==='today'?'<span class="chip c-n">En curso</span>':'<span class="chip" style="background:#eceff3;color:#6b7785">Sin parte</span>';}

function setTop(){
  const day=DAYS[CUR],st=dayState(day),d=S.fecha;
  $('pt_h').textContent=st==='pending'?'Parte atrasado':'Parte de hoy';
  $('pt_s').innerHTML='Faena Santa Margarita &middot; '+dLong(d)+' '+d.getFullYear()+(st==='pending'?' &middot; <b style="color:#ffd9a8">falta firmar</b>':'');
}
function openDay(i){
  const day=DAYS[i];if(!day||day.state==='none')return;
  if(dayState(day)==='signed'){openPdf(day);return;}
  S=day.snap;CUR=i;$('obs').value=S.obs||'';
  $('scr').classList.remove('inhome');
  document.querySelectorAll('.pin input').forEach(x=>x.value='');
  setTop();go(0);renderAll();save();
}
function goHome(){CUR=-1;closeSheet();$('scr').classList.add('inhome');renderHome();}
function navTo(n){NAV=n;renderHome();}

function renderHome(){
  [0,1,2].forEach(k=>$('nv'+k).classList.toggle('on',k===NAV));
  const hb=$('hbody');let h='';
  const pend=DAYS.map((d,i)=>({d,i})).filter(x=>dayState(x.d)==='pending');
  const todayDay=DAYS[0];
  if(NAV===0){
    h+='<div style="margin:2px 2px 10px"><div style="font-size:11.5px;color:var(--mut);font-weight:700;text-transform:uppercase;letter-spacing:.4px">Hoy</div><div style="font-size:20px;font-weight:800;color:var(--navy)">'+dLong(todayDay.d)+'</div></div>';
    h+='<div class="strip">'+DAYS.slice(0,7).reverse().map(x=>{const i=DAYS.indexOf(x),st=dayState(x);const c=st==='signed'?'sg':st==='pending'?'pd':st==='today'?'td':'nn';return '<button class="'+c+'" onclick="openDay('+i+')">'+WD[x.d.getDay()].slice(0,1)+'<b>'+x.d.getDate()+'</b></button>';}).join('')+'</div>';
    if(pend.length)h+=pend.map(p=>'<div class="alert w"><span><b>Aviso de las 10:00 (no bloquea):</b> el parte del '+dLong(p.d.d)+' sigue sin firmar.</span></div>').join('');
    const tst=dayState(todayDay),ts=stats(todayDay.snap),vv=withS(todayDay.snap,validate);
    h+='<div class="card"><h3>Parte de hoy '+chipOf(tst)+'</h3>'
      +'<div class="kpi" style="margin-bottom:10px"><div><b>'+ts.pers+'</b><small>Personas</small></div><div><b>'+fmt(ts.hh)+'</b><small>HH</small></div><div><b>'+ts.acts+'</b><small>Actividades</small></div></div>'
      +'<div class="fx" style="margin:0 0 10px">'+ts.ph+' fotos &middot; '+(vv.errs.length?'<b style="color:var(--bad)">'+vv.errs.length+' por corregir</b>':'sin errores')+(vv.warns.length?' &middot; <b style="color:var(--warn)">'+vv.warns.length+' avisos</b>':'')+'</div>'
      +(tst==='signed'?'<button class="btn sec" onclick="openPdf(DAYS[0])">Ver PDF del parte</button>':'<button class="btn" onclick="openDay(0)">Continuar parte de hoy</button>')+'</div>';
    pend.forEach(p=>{const ps=stats(p.d.snap);h+='<div class="card" style="border:2px solid #f1d98a"><h3>'+dShort(p.d.d)+' '+chipOf('pending')+'</h3><div class="fx" style="margin:0 0 10px">Parte atrasado: '+ps.pers+' personas &middot; '+fmt(ps.hh)+' HH &middot; '+ps.ph+' fotos. Complétalo y fírmalo.</div><button class="btn" onclick="openDay('+p.i+')">Completar y firmar</button></div>';});
    const sg=DAYS.filter(x=>dayState(x)==='signed').slice(0,2);
    if(sg.length)h+='<div class="card"><h3>Últimos firmados</h3>'+sg.map(x=>'<div class="it"><span>'+dShort(x.d)+'<small style="display:block;color:var(--mut);font-weight:600;font-size:11px">'+folioOf(x.d)+'</small></span><button class="pdf" onclick="openPdf(DAYS['+DAYS.indexOf(x)+'])" style="border:1px solid #b9c7d6;background:#fff;border-radius:10px;padding:8px 12px;font-weight:800;font-size:12px;color:var(--navy2);cursor:pointer;min-height:40px">PDF</button></div>').join('')+'</div>';
  }
  if(NAV===1){
    h+='<div class="fx" style="margin:0 2px 10px">Los partes firmados quedan sellados: solo se abre su PDF. Los pendientes se pueden completar y firmar.</div>';
    h+=DAYS.map((x,i)=>{const st=dayState(x);let sub='',act='';
      if(st==='signed'){const s=stats(x.snap);sub='Firmado '+fTime(x.snap.signedAt).slice(0,5)+' &middot; '+fmt(s.hh)+' HH &middot; '+folioOf(x.d);act='<button class="pdf" onclick="event.stopPropagation();openDay('+i+')">PDF</button>';}
      else if(st==='pending'){const s=stats(x.snap);sub='Falta firmar &middot; '+fmt(s.hh)+' HH registradas';act='<button class="pdf" style="background:var(--accent);color:#fff;border-color:var(--accent)">Editar</button>';}
      else if(st==='today'){const s=stats(x.snap);sub='En curso &middot; '+fmt(s.hh)+' HH registradas';act='<button class="pdf" style="background:var(--accent);color:#fff;border-color:var(--accent)">Abrir</button>';}
      else sub='Sin faena (fin de semana)';
      return '<div class="hrow '+st+'" onclick="openDay('+i+')"><div class="d">'+(i===0?'Hoy &middot; ':'')+dLong(x.d)+'<small>'+sub+'</small></div>'+act+'</div>';}).join('');
  }
  if(NAV===2){
    const wk=DAYS.slice(0,7).filter(x=>x.state!=='none').reverse();
    const rows=wk.map(x=>({x,s:stats(x.snap)}));const mx=Math.max(8,...rows.map(r=>r.s.hh));
    const tot=rows.reduce((t,r)=>t+r.s.hh,0),av=rows.reduce((t,r)=>t+r.s.av,0);
    h+='<div class="card"><h3>Semana en curso</h3><div class="kpi" style="margin-bottom:6px"><div><b>'+fmt(tot)+'</b><small>HH totales</small></div><div><b>'+rows.length+'</b><small>Días con parte</small></div><div><b>'+fmt(av)+'</b><small>Avance reportado</small></div></div>'
      +'<div class="bars">'+rows.map(r=>'<div><i style="height:'+Math.round(r.s.hh/mx*100)+'%"></i>'+WD[r.x.d.getDay()].slice(0,1)+r.x.d.getDate()+'</div>').join('')+'</div>'
      +'<div class="fx">HH registradas por día. Los datos son de ejemplo.</div></div>'
      +'<div class="alert w" style="background:#e8f0f8;border-color:#c3d0de;color:var(--navy2)"><span><b>Próximamente:</b> comparación contra la carta Gantt de Santa Margarita. La fórmula de medición de avance está pendiente de definir con Nicolás.</span></div>';
  }
  hb.innerHTML=h;hb.scrollTop=0;
}

/* Reemplazos que consideran el día seleccionado */
async function openPdf(day){
  const w=window.open('','_blank');
  if(!w){toast('El navegador bloqueó la ventana. Permite ventanas emergentes para ver el PDF.');return;}
  w.document.write('<title>Generando PDF...</title><body style="font-family:Arial;padding:40px;color:#0f2a43"><h2>Generando PDF del parte...</h2>');
  const sn=(day&&day.snap)?day.snap:S;
  const sa=sn.signedAt||new Date();const sg=sn.sigGps||{lat:GEO.lat,lon:GEO.lon,acc:7};
  const fo=sn.fecha||sa;const obs=sn.obs||'';
  const on=sn.workers.filter(x=>x.on);
  const payload=JSON.stringify({j:sn.jornada,w:on.map(x=>[x.id,x.n,x.c]),a:sn.acts,eq:sn.eq,ma:sn.ma,ph:sn.photos.map(p=>[p.t,p.lat,p.lon,p.acc,p.act,p.c]),obs,sa,fo});
  const hash=await sha256(payload);
  let html;
  const bak=S;S=sn;
  try{
    html=buildPdf({folio:folioOf(fo),fechaDoc:fDate(sa),fechaOp:fDate(fo),fes:'FES-PPD-'+hash.slice(0,12).toUpperCase(),firmaFecha:fDate(sa)+' '+fTime(sa),sigLat:sg.lat.toFixed(5),sigLon:sg.lon.toFixed(5),sigAcc:sg.acc,hash:hash,obs:obs});
  }finally{S=bak;}
  w.document.open();w.document.write(html);w.document.close();
}
function doSign(){
  const pins=[...document.querySelectorAll('.pin input')].map(i=>i.value);
  if(pins.some(v=>v===''))return toast('Ingresa tu PIN de 4 dígitos (en la maqueta sirve cualquiera)');
  S.signedAt=new Date();S.sigGps={lat:GEO.lat+0.0002,lon:GEO.lon+0.0003,acc:7};S.signed=true;save();renderSign();
  toast('Parte firmado y sellado. Abriendo el PDF...');
  openPdf();
  setTimeout(goHome,500);
}
