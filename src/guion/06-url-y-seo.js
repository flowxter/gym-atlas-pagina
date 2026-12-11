/*==URL==*/
/* ═══════════════════ ESTADO EN LA URL ═══════════════════════════════════
   El atlas filtrado deja de ser un estado privado del navegador: se puede
   enlazar, compartir y recuperar. También es lo que hace verdadera la
   SearchAction de los datos estructurados: la plantilla de URL funciona.  */
function initURL(){
  /* solo listas numéricas; la búsqueda se trata aparte porque es texto */
  const KEYS = { body:"b", fam:"f", eq:"e", lv:"n" };
  let aplicando = false, pend = 0;

  function escribir(){
    if(aplicando) return;
    const p = new URLSearchParams();
    const escrito = $("#q").value.trim();
    if(escrito) p.set("q", escrito);
    for(const k in KEYS) if(Array.isArray(state[k]) && state[k].length) p.set(KEYS[k], state[k].join(","));
    if(state.targets.length) p.set("m", state.targets.join(","));
    if(pickedRegion) p.set("r", pickedRegion);
    if(view !== "front") p.set("v", "back");
    if(state.sort !== "rel") p.set("o", state.sort);
    const s = p.toString();
    const url = location.pathname + location.search + (s ? "#atlas?" + s : "#atlas");
    history.replaceState(null, "", url);
  }

  function leer(){
    const h = location.hash;
    const i = h.indexOf("?");
    if(i < 0) return false;
    const p = new URLSearchParams(h.slice(i+1));
    aplicando = true;
    const bruto = p.get("q") || "";
    state.q = bruto ? norm(bruto) : "";
    $("#q").value = bruto;
    $("#searchbox").classList.toggle("has", !!bruto);
    for(const k in KEYS){
      const v = p.get(KEYS[k]);
      state[k] = v ? v.split(",").map(Number).filter(n=>!isNaN(n)) : [];
    }
    state.targets = p.get("m") ? p.get("m").split(",") : [];
    const r = p.get("r");
    if(p.get("v") === "back"){
      view = "back";
      $$(".seg button").forEach(b=> b.setAttribute("aria-pressed", String(b.dataset.view === "back")));
    }
    pickedRegion = r || null;
    if(pickedRegion){
      const reg = (REGIONS[view] || []).find(o=> o.k === pickedRegion);
      if(reg){
        $("#figlabel").textContent = reg.l;
        $("#figcount").textContent = X.filter(x=> reg.t.includes(T[x.t])).length + " movimientos";
      }
    }
    const o = p.get("o");
    if(o) { state.sort = o; $("#sort").value = o; }
    aplicando = false;
    buildFigure(); syncChips(); render(true);
    return true;
  }

  /* se escribe con retardo: escribir en cada tecla llenaría el historial */
  const marcar = ()=>{ clearTimeout(pend); pend = setTimeout(escribir, 350); };
  ["#f-body","#f-fam","#f-eq","#f-lv","#tokens","#statrows"].forEach(sel=>{
    const el = $(sel); if(el) el.addEventListener("click", marcar);
  });
  $$(".preset").forEach(b=> b.addEventListener("click", marcar));
  $("#q").addEventListener("input", marcar);
  $("#sort").addEventListener("change", marcar);
  $("#figure").addEventListener("click", marcar);
  $$(".seg button").forEach(b=> b.addEventListener("click", marcar));
  $("#reset").addEventListener("click", ()=> setTimeout(()=> history.replaceState(null,"",location.pathname+location.search), 10));
  addEventListener("popstate", leer);
  addEventListener("hashchange", leer);

  if(leer()){
    requestAnimationFrame(()=> document.getElementById("atlas")
      .scrollIntoView({behavior:"auto", block:"start"}));
  }
}

/*==SEO==*/
/* ═══════════════════ METADATOS ══════════════════════════════════════════
   La página se publica dentro de un contenedor cuyo <head> no controlamos,
   así que los metadatos se inyectan desde aquí. Los datos estructurados sí
   son válidos dentro del cuerpo y describen únicamente lo que existe: la
   página, sus secciones y su buscador. No se declara ninguna organización
   ni oferta comercial, porque la marca es una maqueta de diseño.          */
function initSEO(){
  const DESC = "Atlas de 1.324 movimientos de gimnasio en español, clasificados por " +
               "patrón mecánico, músculo objetivo y equipo. Incluye mapa corporal, " +
               "figura 3D de ejecución y constructor de sesión que mide el equilibrio.";
  const meta = (attr, name, content) => {
    if(document.head.querySelector(`meta[${attr}="${name}"]`)) return;
    const m = document.createElement("meta");
    m.setAttribute(attr, name); m.setAttribute("content", content);
    document.head.appendChild(m);
  };
  meta("name", "description", DESC);
  meta("property", "og:title", "Brújula · tu norte en el gimnasio");
  meta("property", "og:description", DESC);
  meta("property", "og:type", "website");
  meta("property", "og:locale", "es_CO");
  meta("name", "twitter:card", "summary_large_image");
  meta("name", "twitter:title", "Brújula · tu norte en el gimnasio");
  meta("name", "twitter:description", DESC);

  const base = location.origin + location.pathname;
  const SECCIONES = [
    ["Método", "metodo"], ["El cuerpo", "cuerpo"], ["Atlas", "atlas"],
    ["La sesión", "sesion"], ["Quién entrena así", "voces"],
    ["Programas", "programas"], ["Valoración", "reservar"]
  ];
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", "@id": base + "#sitio", "name": "Brújula · tu norte en el gimnasio",
        "inLanguage": "es", "description": DESC,
        "potentialAction": {
          "@type": "SearchAction",
          "target": { "@type": "EntryPoint", "urlTemplate": base + "#atlas?q={search_term_string}" },
          "query-input": "required name=search_term_string" } },
      { "@type": "WebPage", "@id": base + "#pagina", "isPartOf": { "@id": base + "#sitio" },
        "name": "Brújula · tu norte en el gimnasio", "description": DESC, "inLanguage": "es",
        "primaryImageOfPage": undefined,
        "hasPart": SECCIONES.map(([n, id])=> ({
          "@type": "WebPageElement", "name": n, "url": base + "#" + id })) },
      { "@type": "ItemList", "name": "Familias de movimiento",
        "numberOfItems": FAM_NAME.length,
        "itemListElement": FAM_NAME.map((f, i)=> ({
          "@type": "ListItem", "position": i+1, "name": f })) }
    ]
  };
  const s = document.createElement("script");
  s.type = "application/ld+json";
  s.textContent = JSON.stringify(ld, (k, v)=> v === undefined ? undefined : v);
  document.body.appendChild(s);
}
