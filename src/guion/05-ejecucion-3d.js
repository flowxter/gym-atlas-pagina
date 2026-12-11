/*==EXEC==*/
/* ═══════════════════ EJECUCIÓN · figura 3D orbitable ════════════════════
   Esqueleto tridimensional de 12 grados de libertad: cada miembro tiene su
   propio ángulo, así que una zancada tiene de verdad una pierna delante y
   otra detrás, y los brazos cuelgan a plomo aunque el tronco esté inclinado.

   CONVENIO DE ÁNGULOS (en grados, absolutos, nunca relativos al padre):
     · tronco  `to`  ·  0 = recto hacia arriba, + = se inclina hacia +X
     · miembros       ·  0 = colgando hacia abajo, + = gira hacia +X
     · la figura mira hacia +X (a la derecha)

   De ahí salen dos reglas que hacen que las poses se puedan razonar en vez
   de ajustarlas a ojo:
     espinilla = muslo − flexión de rodilla      (la rodilla solo dobla atrás)
     antebrazo = brazo  + flexión de codo        (la mano se acerca por delante)

   Los brazos a plomo son siempre 0, sea cual sea la inclinación del tronco:
   por eso el peso muerto ya no necesita ángulos inventados.                */

const SEG = { torso:40, head:13, hr:9, uarm:24, farm:23, thigh:34, shin:34,
              foot:12, shw:24, hpw:17 };
const GROUND = 168;

/* pose base: de pie, mirando a +X, pies algo separados */
const P0 = { to:2, hd:0, lu:-16, ll:-14, ru:16, rl:14, lt:-6, ls:-5, rt:6, rs:5,
             hx:96, hy:96, ts:1, tw:0 };
const po = o => Object.assign({}, P0, o);

