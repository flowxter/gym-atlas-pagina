/*==PERFIL==*/
/* ═══════════════════ TEST DE PERFIL Y RUTINA ════════════════════════════
   Cuatro preguntas antes del catálogo. De ahí sale un reparto semanal real
   —no una lista— con la prescripción ajustada al objetivo y filtrado por el
   equipo disponible. El perfil se guarda y filtra el atlas después.       */

const OBJETIVOS = {
  fuerza:      { n:"Ganar fuerza",        sets:5, reps:"3–5",   rest:180, tempo:"3-1-1", cap:3,
                 nota:"Series cortas y descansos largos: la carga manda." },
  hipertrofia: { n:"Ganar masa muscular", sets:4, reps:"8–12",  rest:90,  tempo:"3-0-1", cap:3,
                 nota:"Rango medio y descanso moderado: el volumen manda." },
  resistencia: { n:"Ganar resistencia",   sets:3, reps:"15–20", rest:45,  tempo:"2-0-2", cap:2,
                 nota:"Repeticiones altas y descansos cortos." },
  volver:      { n:"Volver a entrenar",   sets:3, reps:"10–12", rest:90,  tempo:"3-1-1", cap:1,
                 nota:"Movimientos sencillos y carga conservadora." }
};

/* familias por día según los días disponibles: 0 empuje 1 tracción
   2 rodilla 3 cadera 4 core 5 accesorio                                  */
const REPARTOS = {
  2: { n:"Cuerpo completo, dos días",
       dias:[ {t:"Día 1 · Cuerpo completo", f:[0,1,2,3,4]},
              {t:"Día 2 · Cuerpo completo", f:[1,0,3,2,4]} ] },
  3: { n:"Cuerpo completo, tres días",
       dias:[ {t:"Día 1 · Énfasis empuje",   f:[0,2,1,4,5]},
              {t:"Día 2 · Énfasis tracción", f:[1,3,0,4,5]},
              {t:"Día 3 · Énfasis pierna",   f:[2,3,0,1,4]} ] },
  4: { n:"Torso y pierna, cuatro días",
       dias:[ {t:"Día 1 · Torso",  f:[0,1,0,1,5]},
              {t:"Día 2 · Pierna", f:[2,3,2,4,5]},
              {t:"Día 3 · Torso",  f:[1,0,1,0,5]},
              {t:"Día 4 · Pierna", f:[3,2,3,4,5]} ] },
  5: { n:"Empuje, tracción y pierna",
       dias:[ {t:"Día 1 · Empuje",  f:[0,0,5,5,4]},
              {t:"Día 2 · Tracción",f:[1,1,5,5,4]},
              {t:"Día 3 · Pierna",  f:[2,3,2,3,4]},
              {t:"Día 4 · Torso",   f:[0,1,0,1,5]},
              {t:"Día 5 · Pierna",  f:[3,2,4,5,5]} ] }
};

