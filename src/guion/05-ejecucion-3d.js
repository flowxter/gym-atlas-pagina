/*==EXEC==*/
/* ═══════════════════ EJECUCIÓN · figura 3D orbitable ════════════════════
   Esqueleto tridimensional: la columna vive en el plano sagital y los pares
   de miembros se separan en Z, así que la figura se puede girar y mirar de
   frente, de perfil o en tres cuartos. Dos poses por arquetipo, ángulos
   interpolados con la curva de tempo del sitio.                            */

const SEG = { torso:40, head:13, hr:9, uarm:24, farm:23, thigh:34, shin:34, foot:12,
              shw:24, hpw:17 };
const GROUND = 168;

/* pose = [torso, brazo, antebrazo, muslo, pierna, caderaX, caderaY,
            escalaTorso = 1, giroAxial = 0]
   A = contraída · B = estirada · A→B es la fase excéntrica                */
const ARCH = {
  /* ── empuje ─────────────────────────────────────────────────────────── */
  "press-banca": { label:"Press de banca", anchor:"hip", work:"arms", gear:"bar",
    prop:"bench", propY:117, a:[90, 0, 0, 214, 162, 70, 108], b:[90, 76, -46, 214, 162, 70, 108] },
  "flexiones":   { label:"Flexiones", anchor:"hand", ax:52, ay:GROUND, work:"arms", prop:"floor",
    gear:"none", a:[100, 178, 182, 284, 276, 86, 116], b:[100, 146, 212, 284, 276, 86, 128] },
  "aperturas":   { label:"Aperturas", anchor:"hip", work:"arms", gear:"dumbbell",
    prop:"bench", propY:117, plane:"front",
    a:[90, 8, 4, 214, 162, 70, 108], b:[90, 84, 14, 214, 162, 70, 108] },
  "fondos":      { label:"Fondos", anchor:"hand", ax:64, ay:96, work:"arms", prop:"bars",
    gear:"none", a:[6, 176, 180, 184, 176, 96, 108], b:[18, 138, 226, 186, 170, 96, 122] },
  "press-hombro":{ label:"Press de hombro", anchor:"foot", work:"arms", gear:"bar", prop:null,
    a:[2,   8,   2, 180, 180, 96, 96],  b:[2, 150, -24, 180, 180, 96, 96] },
  "elev-lateral":{ label:"Elevación lateral", anchor:"foot", work:"arms", gear:"dumbbell",
    plane:"front", a:[2,  86,   4, 180, 180, 96, 96], b:[2, 172, 176, 180, 180, 96, 96] },
  "elev-frontal":{ label:"Elevación frontal", anchor:"foot", work:"arms", gear:"dumbbell",
    a:[2,  88,   4, 180, 180, 96, 96], b:[2, 174, 178, 180, 180, 96, 96] },

  /* ── tracción ───────────────────────────────────────────────────────── */
  "remo":        { label:"Remo", anchor:"foot", work:"arms", gear:"bar",
    a:[54, 250, 141, 168, 192, 96, 96], b:[54, 178, 180, 168, 192, 96, 96] },
  "jalon":       { label:"Jalón", anchor:"foot", work:"arms", gear:"bar", prop:"seat",
    a:[6,  40, -12, 92, 178, 96, 96],  b:[6,  12,   4, 92, 178, 96, 96] },
  "dominadas":   { label:"Dominadas", anchor:"hand", ax:96, ay:26, work:"arms", gear:"none",
    prop:"bar", a:[4,  44, -34, 186, 176, 96, 96], b:[2,  6,   2, 188, 176, 96, 96] },
  "encogimientos":{label:"Encogimientos", anchor:"foot", work:"torso", gear:"bar",
    a:[2, 176, 180, 180, 180, 96, 96, 1.12], b:[2, 176, 180, 180, 180, 96, 96, 0.9] },

  /* ── pierna ─────────────────────────────────────────────────────────── */
  "sentadilla":  { label:"Sentadilla", anchor:"foot", work:"legs", gear:"neck",
    a:[4, 214, 338, 180, 180, 96, 96], b:[34, 214, 338, 118, 218, 96, 96] },
  "zancada":     { label:"Zancada", anchor:"foot", work:"legs", gear:"dumbbell", alt:true,
    a:[6, 178, 180, 180, 180, 96, 96], b:[10, 178, 180, 142, 196, 96, 96] },
  "prensa":      { label:"Prensa de piernas", anchor:"hip", work:"legs", gear:"none",
    prop:"seat", propY:146, a:[-60, 176, 180, 62, 62, 74, 132], b:[-60, 176, 180, 32, 132, 74, 132] },
  "ext-cuadriceps":{label:"Extensión de cuádriceps", anchor:"hip", work:"legs", gear:"none",
    prop:"seat", a:[4, 150, 196, 96, 96, 88, 112], b:[4, 150, 196, 96, 178, 88, 112] },
  "curl-femoral":{ label:"Curl femoral", anchor:"hip", work:"legs", gear:"none", prop:"floor",
    a:[92, 108, 120, 96,  10, 70, 128], b:[92, 108, 120, 96,  92, 70, 128] },
  "peso-muerto": { label:"Peso muerto", anchor:"foot", work:"legs", gear:"bar",
    a:[4, 178, 180, 180, 180, 96, 96], b:[64, 178, 180, 166, 188, 96, 96] },
  "empuje-cadera":{label:"Empuje de cadera", anchor:"foot", work:"legs", gear:"bar",
    prop:"bench", propY:104, a:[300, 176, 180, 95, 178, 96, 112],
                             b:[318, 176, 180, 126, 186, 96, 136] },
  "gemelos":     { label:"Elevación de talones", anchor:"hip", work:"legs", gear:"neck",
    a:[2, 176, 180, 178, 172, 96, 82], b:[2, 176, 180, 180, 180, 96, 98] },

  /* ── core y otros ───────────────────────────────────────────────────── */
  "crunch":      { label:"Crunch", anchor:"hip", work:"torso", gear:"none", prop:"floor",
    a:[62, 116,  86, 138, 206, 74, 142], b:[92, 112,  84, 138, 206, 74, 142] },
  "plancha":     { label:"Plancha", anchor:"hand", ax:52, ay:GROUND, work:"torso", gear:"none",
    prop:"floor", a:[100, 168, 190, 284, 276, 86, 122], b:[106, 168, 190, 284, 276, 86, 130] },
  "elev-piernas":{ label:"Elevación de piernas", anchor:"hand", ax:96, ay:26, work:"legs",
    gear:"none", prop:"bar", a:[2, 6, 2, 96, 176, 96, 96], b:[2, 6, 2, 182, 178, 96, 96] },
  "giro":        { label:"Giro de torso", anchor:"hip", work:"torso", gear:"dumbbell",
    prop:"floor", a:[52, 118,  92, 130, 208, 76, 132, 1, -46],
                  b:[52, 118,  92, 130, 208, 76, 132, 1,  46] },
  "curl":        { label:"Curl de bíceps", anchor:"foot", work:"arms", gear:"dumbbell",
    a:[2, 172,  92, 180, 180, 96, 96], b:[2, 176, 178, 180, 180, 96, 96] },
  "ext-triceps": { label:"Extensión de tríceps", anchor:"foot", work:"arms", gear:"dumbbell",
    a:[2, 174, 178, 180, 180, 96, 96], b:[2, 174, 104, 180, 180, 96, 96] },
  "carrera":     { label:"Carrera", anchor:"foot", work:"legs", gear:"none", alt:true,
    a:[12, 148, 116, 152, 192, 96, 92], b:[12, 214, 250, 206, 158, 96, 92] },
  "estiramiento":{ label:"Estiramiento", anchor:"foot", work:"legs", gear:"none",
    a:[3, 178, 180, 180, 180, 96, 96], b:[76, 176, 178, 178, 182, 96, 96] }
};

