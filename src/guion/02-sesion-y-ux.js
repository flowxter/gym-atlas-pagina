/*==TRACE==*/
/* ═══════════════════════ trazo de barra: legible, no decorativo ═════════ */
const PHASES = [
  {a:0,   b:.6, n:"Excéntrica",  c:"3", d:"bajas controlando"},
  {a:.6,  b:.8, n:"Pausa",       c:"1", d:"sostienes sin rebote"},
  {a:.8,  b:1,  n:"Concéntrica", c:"1", d:"empujas rápido"}
];
(function trace(){
  const c = $("#trace"); if(!c) return;
  const ctx = c.getContext("2d");
  const key = $("#phasekey"), read = $("#phaseread");
  let w=0, hh=0, reps=4, t0=performance.now(), scrub=null, pinned=null, live=!RM;

  function size(){
    const cw = c.clientWidth, ch = c.clientHeight;
    if(!cw || !ch) return false;      /* pestaña oculta o aún sin maquetar */
    const dpr = Math.min(devicePixelRatio||1, 2);
    w = cw; hh = ch;
    c.width = w*dpr; c.height = hh*dpr; ctx.setTransform(dpr,0,0,dpr,0,0);
    reps = Math.max(3, Math.round(w/300));
    return true;
  }
  /* 0 = barra arriba · 1 = barra abajo.
     Excéntrica: baja despacio. Pausa: se queda abajo. Concéntrica: sube rápido. */
  function repY(u){
    if(u < .6){ const p = u/.6; return p*p*(3-2*p); }
    if(u < .8) return 1;
    const p = (u-.8)/.2; return 1 - p*p;
  }
  const phaseOf = r => r<.6 ? 0 : r<.8 ? 1 : 2;

  function draw(now){
    if(!w && !size()) return;
    const css = getComputedStyle(document.documentElement);
    const acc = css.getPropertyValue("--accent").trim();
    const ln  = css.getPropertyValue("--line").trim();
    const top = hh*.22, amp = hh*.54;
    ctx.clearRect(0,0,w,hh);

    const hi = pinned !== null ? pinned : (scrub !== null ? phaseOf((scrub*reps)%1) : null);
    if(hi !== null){
      ctx.fillStyle = acc; ctx.globalAlpha = .09;
      for(let i=0;i<reps;i++){
        const x0 = w*(i+PHASES[hi].a)/reps, x1 = w*(i+PHASES[hi].b)/reps;
        ctx.fillRect(x0, top-6, x1-x0, amp+12);
      }
      ctx.globalAlpha = 1;
    }

    ctx.strokeStyle = ln; ctx.globalAlpha = .75; ctx.lineWidth = 1;
    for(let i=0;i<=4;i++){ const y = top + amp*i/4;
      ctx.beginPath(); ctx.moveTo(0,y+.5); ctx.lineTo(w,y+.5); ctx.stroke(); }
    for(let i=0;i<reps;i++){ const x = Math.round(w*i/reps)+.5;
      ctx.beginPath(); ctx.moveTo(x,top-6); ctx.lineTo(x,top+amp+6); ctx.stroke(); }

    ctx.globalAlpha = 1; ctx.strokeStyle = acc; ctx.lineWidth = 1.8;
    ctx.globalAlpha = scrub!==null || pinned!==null ? .8 : .62;
    ctx.beginPath();
    const N = 600;
    for(let i=0;i<=N;i++){
      const u=i/N, y=top+amp*repY((u*reps)%1), x=u*w;
      i ? ctx.lineTo(x,y) : ctx.moveTo(x,y);
    }
    ctx.stroke();

    let mu = null;
    if(scrub !== null) mu = scrub;
    else if(live){ const cyc=5200; mu = ((now-t0)%cyc)/cyc; }
    if(mu !== null){
      const y = top + amp*repY((mu*reps)%1), x = mu*w;
      ctx.globalAlpha = .3; ctx.strokeStyle = acc; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x,top-8); ctx.lineTo(x,top+amp+8); ctx.stroke();
      ctx.globalAlpha = .16; ctx.fillStyle = acc;
      ctx.beginPath(); ctx.arc(x,y,11,0,7); ctx.fill();
      ctx.globalAlpha = .95;
      ctx.beginPath(); ctx.arc(x,y,3.4,0,7); ctx.fill();
    }
    ctx.globalAlpha = 1;
    if(live && scrub===null) requestAnimationFrame(draw);
  }

  function showPhase(i){
    if(i === null){ read.classList.remove("on"); }
    else{
      const p = PHASES[i];
      read.innerHTML = `<b>${p.n}</b> ${p.c} ${p.c==="1"?"tiempo":"tiempos"} · ${p.d}`;
      read.classList.add("on");
    }
    $$("button", key).forEach((b,j)=> b.setAttribute("data-on", String(j===i ? 1 : 0)));
  }
  function restart(){ if(!live) { draw(performance.now()); return; } t0 = performance.now(); requestAnimationFrame(draw); }

  c.addEventListener("pointermove", e=>{
    const r = c.getBoundingClientRect();
    scrub = Math.min(1, Math.max(0, (e.clientX-r.left)/r.width));
    showPhase(phaseOf((scrub*reps)%1));
    draw(performance.now());
  });
  c.addEventListener("pointerleave", ()=>{ scrub = null; if(pinned===null) showPhase(null); restart(); });
  key.addEventListener("click", e=>{
    const b = e.target.closest("button"); if(!b) return;
    const i = +b.dataset.ph;
    pinned = pinned===i ? null : i;
    showPhase(pinned);
    draw(performance.now());
    if(pinned===null) restart();
  });

  size(); restart();
  /* el lienzo se rehace con su caja, no solo con la ventana */
  if(window.ResizeObserver){
    new ResizeObserver(()=>{ if(size()) draw(performance.now()); }).observe(c);
  }
  addEventListener("resize", ()=>{ size(); draw(performance.now()); });
  addEventListener("calibre:tema", ()=> draw(performance.now()));
})();