function initPerfil(){
  const KEY = "calibre.perfil.v1";
  /* por defecto, el equipo de un gimnasio corriente: si arrancara solo con
     peso corporal, la primera rutina saldría empobrecida sin avisar     */
  let perfil = { dias:3, obj:"hipertrofia", zonas:[],
                 equipo:["Peso corporal","Mancuerna","Barra"] };
  try{ const g = JSON.parse(localStorage.getItem(KEY)); if(g) perfil = Object.assign(perfil, g); }catch(e){}

  const EQ = ["Peso corporal","Mancuerna","Barra","Polea","Máquina","Banda","Multipower","Kettlebell"];
  const ZONAS = FAM_NAME;

  /* ── formulario ───────────────────────────────────────────────────────── */
  $("#pf-dias").innerHTML = [2,3,4,5].map(d=>
    `<button type="button" data-d="${d}" aria-pressed="${d===perfil.dias}">${d===5?"5+":d}</button>`).join("");
  $("#pf-obj").innerHTML = Object.entries(OBJETIVOS).map(([k,v])=>
    `<button class="chip" type="button" data-o="${k}" aria-pressed="${k===perfil.obj}">${v.n}</button>`).join("");
  $("#pf-zonas").innerHTML = ZONAS.map((z,i)=>
    `<button class="chip" type="button" data-z="${i}" aria-pressed="${perfil.zonas.includes(i)}"><span class="dot" style="background:var(${FAM_VAR[i]})"></span>${z}</button>`).join("");
  $("#pf-equipo").innerHTML = EQ.map(n=>
    `<button class="chip" type="button" data-e="${n}" aria-pressed="${perfil.equipo.includes(n)}">${n}</button>`).join("");

  $("#pf-dias").addEventListener("click", e=>{
    const b = e.target.closest("button"); if(!b) return;
    perfil.dias = +b.dataset.d;
    $$("#pf-dias button").forEach(o=> o.setAttribute("aria-pressed", String(o===b)));
  });
  $("#pf-obj").addEventListener("click", e=>{
    const b = e.target.closest(".chip"); if(!b) return;
    perfil.obj = b.dataset.o;
    $$("#pf-obj .chip").forEach(o=> o.setAttribute("aria-pressed", String(o===b)));
  });
  const multi = (sel, campo, clave, cast) => $(sel).addEventListener("click", e=>{
    const b = e.target.closest(".chip"); if(!b) return;
    const v = cast(b.dataset[clave]);
    const i = perfil[campo].indexOf(v);
    i >= 0 ? perfil[campo].splice(i,1) : perfil[campo].push(v);
    b.setAttribute("aria-pressed", String(perfil[campo].includes(v)));
  });
  multi("#pf-zonas", "zonas", "z", Number);
  multi("#pf-equipo", "equipo", "e", String);

  /* ── construcción del reparto ─────────────────────────────────────────── */
  /* el equipo que admite carga progresiva: lo que un objetivo de fuerza o de
     masa necesita en los movimientos principales                          */
  const CARGABLE = ["Barra","Barra olímpica","Barra hexagonal","Multipower",
                    "Barra EZ","Máquina","Polea","Kettlebell","Mancuerna",
                    "Balón medicinal","Lastre","Banda"];
  const carga = x => { const i = CARGABLE.indexOf(E[x.e]); return i < 0 ? 99 : i; };

  function elegir(fam, usados, eqIdx, obj, esAccesorio){
    const base = x => famOf(x)===fam && !usados.has(x.i);
    let pool = X.filter(x=> base(x) && eqIdx.includes(x.e) && x.l<=obj.cap);
    if(!pool.length) pool = X.filter(x=> base(x) && eqIdx.includes(x.e));
    if(!pool.length) pool = X.filter(x=> base(x));
    if(!pool.length) return null;

    /* un accesorio es trabajo de aislamiento, no acondicionamiento: sin esto
       el hueco lo llenaba un burpee en una rutina de hipertrofia          */
    if(esAccesorio && obj !== OBJETIVOS.resistencia){
      const aisl = pool.filter(x=> x.p === 7);
      if(aisl.length) pool = aisl;
    }
    /* fuerza y masa piden peso externo en los principales; volver a entrenar
       y resistencia prefieren lo simple                                    */
    const quiereCarga = obj === OBJETIVOS.fuerza || obj === OBJETIVOS.hipertrofia;
    /* al volver de un parón el nivel manda sobre todo lo demás: sin esto, un
       movimiento canónico pero exigente ganaba por ser canónico            */
    if(obj === OBJETIVOS.volver){
      /* aquí no gana el movimiento más canónico sino el más accesible: una
         dominada es un clásico y aun así una mala primera sesión           */
      return pool.slice().sort((a,b)=> a.l - b.l || simp(a) - simp(b)
                                       || a.n.localeCompare(b.n,"es"))[0];
    }
    return pool.slice().sort((a,b)=>
      (quiereCarga ? carga(a) - carga(b) : carga(b) - carga(a)) || rank(a,b))[0];
  }

  function construir(){
    const obj = OBJETIVOS[perfil.obj];
    const rep = REPARTOS[perfil.dias];
    const eqIdx = perfil.equipo.map(n=> E.indexOf(n)).filter(i=> i>=0);
    const usados = new Set();
    return {
      reparto: rep.n, obj,
      dias: rep.dias.map(d=>{
        const items = [];
        const idx = eqIdx.length ? eqIdx : E.map((_,i)=>i);
        d.f.forEach(f=>{
          const x = elegir(f, usados, idx, obj, f === 5);
          if(x){ usados.add(x.i); items.push(x); }
        });
        /* si la persona priorizó familias, se añade un accesorio de la primera */
        if(perfil.zonas.length){
          const extra = elegir(perfil.zonas[0], usados, idx, obj, true);
          if(extra){ usados.add(extra.i); items.push(extra); }
        }
        return { t:d.t, items };
      })
    };
  }

  let plan = null;

  function pintar(silencioso){
    plan = construir();
    const o = plan.obj;
    const mins = d => Math.round(d.items.reduce((a,x)=> a + o.sets*40 + o.sets*o.rest, 480)/60);
    $("#pf-titulo").textContent = plan.reparto;
    $("#pf-resumen").innerHTML =
      `<b>${o.n}</b> · ${perfil.dias === 5 ? "cinco o más" : ["","","dos","tres","cuatro"][perfil.dias]} días por semana ·
       <b>${o.sets}×${o.reps}</b>, ${o.rest} s de descanso, tempo ${o.tempo}. ${o.nota}`;
    $("#pf-dias-out").innerHTML = plan.dias.map((d,i)=>`
      <article class="pf-dia">
        <header>
          <h4>${d.t}</h4>
          <span class="mono">${d.items.length} movimientos · ${mins(d)} min</span>
        </header>
        <ol>${d.items.map((x,j)=>`
          <li>
            <span class="ix mono">${String(j+1).padStart(2,"0")}</span>
            <span><span class="nm">${x.n}</span>
              <span class="fm mono" style="color:${famColor(x)}">${FAM_NAME[famOf(x)]}</span>
              <span class="fm mono" style="color:var(--ink-3)"> · ${E[x.e]}</span></span>
            <span class="mono">${o.sets}×${o.reps}</span>
          </li>`).join("")}</ol>
        <button class="btn ghost sm" type="button" data-cargar="${i}">Cargar en mi sesión</button>
      </article>`).join("");
    $("#pf-salida").hidden = false;
    if(!silencioso) $("#pf-salida").scrollIntoView({behavior: RM ? "auto" : "smooth", block:"nearest"});
    try{ localStorage.setItem(KEY, JSON.stringify(perfil)); }catch(e){}
    /* el perfil pasa a filtrar el atlas por el equipo declarado */
    const idx = perfil.equipo.map(n=> E.indexOf(n)).filter(i=> i>=0);
    if(idx.length && idx.length < E.length){ state.eq = idx; syncChips(); render(true); }
  }

  $("#pf-ver").addEventListener("click", ()=> pintar(false));
  $("#pf-dias-out").addEventListener("click", e=>{
    const b = e.target.closest("[data-cargar]"); if(!b || !plan) return;
    const d = plan.dias[+b.dataset.cargar];
    session = d.items.slice(0,12).map(x=>({ i:x.i, s:plan.obj.sets }));
    save(); renderSession(true);
    toast(d.t + " cargado en tu sesión");
    document.getElementById("sesion").scrollIntoView({behavior: RM ? "auto" : "smooth"});
  });
  $("#pf-reset").addEventListener("click", ()=>{
    try{ localStorage.removeItem(KEY); }catch(e){}
    $("#pf-salida").hidden = true;
    toast("Perfil borrado");
  });

  /* si ya había perfil guardado, se muestra la rutina al llegar */
  /* si ya había perfil guardado, la rutina aparece hecha, sin mover la página */
  let guardado = false;
  try{ guardado = !!localStorage.getItem(KEY); }catch(e){}
  if(guardado) pintar(true);
}
