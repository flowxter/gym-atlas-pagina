/*==CUENTA==*/
/* ═══════════════════ CUENTA · perfiles en el dispositivo ════════════════
   El sitio no tiene servidor, así que tampoco tiene contraseñas: lo que hay
   es varios perfiles guardados en este navegador, para que dos personas que
   comparten un portátil no se pisen la rutina ni el plan de comidas.
   Se dice tal cual en pantalla; llamarlo "iniciar sesión" sería mentir.

   Al cambiar de perfil se guarda lo del perfil que sale y se carga lo del
   que entra, y se recarga la página: así ningún módulo tiene que enterarse
   de que los perfiles existen.                                            */

const CKEY  = "brujula.cuenta.v1";
const CDATO = ["calibre.sesion.v2", "calibre.sesion.v1", "calibre.perfil.v1",
               "calibre.registro.v1", "brujula.nutricion.v1"];
const CCOLOR = ["#4f8cff","#2f9e6d","#c4543f","#c99a2e","#8b5cff","#d2608f"];

let cuenta = { activo:null, lista:[], bienvenida:false };

function cuLeer(){
  try{
    const g = JSON.parse(localStorage.getItem(CKEY) || "null");
    if(g && Array.isArray(g.lista)) cuenta = Object.assign(cuenta, g);
  }catch(e){}
}
function cuEscribir(){
  try{ localStorage.setItem(CKEY, JSON.stringify(cuenta)); }catch(e){}
}
const cuActivo = () => cuenta.lista.find(p => p.id === cuenta.activo) || null;

/* el almacén de cada perfil vive aparte; las claves vivas son siempre las
   del perfil activo, para no tocar el resto del código */
const cuCaja = id => "brujula.caja." + id;
function cuVolcar(id){
  if(!id) return;
  const caja = {};
  for(const k of CDATO){
    try{ const v = localStorage.getItem(k); if(v !== null) caja[k] = v; }catch(e){}
  }
  try{ localStorage.setItem(cuCaja(id), JSON.stringify(caja)); }catch(e){}
}
function cuCargar(id){
  let caja = {};
  try{ caja = JSON.parse(localStorage.getItem(cuCaja(id)) || "{}"); }catch(e){}
  for(const k of CDATO){
    try{ if(k in caja) localStorage.setItem(k, caja[k]); else localStorage.removeItem(k); }catch(e){}
  }
}
function cuCambiar(id){
  if(id === cuenta.activo) return;
  cuVolcar(cuenta.activo);
  cuenta.activo = id;
  cuEscribir();
  cuCargar(id);
  location.reload();
}
function cuCrear(nombre){
  const n = (nombre || "").trim().slice(0, 22) || "Invitado";
  const id = "p" + Date.now().toString(36) + Math.floor(Math.random()*900+100);
  cuVolcar(cuenta.activo);
  cuenta.lista.push({ id, n, c: CCOLOR[cuenta.lista.length % CCOLOR.length] });
  cuenta.activo = id;
  cuEscribir();
  cuCargar(id);           /* perfil nuevo: empieza en blanco */
  return id;
}
function cuBorrar(id){
  cuenta.lista = cuenta.lista.filter(p => p.id !== id);
  try{ localStorage.removeItem(cuCaja(id)); }catch(e){}
  if(cuenta.activo === id){
    cuenta.activo = cuenta.lista.length ? cuenta.lista[0].id : null;
    cuEscribir();
    if(cuenta.activo) cuCargar(cuenta.activo); else CDATO.forEach(k => {
      try{ localStorage.removeItem(k); }catch(e){}
    });
    location.reload();
    return;
  }
  cuEscribir();
  cuPintar();
}

const cuInicial = p => (p.n.trim()[0] || "?").toUpperCase();