/* a = contraída (músculo corto) · b = estirada · a→b es la fase excéntrica */
const ARCH = {
  /* ── empuje ─────────────────────────────────────────────────────────── */
  "press-banca": { label:"Press de banca", anchor:"hip", work:"arms", gear:"bar",
    prop:"bench", propY:114, footFlat:true,
    a:po({ to:90, hx:70, hy:104, lt:-52, ls:18, rt:-48, rs:22,
           lu:180, ll:180, ru:180, rl:180 }),
    b:po({ to:90, hx:70, hy:104, lt:-52, ls:18, rt:-48, rs:22,
           lu:268, ll:184, ru:272, rl:186 }) },

  "flexiones": { label:"Flexiones", anchor:"hand", ax:131, ay:GROUND, work:"arms",
    prop:"floor", gear:"none",
    a:po({ to:76, hd:6, lt:-66, ls:-66, rt:-68, rs:-68,
           lu:-3, ll:0, ru:3, rl:0 }),
    b:po({ to:76, hd:6, lt:-66, ls:-66, rt:-68, rs:-68,
           lu:-58, ll:52, ru:-56, rl:54 }) },

  "aperturas": { label:"Aperturas", anchor:"hip", work:"arms", gear:"dumbbell",
    prop:"bench", propY:114, plane:"front", footFlat:true,
    a:po({ to:90, hx:70, hy:104, lt:-52, ls:18, rt:-48, rs:22,
           lu:175, ll:178, ru:175, rl:178 }),
    b:po({ to:90, hx:70, hy:104, lt:-52, ls:18, rt:-48, rs:22,
           lu:95, ll:100, ru:95, rl:100 }) },

  "fondos": { label:"Fondos", anchor:"hand", ax:70, ay:98, work:"arms",
    prop:"bars", gear:"none",
    a:po({ to:10, lt:-14, ls:-118, rt:-10, rs:-122, lu:-4, ll:0, ru:4, rl:0 }),
    b:po({ to:16, lt:-14, ls:-118, rt:-10, rs:-122, lu:-50, ll:48, ru:-48, rl:50 }) },

  "press-hombro": { label:"Press de hombro", anchor:"foot", work:"arms", gear:"bar",
    a:po({ lu:180, ll:180, ru:180, rl:180, lt:-5, ls:-4, rt:5, rs:4 }),
    b:po({ lu:38, ll:167, ru:42, rl:163, lt:-5, ls:-4, rt:5, rs:4 }) },

  "elev-lateral": { label:"Elevación lateral", anchor:"foot", work:"arms",
    gear:"dumbbell", plane:"front",
    a:po({ lu:92, ll:96, ru:92, rl:96 }),
    b:po({ lu:4, ll:6, ru:4, rl:6 }) },

  "elev-frontal": { label:"Elevación frontal", anchor:"foot", work:"arms",
    gear:"dumbbell",
    a:po({ lu:88, ll:90, ru:92, rl:94 }),
    b:po({ lu:-2, ll:0, ru:2, rl:0 }) },

  /* ── tracción ───────────────────────────────────────────────────────── */
  "remo": { label:"Remo", anchor:"foot", work:"arms", gear:"bar",
    a:po({ to:66, hd:-22, lt:-8, ls:-26, rt:8, rs:-10,
           lu:-30, ll:-75, ru:-28, rl:-73 }),
    b:po({ to:66, hd:-22, lt:-8, ls:-26, rt:8, rs:-10,
           lu:-4, ll:0, ru:0, rl:2 }) },

  "jalon": { label:"Jalón", anchor:"foot", work:"arms", gear:"bar", prop:"seat",
    propY:124,
    a:po({ to:-8, lt:85, ls:-5, rt:89, rs:-1, lu:28, ll:170, ru:32, rl:174 }),
    b:po({ to:-8, lt:85, ls:-5, rt:89, rs:-1, lu:170, ll:176, ru:174, rl:180 }) },

  "dominadas": { label:"Dominadas", anchor:"hand", ax:96, ay:26, work:"arms",
    gear:"none", prop:"bar",
    a:po({ to:-4, lt:-16, ls:-50, rt:-12, rs:-46, lu:32, ll:202, ru:36, rl:206 }),
    b:po({ to:-2, lt:-10, ls:-30, rt:-6, rs:-26, lu:178, ll:180, ru:182, rl:180 }) },

  "encogimientos": { label:"Encogimientos", anchor:"foot", work:"torso", gear:"bar",
    a:po({ ts:1.10, lu:-4, ll:-2, ru:4, rl:2, lt:-5, ls:-4, rt:5, rs:4 }),
    b:po({ ts:0.94, lu:-4, ll:-2, ru:4, rl:2, lt:-5, ls:-4, rt:5, rs:4 }) },

  /* ── pierna ─────────────────────────────────────────────────────────── */
  "sentadilla": { label:"Sentadilla", anchor:"foot", work:"legs", gear:"neck",
    a:po({ to:4, lt:-4, ls:-3, rt:4, rs:3,
           lu:-120, ll:74, ru:-116, rl:78 }),
    b:po({ to:32, hd:-8, lt:50, ls:-60, rt:52, rs:-58,
           lu:-120, ll:74, ru:-116, rl:78 }) },

  "zancada": { label:"Zancada", anchor:"foot", work:"legs", gear:"dumbbell",
    a:po({ to:6, rt:14, rs:-6, lt:-22, ls:-18, lu:-4, ll:-2, ru:4, rl:2 }),
    b:po({ to:10, rt:38, rs:-52, lt:-28, ls:-78, lu:-4, ll:-2, ru:4, rl:2 }) },

  "prensa": { label:"Prensa de piernas", anchor:"hip", work:"legs", gear:"none",
    prop:"seat", propY:148,
    a:po({ to:-55, hx:74, hy:132, lt:120, ls:118, rt:124, rs:122,
           lu:-10, ll:-6, ru:10, rl:6 }),
    b:po({ to:-55, hx:74, hy:132, lt:135, ls:55, rt:139, rs:59,
           lu:-10, ll:-6, ru:10, rl:6 }) },

  "ext-cuadriceps": { label:"Extensión de cuádriceps", anchor:"hip", work:"legs",
    gear:"none", prop:"seat", propY:126,
    a:po({ to:-4, hy:118, lt:86, ls:84, rt:90, rs:88, lu:-20, ll:-10, ru:20, rl:10 }),
    b:po({ to:-4, hy:118, lt:86, ls:0, rt:90, rs:2, lu:-20, ll:-10, ru:20, rl:10 }) },

  "curl-femoral": { label:"Curl femoral", anchor:"hip", work:"legs", gear:"none",
    prop:"floor",
    a:po({ to:90, hd:-12, hx:70, hy:160, lt:-88, ls:168, rt:-90, rs:172,
           lu:85, ll:88, ru:88, rl:90 }),
    b:po({ to:90, hd:-12, hx:70, hy:160, lt:-88, ls:-90, rt:-90, rs:-92,
           lu:85, ll:88, ru:88, rl:90 }) },

  "peso-muerto": { label:"Peso muerto", anchor:"foot", work:"legs", gear:"bar",
    a:po({ to:4, lt:-4, ls:-3, rt:4, rs:3, lu:-2, ll:0, ru:2, rl:0 }),
    b:po({ to:70, hd:-26, lt:18, ls:-28, rt:20, rs:-26,
           lu:-2, ll:0, ru:2, rl:0 }) },

  "empuje-cadera": { label:"Empuje de cadera", anchor:"foot", fx:130, work:"legs",
    gear:"hip", prop:"bench", propY:124,
    a:po({ to:-90, lt:90, ls:0, rt:94, rs:4,
           lu:-95, ll:-92, ru:-91, rl:-88 }),
    b:po({ to:-29, lt:134, ls:46, rt:138, rs:50,
           lu:-95, ll:-92, ru:-91, rl:-88 }) },

  "gemelos": { label:"Elevación de talones", anchor:"hip", work:"legs", gear:"neck",
    footFlat:true,
    a:po({ hy:84, lt:-4, ls:-3, rt:4, rs:3, lu:-120, ll:74, ru:-116, rl:78 }),
    b:po({ hy:98, lt:-4, ls:-3, rt:4, rs:3, lu:-120, ll:74, ru:-116, rl:78 }) },

  /* ── core y otros ───────────────────────────────────────────────────── */
  "crunch": { label:"Crunch", anchor:"hip", work:"torso", gear:"none", prop:"floor",
    footFlat:true,
    a:po({ to:-62, hx:92, hy:158, lt:130, ls:20, rt:134, rs:24,
           lu:108, ll:112, ru:112, rl:116 }),
    b:po({ to:-88, hx:92, hy:158, lt:130, ls:20, rt:134, rs:24,
           lu:108, ll:112, ru:112, rl:116 }) },

  "plancha": { label:"Plancha", anchor:"hand", ax:150, ay:GROUND, work:"torso",
    gear:"none", prop:"floor",
    a:po({ to:76, hd:6, lt:-86, ls:-86, rt:-88, rs:-88,
           lu:-5, ll:85, ru:-3, rl:87 }),
    b:po({ to:79, hd:4, lt:-86, ls:-86, rt:-88, rs:-88,
           lu:-5, ll:85, ru:-3, rl:87 }) },

  "elev-piernas": { label:"Elevación de piernas", anchor:"hand", ax:96, ay:26,
    work:"legs", gear:"none", prop:"bar",
    a:po({ to:-2, lt:88, ls:86, rt:92, rs:90, lu:178, ll:180, ru:182, rl:180 }),
    b:po({ to:-2, lt:-2, ls:0, rt:2, rs:0, lu:178, ll:180, ru:182, rl:180 }) },

  "giro": { label:"Giro de torso", anchor:"hip", work:"torso", gear:"dumbbell",
    prop:"floor", footFlat:true,
    a:po({ to:-34, hx:84, hy:156, lt:128, ls:22, rt:132, rs:26,
           lu:75, ll:78, ru:79, rl:82, tw:-46 }),
    b:po({ to:-34, hx:84, hy:156, lt:128, ls:22, rt:132, rs:26,
           lu:75, ll:78, ru:79, rl:82, tw:46 }) },

  "curl": { label:"Curl de bíceps", anchor:"foot", work:"arms", gear:"dumbbell",
    a:po({ lu:4, ll:100, ru:6, rl:104 }),
    b:po({ lu:-2, ll:0, ru:2, rl:0 }) },

  "ext-triceps": { label:"Extensión de tríceps", anchor:"foot", work:"arms",
    gear:"dumbbell",
    a:po({ lu:176, ll:178, ru:180, rl:182 }),
    b:po({ lu:176, ll:250, ru:180, rl:254 }) },

  "carrera": { label:"Carrera", anchor:"foot", work:"legs", gear:"none",
    a:po({ to:12, rt:36, rs:-24, lt:-30, ls:-72,
           ru:-36, rl:-78, lu:48, ll:96 }),
    b:po({ to:12, lt:36, ls:-24, rt:-30, rs:-72,
           lu:-36, ll:-78, ru:48, rl:96 }) },

  "estiramiento": { label:"Estiramiento", anchor:"foot", work:"legs", gear:"none",
    a:po({ to:3, lt:-4, ls:-3, rt:4, rs:3, lu:176, ll:178, ru:180, rl:182 }),
    b:po({ to:80, hd:-30, lt:-4, ls:-3, rt:4, rs:3,
           lu:-2, ll:0, ru:2, rl:0 }) }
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

/* ── interpolación de poses ───────────────────────────────────────────── */
const DOF = ["to","hd","lu","ll","ru","rl","lt","ls","rt","rs","hx","hy","ts","tw"];
function mixPose(def, u){
  const p = {};
  for(const k of DOF) p[k] = def.a[k] + (def.b[k] - def.a[k]) * u;
  return p;
}

/* ── esqueleto tridimensional ─────────────────────────────────────────── */
function skeleton(p, def){
  const rad = d => d*Math.PI/180;
  /* arriba: 0 = hacia arriba · abajo: 0 = hacia abajo. En lienzo +Y baja. */
  const arriba = (o,a,l) => [o[0] + l*Math.sin(rad(a)), o[1] - l*Math.cos(rad(a)), o[2]];
  const abajo  = (o,a,l) => [o[0] + l*Math.sin(rad(a)), o[1] + l*Math.cos(rad(a)), o[2]];

  const hip   = [p.hx, p.hy, 0];
  const neck  = arriba(hip, p.to, SEG.torso*p.ts);
  const head  = arriba(neck, p.to + p.hd, SEG.head);
  const spine = arriba(hip, p.to, SEG.torso*p.ts*.86);
  const tw    = rad(p.tw);

  const limbs = [];
  /* s = +1 lado derecho (el que mira al espectador en vista de perfil) */
  for(const L of [{ s:1, u:p.ru, f:p.rl, t:p.rt, k:p.rs },
                  { s:-1, u:p.lu, f:p.ll, t:p.lt, k:p.ls }]){
    const half = L.s*SEG.shw/2;
    /* el giro axial mueve el hombro alrededor del eje del tronco */
    const sho = [spine[0] + half*Math.sin(tw), spine[1], half*Math.cos(tw)];
    let elbow, hand;
    if(def.plane === "front"){
      /* el brazo abre hacia el costado: rota en el plano frontal */
      elbow = [sho[0], sho[1] + SEG.uarm*Math.cos(rad(L.u)), sho[2] + L.s*SEG.uarm*Math.sin(rad(L.u))];
      hand  = [elbow[0], elbow[1] + SEG.farm*Math.cos(rad(L.f)), elbow[2] + L.s*SEG.farm*Math.sin(rad(L.f))];
    }else{
      elbow = abajo(sho, L.u, SEG.uarm);
      hand  = abajo(elbow, L.f, SEG.farm);
    }
    const hp    = [hip[0], hip[1], L.s*SEG.hpw/2];
    const knee  = abajo(hp, L.t, SEG.thigh);
    const ankle = abajo(knee, L.k, SEG.shin);
    /* el pie descansa plano cuando el apoyo es el suelo; si no, sigue la
       línea de la espinilla (puntas metidas en plancha, punta estirada
       en prensa o tumbado). */
    const flat = def.anchor === "foot" || def.footFlat;
    const toe  = abajo(ankle, flat ? 90 : L.k + 78, SEG.foot);
    limbs.push({ s:L.s, sho, elbow, hand, hp, knee, ankle, toe });
  }
  const sk = { hip, neck, head, spine, limbs };

  /* el apoyo no se mueve: el resto del cuerpo se desplaza hacia él */
  let dx = 0, dy = 0;
  if(def.anchor === "foot"){
    const low = Math.max(limbs[0].toe[1], limbs[1].toe[1]);
    dx = (def.fx ?? 96) - (limbs[0].ankle[0] + limbs[1].ankle[0])/2;
    dy = GROUND - low;
  }else if(def.anchor === "hand"){
    dx = (def.ax ?? 96) - limbs[0].hand[0];
    dy = (def.ay ?? 26) - limbs[0].hand[1];
  }
  if(dx || dy){
    const mv = q => { q[0] += dx; q[1] += dy; };
    [hip, neck, head, spine].forEach(mv);
    limbs.forEach(l => [l.sho,l.elbow,l.hand,l.hp,l.knee,l.ankle,l.toe].forEach(mv));
  }
  return sk;
}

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
    const sk = skeleton(mixPose(def, u), def);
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
      const mx = p ? p[0] : (sk.limbs[0].hand[0] + sk.limbs[1].hand[0])/2;
      const my = p ? p[1] : (sk.limbs[0].hand[1] + sk.limbs[1].hand[1])/2;
      const h1 = [mx, my, -52], h2 = [mx, my, 52];
      line([h1, h2], COL.ink3, 4, .95);
      dot(h1, 7, work, .95); dot(h2, 7, work, .95);
    }else if(def.gear === "hip"){
      /* en el empuje de cadera la barra descansa sobre la pelvis, no en las manos */
      line([[sk.hip[0], sk.hip[1]-6, -52], [sk.hip[0], sk.hip[1]-6, 52]], COL.ink3, 4, .95);
      dot([sk.hip[0], sk.hip[1]-6, -52], 7, work, .95);
      dot([sk.hip[0], sk.hip[1]-6,  52], 7, work, .95);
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