/* arquetipo por patrón, cuando el nombre no dice nada más concreto */
const PAT_ARCH = ["press-banca","press-hombro","remo","dominadas","sentadilla",
                  "peso-muerto","crunch","curl","carrera","estiramiento"];

/* el nombre original en inglés es el más fiable para reconocer el gesto */
const MATCH = [
  [/bench press|chest press|floor press|pec deck/i, "press-banca"],
  [/push-?up|pushup/i,                              "flexiones"],
  [/\bfly|flye|crossover|cross-over/i,              "aperturas"],
  [/\bdip\b|dips\b/i,                               "fondos"],
  [/shoulder press|military press|overhead press|push press|arnold/i, "press-hombro"],
  [/lateral raise|side raise|lateral delt/i,        "elev-lateral"],
  [/front raise/i,                                  "elev-frontal"],
  [/\brow\b|rows\b|face pull/i,                     "remo"],
  [/pulldown|pull-down|pullover/i,                  "jalon"],
  [/pull-?up|chin-?up|muscle up/i,                  "dominadas"],
  [/shrug/i,                                        "encogimientos"],
  [/squat/i,                                        "sentadilla"],
  [/lunge|split squat|step-?up/i,                   "zancada"],
  [/leg press|hack/i,                               "prensa"],
  [/leg extension/i,                                "ext-cuadriceps"],
  [/leg curl|hamstring curl/i,                      "curl-femoral"],
  [/deadlift|good morning|hyperextension|back extension/i, "peso-muerto"],
  [/hip thrust|glute bridge|bridge/i,               "empuje-cadera"],
  [/calf raise|heel raise|toe raise/i,              "gemelos"],
  [/plank/i,                                        "plancha"],
  [/leg raise|knee raise|hanging/i,                 "elev-piernas"],
  [/twist|russian|oblique|side bend|wiper/i,        "giro"],
  [/crunch|sit-?up|v-up|hollow/i,                   "crunch"],
  [/curl/i,                                         "curl"],
  [/triceps|tricep|pushdown|push-down|kickback|skull/i, "ext-triceps"],
  [/stretch|mobility|pose/i,                        "estiramiento"],
  [/run|sprint|walk|jog|burpee|jumping jack|climber|bike|elliptical/i, "carrera"],
  [/roller ?out|roll-?out|rollout|wheel roller|ab wheel/i, "plancha"],
  [/bird dog|superman|prone/i,                      "plancha"],
  [/scissor|flutter|toe touch/i,                    "elev-piernas"],
  [/wrist/i,                                        "curl"],
  [/swing|clean|snatch|high pull|jefferson/i,       "peso-muerto"],
  [/thruster|jump squat|box jump/i,                 "sentadilla"]
];

