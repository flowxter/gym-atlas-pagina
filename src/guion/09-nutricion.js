/*==NUTRI==*/
/* ═══════════════════════ ALIMENTACIÓN ═══════════════════════════════════
   Orientación, no prescripción. El módulo arma un día de comidas con
   recetas ya escritas, respetando lo que la persona no quiere comer y
   favoreciendo lo que sí. Nunca inventa cantidades fuera de las recetas
   ni promete resultados: el aviso de revisión profesional es parte del
   diseño, no una nota al pie.                                            */

const NUT = /*__NUTRI__*/;
const NFAM = NUT.familias, REC = NUT.recetas;

const NKEY = "brujula.nutricion.v1";
const FACTOR = { bajar:26, mantener:31, subir:36 };
const OBJ_TXT = {
  bajar:   "perder grasa manteniendo músculo",
  mantener:"mantener el peso y rendir mejor",
  subir:   "ganar masa muscular"
};
const DIETAS = [
  ["vegetariano", "Vegetariano"],
  ["vegano",      "Vegano"],
  ["sin-lactosa", "Sin lactosa"],
  ["sin-gluten",  "Sin gluten"]
];
const TIPOS = [["desayuno","Desayuno"],["almuerzo","Almuerzo"],
               ["cena","Cena"],["snack","Snack"]];

let nut = { obj:"mantener", peso:70, comidas:3, dieta:[], gusta:[], nogusta:[], plan:null };
let semilla = 1;

function nutCargar(){
  try{
    const g = JSON.parse(localStorage.getItem(NKEY) || "null");
    if(g && typeof g === "object") nut = Object.assign(nut, g);
  }catch(e){}
}
function nutGuardar(){
  try{ localStorage.setItem(NKEY, JSON.stringify(nut)); }catch(e){}
}

/* objetivos del día a partir del peso. Rangos de consenso, redondeados:
   no son una pauta individual y así se dice en pantalla. */
function nutObjetivos(){
  const kcal = Math.round(nut.peso * FACTOR[nut.obj] / 10) * 10;
  const prot = Math.round(nut.peso * 1.8);
  return { kcal, prot };
}

/* ── elegibilidad ─────────────────────────────────────────────────────── */
function nutSirve(r){
  if(nut.nogusta.some(f => r.e.indexOf(f) >= 0)) return false;
  for(const d of nut.dieta){
    if(d === "vegetariano" && r.g2.indexOf("vegetariano") < 0 && r.g2.indexOf("vegano") < 0) return false;
    if(d === "vegano"      && r.g2.indexOf("vegano") < 0) return false;
    if(d === "sin-lactosa" && r.e.indexOf("lacteo") >= 0) return false;
    if(d === "sin-gluten"  && r.e.indexOf("gluten") >= 0) return false;
  }
  return true;
}
function nutAfinidad(r){
  return r.e.reduce((s,f) => s + (nut.gusta.indexOf(f) >= 0 ? 1 : 0), 0);
}

/* azar con semilla: "otra combinación" da siempre la misma secuencia,
   así que el plan se puede reproducir y contar en la sustentación */
function rndN(){
  semilla = (semilla*1103515245 + 12345) & 0x7fffffff;
  return semilla / 0x7fffffff;
}

