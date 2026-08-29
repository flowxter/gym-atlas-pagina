
<script>
const DATA = /*__DATA__*/;
</script>
<script>
(function(){
"use strict";

const $  = (s,r)=> (r||document).querySelector(s);
const $$ = (s,r)=> Array.from((r||document).querySelectorAll(s));
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;

const X = DATA.X, B = DATA.B, E = DATA.E, T = DATA.T, P = DATA.P;

/* ── familias: 6 categorías de programación sobre 10 patrones ───────────── */
const FAM      = [0,0,1,1,2,3,4,5,5,5];
const FAM_NAME = ["Empuje","Tracción","Rodilla","Cadera","Core","Accesorio"];
const FAM_VAR  = ["--f-empuje","--f-traccion","--f-pierna","--f-cadera","--f-core","--f-acond"];
const famOf = x => FAM[x.p];
const famColor = x => `var(${FAM_VAR[famOf(x)]})`;
const LV = ["","Iniciación","Intermedio","Avanzado"];

X.forEach((x,i)=>{ x._i=i; x._q=(x.n+" "+x.o+" "+T[x.t]+" "+B[x.b]+" "+E[x.e]+" "+x.g).toLowerCase(); });

/* ═══════════════════════ glifos de patrón ═══════════════════════════════ */
const GP = [
 "M11 9V35 M11 22H30 M26.5 18.5 30 22l-3.5 3.5",            /* empuje horizontal */
 "M9 35H35 M22 35V13 M18.5 16.5 22 13l3.5 3.5",             /* empuje vertical   */
 "M33 9V35 M33 22H14 M17.5 18.5 14 22l3.5 3.5",             /* tracción horiz.   */
 "M9 9H35 M22 9V31 M18.5 27.5 22 31l3.5-3.5",               /* tracción vertical */
 "M9 12 22 29 35 12 M22 29v7 M18.5 32.5 22 36l3.5-3.5",     /* rodilla           */
 "M9 33h13 M22 33V15 M22 21c7-6 11-2 13 3",                 /* cadera            */
 "M13 35c0-13 5-21 18-25 M11 33h5 M11 33v-5",               /* core              */
 "M22 35V18 M13 18a9 9 0 0 1 18 0 M22 35h0",                /* aislamiento       */
 "M7 29l6-9 6 9 6-9 6 9 3-4",                               /* locomoción        */
 "M8 31a20 20 0 0 1 27-13"                                  /* movilidad         */
];
function hash(s){ let h=7; for(let i=0;i<s.length;i++) h=(h*31+s.charCodeAt(i))|0; return Math.abs(h); }
function glyph(x, size){
  const s = size||44, h = hash(x.i), pat = GP[x.p];
  const dash = x.p===9 ? ' stroke-dasharray="4 3"' : '';
  const dx = 12 + (h%3)*10, dy = 8 + (h>>3)%4*2;
  return `<svg viewBox="0 0 44 44" width="${s}" height="${s}" fill="none" aria-hidden="true">
  <g stroke="currentColor" stroke-width="1" opacity=".28">
    <path d="M4 8V4h4M36 4h4v4M40 36v4h-4M8 40H4v-4"/>
  </g>
  <circle cx="${dx}" cy="${dy}" r="1.6" fill="currentColor" opacity=".5"/>
  <path d="${pat}" stroke="currentColor" stroke-width="1.7" stroke-linecap="square" stroke-linejoin="miter"${dash}/>
</svg>`;
}

/* ═══════════════════════ trazo de barra (portada) ═══════════════════════ */
(function trace(){
  const c = $("#trace"); if(!c) return;
  const ctx = c.getContext("2d");
  let w=0, hh=0, dpr=1, t0=performance.now();
  function size(){
    dpr = Math.min(devicePixelRatio||1, 2);
    w = c.clientWidth; hh = c.clientHeight;
    c.width = w*dpr; c.height = hh*dpr; ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  // una repetición: 3 tiempos excéntrica, 1 pausa, 1 concéntrica
  function repY(u){
    if(u < .6){ const p=u/.6; return 1 - (p*p*(3-2*p)); }   // baja lento
    if(u < .8) return 0;                                     // pausa
    const p=(u-.8)/.2; return p*p;                           // sube rápido
  }
  function draw(now){
    const css = getComputedStyle(document.documentElement);
    const acc = css.getPropertyValue("--accent").trim();
    const ln  = css.getPropertyValue("--line").trim();
    ctx.clearRect(0,0,w,hh);
    const top = hh*.16, amp = hh*.66, reps = Math.max(3, Math.round(w/300));
    ctx.strokeStyle = ln; ctx.globalAlpha = .75; ctx.lineWidth = 1;
    for(let i=0;i<=4;i++){ const y = top + amp*i/4;
      ctx.beginPath(); ctx.moveTo(0,y+.5); ctx.lineTo(w,y+.5); ctx.stroke(); }
    for(let i=0;i<reps;i++){ const x = Math.round(w*i/reps)+.5;
      ctx.beginPath(); ctx.moveTo(x,top-6); ctx.lineTo(x,top+amp+6); ctx.stroke(); }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = acc; ctx.lineWidth = 1.8; ctx.globalAlpha = .62;
    ctx.beginPath();
    const N = 600;
    for(let i=0;i<=N;i++){
      const u = i/N, r = (u*reps)%1, y = top + amp*repY(r), x = u*w;
      i ? ctx.lineTo(x,y) : ctx.moveTo(x,y);
    }
    ctx.stroke();
    if(!RM){
      const cyc = 5200, u = ((now-t0)%cyc)/cyc;
      const r = (u*reps)%1, y = top + amp*repY(r), x = u*w;
      ctx.globalAlpha = .95; ctx.fillStyle = acc;
      ctx.beginPath(); ctx.arc(x,y,3.4,0,7); ctx.fill();
      ctx.globalAlpha = .16;
      ctx.beginPath(); ctx.arc(x,y,11,0,7); ctx.fill();
      ctx.globalAlpha = .3; ctx.strokeStyle = acc; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x,top-8); ctx.lineTo(x,top+amp+8); ctx.stroke();
      requestAnimationFrame(draw);
    }
  }
  size(); requestAnimationFrame(draw);
  addEventListener("resize", ()=>{ size(); if(RM) draw(0); });
  $("#theme").addEventListener("click", ()=> setTimeout(()=>draw(performance.now()),60));
})();

/* ═══════════════════════ esquema corporal ═══════════════════════════════ */
const REGIONS = {
 front:[
  {k:"cuello",  l:"Cuello",        t:["Elevador escapular"], p:[[131,64],[151,67],[149,80],[131,80]]},
  {k:"pecho",   l:"Pectoral",      t:["Pectoral","Serrato"], p:[[131,84],[172,90],[178,117],[131,124]]},
  {k:"deltoa",  l:"Deltoides",     t:["Deltoides"],          p:[[168,80],[194,92],[196,117],[177,112]]},
  {k:"biceps",  l:"Bíceps",        t:["Bíceps"],             p:[[179,120],[198,121],[201,152],[184,153]]},
  {k:"antebr",  l:"Antebrazo",     t:["Antebrazo"],          p:[[185,157],[202,158],[207,203],[191,206]]},
  {k:"abdomen", l:"Abdomen",       t:["Abdomen"],            p:[[131,128],[172,134],[168,192],[131,192]]},
  {k:"caderaf", l:"Cadera",        t:["Abductores","Aductores"], p:[[131,196],[173,199],[169,226],[131,226]]},
  {k:"aductor", l:"Aductores",     t:["Aductores"],          p:[[131,230],[147,232],[145,300],[132,302]]},
  {k:"cuadri",  l:"Cuádriceps",    t:["Cuádriceps"],         p:[[150,230],[172,231],[166,314],[137,316]]},
  {k:"tibial",  l:"Pantorrilla",   t:["Gemelos"],            p:[[139,326],[165,327],[160,404],[143,404]]}
 ],
 back:[
  {k:"trapecio",l:"Trapecio",      t:["Trapecio"],           p:[[131,76],[167,88],[174,118],[131,120]]},
  {k:"deltop",  l:"Deltoides",     t:["Deltoides"],          p:[[169,86],[196,97],[197,119],[178,115]]},
  {k:"triceps", l:"Tríceps",       t:["Tríceps"],            p:[[180,122],[199,123],[202,154],[185,155]]},
  {k:"antebr",  l:"Antebrazo",     t:["Antebrazo"],          p:[[186,159],[203,160],[208,204],[192,207]]},
  {k:"esalta",  l:"Espalda alta",  t:["Espalda alta"],       p:[[131,124],[175,130],[177,151],[131,149]]},
  {k:"dorsal",  l:"Dorsal",        t:["Dorsal"],             p:[[131,153],[176,156],[166,196],[131,194]]},
  {k:"lumbar",  l:"Erectores",     t:["Erectores"],          p:[[131,199],[165,200],[163,222],[131,222]]},
  {k:"gluteo",  l:"Glúteo",        t:["Glúteo"],             p:[[131,226],[176,231],[172,270],[131,268]]},
  {k:"isquios", l:"Isquiotibiales",t:["Isquiotibiales"],     p:[[134,274],[172,275],[166,318],[138,320]]},
  {k:"gemelos", l:"Gemelos",       t:["Gemelos"],            p:[[139,328],[166,329],[160,400],[143,400]]}
 ]
};
const countFor = tl => X.filter(x=> tl.indexOf(T[x.t])>=0).length;
let view = "front", pickedRegion = null;

function buildFigure(){
  const svg = $("#figure"), rs = REGIONS[view];
  const max = Math.max.apply(null, rs.map(r=>countFor(r.t)));
  let s = `<g class="frame">
    <circle cx="130" cy="40" r="21"/>
    <path d="M130 12v446" stroke-dasharray="2 6"/>
    <path d="M18 62h16M18 226h16M18 404h16M226 62h16M226 226h16M226 404h16"/>
  </g>
  <g class="ticks" font-family="Chivo Mono,monospace" font-size="7" fill="currentColor" opacity=".38">
    <text x="18" y="58">00</text><text x="18" y="222">01</text><text x="18" y="400">02</text>
  </g>`;
  rs.forEach(r=>{
    const n = countFor(r.t), pct = Math.round(14 + 56*(n/max));
    const pts = r.p.map(p=>p.join(",")).join(" ");
    const on = pickedRegion===r.k ? " on" : "";
    const cls = `region r-${r.k}${on}`;
    const fill = `color-mix(in srgb, var(--accent) ${pct}%, var(--line))`;
    for(const m of [1,-1]){
      const mir = m===-1;
      const tr = mir ? ` transform="matrix(-1,0,0,1,260,0)"` : "";
      const a11y = mir
        ? ' tabindex="-1" aria-hidden="true"'
        : ` tabindex="0" role="button" aria-label="${r.l}, ${n} movimientos"`;
      s += `<polygon class="${cls}" points="${pts}"${tr} style="--rf:${fill}"
        data-k="${r.k}" data-l="${r.l}" data-n="${n}"${a11y}><title>${r.l} · ${n} movimientos</title></polygon>`;
    }
  });
  svg.innerHTML = s;
  $(".figure-head .eyebrow").textContent = view==="front" ? "Esquema anterior" : "Esquema posterior";
}
function pickRegion(k,l,n){
  if(pickedRegion===k){ pickedRegion=null; state.targets=[]; }
  else{
    pickedRegion=k; state.targets = (REGIONS[view].find(r=>r.k===k)||{t:[]}).t.slice();
  }
  $("#figlabel").textContent = pickedRegion ? l : "Ninguna región seleccionada";
  $("#figcount").textContent = (pickedRegion ? n : X.length) + " movimientos";
  buildFigure(); render(true);
  if(pickedRegion) document.getElementById("atlas").scrollIntoView({behavior: RM?"auto":"smooth", block:"start"});
}
$("#figure").addEventListener("click", e=>{
  const g = e.target.closest(".region"); if(!g) return;
  pickRegion(g.dataset.k, g.dataset.l, g.dataset.n);
});
$("#figure").addEventListener("keydown", e=>{
  if(e.key!=="Enter" && e.key!==" ") return;
  const g = e.target.closest(".region"); if(!g) return;
  e.preventDefault(); pickRegion(g.dataset.k, g.dataset.l, g.dataset.n);
});
$$(".seg button").forEach(b=> b.addEventListener("click", ()=>{
  $$(".seg button").forEach(o=> o.setAttribute("aria-pressed", String(o===b)));
  view = b.dataset.view; pickedRegion = null; state.targets = [];
  $("#figlabel").textContent = "Ninguna región seleccionada";
  $("#figcount").textContent = X.length + " movimientos";
  buildFigure(); render(true);
}));

/* ── cobertura por zona ─────────────────────────────────────────────────── */
(function statRows(){
  const counts = B.map((b,i)=> ({b, i, n: X.filter(x=>x.b===i).length}));
  counts.sort((a,c)=> c.n-a.n);
  const max = counts[0].n;
  $("#statrows").innerHTML = counts.map(c=>
    `<button class="stat-row" type="button" data-b="${c.i}">
      <span class="nm">${c.b}</span>
      <span class="bar"><i style="width:${Math.round(100*c.n/max)}%"></i></span>
      <span class="ct">${c.n}</span>
    </button>`).join("");
  $("#statrows").addEventListener("click", e=>{
    const b = e.target.closest(".stat-row"); if(!b) return;
    const i = +b.dataset.b;
    state.body = state.body.includes(i) ? state.body.filter(v=>v!==i) : [i];
    syncChips(); render(true);
    document.getElementById("atlas").scrollIntoView({behavior: RM?"auto":"smooth"});
  });
})();

/* ═══════════════════════ filtros + rejilla ══════════════════════════════ */
const state = { q:"", body:[], fam:[], eq:[], lv:[], targets:[], sort:"rel", page:1 };
const PER = 48;

const EQ_TOP = ["body weight","dumbbell","barbell","cable","leverage machine","band",
                "smith machine","kettlebell","stability ball","ez barbell"];
const eqIdx = EQ_TOP.map(e=> E.indexOf(
  {"body weight":"Peso corporal","dumbbell":"Mancuerna","barbell":"Barra","cable":"Polea",
   "leverage machine":"Máquina","band":"Banda","smith machine":"Multipower",
   "kettlebell":"Kettlebell","stability ball":"Fitball","ez barbell":"Barra EZ"}[e]
)).filter(i=>i>=0);

function chipsHTML(items){ return items.map(i=>
  `<button class="chip" type="button" aria-pressed="false" data-v="${i.v}">${i.dot?`<span class="dot" style="background:${i.dot}"></span>`:""}${i.l}</button>`).join(""); }

$("#f-body").innerHTML = chipsHTML(B.map((b,i)=>({v:i,l:b})));
$("#f-fam").innerHTML  = chipsHTML(FAM_NAME.map((f,i)=>({v:i,l:f,dot:`var(${FAM_VAR[i]})`})));
$("#f-eq").innerHTML   = chipsHTML(eqIdx.map(i=>({v:i,l:E[i]})));
$("#f-lv").innerHTML   = chipsHTML([1,2,3].map(i=>({v:i,l:LV[i]})));

function wireChips(sel, key){
  $(sel).addEventListener("click", e=>{
    const c = e.target.closest(".chip"); if(!c) return;
    const v = +c.dataset.v, arr = state[key];
    const at = arr.indexOf(v);
    at>=0 ? arr.splice(at,1) : arr.push(v);
    syncChips(); render(true);
  });
}
wireChips("#f-body","body"); wireChips("#f-fam","fam");
wireChips("#f-eq","eq");     wireChips("#f-lv","lv");

function syncChips(){
  const map = {"#f-body":"body","#f-fam":"fam","#f-eq":"eq","#f-lv":"lv"};
  for(const sel in map) $$(".chip", $(sel)).forEach(c=>
    c.setAttribute("aria-pressed", String(state[map[sel]].includes(+c.dataset.v))));
}

const qi = $("#q");
qi.addEventListener("input", ()=>{
  state.q = qi.value.trim().toLowerCase();
  $("#searchbox").classList.toggle("has", !!state.q);
  render(true);
});
$("#searchbox .clear").addEventListener("click", ()=>{
  qi.value=""; state.q=""; $("#searchbox").classList.remove("has"); render(true); qi.focus();
});
$("#sort").addEventListener("change", e=>{ state.sort = e.target.value; render(true); });
$("#reset").addEventListener("click", ()=>{
  Object.assign(state,{q:"",body:[],fam:[],eq:[],lv:[],targets:[],page:1});
  qi.value=""; $("#searchbox").classList.remove("has");
  pickedRegion=null; $("#figlabel").textContent="Ninguna región seleccionada";
  $("#figcount").textContent = X.length+" movimientos";
  buildFigure(); syncChips(); render(true);
});

function filtered(){
  let r = X;
  if(state.q){ const parts = state.q.split(/\s+/); r = r.filter(x=> parts.every(p=> x._q.includes(p))); }
  if(state.body.length) r = r.filter(x=> state.body.includes(x.b));
  if(state.fam.length)  r = r.filter(x=> state.fam.includes(famOf(x)));
  if(state.eq.length)   r = r.filter(x=> state.eq.includes(x.e));
  if(state.lv.length)   r = r.filter(x=> state.lv.includes(x.l));
  if(state.targets.length) r = r.filter(x=> state.targets.includes(T[x.t]));
  const s = state.sort;
  if(s==="az") r = r.slice().sort((a,b)=> a.n.localeCompare(b.n,"es"));
  else if(s==="lv") r = r.slice().sort((a,b)=> a.l-b.l || a.n.localeCompare(b.n,"es"));
  else if(s==="st") r = r.slice().sort((a,b)=> b.s.length-a.s.length);
  return r;
}

let current = [];
function render(reset){
  if(reset) state.page = 1;
  current = filtered();
  const shown = current.slice(0, state.page*PER);
  (window.__roll || ((e,v)=> e.textContent = v))($("#rescount"), current.length.toLocaleString("es-CO"));
  const notes = [];
  if(state.targets.length) notes.push("en "+state.targets.join(" / "));
  if(state.q) notes.push("para “"+state.q+"”");
  $("#resnote").textContent = notes.length ? "· "+notes.join(" ") : "";

  const g = $("#grid");
  if(!current.length){
    g.innerHTML = `<div class="empty" style="grid-column:1/-1">
      <h3 class="display">Sin resultados</h3>
      <p class="lede" style="margin-inline:auto">Ningún movimiento cumple los cuatro filtros a la vez. Quita el equipo o el nivel y vuelve a intentarlo.</p></div>`;
    $("#loadmore").style.display="none"; return;
  }
  g.innerHTML = shown.map(x=>`
    <button class="card${RM?"":" inset"}" type="button" data-i="${x._i}" style="--fam:${famColor(x)}">
      ${x.k?`<svg class="star" viewBox="0 0 12 12" aria-hidden="true"><path d="M6 0l1.6 3.9L12 4.3 8.7 7.1l1 4.3L6 9.1 2.3 11.4l1-4.3L0 4.3l4.4-.4z" fill="currentColor"/></svg>`:""}
      <span class="glyph">${glyph(x)}</span>
      <span class="nm">${x.n}</span>
      <span class="meta"><span class="fam">${FAM_NAME[famOf(x)]}</span><span class="sep">/</span><span>${T[x.t]}</span><span class="sep">/</span><span>${E[x.e]}</span></span>
    </button>`).join("");
  $("#loadmore").style.display = shown.length < current.length ? "" : "none";
  $("#loadmore").textContent = `Ver más movimientos (${(current.length-shown.length).toLocaleString("es-CO")} restantes)`;
  if(!RM) requestAnimationFrame(()=> $$(".card.inset", g).forEach((c,i)=>
    setTimeout(()=> c.classList.add("shown"), Math.min(i,24)*18)));
}
$("#loadmore").addEventListener("click", ()=>{ state.page++; render(false); });
$("#grid").addEventListener("click", e=>{
  const c = e.target.closest(".card"); if(!c) return;
  openSheet(X[+c.dataset.i]);
});

/* ═══════════════════════ ficha ══════════════════════════════════════════ */
const sheet = $("#sheet"), scrim = $("#scrim");
let sheetItem = null, lastFocus = null;

function openSheet(x){
  sheetItem = x; lastFocus = document.activeElement;
  sheet.style.setProperty("--fam", famColor(x));
  $("#sheetglyph").innerHTML = glyph(x,54);
  $("#sheetname").textContent = x.n;
  $("#sheetsub").textContent = x.o.toUpperCase() + " · " + P[x.p];
  const [sets,reps,rest,tempo] = x.x;
  $("#sheetbody").innerHTML = `
    <dl class="spec">
      <div><dt>Series</dt><dd>${sets}</dd></div>
      <div><dt>Reps</dt><dd>${reps}</dd></div>
      <div><dt>Descanso</dt><dd>${rest}<span style="font-size:.6em"> s</span></dd></div>
      <div><dt>Tempo</dt><dd style="font-size:.86rem">${tempo}</dd></div>
    </dl>
    <div class="block">
      <h4>Musculatura</h4>
      <div class="tags">
        <span class="tag pri">${T[x.t]} · objetivo</span>
        <span class="tag">${x.g}</span>
        ${x.m.map(m=>`<span class="tag">${m}</span>`).join("")}
      </div>
    </div>
    <div class="block">
      <h4>Ficha técnica</h4>
      <div class="tags">
        <span class="tag">${B[x.b]}</span>
        <span class="tag">${E[x.e]}</span>
        <span class="tag">${LV[x.l]}</span>
        <span class="tag" style="color:${famColor(x)};border-color:${famColor(x)}">${FAM_NAME[famOf(x)]}</span>
      </div>
    </div>
    <div class="block">
      <h4>Ejecución · ${x.s.length} pasos</h4>
      <ol class="steps">${x.s.map(s=>`<li><span>${s}</span></li>`).join("")}</ol>
    </div>`;
  const has = session.some(s=>s.i===x.i);
  $("#sheetadd").textContent = has ? "Quitar de mi sesión" : "Añadir a mi sesión";
  scrim.classList.add("on"); sheet.classList.add("on"); sheet.setAttribute("aria-hidden","false");
  document.body.style.overflow = "hidden";
  $("#sheetclose").focus();
}
function closeSheet(){
  scrim.classList.remove("on"); sheet.classList.remove("on"); sheet.setAttribute("aria-hidden","true");
  document.body.style.overflow = ""; sheetItem = null;
  if(lastFocus) lastFocus.focus();
}
$("#sheetclose").addEventListener("click", ()=> closeSheet());
scrim.addEventListener("click", ()=> closeSheet());
addEventListener("keydown", e=>{ if(e.key==="Escape" && sheet.classList.contains("on")) closeSheet(); });
sheet.addEventListener("keydown", e=>{
  if(e.key!=="Tab") return;
  const f = $$('button, [href], input, select, [tabindex]:not([tabindex="-1"])', sheet).filter(el=>el.offsetParent!==null);
  if(!f.length) return;
  const first=f[0], last=f[f.length-1];
  if(e.shiftKey && document.activeElement===first){ e.preventDefault(); last.focus(); }
  else if(!e.shiftKey && document.activeElement===last){ e.preventDefault(); first.focus(); }
});
$("#sheetadd").addEventListener("click", ()=>{
  if(!sheetItem) return;
  toggleSession(sheetItem);
  $("#sheetadd").textContent = session.some(s=>s.i===sheetItem.i) ? "Quitar de mi sesión" : "Añadir a mi sesión";
});

/* ═══════════════════════ la sesión ══════════════════════════════════════ */
const KEY = "calibre.sesion.v1";
let session = [];
try{ const raw = localStorage.getItem(KEY); if(raw) session = JSON.parse(raw)||[]; }catch(e){}
session = session.map(s=> X.find(x=>x.i===s.i)).filter(Boolean).map(x=>({i:x.i}));

function save(){ try{ localStorage.setItem(KEY, JSON.stringify(session)); }catch(e){} }
function itemsOf(){ return session.map(s=> X.find(x=>x.i===s.i)).filter(Boolean); }

let toastT;
function toast(msg){
  const t = $("#toast");
  t.innerHTML = `<span>${msg}</span><span class="cnt">${session.length} en la sesión</span>`;
  t.classList.add("on"); clearTimeout(toastT);
  toastT = setTimeout(()=> t.classList.remove("on"), 2400);
}
function toggleSession(x){
  const at = session.findIndex(s=>s.i===x.i);
  if(at>=0){ session.splice(at,1); toast("Quitado del plan"); }
  else{
    if(session.length>=12){ toast("Doce movimientos es el límite de una sesión"); return; }
    session.push({i:x.i}); toast("Añadido: "+x.n);
  }
  save(); renderSession();
}
function move(i,d){
  const j=i+d; if(j<0||j>=session.length) return;
  const t=session[i]; session[i]=session[j]; session[j]=t; save(); renderSession();
}

function renderSession(){
  const it = itemsOf();
  $("#navcount").textContent = it.length;
  const slots = $("#slots");
  if(!it.length){
    slots.innerHTML = `<div class="empty" style="border:1px dashed var(--line);background:transparent">
      <h3 class="display">La sesión está vacía</h3>
      <p class="lede" style="margin-inline:auto">Abre cualquier ficha del atlas y pulsa “Añadir a mi sesión”. Puedes llegar hasta doce movimientos.</p>
      <p style="margin-top:20px"><a class="btn ghost" href="#atlas">Ir al atlas</a></p></div>`;
  }else{
    slots.innerHTML = it.map((x,i)=>`
      <div class="slot" style="--fam:${famColor(x)}">
        <span class="ix mono">${String(i+1).padStart(2,"0")}</span>
        <span class="glyph">${glyph(x,36)}</span>
        <span>
          <span class="nm">${x.n}</span>
          <span class="sub">${FAM_NAME[famOf(x)]} · ${T[x.t]} · ${E[x.e]}</span>
        </span>
        <span class="presc">${x.x[0]} × ${x.x[1]} · ${x.x[2]}s</span>
        <span class="acts">
          <button class="mini" type="button" data-m="-1" data-i="${i}" aria-label="Subir">↑</button>
          <button class="mini" type="button" data-m="1"  data-i="${i}" aria-label="Bajar">↓</button>
          <button class="mini danger" type="button" data-x="${x.i}" aria-label="Quitar">✕</button>
        </span>
      </div>`).join("");
  }

  const sets = FAM_NAME.map(()=>0);
  let totalSets=0, seconds= it.length ? 480 : 0;
  it.forEach(x=>{
    const n = parseInt(x.x[0],10)||3;
    sets[famOf(x)] += n; totalSets += n;
    seconds += n*40 + n*(x.x[2]||60);
  });
  const max = Math.max(1, Math.max.apply(null,sets));
  $("#balance").innerHTML = FAM_NAME.map((f,i)=>`
    <div class="bal-row">
      <span class="lb">${f}</span>
      <span class="bar"><i style="width:${Math.round(100*sets[i]/max)}%;background:var(${FAM_VAR[i]})"></i></span>
      <span class="vv">${sets[i]}</span>
    </div>`).join("");
  $("#tsets").textContent = totalSets;
  $("#tmin").textContent = Math.round(seconds/60) + "′";

  $("#verdict").textContent = verdict(it, sets);
}

function verdict(it, sets){
  if(it.length===0) return "Sin movimientos todavía. Añade al menos cuatro para obtener un veredicto.";
  if(it.length<4)  return `Vas por ${it.length}. Con menos de cuatro movimientos no hay sesión que analizar.`;
  const emp=sets[0], tra=sets[1], low=sets[2]+sets[3], core=sets[4];
  if(low===0)              return "No hay nada de tren inferior. Una sesión sin rodilla ni cadera es media sesión.";
  if(emp>0 && tra===0)     return "Solo empujas. Añade al menos un remo o un jalón: la espalda paga la factura de los hombros.";
  if(tra>0 && emp===0)     return "Solo traccionas. Falta un empuje horizontal o vertical para cerrar el torso.";
  if(emp > tra*1.7)        return `Empujas ${emp} series y traccionas ${tra}. Sube la tracción hasta acercarla al empuje.`;
  if(tra > emp*1.7)        return `Traccionas ${tra} series y empujas ${emp}. Compensa con un press antes de terminar.`;
  if(core===0)             return "Buen reparto de torso y pierna, pero el core está en cero. Un movimiento antirrotación cierra la sesión.";
  if(sets[5] > (emp+tra+low)*.6) return "Demasiado accesorio para tan poco movimiento básico. Empieza por lo pesado y deja el aislamiento al final.";
  return `Sesión equilibrada: ${it.length} movimientos repartidos entre ${sets.filter(s=>s>0).length} familias. Lista para entrenar.`;
}

$("#slots").addEventListener("click", e=>{
  const m = e.target.closest("[data-m]"), x = e.target.closest("[data-x]");
  if(m) move(+m.dataset.i, +m.dataset.m);
  else if(x){ const it = X.find(o=>o.i===x.dataset.x); if(it) toggleSession(it); }
});
$("#clearses").addEventListener("click", ()=>{
  if(!session.length) return;
  session = []; save(); renderSession(); toast("Sesión vaciada");
});
$("#printses").addEventListener("click", ()=>{
  if(!session.length){ toast("Añade movimientos antes de imprimir"); return; }
  window.print();
});

/* ═══════════════════════ tema, contadores, reveal ═══════════════════════ */
addEventListener("calibre:tema", ()=> buildFigure());
try{ const th = localStorage.getItem("calibre.tema"); if(th) document.documentElement.setAttribute("data-theme", th); }catch(e){}

const io = new IntersectionObserver(es=> es.forEach(en=>{
  if(!en.isIntersecting) return;
  en.target.classList.add("in"); io.unobserve(en.target);
  $$("[data-count]", en.target).forEach(countUp);
}), {threshold:.14, rootMargin:"0px 0px -8% 0px"});
$$(".rv").forEach(el=> io.observe(el));

function countUp(el){
  const to = +el.dataset.count;
  if(RM){ el.textContent = to.toLocaleString("es-CO"); return; }
  const t0 = performance.now(), dur = 1400;
  (function step(now){
    const p = Math.min(1,(now-t0)/dur), e = 1-Math.pow(1-p,3);
    el.textContent = Math.round(to*e).toLocaleString("es-CO");
    if(p<1) requestAnimationFrame(step);
  })(t0);
}
$$("[data-count]").forEach(el=> setTimeout(()=>countUp(el), 320));

/* ═══════════════════════ arranque ═══════════════════════════════════════ */
buildFigure();
syncChips();
render(true);
renderSession();
})();
</script>