/*==SESION==*/
/* ═══════════════════════ la sesión ══════════════════════════════════════ */
const KEY = "calibre.sesion.v2";
let session = [];
try{ const raw = localStorage.getItem(KEY); if(raw) session = JSON.parse(raw)||[]; }catch(e){}
session = session.filter(s=> s && X.some(x=>x.i===s.i)).map(s=>({i:s.i, s:s.s||null, w:s.w||null}));

function save(){ try{ localStorage.setItem(KEY, JSON.stringify(session)); }catch(e){} }
function itemsOf(){ return session.map(s=> X.find(x=>x.i===s.i)).filter(Boolean); }
function baseSets(x){ return parseInt(x.x[0],10) || 3; }

/* un movimiento es más "de manual" cuanto más corto y menos excéntrico es su nombre */
const ODD = ["a una pierna","a un brazo","unilateral","con salto","colgad","alterno",
             "en fitball","en bosu","con giro","tras nuca","invertid","de rodillas",
             "en prono","en suspensión","lastrad","a tres apoyos","con toque",
             "curtsey","sissy","hack","goblet","búlgara","sumo","araña","zottman",
             "renegado","drag","planche","lever","muscle-up","l-sit","pino","molino",
             "limpiaparabrisas","aleteo","tijeras","hollow","cruzad","declinad",
             "agarre","pliométric","explosiv","asistid","en pared","en silla","reclinad",
             "potty","split","march","glute-ham","alcance","báscula","en caída",
             "rana","spiderman","arquero","a burro","scott","jm press","otis"];
function simp(x){
  const n = x.n.toLowerCase();
  let s = n.split(" ").length;
  ODD.forEach(k=>{ if(n.includes(k)) s += 4; });
  return s;
}
const rank = (a,b)=> b.k-a.k || a.l-b.l || simp(a)-simp(b) || a.n.localeCompare(b.n,"es");
function setsAt(k){ const x = X.find(o=>o.i===session[k].i); return session[k].s || baseSets(x); }

let toastT;
function toast(msg){
  const t = $("#toast");
  t.innerHTML = `<span>${msg}</span><span class="cnt">${session.length} en la sesión</span>`;
  t.classList.add("on"); clearTimeout(toastT);
  toastT = setTimeout(()=> t.classList.remove("on"), 2600);
}
function toggleSession(x, quiet){
  const at = session.findIndex(s=>s.i===x.i);
  if(at>=0){ session.splice(at,1); if(!quiet) toast("Quitado de la sesión"); }
  else{
    if(session.length>=12){ toast("Doce movimientos es el límite de una sesión"); return; }
    session.push({i:x.i, s:null, w:null});
    if(!quiet) toast("Añadido: "+x.n);
  }
  save(); renderSession();
}
function move(i,d){
  const j=i+d; if(j<0||j>=session.length) return;
  const t=session[i]; session[i]=session[j]; session[j]=t; save(); renderSession();
}
/* Se actualiza la fila en su sitio en vez de rehacer la lista entera: así el
   botón que acabas de pulsar sigue bajo el dedo y no se pierde el foco.    */