function nutArmar(){
  const objetivos = nutObjetivos();
  const porTipo = {};
  for(const [t] of TIPOS){
    porTipo[t] = REC.filter(r => r.t === t && nutSirve(r))
                    .sort((a,b) => nutAfinidad(b) - nutAfinidad(a));
  }
  const faltan = TIPOS.filter(([t]) => t !== "snack" && !porTipo[t].length).map(([,n]) => n);
  if(faltan.length) return { error:faltan };

  const nSnack = Math.max(0, Math.min(2, nut.comidas - 3));
  if(nSnack && !porTipo.snack.length) return { error:["Snack"] };

  /* se prueban combinaciones y gana la que más se acerca a las calorías
     del día sin quedarse corta de proteína */
  const toma = (lista, n) => {
    const pool = lista.slice(0, Math.max(n + 3, Math.ceil(lista.length*0.7)));
    const out = [];
    while(out.length < n && pool.length){
      out.push(pool.splice(Math.floor(rndN()*pool.length), 1)[0]);
    }
    return out;
  };
  /* las recetas están escritas para una porción normal. Tres comidas de
     tamaño normal no llegan a 2.000 kcal, así que el plan ajusta la porción
     entera del día igual que haría cualquier pauta real, en vez de fingir
     que las cuentas cuadran solas. */
  const factorDe = k => Math.max(0.75, Math.min(1.75,
                        Math.round(objetivos.kcal / k * 10) / 10));
  let mejor = null;
  for(let intento = 0; intento < 140; intento++){
    const comidas = [ toma(porTipo.desayuno,1)[0], toma(porTipo.almuerzo,1)[0],
                      toma(porTipo.cena,1)[0] ].concat(toma(porTipo.snack, nSnack));
    if(comidas.some(c => !c)) continue;
    const k0 = comidas.reduce((s,c) => s + c.k, 0);
    const f  = factorDe(k0);
    const k  = k0 * f, pr = comidas.reduce((s,c) => s + c.p, 0) * f;
    const coste = Math.abs(k - objetivos.kcal)
                + Math.max(0, objetivos.prot - pr) * 6
                - comidas.reduce((s,c) => s + nutAfinidad(c), 0) * 12;
    if(!mejor || coste < mejor.coste) mejor = { comidas, f, coste };
  }
  if(!mejor) return { error:["una combinación completa"] };
  const f = mejor.f;
  mejor.comidas.sort((a,b) => "desayuno almuerzo cena snack".indexOf(a.t)
                            - "desayuno almuerzo cena snack".indexOf(b.t));
  const suma = campo => Math.round(mejor.comidas.reduce((s,c) => s + c[campo], 0) * f);
  return {
    comidas: mejor.comidas.map(c => c.i), factor: f,
    kcal: suma("k"), prot: suma("p"), carb: suma("c"), gras: suma("g"),
    min:  mejor.comidas.reduce((s,c) => s + c.m, 0)
  };
}

/* ── pintado ──────────────────────────────────────────────────────────── */
function nutPintar(){
  const salida = $("#nu-salida");
  if(!salida) return;
  const objetivos = nutObjetivos();
  const meta = $("#nu-meta");
  if(meta){
    meta.innerHTML = `Para <b>${nut.peso} kg</b> y ${OBJ_TXT[nut.obj]}, el día ronda
      <b>${objetivos.kcal} kcal</b> y <b>${objetivos.prot} g</b> de proteína.`;
  }
  const p = nut.plan;
  if(!p){ salida.hidden = true; return; }
  salida.hidden = false;

  if(p.error){
    salida.innerHTML = `<p class="nu-vacio">No queda ninguna receta de
      <b>${p.error.join(", ").toLowerCase()}</b> con lo que has descartado.
      Quita alguna restricción y vuelve a intentarlo.</p>`;
    return;
  }
  const recetas = p.comidas.map(i => REC.find(r => r.i === i)).filter(Boolean);
  const nombreTipo = t => (TIPOS.find(x => x[0] === t) || [,t])[1];
  const dk = p.kcal - objetivos.kcal;
  const signo = dk > 0 ? "+" : "";

  salida.innerHTML = `
    <div class="nu-res">
      <div class="nu-tot">
        <span><b>${p.kcal}</b> kcal <i>${signo}${dk} frente al objetivo</i></span>
        <span><b>${p.prot}</b> g proteína</span>
        <span><b>${p.carb}</b> g carbohidrato</span>
        <span><b>${p.gras}</b> g grasa</span>
        <span><b>${p.min}</b> min de cocina</span>
      </div>
      ${p.factor === 1 ? "" : `<p class="nu-porcion">Porciones al
        <b>${Math.round(p.factor*100)} %</b> de lo que dice cada receta, para que el
        día cuadre con tu objetivo.</p>`}
      <div class="nu-barra" role="img"
           aria-label="Reparto: ${p.prot} g de proteína, ${p.carb} g de carbohidrato, ${p.gras} g de grasa">
        ${[["p",p.prot*4],["c",p.carb*4],["g",p.gras*9]].map(([k,v]) =>
          `<i data-m="${k}" style="flex:${v}"></i>`).join("")}
      </div>
    </div>
    <ol class="nu-lista">
      ${recetas.map(r => `
        <li class="nu-card">
          <span class="nu-tipo">${nombreTipo(r.t)}</span>
          <h4>${r.n}</h4>
          <p class="nu-mac"><b>${Math.round(r.k*p.factor)}</b> kcal ·
            ${Math.round(r.p*p.factor)} P · ${Math.round(r.c*p.factor)} C ·
            ${Math.round(r.g*p.factor)} G · ${r.m} min</p>
          <ul class="nu-ing">${r.ing.map(x => `<li>${x}</li>`).join("")}</ul>
        </li>`).join("")}
    </ol>
    <details class="nu-mercado">
      <summary>Lista de mercado del día (${recetas.reduce((s,r) => s + r.ing.length, 0)} cosas)</summary>
      <ul>${recetas.flatMap(r => r.ing).map(x => `<li>${x}</li>`).join("")}</ul>
    </details>`;
}