/* segunda vía: si el nombre no basta, el músculo objetivo elige la referencia
   más cercana. Se etiqueta como referencia, nunca como la ejecución exacta. */
const BY_TARGET = {
  "Pectoral":"press-banca", "Deltoides":"press-hombro", "Tríceps":"ext-triceps",
  "Bíceps":"curl", "Antebrazo":"curl", "Cuádriceps":"sentadilla",
  "Isquiotibiales":"curl-femoral", "Glúteo":"empuje-cadera", "Gemelos":"gemelos",
  "Abdomen":"crunch", "Dorsal":"jalon", "Espalda alta":"remo",
  "Trapecio":"encogimientos", "Erectores":"peso-muerto", "Aductores":"zancada",
  "Abductores":"zancada", "Serrato":"press-hombro",
  "Elevador escapular":"encogimientos", "Cardiovascular":"carrera"
};

function archOf(x){
  for(const [re, k] of MATCH) if(re.test(x.o)) return { key:k, exact:true };
  const byT = BY_TARGET[T[x.t]];
  if(byT) return { key:byT, exact:false, why:"músculo objetivo, " + T[x.t].toLowerCase() };
  return { key: PAT_ARCH[x.p], exact:false, why:"patrón, " + P[x.p].toLowerCase() };
}

function tempoOf(x){
  const m = String(x.x[3]).match(/^(\d+)-(\d+)-(\d+)$/);
  if(m) return [ +m[1], Math.max(+m[2], .35), +m[3] ];
  return x.p === 8 ? "continuo" : "sostener";
}

