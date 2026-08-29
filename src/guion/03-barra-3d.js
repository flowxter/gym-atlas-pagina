/*==RIG==*/
/* ═══════════════════════ LA BARRA · escena 3D ═══════════════════════════ */
/* Cada movimiento de la sesión es un disco calibrado. Color = familia.
   Diámetro = series. Lado = cadena anterior o posterior. La barra se comba
   con el volumen total y se inclina hacia la cadena que más trabajas.      */

const ANTERIOR = ["Pectoral","Cuádriceps","Abdomen","Deltoides","Bíceps",
                  "Antebrazo","Aductores","Serrato"];
const POSTERIOR = ["Dorsal","Espalda alta","Trapecio","Glúteo","Isquiotibiales",
                   "Erectores","Gemelos","Tríceps","Abductores","Elevador escapular"];
function chainOf(x){
  const t = T[x.t];
  if(ANTERIOR.includes(t)) return 1;    // derecha
  if(POSTERIOR.includes(t)) return -1;  // izquierda
  return 0;                              // cardiovascular: al centro, no inclina
}

function initRig(){
  const stage = $("#rigstage"), cv = $("#rigcanvas");
  if(!cv) return null;
  const ctx = cv.getContext("2d");
  const tag = $("#rigtag"), cur = $("#rigcursor"), rig = $("#rig");

  const L = 360;                 // media longitud de la barra
  const SLEEVE = 150;            // donde empieza la manga
  const SPAN = L - SLEEVE - 20;  // espacio útil por manga
  const FLOOR = 62;              // altura de la plataforma (plinto, no sala)

  let W=0, H=0, cx=0, cy=0, zoom=1;
  const cam = { yaw:.52, pitch:.23, tYaw:.52, tPitch:.23, f:1250, dist:1150 };
  let drag = null, vYaw = 0, pointerIn = false, scrollYaw = 0;
  let baseYaw = .52, basePitch = .23;   // ángulo elegido por quien mira
  const clampYaw = v => Math.max(-.15, Math.min(1.28, v));
  let plates = [], hovered = null, selected = null;
  let whip = 0, tWhip = 0, tilt = 0, tTilt = 0, t0 = performance.now();
  let visible = false, raf = 0;
  let COL = {};

  function readColors(){
    const cs = getComputedStyle(document.documentElement);
    const g = n => cs.getPropertyValue(n).trim();
    COL = {
      fam: FAM_VAR.map(g),
      ink: g("--ink"), ink3: g("--ink-3"),
      line: g("--line"), soft: g("--line-soft"),
      surf: g("--surface"), surf2: g("--surface-2"),
      accent: g("--accent"), ground: g("--ground")
    };
  }

  function size(){
    const w = cv.clientWidth, h = cv.clientHeight;
    if(!w || !h) return false;          // pestaña oculta o aún sin maquetar
    const dpr = Math.min(devicePixelRatio||1, 2);
    W = w; H = h;
    cv.width = W*dpr; cv.height = H*dpr;
    ctx.setTransform(dpr,0,0,dpr,0,0);
    cx = W/2; cy = H*0.42;
    /* la barra ocupa ~72 % del ancho sin que los discos se salgan por arriba */
    const sMid = cam.f/(cam.f + cam.dist);
    zoom = Math.min(
      (0.66*W/2) / (L*Math.cos(.52)*sMid),
      (0.30*H) / (60*sMid)
    );
    return true;
  }

  /* ── proyección en perspectiva ─────────────────────────────────────────── */
  function project(x,y,z){
    const cyw=Math.cos(cam.yaw), syw=Math.sin(cam.yaw);
    let X = x*cyw + z*syw;
    let Z = -x*syw + z*cyw;
    const cp=Math.cos(cam.pitch), sp=Math.sin(cam.pitch);
    let Y = y*cp - Z*sp;
    Z = y*sp + Z*cp;
    const s = cam.f/(cam.f + Z + cam.dist) * zoom;
    return { x: cx + X*s, y: cy + Y*s, s, z: Z };
  }
  /* normal del disco (eje X) tras las rotaciones de cámara */
  function plateBasis(){
    const cyw=Math.cos(cam.yaw), syw=Math.sin(cam.yaw);
    const cp=Math.cos(cam.pitch), sp=Math.sin(cam.pitch);
    const nx = cyw, nz0 = -syw;
    const ny = -nz0*sp;
    const nz = nz0*cp;
    const len = Math.hypot(nx, ny) || 1e-6;
    return { rot: Math.atan2(ny, nx), k: Math.abs(nz), dx: nx/len, dy: ny/len };
  }
  /* punto del eje de la barra a distancia x del centro, con comba e inclinación */
  function axisAt(x){
    const u = x/L;
    const by = whip * u*u;
    const c = Math.cos(tilt), s = Math.sin(tilt);
    return { x: x*c - by*s, y: x*s + by*c, z: 0 };
  }

  /* ── construcción de discos ────────────────────────────────────────────── */
  function build(items){
    const prev = {};
    plates.forEach(p=> prev[p.id] = p);
    const sides = { "-1":[], "0":[], "1":[] };
    items.forEach((x,i)=>{
      const n = setsAt(i);
      sides[String(chainOf(x))].push({ x, i, n });
    });
    const out = [];
    [-1,1].forEach(side=>{
      const list = sides[String(side)];
      const raw = list.map(o=> 13 + o.n*2.6);
      const total = raw.reduce((a,b)=>a+b,0);
      const k = total > SPAN ? SPAN/total : 1;
      let at = SLEEVE;
      list.forEach((o,j)=>{
        const th = raw[j]*k;
        const id = o.x.i + ":" + side;
        out.push({
          id, ex:o.x, idx:o.i, sets:o.n, side,
          pos: side*(at + th/2), th,
          R: 24 + o.n*6,
          fam: famOf(o.x),
          drop: prev[id] ? 1 : 0,
          slide: 0, tSlide: 0
        });
        at += th;
      });
    });
    sides["0"].forEach((o,j)=>{
      const id = o.x.i + ":0";
      out.push({ id, ex:o.x, idx:o.i, sets:o.n, side:0,
        pos: (j%2 ? 1 : -1) * (72 + Math.floor(j/2)*18), th: 11,
        R: 19 + o.n*3, fam: famOf(o.x),
        drop: prev[id] ? 1 : 0, slide:0, tSlide:0 });
    });
    plates = out;
  }

  /* ── dibujo ────────────────────────────────────────────────────────────── */
  function drawFloor(){
    ctx.strokeStyle = COL.line; ctx.lineWidth = 1;
    const y = FLOOR;
    for(let z=-140; z<=140; z+=47){
      ctx.globalAlpha = .5 - Math.abs(z)/560;
      ctx.beginPath();
      for(let x=-380; x<=380; x+=38){
        const p = project(x,y,z);
        x===-380 ? ctx.moveTo(p.x,p.y) : ctx.lineTo(p.x,p.y);
      }
      ctx.stroke();
    }
    for(let x=-380; x<=380; x+=76){
      ctx.globalAlpha = .3;
      const a = project(x,y,-140), b = project(x,y,140);
      ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function drawShadows(){
    const groups = {};
    plates.forEach(p=>{
      const g = groups[p.side] || (groups[p.side] = {min:1e9, max:-1e9, R:0});
      g.min = Math.min(g.min, p.pos - p.th/2);
      g.max = Math.max(g.max, p.pos + p.th/2);
      g.R = Math.max(g.R, p.R);
    });
    ctx.save();
    ctx.fillStyle = COL.ink;
    Object.values(groups).forEach(g=>{
      const mid = (g.min + g.max)/2;
      const f = project(mid, FLOOR, 0);
      const w = ((g.max-g.min)/2 + g.R*.9) * f.s;
      const h = g.R * f.s * .3;
      if(!(w > 0 && h > 0)) return;
      ctx.globalAlpha = .2;
      ctx.beginPath(); ctx.ellipse(f.x, f.y, w, h, 0, 0, 7); ctx.fill();
      ctx.globalAlpha = .1;
      ctx.beginPath(); ctx.ellipse(f.x, f.y, w*1.35, h*1.6, 0, 0, 7); ctx.fill();
    });
    /* sombra del eje: sigue la diagonal real de la barra, no una horizontal */
    const e1 = project(-L*.92, FLOOR, 0), e2 = project(L*.92, FLOOR, 0);
    const ang = Math.atan2(e2.y-e1.y, e2.x-e1.x);
    const half = Math.hypot(e2.x-e1.x, e2.y-e1.y)/2;
    ctx.globalAlpha = .12;
    ctx.beginPath();
    ctx.ellipse((e1.x+e2.x)/2, (e1.y+e2.y)/2, half, 4.5*project(0,FLOOR,0).s, ang, 0, 7);
    ctx.fill();
    ctx.restore();
  }

  function drawShaft(){
    const pts = [];
    for(let i=-40;i<=40;i++){
      const a = axisAt(i/40*L);
      pts.push(project(a.x, a.y, a.z));
    }
    const mid = pts[40];
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.strokeStyle = COL.ink3; ctx.globalAlpha = .95;
    ctx.lineWidth = Math.min(18, Math.max(3, Math.abs(9*mid.s)));
    ctx.beginPath(); pts.forEach((p,i)=> i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y)); ctx.stroke();
    ctx.strokeStyle = COL.surf2; ctx.globalAlpha = .5;
    ctx.lineWidth = Math.max(1, Math.abs(3*mid.s));
    ctx.beginPath(); pts.forEach((p,i)=> i?ctx.lineTo(p.x,p.y-1.4):ctx.moveTo(p.x,p.y-1.4)); ctx.stroke();
    ctx.globalAlpha = 1;
    /* mangas más gruesas */
    [-1,1].forEach(side=>{
      ctx.strokeStyle = COL.ink3; ctx.globalAlpha = .9;
      ctx.beginPath();
      for(let i=0;i<=14;i++){
        const a = axisAt(side*(SLEEVE-16 + i/14*(L-SLEEVE+16)));
        const p = project(a.x,a.y,a.z);
        ctx.lineWidth = Math.min(26, Math.max(4, Math.abs(15*p.s)));
        i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y);
      }
      ctx.stroke();
    });
    ctx.globalAlpha = 1;
  }

  function drawPlate(pl, basis){
    const off = pl.slide * (pl.side || 1) * 26;
    const a = axisAt(pl.pos + off);
    const drop = 1 - pl.drop;
    const p = project(a.x, a.y - drop*90, a.z);
    if(drop > 0) ctx.globalAlpha = pl.drop;

    const R = Math.max(.6, pl.R*p.s), rx = Math.max(.6, R*basis.k), th = Math.max(0, pl.th*p.s*basis.k);
    const dx = basis.dx*th/2, dy = basis.dy*th/2;
    const mx = -basis.dy, my = basis.dx;             // eje mayor en pantalla
    const col = COL.fam[pl.fam];
    const lit = pl.slide > .02 || pl === hovered;

    /* cara trasera */
    ctx.fillStyle = col; ctx.globalAlpha *= .55;
    ctx.beginPath(); ctx.ellipse(p.x+dx, p.y+dy, rx, R, basis.rot, 0, 7); ctx.fill();
    ctx.globalAlpha = drop>0 ? pl.drop : 1;

    /* canto del cilindro */
    ctx.beginPath();
    ctx.moveTo(p.x+dx + mx*R, p.y+dy + my*R);
    ctx.lineTo(p.x-dx + mx*R, p.y-dy + my*R);
    ctx.lineTo(p.x-dx - mx*R, p.y-dy - my*R);
    ctx.lineTo(p.x+dx - mx*R, p.y+dy - my*R);
    ctx.closePath();
    ctx.fillStyle = col; ctx.globalAlpha = (drop>0?pl.drop:1) * .72; ctx.fill();
    ctx.globalAlpha = drop>0 ? pl.drop : 1;

    /* cara frontal */
    ctx.beginPath(); ctx.ellipse(p.x-dx, p.y-dy, rx, R, basis.rot, 0, 7);
    ctx.fillStyle = col; ctx.fill();
    ctx.strokeStyle = lit ? COL.surf2 : COL.ground; ctx.globalAlpha = (drop>0?pl.drop:1)*(lit?.95:.5);
    ctx.lineWidth = lit ? 2.2 : 1.4; ctx.stroke();
    ctx.globalAlpha = drop>0 ? pl.drop : 1;

    /* buje central */
    ctx.beginPath(); ctx.ellipse(p.x-dx, p.y-dy, Math.max(.5,rx*.22), R*.22, basis.rot, 0, 7);
    ctx.fillStyle = COL.surf; ctx.globalAlpha = (drop>0?pl.drop:1)*.85; ctx.fill();
    ctx.globalAlpha = 1;

    pl.sx = p.x-dx; pl.sy = p.y-dy; pl.rx = rx + th/2; pl.ry = R; pl.rot = basis.rot;
    pl.depth = p.z;
  }

  function draw(now){
    const dt = Math.max(0, Math.min(2.2, (now - t0)/16.67)); t0 = now;
    const ease = 1 - Math.pow(.86, dt);

    if(!drag && Math.abs(vYaw) > 1e-5){         // inercia tras soltar
      baseYaw = clampYaw(baseYaw + vYaw); vYaw *= .92;
    }
    if(!RM && !drag){
      /* la deriva en reposo es un desvío sobre el ángulo elegido, no un regreso a él */
      cam.tYaw = clampYaw(baseYaw + Math.sin(now/4200)*.022 + scrollYaw);
      cam.tPitch = basePitch + Math.cos(now/5600)*.012;
    }
    cam.yaw += (cam.tYaw - cam.yaw)*ease;
    cam.pitch += (cam.tPitch - cam.pitch)*ease;
    const wobble = (!RM && whip > 1) ? Math.sin(now/(520 + whip*26)) * (whip*.06) : 0;
    whip += (tWhip + wobble - whip)*ease*.5;
    tilt += (tTilt - tilt)*ease*.5;
    plates.forEach(p=>{
      p.drop += (1 - p.drop)*ease*.4;
      p.slide += (p.tSlide - p.slide)*ease;
    });

    ctx.clearRect(0,0,W,H);
    drawFloor();
    const basis = plateBasis();
    drawShadows();
    drawShaft();
    const order = plates.slice().sort((a,b)=>{
      const az = project(axisAt(a.pos).x,0,0).z, bz = project(axisAt(b.pos).x,0,0).z;
      return bz - az;
    });
    order.forEach(p=> drawPlate(p, basis));
    drawLabels();
    if(hovered && hovered.sx !== undefined){
      tag.style.transform =
        `translate(${hovered.sx}px, ${hovered.sy}px) translate(-50%,-100%) translateY(-16px)`;
    }
  }

  function drawLabels(){
    if(!plates.length) return;
    ctx.font = '500 9px "Chivo Mono", monospace';
    ctx.fillStyle = COL.ink3; ctx.globalAlpha = .7;
    ctx.textAlign = "center";
    [[-1,"POSTERIOR"],[1,"ANTERIOR"]].forEach(([side,txt])=>{
      const stack = plates.filter(q=> q.side === side);
      const at = stack.length
        ? stack.reduce((m,q)=> m + q.pos, 0)/stack.length
        : side*(SLEEVE + 50);
      const a = axisAt(at);
      const p = project(a.x, FLOOR + 30, 0);
      ctx.fillText(txt, p.x, p.y);
    });
    ctx.globalAlpha = 1; ctx.textAlign = "start";
  }

  /* ── bucle ─────────────────────────────────────────────────────────────── */
  function frame(now){
    draw(now);
    raf = visible ? requestAnimationFrame(frame) : 0;
  }
  function kick(){ if(!raf && visible && W) raf = requestAnimationFrame(frame); }

  /* ── interacción ───────────────────────────────────────────────────────── */
  function hitAt(px,py){
    const near = plates.slice().sort((a,b)=> a.depth - b.depth);
    for(const p of near){
      if(p.sx === undefined) continue;
      const dx = px-p.sx, dy = py-p.sy;
      const c = Math.cos(-p.rot), s = Math.sin(-p.rot);
      const ux = dx*c - dy*s, uy = dx*s + dy*c;
      if((ux*ux)/(p.rx*p.rx) + (uy*uy)/(p.ry*p.ry) <= 1) return p;
    }
    return null;
  }
  function setHover(p){
    if(hovered === p) return;
    if(hovered) hovered.tSlide = 0;
    hovered = p;
    if(p){
      p.tSlide = 1;
      tag.innerHTML = `<b>${p.ex.n}</b><span>${FAM_NAME[p.fam]} · ${T[p.ex.t]} · ${p.sets} ${p.sets===1?"serie":"series"}</span><em>Ver ficha →</em>`;
      tag.style.transform = `translate(${p.sx}px, ${p.sy}px) translate(-50%,-100%) translateY(-16px)`;
      tag.classList.add("on");
      cur.dataset.state = "plate";
      cur.style.setProperty("--cur", `var(${FAM_VAR[p.fam]})`);
    }else{
      tag.classList.remove("on");
      if(cur.dataset.state !== "drag") cur.dataset.state = "idle";
    }
    kick();
  }

  stage.addEventListener("pointermove", e=>{
    const r = cv.getBoundingClientRect();
    const px = e.clientX - r.left, py = e.clientY - r.top;
    if(e.pointerType === "mouse"){
      cur.classList.add("on");
      cur.style.transform = `translate3d(${px}px, ${py}px, 0)`;
    }
    if(drag){
      const d = (e.clientX - drag.x)/r.width;
      baseYaw = clampYaw(drag.yaw + d*2.4);
      basePitch = Math.max(.05, Math.min(.44, drag.pitch + (e.clientY-drag.y)/r.height*.9));
      cam.tYaw = baseYaw; cam.tPitch = basePitch;
      vYaw = (baseYaw - drag.last)*.35; drag.last = baseYaw;
      setHover(null);
      kick();
      return;
    }
    setHover(hitAt(px,py));
  });
  stage.addEventListener("pointerleave", ()=>{
    cur.classList.remove("on"); setHover(null); pointerIn = false;
  });
  stage.addEventListener("pointerenter", ()=>{ pointerIn = true; });
  stage.addEventListener("pointerdown", e=>{
    stage.setPointerCapture(e.pointerId);
    drag = { x:e.clientX, y:e.clientY, yaw:baseYaw, pitch:basePitch, last:baseYaw, t:performance.now() };
    vYaw = 0;
    cur.dataset.state = "drag";
    kick();
  });
  stage.addEventListener("pointerup", e=>{
    const quick = drag && performance.now()-drag.t < 300 && Math.abs(e.clientX-drag.x) < 6;
    drag = null;
    cur.dataset.state = hovered ? "plate" : "idle";
    if(quick){
      const r = cv.getBoundingClientRect();
      const p = hitAt(e.clientX-r.left, e.clientY-r.top);
      if(p){
        if(e.pointerType === "mouse" || selected === p){ openSheet(p.ex); selected = null; }
        else { selected = p; setHover(p); }
      }
    }
  });
  stage.addEventListener("pointercancel", ()=>{ drag = null; cur.dataset.state = "idle"; });

  /* teclado: orbitar y recorrer discos */
  stage.addEventListener("keydown", e=>{
    const k = e.key;
    if(k === "ArrowLeft" || k === "ArrowRight"){
      e.preventDefault(); baseYaw = clampYaw(baseYaw + (k==="ArrowLeft" ? -.16 : .16));
      cam.tYaw = baseYaw; kick();
    }else if(k === "ArrowUp" || k === "ArrowDown"){
      e.preventDefault();
      basePitch = Math.max(.05, Math.min(.44, basePitch + (k==="ArrowUp" ? -.08 : .08)));
      cam.tPitch = basePitch; kick();
    }
  });

  /* móvil: la barra gira con el scroll cuando nadie la toca */
  if(!RM){
    addEventListener("scroll", ()=>{
      if(drag || pointerIn || !visible) return;
      const r = stage.getBoundingClientRect();
      const p = 1 - (r.top + r.height/2)/innerHeight;
      scrollYaw = Math.max(-.34, Math.min(.34, (p-.5)*.9));
    }, {passive:true});
  }

  const vio = new IntersectionObserver(es=>{
    visible = es[0].isIntersecting;
    if(visible){ if(!W) size(); kick(); }
    else if(raf){ cancelAnimationFrame(raf); raf = 0; }
  }, {threshold:.05});
  vio.observe(stage);

  /* el lienzo se redimensiona con su caja, no solo con la ventana:
     así se recupera si nació en una pestaña oculta o dentro de un panel plegado */
  if(window.ResizeObserver){
    new ResizeObserver(()=>{ if(size()) kick(); }).observe(stage);
  }
  addEventListener("resize", ()=>{ size(); kick(); });
  addEventListener("calibre:tema", ()=>{ readColors(); kick(); });

  /* ── actualización desde la sesión ─────────────────────────────────────── */
  function update(items){
    build(items);
    let A=0, P=0, total=0;
    items.forEach((x,i)=>{
      const n = setsAt(i), c = chainOf(x);
      total += n;
      if(c > 0) A += n; else if(c < 0) P += n;
    });
    tWhip = Math.min(30, total*0.85);
    const bal = (A+P) ? (A-P)/(A+P) : 0;
    tTilt = bal * 0.125;

    rig.classList.toggle("loaded", items.length > 0);
    const pctA = (A+P) ? Math.round(100*A/(A+P)) : 0;
    $("#rigload").innerHTML = total
      ? `CARGA <b>${total}</b> series · <b>${items.length}</b> discos`
      : `CARGA <b>0</b> series`;
    $("#rigchain").innerHTML = (A+P)
      ? `<span class="chain"><i style="background:var(--f-empuje)"></i>ANTERIOR <b>${pctA}%</b></span>
         <span class="chain"><i style="background:var(--f-traccion)"></i>POSTERIOR <b>${100-pctA}%</b></span>`
      : `<span class="chain">SIN CARGA</span>`;
    (window.__swap || ((e,v)=> e.textContent = v))($("#rigverdict"),
      !items.length ? "Una barra vacía no dice nada de ti. Añade movimientos y mira cómo se comba."
      : Math.abs(bal) < .15 ? "Barra nivelada: repartes el trabajo entre cadena anterior y posterior."
      : bal > 0 ? "La barra cae del lado anterior. Te falta cadena posterior: tracción, cadera, isquiotibiales."
      : "La barra cae del lado posterior. Añade empuje o cuádriceps para nivelarla.");
    cv.setAttribute("aria-label",
      `Barra cargada con ${items.length} discos y ${total} series. ${pctA}% cadena anterior, ${100-pctA}% posterior.`);
    kick();
  }

  readColors(); size(); update([]);
  return { update, refresh:()=>{ readColors(); kick(); } };
}