function nutChips(){
  const g = $("#nu-gustos"), d = $("#nu-dieta");
  if(g) g.innerHTML = NFAM.map(([k,n]) => {
    const est = nut.nogusta.indexOf(k) >= 0 ? "no" : nut.gusta.indexOf(k) >= 0 ? "si" : "";
    const txt = est === "no" ? "No me gusta" : est === "si" ? "Me gusta" : "Sin preferencia";
    return `<button type="button" class="nu-chip" data-fam="${k}" data-est="${est}"
             aria-label="${n}: ${txt}. Pulsa para cambiar"><span>${n}</span></button>`;
  }).join("");
  if(d) d.innerHTML = DIETAS.map(([k,n]) =>
    `<button type="button" class="chip" data-dieta="${k}"
      aria-pressed="${nut.dieta.indexOf(k) >= 0}">${n}</button>`).join("");
}

function initNutricion(){
  if(!$("#nutricion")) return;
  nutCargar();

  const segObj = $("#nu-obj"), segCom = $("#nu-comidas"), peso = $("#nu-peso");
  if(segObj) segObj.innerHTML = [["bajar","Perder grasa"],["mantener","Mantener"],
                                 ["subir","Ganar músculo"]].map(([k,n]) =>
    `<button type="button" data-obj="${k}" aria-pressed="${nut.obj===k}">${n}</button>`).join("");
  if(segCom) segCom.innerHTML = [3,4,5].map(n =>
    `<button type="button" data-com="${n}" aria-pressed="${nut.comidas===n}">${n}</button>`).join("");
  const pintaPeso = () => {
    if(!peso) return;
    peso.value = nut.peso;
    const o = peso.parentNode.querySelector("output");
    if(o) o.value = nut.peso + " kg";
  };
  pintaPeso();
  nutChips();
  nutPintar();

  const sec = $("#nutricion");
  sec.addEventListener("click", e => {
    const b = e.target.closest("button"); if(!b) return;

    if(b.dataset.obj){
      nut.obj = b.dataset.obj;
      $$("[data-obj]", sec).forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    }else if(b.dataset.com){
      nut.comidas = +b.dataset.com;
      $$("[data-com]", sec).forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    }else if(b.dataset.fam){
      /* tres estados: sin preferencia → me gusta → no me gusta */
      const k = b.dataset.fam, est = b.dataset.est;
      nut.gusta = nut.gusta.filter(x => x !== k);
      nut.nogusta = nut.nogusta.filter(x => x !== k);
      if(est === "")        nut.gusta.push(k);
      else if(est === "si") nut.nogusta.push(k);
      nutChips();
    }else if(b.dataset.dieta){
      const k = b.dataset.dieta, i = nut.dieta.indexOf(k);
      if(i >= 0) nut.dieta.splice(i,1); else nut.dieta.push(k);
      nutChips();
    }else if(b.id === "nu-armar" || b.id === "nu-otra"){
      if(b.id === "nu-armar") semilla = Date.now() & 0x7fffffff;
      nut.plan = nutArmar();
      nutPintar();
      if(b.id === "nu-armar") $("#nu-salida").scrollIntoView({ behavior:"smooth", block:"nearest" });
    }else if(b.id === "nu-borrar"){
      nut = { obj:"mantener", peso:70, comidas:3, dieta:[], gusta:[], nogusta:[], plan:null };
      try{ localStorage.removeItem(NKEY); }catch(e){}
      initNutricion();
      return;
    }else return;
    nutGuardar();
  });

  if(peso) peso.addEventListener("input", () => {
    const v = Math.max(35, Math.min(200, +peso.value || 70));
    nut.peso = v; nutPintar(); nutGuardar();
  });
}