function refrescarFila(i){
  const fila = $$(".slot")[i]; if(!fila) return;
  const x = X.find(o=>o.i===session[i].i);
  const n = setsAt(i), p = pesoAt(i);
  $(".stepper:not(.peso) .v", fila).textContent = n;
  $(".stepper:not(.peso) [data-s='-1']", fila).disabled = n <= 1;
  $(".stepper:not(.peso) [data-s='1']", fila).disabled = n >= 6;
  $(".stepper.peso .v", fila).textContent = kg(p);
  $(".stepper.peso [data-w='-1']", fila).disabled = p <= 0;
}
function setSets(i, d){
  session[i].s = Math.min(6, Math.max(1, setsAt(i)+d));
  save(); refrescarFila(i); recalcular(true);
}
/* el peso arranca en el que sugiere tu historial y sube por saltos de disco */
function pesoAt(k){
  const x = X.find(o=>o.i===session[k].i);
  return session[k].w !== null && session[k].w !== undefined ? session[k].w : sugerido(x);
}
function setPeso(i, dir){
  const x = X.find(o=>o.i===session[i].i);
  session[i].w = Math.max(0, +(pesoAt(i) + dir*salto(x)).toFixed(1));
  save(); refrescarFila(i); recalcular(true);
}

function renderSession(flash){
  const it = itemsOf();
  const nc = $("#navcount");
  if(nc.textContent !== String(it.length)){
    nc.textContent = it.length;
    nc.classList.remove("bump"); void nc.offsetWidth; nc.classList.add("bump");
  }
  const mo = $("#mocount");
  if(mo){ mo.textContent = it.length; mo.hidden = it.length===0; }

  const slots = $("#slots");
  if(!it.length){
    slots.innerHTML = `<div class="empty" style="border:1px dashed var(--line);background:transparent">
      <h3 class="display">La sesión está vacía</h3>
      <p class="lede" style="margin-inline:auto">Abre cualquier ficha del atlas y pulsa “Añadir a mi sesión”. Puedes llegar hasta doce movimientos.</p>
      <p style="margin-top:20px"><a class="btn ghost" href="#atlas">Ir al atlas</a></p></div>`;
  }else{
    slots.innerHTML = it.map((x,i)=>{
      const n = setsAt(i);
      return `<div class="slot" style="--fam:${famColor(x)}">
        <span class="ix mono">${String(i+1).padStart(2,"0")}</span>
        <span class="glyph">${glyph(x,36)}</span>
        <span>
          <span class="nm">${x.n}</span>
          <span class="sub">${FAM_NAME[famOf(x)]} · ${T[x.t]} · ${E[x.e]}</span>
        </span>
        <span class="presc">
          <span class="linea">
            <span class="stepper">
              <button type="button" data-s="-1" data-i="${i}" aria-label="Una serie menos"${n<=1?" disabled":""}>−</button>
              <span class="v">${n}</span>
              <button type="button" data-s="1" data-i="${i}" aria-label="Una serie más"${n>=6?" disabled":""}>+</button>
            </span>
            × ${x.x[1]}
          </span>
          <span class="linea">
            <span class="stepper peso">
              <button type="button" data-w="-1" data-i="${i}" aria-label="Menos peso"${pesoAt(i)<=0?" disabled":""}>−</button>
              <span class="v">${kg(pesoAt(i))}</span>
              <button type="button" data-w="1" data-i="${i}" aria-label="Más peso">+</button>
            </span> kg
          </span>
          ${ultimoPeso(x.i)!==null
            ? `<span class="ult">última <b>${kg(ultimoPeso(x.i))}</b> kg</span>`
            : ``}
        </span>
        <span class="acts">
          <button class="mini" type="button" data-m="-1" data-i="${i}" aria-label="Subir">↑</button>
          <button class="mini" type="button" data-m="1"  data-i="${i}" aria-label="Bajar">↓</button>
          <button class="mini danger" type="button" data-x="${x.i}" aria-label="Quitar">✕</button>
        </span>
      </div>`;
    }).join("");
  }

  recalcular(flash);
}