/* ── esqueleto tridimensional ─────────────────────────────────────────── */
function skeleton(p, def, u){
  const rad = d => d*Math.PI/180;
  const [to, ua, fa, th, sh, hx, hy] = p;
  const tScale = p[7] ?? 1, twist = rad(p[8] ?? 0);
  const hip = [hx, hy, 0];
  const along = (o, ang, len) => [o[0] + len*Math.sin(rad(ang)), o[1] - len*Math.cos(rad(ang)), o[2]];
  const neck = along(hip, to, SEG.torso*tScale);
  const head = along(neck, to, SEG.head);
  const spine = along(hip, to, SEG.torso*tScale*.86);

  const limbs = [];
  for(const s of [1,-1]){
    /* en gestos alternos el lado opuesto va medio ciclo por detrás */
    const q = (def.alt && s === -1) ? mixPose(def, 1-u) : p;
    const [qto, qua, qfa, qth, qsh] = q;
    const sp = along(hip, qto, SEG.torso*(q[7] ?? 1)*.86);
    /* el giro axial mueve el hombro alrededor del eje del tronco */
    const tw = rad(q[8] ?? 0), half = s*SEG.shw/2;
    const sho = [sp[0] + half*Math.sin(tw), sp[1], half*Math.cos(tw)];
    let elbow, hand;
    if(def.plane === "front"){
      /* el brazo abre hacia el costado: rota en el plano frontal */
      elbow = [sho[0], sho[1] - SEG.uarm*Math.cos(rad(qua)), sho[2] + s*SEG.uarm*Math.sin(rad(qua))];
      hand  = [elbow[0], elbow[1] - SEG.farm*Math.cos(rad(qfa)), elbow[2] + s*SEG.farm*Math.sin(rad(qfa))];
    }else{
      elbow = along([sho[0], sho[1], sho[2]], qua, SEG.uarm);
      hand  = along(elbow, qfa, SEG.farm);
    }
    const hp = [hip[0], hip[1], s*SEG.hpw/2];
    const knee  = along(hp, qth, SEG.thigh);
    const ankle = along(knee, qsh, SEG.shin);
    /* Con la pierna hacia abajo el pie descansa plano. En una figura tumbada
       apunta en sentido contrario a la cabeza; de pie, hacia delante.
       En prono o en prensa sigue la línea de la espinilla. */
    const plano = qsh > 150 && qsh < 235;
    const haciaAtras = def.anchor === "hip" && ankle[0] < hip[0];
    const toeAng = plano ? (haciaAtras ? 264 : 96) : qsh - 78;
    const toe   = along(ankle, toeAng, SEG.foot);
    limbs.push({ s, sho, elbow, hand, hp, knee, ankle, toe });
  }
  const sk = { hip, neck, head, spine, limbs };

  /* el apoyo no se mueve: el resto del cuerpo se desplaza hacia él */
  let dx = 0, dy = 0;
  if(def.anchor === "foot"){
    const low = Math.max(limbs[0].ankle[1], limbs[1].ankle[1]);
    dx = 96 - (limbs[0].ankle[0] + limbs[1].ankle[0])/2;
    dy = GROUND - low;
  }else if(def.anchor === "hand"){
    dx = (def.ax ?? 96) - limbs[0].hand[0];
    dy = (def.ay ?? 26) - limbs[0].hand[1];
  }
  if(dx || dy){
    const mv = p => { p[0] += dx; p[1] += dy; };
    [hip, neck, head, spine].forEach(mv);
    limbs.forEach(l => [l.sho,l.elbow,l.hand,l.hp,l.knee,l.ankle,l.toe].forEach(mv));
  }
  return sk;
}
function mixPose(def, u){ return def.a.map((v,i)=> v + (def.b[i]-v)*u); }

