/*==REGISTRO==*/
/* ═══════════════════ REGISTRO Y PROGRESIÓN ══════════════════════════════
   Cada movimiento lleva su peso. Al registrar la sesión queda guardada con
   fecha, y la próxima vez el peso viene puesto: el último que levantaste,
   más el salto de disco si completaste todas las series. Todo en el propio
   navegador; no hay servidor al que mandarlo.                             */

const REG_KEY = "calibre.registro.v1";
let registro = [];
try{ registro = JSON.parse(localStorage.getItem(REG_KEY)) || []; }catch(e){ registro = []; }
const guardarRegistro = ()=>{ try{ localStorage.setItem(REG_KEY, JSON.stringify(registro)); }catch(e){} };

/* el salto mínimo razonable: disco de 1,25 por lado en compuestos, 1 kg suelto */
const salto = x => x.p <= 5 ? 2.5 : 1;

/* historial de un movimiento, del más reciente al más antiguo */
function historial(id){
  const out = [];
  for(let k = registro.length - 1; k >= 0; k--){
    const it = registro[k].items.find(o => o.i === id);
    if(it) out.push({ d: registro[k].d, ...it });
  }
  return out;
}
const ultimoPeso = id => { const h = historial(id); return h.length ? h[0].w : null; };
const mejorPeso  = id => historial(id).reduce((m, e)=> Math.max(m, e.w || 0), 0);

/* peso propuesto: el último, más el salto si la vez anterior se completó */
function sugerido(x){
  const h = historial(x.i);
  if(!h.length) return 0;
  const ult = h[0];
  return ult.completo ? +(ult.w + salto(x)).toFixed(1) : ult.w;
}

const kg = v => (v % 1 ? v.toFixed(1) : String(v)).replace(".", ",");
const volumenDe = items => items.reduce((a, o)=> a + (o.w || 0) * o.s * (parseInt(o.r, 10) || 8), 0);

function initRegistro(){
  const panel = $("#registro");
  if(!panel) return;

  /* ── barra de acciones de la sesión ─────────────────────────────────── */
  $("#regses").addEventListener("click", ()=>{
    const it = itemsOf();
    if(!it.length){ toast("No hay nada que registrar"); return; }
    const hoy = new Date().toISOString().slice(0, 10);
    registro.push({
      d: hoy,
      items: it.map((x, i)=> ({
        i: x.i, n: x.n, s: setsAt(i), r: x.x[1],
        w: session[i].w || 0, completo: true
      }))
    });
    if(registro.length > 60) registro = registro.slice(-60);
    guardarRegistro();
    pintarRegistro();
    renderSession();
    toast("Sesión registrada · " + kg(volumenDe(registro[registro.length-1].items)) + " kg de volumen");
  });

  $("#regborrar").addEventListener("click", ()=>{
    if(!registro.length) return;
    registro = []; guardarRegistro(); pintarRegistro(); renderSession();
    toast("Historial borrado");
  });

  /* ── historial: últimas sesiones y volumen ──────────────────────────── */
  function pintarRegistro(){
    const n = registro.length;
    $("#regvacio").hidden = n > 0;
    $("#reglista").hidden = n === 0;
    $("#regborrar").hidden = n === 0;
    if(!n) return;

    const vols = registro.map(s => volumenDe(s.items));
    const max = Math.max.apply(null, vols) || 1;
    const ult = registro.slice(-8);
    const off = registro.length - ult.length;

    $("#regbarras").innerHTML = ult.map((s, i)=>{
      const v = vols[off + i];
      return `<span class="reg-barra" style="--h:${Math.max(4, Math.round(100*v/max))}%"
                title="${s.d} · ${kg(Math.round(v))} kg"><i></i></span>`;
    }).join("");

    $("#regfilas").innerHTML = registro.slice().reverse().slice(0, 8).map(s=>{
      const v = Math.round(volumenDe(s.items));
      const f = new Date(s.d + "T12:00:00").toLocaleDateString("es-CO",
                  { day:"2-digit", month:"short" });
      return `<li>
        <span class="mono">${f}</span>
        <span>${s.items.length} movimientos</span>
        <span class="mono">${kg(v)} kg</span>
      </li>`;
    }).join("");

    const total = Math.round(vols.reduce((a, b)=> a + b, 0));
    $("#regtotal").textContent = kg(total) + " kg";
    $("#regcuenta").textContent = n;
  }

  window.__pintarRegistro = pintarRegistro;
  pintarRegistro();
}

/* ── bloque de historial dentro de la ficha del movimiento ─────────────── */
function bloqueHistorial(x){
  const h = historial(x.i);
  if(!h.length){
    return `<div class="block">
      <h4>Tu historial</h4>
      <p class="why">Todavía no has registrado este movimiento. Ponle peso en la sesión y regístrala: la próxima vez aparecerá aquí con el salto sugerido.</p>
    </div>`;
  }
  const mejor = mejorPeso(x.i);
  const prox = sugerido(x);
  const max = Math.max.apply(null, h.map(e=> e.w || 0)) || 1;
  return `<div class="block">
    <h4>Tu historial · ${h.length} ${h.length === 1 ? "registro" : "registros"}</h4>
    <dl class="spec">
      <div><dt>Última</dt><dd>${kg(h[0].w)}<span style="font-size:.6em"> kg</span></dd></div>
      <div><dt>Mejor</dt><dd>${kg(mejor)}<span style="font-size:.6em"> kg</span></dd></div>
      <div><dt>Siguiente</dt><dd>${kg(prox)}<span style="font-size:.6em"> kg</span></dd></div>
      <div><dt>Series</dt><dd>${h[0].s}×${h[0].r}</dd></div>
    </dl>
    <div class="hist">
      ${h.slice(0, 8).reverse().map(e=>`
        <span class="hist-b" style="--h:${Math.max(6, Math.round(100*(e.w||0)/max))}%"
              title="${e.d} · ${kg(e.w)} kg"><i></i></span>`).join("")}
    </div>
  </div>`;
}