/* Solo las cifras: equilibrio, totales, veredicto y barra 3D. */
function recalcular(flash){
  const it = itemsOf();
  const sets = FAM_NAME.map(()=>0);
  let totalSets=0, seconds = it.length ? 480 : 0;
  it.forEach((x,i)=>{
    const n = setsAt(i);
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
  (window.__swap || ((e,v)=> e.textContent = v))($("#verdict"), verdict(it, sets));
  $("#fillgap").disabled = it.length >= 12;

  if(flash && !RM){
    const p = $(".totals");
    p.classList.remove("flash"); void p.offsetWidth; p.classList.add("flash");
  }
  /* volumen de la sesión: peso × series × repeticiones */
  const vol = it.reduce((a,x,i)=> a + pesoAt(i)*setsAt(i)*(parseInt(x.x[1],10)||8), 0);
  const ev = $("#sesvol"); if(ev) ev.textContent = kg(Math.round(vol)) + " kg";
  if(window.__afterSession) window.__afterSession(it, sets);
}

function verdict(it, sets){
  if(it.length===0) return "Sin movimientos todavía. Añade al menos cuatro para obtener un veredicto.";
  if(it.length<4)  return `Vas por ${it.length}. Con menos de cuatro movimientos no hay sesión que analizar.`;
  const emp=sets[0], tra=sets[1], low=sets[2]+sets[3], core=sets[4];
  if(low===0)          return "No hay nada de tren inferior. Una sesión sin rodilla ni cadera es media sesión.";
  if(emp>0 && tra===0) return "Solo empujas. Añade al menos un remo o un jalón: la espalda paga la factura de los hombros.";
  if(tra>0 && emp===0) return "Solo traccionas. Falta un empuje horizontal o vertical para cerrar el torso.";
  if(emp > tra*1.7)    return `Empujas ${emp} series y traccionas ${tra}. Sube la tracción hasta acercarla al empuje.`;
  if(tra > emp*1.7)    return `Traccionas ${tra} series y empujas ${emp}. Compensa con un press antes de terminar.`;
  if(core===0)         return "Buen reparto de torso y pierna, pero el core está en cero. Un movimiento antirrotación cierra la sesión.";
  if(sets[5] > (emp+tra+low)*.6) return "Demasiado accesorio para tan poco movimiento básico. Empieza por lo pesado y deja el aislamiento al final.";
  return `Sesión equilibrada: ${it.length} movimientos repartidos entre ${sets.filter(s=>s>0).length} familias. Lista para entrenar.`;
}

$("#slots").addEventListener("click", e=>{
  const st = e.target.closest("[data-s]");
  if(st){ setSets(+st.dataset.i, +st.dataset.s); return; }
  const pw = e.target.closest("[data-w]");
  if(pw){ setPeso(+pw.dataset.i, +pw.dataset.w); return; }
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

/* elige un movimiento para la familia con menos volumen */
function pickFor(fam, exclude, eqFilter){
  let pool = X.filter(x=> famOf(x)===fam && !exclude.includes(x.i));
  if(eqFilter && eqFilter.length){
    const narrowed = pool.filter(x=> eqFilter.includes(x.e));
    if(narrowed.length) pool = narrowed;
  }
  if(!pool.length) return null;
  return pool.slice().sort(rank)[0];
}
$("#fillgap").addEventListener("click", ()=>{
  const it = itemsOf();
  const sets = FAM_NAME.map(()=>0);
  it.forEach((x,i)=> sets[famOf(x)] += setsAt(i));
  let fam = 0, min = Infinity;
  const order = [0,1,2,3,4,5];
  order.forEach(f=>{ if(sets[f] < min){ min = sets[f]; fam = f; } });
  const pick = pickFor(fam, session.map(s=>s.i), state.eq);
  if(!pick){ toast("No queda nada por añadir en esa familia"); return; }
  session.push({i:pick.i, s:null}); save(); renderSession(true);
  toast(`${pick.n} — cubre ${FAM_NAME[fam]}`);
});
$("#copyses").addEventListener("click", async ()=>{
  const it = itemsOf();
  if(!it.length){ toast("La sesión está vacía"); return; }
  const txt = "CALIBRE · sesión\n" + it.map((x,i)=>
    `${String(i+1).padStart(2,"0")}  ${x.n}  —  ${setsAt(i)} × ${x.x[1]}, ${x.x[2]}s, tempo ${x.x[3]}`).join("\n");
  try{ await navigator.clipboard.writeText(txt); toast("Sesión copiada al portapapeles"); }
  catch(e){ toast("Tu navegador bloqueó el portapapeles"); }
});

/*==UX==*/
/* ═══════════════════════ capa de interacción ════════════════════════════ */
let RIG = null;

function initUX(){
  RIG = initRig();

  /* ── 1. sección activa en ambas navegaciones ──────────────────────────── */
  const spies = ["metodo","cuerpo","atlas","sesion","voces","programas","reservar"];
  const marks = {};
  spies.forEach(id=>{
    marks[id] = $$(`.nav-links a[href="#${id}"], .mobar a[data-spy="${id}"]`);
  });
  let activeId = null;
  const spyIO = new IntersectionObserver(es=>{
    es.forEach(en=>{
      if(!en.isIntersecting) return;
      const id = en.target.id;
      if(id === activeId) return;
      if(activeId && marks[activeId]) marks[activeId].forEach(a=> a.removeAttribute("aria-current"));
      activeId = id;
      if(marks[id]) marks[id].forEach(a=> a.setAttribute("aria-current","true"));
    });
  }, {rootMargin:"-45% 0px -50% 0px"});
  spies.forEach(id=>{ const el = document.getElementById(id); if(el) spyIO.observe(el); });

  /* ── 2. lectura al vuelo sobre el esquema ─────────────────────────────── */
  const peek = $("#peek"), card = $(".figure-card");
  const fine = matchMedia("(pointer:fine)").matches;
  function topFor(targets, n){
    return X.filter(x=> targets.includes(T[x.t])).slice().sort(rank).slice(0,n);
  }
  if(fine){
    $("#figure").addEventListener("pointerover", e=>{
      const g = e.target.closest(".region"); if(!g) return;
      const r = REGIONS[view].find(o=>o.k===g.dataset.k); if(!r) return;
      $$(".region.hot").forEach(e=> e.classList.remove("hot"));
      $$(".r-"+r.k, $("#figure")).forEach(e=> e.classList.add("hot"));
      const list = topFor(r.t, 3);
      peek.innerHTML = `<h6>${r.l} · ${g.dataset.n}</h6>
        <ul>${list.map(x=>`<li>${x.n}</li>`).join("")}</ul>
        <p class="cta">Clic para filtrar el atlas</p>`;
      const b = g.getBoundingClientRect(), cb = card.getBoundingClientRect();
      card.style.setProperty("--peek-x", (b.left - cb.left + b.width/2) + "px");
      card.style.setProperty("--peek-y", (b.top - cb.top) + "px");
      peek.classList.add("on");
    });
    $("#figure").addEventListener("pointerleave", ()=>{
      peek.classList.remove("on");
      $$(".region.hot").forEach(e=> e.classList.remove("hot"));
    });
  }

  /* ── 3. presets de equipo ─────────────────────────────────────────────── */
  const PRESETS = {
    casa:       ["Peso corporal","Banda","Fitball"],
    mancuernas: ["Mancuerna","Peso corporal"],
    gimnasio:   ["Barra","Polea","Máquina","Multipower","Barra EZ"],
    todo:       []
  };
  const idxOf = names => names.map(n=> E.indexOf(n)).filter(i=>i>=0);
  function syncPresets(){
    $$(".preset").forEach(b=>{
      const want = idxOf(PRESETS[b.dataset.preset]).slice().sort().join(",");
      const have = state.eq.slice().sort().join(",");
      b.setAttribute("aria-pressed", String(want===have));
    });
  }
  $$(".preset").forEach(b=> b.addEventListener("click", ()=>{
    state.eq = idxOf(PRESETS[b.dataset.preset]);
    syncChips(); syncPresets(); render(true);
    toast(b.dataset.preset==="todo"
      ? "Sin filtro de equipo: 1.324 movimientos"
      : `Filtrado por lo que tienes: ${$("#rescount").textContent} movimientos`);
  }));

  /* ── 4. fichas de filtro activo + salidas del estado vacío ────────────── */
  const DIMS = [
    {k:"body", label:i=>B[i]},
    {k:"fam",  label:i=>FAM_NAME[i]},
    {k:"eq",   label:i=>E[i]},
    {k:"lv",   label:i=>LV[i]}
  ];
  function clearDim(k){
    if(k==="q"){ $("#q").value=""; state.q=""; $("#searchbox").classList.remove("has"); }
    else if(k==="targets"){
      state.targets=[]; pickedRegion=null;
      $("#figlabel").textContent="Ninguna región seleccionada";
      $("#figcount").textContent="1.324 movimientos";
      buildFigure();
    }
    else state[k]=[];
    syncChips(); syncPresets(); render(true);
  }
  function drawTokens(){
    const t = $("#tokens"); const out = [];
    if(state.q) out.push(`<button class="token" type="button" data-k="q">“${state.q}” <span class="x">✕</span></button>`);
    if(state.targets.length) out.push(`<button class="token" type="button" data-k="targets">${state.targets.join(" / ")} <span class="x">✕</span></button>`);
    DIMS.forEach(d=> state[d.k].forEach(v=>
      out.push(`<button class="token" type="button" data-k="${d.k}" data-v="${v}">${d.label(v)} <span class="x">✕</span></button>`)));
    if(out.length>1) out.push(`<button class="token all" type="button" data-k="__all">Limpiar todo</button>`);
    t.innerHTML = out.join("");
    const n = out.filter(o=>!o.includes("__all")).length;
    const rt = $("#railtoggle");
    if(rt) rt.textContent = n ? `Filtros · ${n}` : "Filtros";
  }
  $("#tokens").addEventListener("click", e=>{
    const b = e.target.closest(".token"); if(!b) return;
    const k = b.dataset.k;
    if(k==="__all"){ $("#reset").click(); return; }
    if(b.dataset.v !== undefined){
      const v = +b.dataset.v;
      state[k] = state[k].filter(x=>x!==v);
      syncChips(); syncPresets(); render(true);
    } else clearDim(k);
  });

  function countWithout(skip){
    return X.filter(x=>{
      if(skip!=="q" && state.q && !state.q.split(/\s+/).every(p=>x._q.includes(p))) return false;
      if(skip!=="body" && state.body.length && !state.body.includes(x.b)) return false;
      if(skip!=="fam"  && state.fam.length  && !state.fam.includes(famOf(x))) return false;
      if(skip!=="eq"   && state.eq.length   && !state.eq.includes(x.e)) return false;
      if(skip!=="lv"   && state.lv.length   && !state.lv.includes(x.l)) return false;
      if(skip!=="targets" && state.targets.length && !state.targets.includes(T[x.t])) return false;
      return true;
    }).length;
  }
  const DIM_ES = {q:"la búsqueda", body:"la zona", fam:"la familia", eq:"el equipo", lv:"el nivel", targets:"el músculo"};
  function drawEscapes(){
    const box = $("#grid .empty"); if(!box) return;
    const active = ["q","targets","body","fam","eq","lv"].filter(k=> k==="q" ? !!state.q : state[k].length);
    const opts = active.map(k=>({k, n:countWithout(k)})).filter(o=>o.n>0)
                       .sort((a,b)=> b.n-a.n).slice(0,3);
    if(!opts.length) return;
    box.insertAdjacentHTML("beforeend",
      `<div class="escapes">${opts.map(o=>
        `<button class="btn ghost sm" type="button" data-esc="${o.k}">Quitar ${DIM_ES[o.k]} · ${o.n.toLocaleString("es-CO")} resultados</button>`).join("")}</div>`);
  }
  $("#grid").addEventListener("click", e=>{
    const b = e.target.closest("[data-esc]"); if(!b) return;
    e.stopPropagation(); clearDim(b.dataset.esc);
  }, true);

  const _render = render;
  render = function(reset){ _render(reset); drawTokens(); drawEscapes(); };

  /* ── 5. hoja de filtros en móvil ──────────────────────────────────────── */
  const bar = $(".results-bar");
  bar.insertAdjacentHTML("afterbegin",
    `<button class="btn ghost sm" type="button" id="railtoggle">Filtros</button>`);
  const rail = $("#rail");
  function openRail(v){
    rail.classList.toggle("open", v);
    document.body.style.overflow = v ? "hidden" : "";
    if(v) $("#railclose").focus();
  }
  $("#railtoggle").addEventListener("click", ()=> openRail(true));
  $("#railclose").addEventListener("click", ()=> openRail(false));
  $("#railapply").addEventListener("click", ()=>{
    openRail(false);
    document.getElementById("atlas").scrollIntoView({behavior: RM?"auto":"smooth"});
  });
  addEventListener("keydown", e=>{ if(e.key==="Escape" && rail.classList.contains("open")) openRail(false); });

  /* ── 6. atajo de teclado para buscar ──────────────────────────────────── */
  addEventListener("keydown", e=>{
    if(e.key !== "/" || e.metaKey || e.ctrlKey) return;
    const t = e.target.tagName;
    if(t==="INPUT" || t==="TEXTAREA" || t==="SELECT") return;
    e.preventDefault();
    document.getElementById("atlas").scrollIntoView({behavior: RM?"auto":"smooth"});
    setTimeout(()=> $("#q").focus(), RM?0:420);
  });

  /* ── 7. ficha: por qué esta prescripción + alternativas ───────────────── */
  function why(x){
    const [sr,rp,rest,tempo] = x.x;
    const head = `${P[x.p]} sobre ${T[x.t].toLowerCase()}, ${E[x.e].toLowerCase()==="peso corporal" ? "con peso corporal" : "con "+E[x.e].toLowerCase()}.`;
    let tail;
    if(x.p<=5)      tail = `Mueve varias articulaciones a la vez y admite carga alta, así que se prescribe ${sr}×${rp} con ${rest} s de descanso y tempo ${tempo}: series cortas, descansos largos.`;
    else if(x.p===6) tail = `El core resiste más que produce movimiento, por eso rinde con series largas: ${sr}×${rp}, ${rest} s de descanso y tempo ${tempo}.`;
    else if(x.p>=8) tail = `Se programa por tiempo, no por repeticiones: ${sr} bloques de ${rp} con ${rest} s entre ellos.`;
    else            tail = `Trabaja una articulación aislada, donde la carga alta no aporta: ${sr}×${rp}, ${rest} s de descanso y tempo ${tempo}.`;
    return head + " " + tail;
  }
  function altsFor(x){
    let pool = X.filter(o=> o.i!==x.i && o.t===x.t && o.p===x.p && o.e!==x.e);
    if(pool.length<3) pool = pool.concat(X.filter(o=> o.i!==x.i && o.t===x.t && o.p!==x.p && !pool.includes(o)));
    const seen = new Set();
    return pool.slice().sort(rank)
      .filter(o=>{ if(seen.has(o.e)) return false; seen.add(o.e); return true; })
      .slice(0,3);
  }
  let execCtl = null;
  const _openSheet = openSheet, _closeSheet = closeSheet;
  closeSheet = function(){ if(execCtl){ execCtl.stop(); execCtl = null; } _closeSheet(); };
  openSheet = function(x){
    if(execCtl){ execCtl.stop(); execCtl = null; }
    _openSheet(x);
    const body = $("#sheetbody");
    const spec = $(".spec", body);
    spec.insertAdjacentHTML("afterend", `<p class="why">${why(x)}</p>`);
    const holder = document.createElement("div");
    spec.insertAdjacentElement("afterend", holder);
    execCtl = createExec(x, holder);
    body.insertAdjacentHTML("beforeend", bloqueHistorial(x));
    const alts = altsFor(x);
    if(alts.length){
      body.insertAdjacentHTML("beforeend", `<div class="block">
        <h4>Si no tienes ${E[x.e].toLowerCase()}</h4>
        <div class="alts">${alts.map(a=>`
          <button class="alt" type="button" data-alt="${a.i}" style="--fam:${famColor(a)}">
            <span class="glyph">${glyph(a,28)}</span>
            <span><span class="nm">${a.n}</span><span class="sub">${E[a.e]} · ${FAM_NAME[famOf(a)]} · ${LV[a.l]}</span></span>
            <span class="go">VER →</span>
          </button>`).join("")}</div></div>`);
    }
  };
  $("#sheetbody").addEventListener("click", e=>{
    const a = e.target.closest("[data-alt]"); if(!a) return;
    const it = X.find(o=>o.i===a.dataset.alt); if(it) openSheet(it);
  });

  /* ── 8. el manifiesto refleja tu sesión real ──────────────────────────── */
  window.__afterSession = function(it, sets){
    if(RIG) RIG.update(it);
    const dots = FAM_NAME.map((f,i)=>
      `<i class="${sets[i]>0?"on":""}" style="background:var(${FAM_VAR[i]})" title="${f}"></i>`).join("");
    $("#livedots").innerHTML = dots;
    const missing = FAM_NAME.filter((f,i)=> sets[i]===0);
    (window.__swap || ((e,v)=> e.innerHTML = v))($("#livetext"), !it.length
      ? "Aún no has elegido nada. Empieza por el atlas y esta lectura se encenderá."
      : missing.length
        ? `Vas por <b>${it.length}</b> ${it.length===1?"movimiento":"movimientos"}. Te falta ${missing.length===1?"la familia":"las familias"} <b>${missing.join(", ")}</b>.`
        : `<b>${it.length}</b> movimientos y las seis familias cubiertas. Eso es una sesión completa.`);
  };

  /* ── 9. formulario de valoración ──────────────────────────────────────── */
  const BK_EQ = ["Peso corporal","Mancuerna","Barra","Polea","Máquina","Banda","Multipower","Kettlebell"];
  const bkEq = new Set(["Peso corporal"]);
  let bkDays = 3;

  $("#bk-equipo").innerHTML = BK_EQ.map(n=>
    `<button class="chip" type="button" data-eq="${n}" aria-pressed="${bkEq.has(n)}">${n}</button>`).join("");
  $("#bk-equipo").addEventListener("click", e=>{
    const c = e.target.closest(".chip"); if(!c) return;
    const n = c.dataset.eq;
    bkEq.has(n) ? bkEq.delete(n) : bkEq.add(n);
    c.setAttribute("aria-pressed", String(bkEq.has(n)));
    if(tried) validate();
  });
  $("#bk-dias").addEventListener("click", e=>{
    const b = e.target.closest("button"); if(!b) return;
    bkDays = +b.dataset.d;
    $$("#bk-dias button").forEach(o=> o.setAttribute("aria-pressed", String(o===b)));
  });

  let tried = false;
  const okMail  = v => /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v);
  const okPhone = v => /^[\d\s()+-]{7,}$/.test(v) && v.replace(/\D/g,"").length>=7;
  function bad(id, isBad){
    const f = $("#fld-"+id);
    f.classList.toggle("bad", isBad);
    const inp = $("input, select", f);
    if(inp) inp.setAttribute("aria-invalid", String(isBad));
    return !isBad;
  }
  function validate(){
    const n = bad("nombre",  $("#bk-nombre").value.trim().length < 2);
    const v = $("#bk-contacto").value.trim();
    const c = bad("contacto", !(okMail(v) || okPhone(v)));
    const q = bad("equipo",  bkEq.size === 0);
    return n && c && q;
  }
  ["#bk-nombre","#bk-contacto"].forEach(sel=>
    $(sel).addEventListener("input", ()=>{ if(tried) validate(); }));

  const OBJ = {
    fuerza:      {label:"fuerza en los básicos", famOrder:[0,1,2,3,4,5], cap:3},
    hipertrofia: {label:"masa muscular",         famOrder:[0,1,2,3,5,4], cap:3},
    recomp:      {label:"recomposición",         famOrder:[2,0,1,3,5,4], cap:2},
    volver:      {label:"volver sin lesionarte", famOrder:[2,3,0,1,4,5], cap:1}
  };
  function buildPlan(){
    const eqIdxs = Array.from(bkEq).map(n=> E.indexOf(n)).filter(i=>i>=0);
    const obj = OBJ[$("#bk-obj").value];
    const howMany = bkDays<=2 ? 5 : bkDays===3 ? 6 : bkDays===4 ? 6 : 7;
    const chosen = [], ids = [], usedT = new Set();
    const order = obj.famOrder.concat(obj.famOrder);
    for(const f of order){
      if(chosen.length >= howMany) break;
      let pool = X.filter(x=> famOf(x)===f && !ids.includes(x.i) && eqIdxs.includes(x.e) && x.l<=obj.cap);
      if(!pool.length) pool = X.filter(x=> famOf(x)===f && !ids.includes(x.i) && eqIdxs.includes(x.e));
      if(!pool.length) pool = X.filter(x=> famOf(x)===f && !ids.includes(x.i));
      if(!pool.length) continue;
      pool = pool.slice().sort((a,b)=>
        (usedT.has(T[a.t])?1:0) - (usedT.has(T[b.t])?1:0) || rank(a,b));
      chosen.push(pool[0]); ids.push(pool[0].i); usedT.add(T[pool[0].t]);
    }
    return chosen;
  }
  let plan = [];
  $("#bookform").addEventListener("submit", e=>{
    e.preventDefault();
    tried = true;
    if(!validate()){
      const f = $(".field.bad"); if(f){ f.scrollIntoView({behavior:RM?"auto":"smooth", block:"center"});
        const i = $("input, select, .chip", f); if(i) i.focus(); }
      return;
    }
    plan = buildPlan();
    const obj = OBJ[$("#bk-obj").value];
    const mins = plan.reduce((a,x)=> a + baseSets(x)*40 + baseSets(x)*(x.x[2]||60), 480);
    $("#donetitle").textContent = `Gracias, ${$("#bk-nombre").value.trim().split(" ")[0]}.`;
    $("#donecopy").textContent = `Con tu equipo, ${bkDays} días por semana y ${obj.label} como objetivo, esta es la sesión de arranque que saldría del atlas. La revisamos juntos en la valoración.`;
    $("#doneday").textContent = `Sesión 1 de ${bkDays}`;
    $("#donemeta").textContent = `${plan.length} movimientos · ${Math.round(mins/60)} min`;
    $("#donelist").innerHTML = plan.map((x,i)=>`
      <li><span class="ix">${String(i+1).padStart(2,"0")}</span>
        <span>${x.n}<br><span class="fm" style="color:${famColor(x)}">${FAM_NAME[famOf(x)]}</span> <span class="fm" style="color:var(--ink-3)">· ${E[x.e]}</span></span>
        <span class="fm">${x.x[0]}×${x.x[1]}</span></li>`).join("");
    $("#bookform").classList.add("off");
    $("#bookdone").classList.add("on");
    $("#donetitle").focus();
  });
  $("#doneback").addEventListener("click", ()=>{
    $("#bookdone").classList.remove("on");
    $("#bookform").classList.remove("off");
    $("#bk-nombre").focus();
  });
  $("#doneload").addEventListener("click", ()=>{
    if(!plan.length) return;
    session = plan.slice(0,12).map(x=>({i:x.i, s:null}));
    save(); renderSession(true);
    toast("Sesión cargada desde tu valoración");
    document.getElementById("sesion").scrollIntoView({behavior: RM?"auto":"smooth"});
  });

  syncPresets();
  drawTokens();
}