function createExec(x, mount){
  const info = archOf(x), def = ARCH[info.key], tempo = tempoOf(x);
  const fam = famColor(x);
  const counts = Array.isArray(tempo) ? tempo : null;
  const total = counts ? counts[0] + counts[1] + counts[2] : 1;

  mount.innerHTML = `
    <div class="exec" style="--fam:${fam}">
      <div class="exec-top">
        <span class="who">${info.exact ? "Ejecución" : "Referencia"} · ${def.label}</span>
        <div class="exec-ctl">
          <button type="button" data-act="spin" aria-label="Girar la figura">◐</button>
          <button type="button" data-act="play" aria-pressed="true" aria-label="Pausar animación">❚❚</button>
          <button type="button" data-act="slow" aria-pressed="false" aria-label="Media velocidad">½×</button>
        </div>
      </div>
      <div class="exec-body">
        <div class="exec-stage" id="execstage">
          <canvas id="execcv" role="img"
            aria-label="Figura tridimensional de ${def.label.toLowerCase()}, orbitable"></canvas>
          <span class="exec-hint">Arrastra para girar</span>
        </div>
        <div class="exec-phase">
          ${counts ? `
            <span class="ph" data-i="0"><b>${counts[0]}</b> Excéntrica</span>
            <span class="ph" data-i="1"><b>${counts[1] < 1 ? 0 : counts[1]}</b> Pausa</span>
            <span class="ph" data-i="2"><b>${counts[2]}</b> Concéntrica</span>`
          : `<span class="ph" data-on="1"><b>∞</b> ${tempo === "continuo" ? "Continuo" : "Sostener"}</span>`}
        </div>
        <span class="exec-bar"><i></i></span>
        ${info.exact ? "" :
          `<p class="exec-note">Este movimiento no tiene animación propia. Se muestra <b>${def.label.toLowerCase()}</b> como referencia más cercana por ${info.why}.</p>`}
      </div>
    </div>`;

  const stage = $("#execstage", mount), cv = $("#execcv", mount), ctx = cv.getContext("2d");
  const phEls = $$(".ph", mount), bar = $(".exec-bar i", mount);
  let W=0, H=0, cx=0, cy=0, zoom=1;
  let yaw = .62, tYaw = .62, pitch = .12, drag = null;
  let playing = !RM, rate = 1, t = 0, last = performance.now(), raf = 0, COL = {};

  function readColors(){
    const cs = getComputedStyle(mount.firstElementChild);
    COL = { ink2:cs.getPropertyValue("--ink-2").trim(), ink3:cs.getPropertyValue("--ink-3").trim(),
            line:cs.getPropertyValue("--line").trim(), fam:cs.getPropertyValue("--fam").trim(),
            surf:cs.getPropertyValue("--surface").trim(), ink:cs.getPropertyValue("--ink").trim() };
  }
  function size(){
    const w = cv.clientWidth, h = cv.clientHeight;
    if(!w || !h) return false;
    const dpr = Math.min(devicePixelRatio||1, 2);
    W = w; H = h; cv.width = W*dpr; cv.height = H*dpr;
    ctx.setTransform(dpr,0,0,dpr,0,0);
    cx = W/2; cy = H*0.52; zoom = Math.min(W, H)/210;
    return true;
  }
  function proj(p){
    const cyw = Math.cos(yaw), syw = Math.sin(yaw);
    const X = (p[0]-96)*cyw + p[2]*syw;
    const Z = -(p[0]-96)*syw + p[2]*cyw;
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const Y = (p[1]-96)*cp - Z*sp;
    const d = 620, s = d/(d + Z*cp) * zoom;
    return { x: cx + X*s, y: cy + Y*s, z: Z, s };
  }
  const line = (pts, col, w, alpha) => {
    ctx.globalAlpha = alpha; ctx.strokeStyle = col;
    ctx.lineWidth = w; ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.beginPath();
    pts.forEach((p,i)=>{ const q = proj(p); i ? ctx.lineTo(q.x,q.y) : ctx.moveTo(q.x,q.y); });
    ctx.stroke(); ctx.globalAlpha = 1;
  };
  const dot = (p, r, col, alpha) => {
    const q = proj(p);
    ctx.globalAlpha = alpha; ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(q.x, q.y, r*q.s, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
  };

  function drawProp(){
    ctx.strokeStyle = COL.line; ctx.globalAlpha = .9; ctx.lineWidth = 4; ctx.lineCap = "round";
    const seg = (a,b)=>{ const p=proj(a), q=proj(b); ctx.beginPath(); ctx.moveTo(p.x,p.y); ctx.lineTo(q.x,q.y); ctx.stroke(); };
    const py = def.propY ?? 126;
    if(def.prop === "bench"){ seg([48,py,-16],[152,py,-16]); seg([48,py,16],[152,py,16]); seg([48,py,-16],[48,py,16]); seg([152,py,-16],[152,py,16]); }
    else if(def.prop === "floor"){ seg([40,GROUND,-22],[160,GROUND,-22]); seg([40,GROUND,22],[160,GROUND,22]); }
    else if(def.prop === "bar"){ seg([96,26,-46],[96,26,46]); }
    else if(def.prop === "bars"){ seg([54,96,-20],[120,96,-20]); seg([54,96,20],[120,96,20]); }
    else if(def.prop === "seat"){ const sy = def.propY ?? 130; seg([56,sy,-18],[116,sy,-18]); seg([56,sy,18],[116,sy,18]); }
    ctx.globalAlpha = 1;
    /* plataforma */
    ctx.strokeStyle = COL.line; ctx.globalAlpha = .45; ctx.lineWidth = 1;
    for(let z=-40; z<=40; z+=20){ seg([28,GROUND+4,z],[168,GROUND+4,z]); }
    ctx.globalAlpha = 1;
  }

  function paint(u){
    if(!W && !size()) return;
    const sk = skeleton(mixPose(def, u), def, u);
    ctx.clearRect(0,0,W,H);
    drawProp();
    const work = COL.fam || COL.ink2;
    const near = sk.limbs.slice().sort((a,b)=> proj(a.sho).z - proj(b.sho).z);
    const drawLimb = (l, alpha)=>{
      line([l.hp, l.knee, l.ankle, l.toe], def.work === "legs" ? work : COL.ink2,
           def.work === "legs" ? 7 : 6, alpha);
      line([l.sho, l.elbow, l.hand], def.work === "arms" ? work : COL.ink2,
           def.work === "arms" ? 7 : 6, alpha);
    };
    drawLimb(near[1], .34);                                   /* lado lejano */
    line([sk.hip, sk.neck], def.work === "torso" ? work : COL.ink2,
         def.work === "torso" ? 9 : 8, .95);                  /* columna     */
    dot(sk.head, SEG.hr, COL.ink2, .95);
    drawLimb(near[0], 1);                                     /* lado cercano*/

    if(def.gear === "bar" || def.gear === "neck"){
      const p = def.gear === "neck" ? [sk.neck[0], sk.neck[1], 0] : null;
      const h1 = def.gear === "neck" ? [p[0], p[1], -52] : [sk.limbs[0].hand[0], sk.limbs[0].hand[1], 52];
      const h2 = def.gear === "neck" ? [p[0], p[1],  52] : [sk.limbs[1].hand[0], sk.limbs[1].hand[1], -52];
      line([h1, h2], COL.ink3, 4, .95);
      dot(h1, 7, work, .95); dot(h2, 7, work, .95);
    }else if(def.gear === "dumbbell"){
      sk.limbs.forEach((l,i)=>{
        line([[l.hand[0], l.hand[1], l.hand[2]-9], [l.hand[0], l.hand[1], l.hand[2]+9]], work, 7, i ? .34 : .95);
      });
    }
  }

  function phase(now){
    if(!counts){
      const u = tempo === "continuo" ? (Math.sin(now/380)+1)/2
              : (1 - Math.cos(Math.min(1,(now%3400)/1700*Math.PI)))/2;
      return { u, i:-1, p:(now%3400)/3400 };
    }
    const per = total*520, w = (now%per)/per;
    const e1 = counts[0]/total, e2 = (counts[0]+counts[1])/total;
    if(w < e1){ const k = w/e1; return { u:k*k*(3-2*k), i:0, p:w }; }
    if(w < e2) return { u:1, i:1, p:w };
    const k = (w-e2)/(1-e2);
    return { u:1-k*k, i:2, p:w };
  }

  function frame(now){
    if(playing) t += (now-last)*rate;
    last = now;
    yaw += (tYaw - yaw)*.18;
    const ph = phase(t);
    paint(ph.u);
    if(counts) phEls.forEach((e,i)=> e.setAttribute("data-on", i===ph.i ? "1" : "0"));
    bar.style.width = (ph.p*100).toFixed(1) + "%";
    raf = (playing || Math.abs(tYaw-yaw) > .002) ? requestAnimationFrame(frame) : 0;
  }
  const kick = ()=>{ if(!raf){ last = performance.now(); raf = requestAnimationFrame(frame); } };

  /* ── girar ─────────────────────────────────────────────────────────── */
  stage.addEventListener("pointerdown", e=>{
    stage.setPointerCapture(e.pointerId);
    drag = { x:e.clientX, yaw:tYaw }; stage.classList.add("grab");
  });
  stage.addEventListener("pointermove", e=>{
    if(!drag) return;
    tYaw = drag.yaw + (e.clientX - drag.x)/stage.clientWidth * 3.2;
    yaw = tYaw; paint(phase(t).u);
  });
  const endDrag = ()=>{ drag = null; stage.classList.remove("grab"); };
  stage.addEventListener("pointerup", endDrag);
  stage.addEventListener("pointercancel", endDrag);
  stage.setAttribute("tabindex","0");
  stage.addEventListener("keydown", e=>{
    if(e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault(); tYaw += e.key === "ArrowLeft" ? -.35 : .35; kick();
  });

  mount.addEventListener("click", e=>{
    const b = e.target.closest("[data-act]"); if(!b) return;
    if(b.dataset.act === "play"){
      playing = !playing;
      b.setAttribute("aria-pressed", String(playing));
      b.textContent = playing ? "❚❚" : "▶";
      b.setAttribute("aria-label", playing ? "Pausar animación" : "Reproducir animación");
      if(playing) kick();
    }else if(b.dataset.act === "slow"){
      rate = rate === 1 ? .5 : 1;
      b.setAttribute("aria-pressed", String(rate === .5));
    }else{
      /* tres vistas fijas: perfil, tres cuartos, frente */
      const views = [0, .62, 1.4];
      const i = views.findIndex(v => Math.abs(((tYaw%6.283)+6.283)%6.283 - v) < .3);
      tYaw = views[(i+1+views.length) % views.length];
      kick();
    }
  });

  readColors();
  if(window.ResizeObserver) new ResizeObserver(()=>{ if(size()) paint(phase(t).u); }).observe(cv);
  size(); paint(RM ? 1 : 0);
  if(!RM) kick();
  addEventListener("calibre:tema", ()=>{ readColors(); paint(phase(t).u); });

  const ctl = { paint, view(v){ yaw = tYaw = v; paint(phase(t).u); },
                stop(){ if(raf) cancelAnimationFrame(raf); raf = 0; } };
  mount.__exec = ctl;
  return ctl;
}
