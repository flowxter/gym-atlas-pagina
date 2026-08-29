/*==BOOT==*/
/* ═══════════════════ coreografía, revelados y micro-interacciones ═══════ */
function initMotion(){

  /* ── 1. carga: seis pasos en 900 ms ────────────────────────────────────── */
  const root = document.documentElement;
  requestAnimationFrame(()=> requestAnimationFrame(()=>{
    root.classList.remove("boot");
    /* si la pestaña nació oculta el primer fotograma llega tarde: entonces no
       hay coreografía que reproducir, solo contenido visible */
    if(performance.now() > 1500) return;
    root.classList.add("play");
    setTimeout(()=> root.classList.remove("play"), 2200);
  }));

  /* ── 2. escalonado de los revelados al desplazar ───────────────────────── */
  $$(".rv").forEach(g=> Array.from(g.children).forEach((c,i)=> c.style.setProperty("--i", i)));

  /* ── 3. intercambio de texto: lo viejo sale, lo nuevo entra ────────────── */
  function swap(el, html){
    if(!el) return;
    if(RM || el.innerHTML === html){ el.innerHTML = html; return; }
    const w = el.querySelector(".swap");
    const put = () => { el.innerHTML = `<span class="swap in">${html}</span>`;
      requestAnimationFrame(()=> requestAnimationFrame(()=> $(".swap", el).classList.remove("in"))); };
    if(!w){ put(); return; }
    w.classList.add("out");
    setTimeout(put, 130);
  }
  window.__swap = swap;

  /* ── 4. cambio de tema: barrido circular desde el propio botón ─────────── */
  const themeBtn = $("#theme");
  const apply = () => {
    const cur = root.getAttribute("data-theme");
    const dark = cur ? cur === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    root.setAttribute("data-theme", dark ? "light" : "dark");
    try{ localStorage.setItem("calibre.tema", dark ? "light" : "dark"); }catch(e){}
    dispatchEvent(new Event("calibre:tema"));
  };
  themeBtn.addEventListener("click", e=>{
    const r = themeBtn.getBoundingClientRect();
    root.style.setProperty("--wx", (r.left + r.width/2) + "px");
    root.style.setProperty("--wy", (r.top + r.height/2) + "px");
    /* sin transición si no hay soporte, si se pidió menos movimiento o si la
       pestaña está oculta: ahí la API aborta y deja una promesa sin atender  */
    if(RM || !document.startViewTransition || document.hidden){ apply(); return; }
    const vt = document.startViewTransition(apply);
    vt.ready && vt.ready.catch(()=>{});
    vt.finished && vt.finished.catch(()=>{});
    vt.updateCallbackDone && vt.updateCallbackDone.catch(()=>{});
  });

  /* ── 5. profundidad: la banda de la portada va más lenta que el texto ─── */
  /* La banda del trazo NO se desplaza: está anclada al fondo de una portada
     con recorte, así que cualquier desvío la sacaba del encuadre. La
     profundidad la aporta solo el bloque de texto, que sí tiene margen.     */
  if(!RM){
    const heroIn = $(".hero-in");
    let ticking = false;
    addEventListener("scroll", ()=>{
      if(ticking || !heroIn) return; ticking = true;
      requestAnimationFrame(()=>{
        const y = Math.min(scrollY, 700);
        heroIn.style.transform = `translate3d(0, ${(y*-.05).toFixed(1)}px, 0)`;
        ticking = false;
      });
    }, {passive:true});
  }

  /* ── 6. micro: la cifra rueda en la dirección del cambio ───────────────── */
  window.__roll = (el, value) => {
    if(!el) return;
    const prev = parseFloat(el.textContent.replace(/\D/g,"")) || 0;
    el.textContent = value;
    el.classList.add("roll");
    if(RM) return;
    el.classList.remove("up","down"); void el.offsetWidth;
    el.classList.add(value >= prev ? "up" : "down");
  };
}