function cuPintar(){
  const btn = $("#cu-btn"), panel = $("#cu-panel");
  if(!btn) return;
  const a = cuActivo();
  btn.innerHTML = a
    ? `<span class="cu-av" style="--c:${a.c}">${cuInicial(a)}</span>
       <span class="cu-nom">${a.n}</span>`
    : `<span class="cu-av cu-av-off">+</span><span class="cu-nom">Entrar</span>`;
  btn.setAttribute("aria-label", a ? "Perfil de " + a.n + ". Cambiar de perfil" : "Crear un perfil");
  if(!panel) return;
  panel.innerHTML = `
    <p class="cu-tit">Perfiles en este dispositivo</p>
    <ul class="cu-lista">
      ${cuenta.lista.map(p => `
        <li>
          <button type="button" class="cu-fila" data-ir="${p.id}"
                  aria-current="${p.id === cuenta.activo}">
            <span class="cu-av" style="--c:${p.c}">${cuInicial(p)}</span>
            <span>${p.n}</span>
          </button>
          <button type="button" class="cu-x" data-quitar="${p.id}"
                  aria-label="Borrar el perfil de ${p.n}">✕</button>
        </li>`).join("") || `<li class="cu-nada">Todavía no hay ninguno.</li>`}
    </ul>
    <form class="cu-nuevo" id="cu-nuevo">
      <label class="sr-only" for="cu-nombre">Nombre del perfil</label>
      <input id="cu-nombre" type="text" maxlength="22" placeholder="Tu nombre"
             autocomplete="given-name">
      <button class="btn sm" type="submit">Crear</button>
    </form>
    <p class="cu-nota">Se guardan solo en este navegador. No hay contraseña ni
      servidor, así que nadie más puede verlos — y si borras los datos del
      navegador, se van con ellos.</p>`;
}

function cuAbrir(v){
  const w = $("#cu-wrap"); if(!w) return;
  const abierto = v === undefined ? !w.classList.contains("open") : v;
  w.classList.toggle("open", abierto);
  $("#cu-btn").setAttribute("aria-expanded", String(abierto));
  if(abierto){ const i = $("#cu-nombre"); if(i && !cuenta.lista.length) i.focus(); }
}

/* ── bienvenida ───────────────────────────────────────────────────────── */
function cuBienvenida(){
  const ov = $("#bienvenida");
  if(!ov) return;
  const yaUsado = cuenta.bienvenida || cuenta.lista.length
    || CDATO.some(k => { try{ return localStorage.getItem(k); }catch(e){ return false; } });
  if(yaUsado) return;
  ov.hidden = false;
  document.documentElement.classList.add("sin-scroll");
  const cerrar = destino => {
    cuenta.bienvenida = true;
    const n = $("#bi-nombre");
    if(n && n.value.trim()) cuCrear(n.value);
    cuEscribir();
    ov.hidden = true;
    document.documentElement.classList.remove("sin-scroll");
    cuPintar();
    if(destino) location.hash = destino;
  };
  ov.addEventListener("click", e => {
    const b = e.target.closest("[data-ir-a]");
    if(b){ cerrar(b.dataset.irA); return; }
    if(e.target.closest("#bi-saltar") || e.target === ov) cerrar("");
  });
  ov.addEventListener("keydown", e => { if(e.key === "Escape") cerrar(""); });
  const f = $("#bi-form");
  if(f) f.addEventListener("submit", e => { e.preventDefault(); cerrar("#empezar"); });
}

function initCuenta(){
  cuLeer();
  if(cuenta.activo && !cuActivo()) cuenta.activo = null;
  cuPintar();
  cuBienvenida();

  const btn = $("#cu-btn"), wrap = $("#cu-wrap");
  if(!btn) return;
  btn.addEventListener("click", e => { e.stopPropagation(); cuAbrir(); });
  wrap.addEventListener("click", e => {
    const ir = e.target.closest("[data-ir]"), qu = e.target.closest("[data-quitar]");
    if(ir) cuCambiar(ir.dataset.ir);
    else if(qu) cuBorrar(qu.dataset.quitar);
  });
  wrap.addEventListener("submit", e => {
    if(e.target.id !== "cu-nuevo") return;
    e.preventDefault();
    const i = $("#cu-nombre");
    cuCrear(i ? i.value : "");
    cuPintar(); cuAbrir(false);
    location.reload();
  });
  document.addEventListener("click", e => {
    if(!e.target.closest("#cu-wrap")) cuAbrir(false);
  });
  document.addEventListener("keydown", e => { if(e.key === "Escape") cuAbrir(false); });
  /* al salir se guarda lo del perfil activo */
  addEventListener("pagehide", () => cuVolcar(cuenta.activo));
}
