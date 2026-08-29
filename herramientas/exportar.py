# -*- coding: utf-8 -*-
"""Genera el dataset compacto que consume el sitio."""
import json, re, collections
import tr  # reutiliza el traductor

raw = tr.raw

BODY = {'back':'Espalda','cardio':'Cardio','chest':'Pecho','lower arms':'Antebrazo',
        'lower legs':'Pantorrilla','neck':'Cuello','shoulders':'Hombro',
        'upper arms':'Brazo','upper legs':'Pierna','waist':'Core'}

TARGET = {'abs':'Abdomen','pectorals':'Pectoral','biceps':'Bíceps','glutes':'Glúteo',
          'delts':'Deltoides','triceps':'Tríceps','upper back':'Espalda alta','lats':'Dorsal',
          'calves':'Gemelos','quads':'Cuádriceps','forearms':'Antebrazo',
          'cardiovascular system':'Cardiovascular','hamstrings':'Isquiotibiales',
          'spine':'Erectores','traps':'Trapecio','adductors':'Aductores',
          'serratus anterior':'Serrato','abductors':'Abductores',
          'levator scapulae':'Elevador escapular'}

MUS = {'hip flexors':'Flexores de cadera','lower back':'Zona lumbar','shoulders':'Hombros',
 'core':'Core','obliques':'Oblicuos','rhomboids':'Romboides','rear deltoids':'Deltoides posterior',
 'front deltoids':'Deltoides anterior','side deltoids':'Deltoides lateral','deltoids':'Deltoides',
 'brachialis':'Braquial','brachioradialis':'Braquiorradial','forearms':'Antebrazos',
 'wrist flexors':'Flexores de muñeca','wrist extensors':'Extensores de muñeca',
 'trapezius':'Trapecio','traps':'Trapecio','lats':'Dorsales','latissimus dorsi':'Dorsal ancho',
 'biceps':'Bíceps','triceps':'Tríceps','pectorals':'Pectorales','chest':'Pecho',
 'quadriceps':'Cuádriceps','quads':'Cuádriceps','hamstrings':'Isquiotibiales',
 'glutes':'Glúteos','gluteus maximus':'Glúteo mayor','gluteus medius':'Glúteo medio',
 'gluteus minimus':'Glúteo menor','calves':'Gemelos','soleus':'Sóleo',
 'gastrocnemius':'Gastrocnemio','tibialis anterior':'Tibial anterior',
 'adductors':'Aductores','abductors':'Abductores','abs':'Abdominales','abdominals':'Abdominales',
 'rectus abdominis':'Recto abdominal','transverse abdominis':'Transverso',
 'serratus anterior':'Serrato anterior','spine':'Columna','erector spinae':'Erectores espinales',
 'upper back':'Espalda alta','neck':'Cuello','sternocleidomastoid':'Esternocleidomastoideo',
 'levator scapulae':'Elevador de la escápula','rotator cuff':'Manguito rotador',
 'hip abductors':'Abductores de cadera','hip adductors':'Aductores de cadera',
 'cardiovascular system':'Sistema cardiovascular','heart':'Corazón','lungs':'Pulmones',
 'shoulder stabilizers':'Estabilizadores del hombro','scapular stabilizers':'Estabilizadores escapulares',
 'grip muscles':'Musculatura de agarre','hip extensors':'Extensores de cadera',
 'anterior deltoid':'Deltoides anterior','posterior deltoid':'Deltoides posterior',
 'lateral deltoid':'Deltoides lateral','infraspinatus':'Infraespinoso','teres major':'Redondo mayor',
 'teres minor':'Redondo menor','subscapularis':'Subescapular','supraspinatus':'Supraespinoso',
 'rotator cuff muscles':'Manguito rotador','hip stabilizers':'Estabilizadores de cadera'}

def es_mus(m):
    m = m.strip().lower()
    if m in MUS: return MUS[m]
    if m in TARGET: return TARGET[m]
    return m.capitalize()

# --------------------------------------------------------- patrón de movimiento
PATTERNS = ['empuje-h','empuje-v','traccion-h','traccion-v','rodilla','cadera',
            'core','aislamiento','locomocion','movilidad']
PAT_ES = {'empuje-h':'Empuje horizontal','empuje-v':'Empuje vertical',
          'traccion-h':'Tracción horizontal','traccion-v':'Tracción vertical',
          'rodilla':'Dominante de rodilla','cadera':'Dominante de cadera',
          'core':'Core / antimovimiento','aislamiento':'Aislamiento',
          'locomocion':'Locomoción','movilidad':'Movilidad'}

def pattern(x):
    n = x['name'].lower(); bp = x['body_part']; tg = x['target']
    if any(k in n for k in ('stretch','mobility',' pose','yoga')): return 'movilidad'
    if bp == 'cardio' or tg == 'cardiovascular system': return 'locomocion'
    if any(k in n for k in ('run','sprint','walk','jog','carry','drag','sled','skierg',
                            'bike','elliptical','stepmill','burpee','jumping jack','crawl')):
        return 'locomocion'
    if any(k in n for k in ('pulldown','pull-up','pull up','chin-up','chin up','muscle up',
                            'pullover','lat pull')): return 'traccion-v'
    if 'row' in n or 'face pull' in n: return 'traccion-h'
    if any(k in n for k in ('shoulder press','military press','overhead press','push press',
                            'arnold','handstand','jerk','thruster','upright')): return 'empuje-v'
    if any(k in n for k in ('bench press','chest press','push-up','push up','pushup','fly',
                            'flye','crossover','cross-over','dip','pec deck','floor press')):
        return 'empuje-h'
    if any(k in n for k in ('squat','lunge','leg press','step-up','step up','leg extension',
                            'hack','sissy','split')): return 'rodilla'
    if any(k in n for k in ('deadlift','hip thrust','bridge','good morning','leg curl',
                            'hyperextension','back extension','swing','clean','snatch',
                            'kick back','glute')): return 'cadera'
    if bp == 'waist' or tg in ('abs','spine','serratus anterior'): return 'core'
    if any(k in n for k in ('press',)) and tg == 'pectorals': return 'empuje-h'
    if any(k in n for k in ('press',)) and tg == 'delts': return 'empuje-v'
    return 'aislamiento'

ADV = ('muscle up','planche','front lever','back lever','l-sit','handstand','snatch','clean',
       'jerk','pistol','sissy','archer','plyo','deficit','one arm pull','maltese','iron cross',
       'gironda','flip','straddle','spiderman','clap')
EASY_EQ = ('leverage machine','smith machine','stationary bike','elliptical machine',
           'stepmill machine','assisted')

def level(x):
    n = x['name'].lower()
    if any(k in n for k in ADV): return 3
    if 'stretch' in n: return 1
    if x['equipment'] in EASY_EQ: return 1
    if x['equipment'] == 'body weight' and not any(
            k in n for k in ('pull-up','chin-up','dip','pistol','handstand')): return 1
    if any(k in n for k in ('one arm','single leg','one leg','barbell','olympic')): return 2
    return 2

# núcleo canónico destacado
ESSENTIAL = {
 'barbell bench press','barbell full squat','barbell deadlift','barbell romanian deadlift',
 'pull-up','chin-up','push-up','barbell bent over row','dumbbell bench press',
 'barbell standing military press','dumbbell shoulder press','barbell curl','dumbbell lateral raise',
 'cable pushdown','lever seated leg press','barbell hip thrust','dumbbell romanian deadlift',
 'cable pulldown','dumbbell row','barbell front squat','dumbbell lunge','dumbbell fly',
 'triceps dip','hanging leg raise','plank','barbell shrug','standing calf raise',
 'lever seated leg curl','lever leg extension','cable seated row','barbell incline bench press',
 'dumbbell incline bench press','kettlebell swing','farmers walk','barbell good morning',
}

def prescribe(p, lv):
    if p in ('empuje-h','empuje-v','traccion-h','traccion-v','rodilla','cadera'):
        return ('4', '5–8', 150, '3-1-1')
    if p == 'core':      return ('3', '12–20', 45, '2-1-2')
    if p == 'movilidad': return ('2', '45 s', 30, 'sostener')
    if p == 'locomocion':return ('4', '40 s', 60, 'continuo')
    return ('3', '10–14', 75, '3-0-1')

bodies   = sorted({x['body_part'] for x in raw})
equips   = sorted({x['equipment'] for x in raw})
targets  = sorted({x['target'] for x in raw})

B = [BODY[b] for b in bodies]
E = [tr.EQUIP.get(e, (e.title(), ''))[0] for e in equips]
T = [TARGET.get(t, t.title()) for t in targets]

items = []
for x in raw:
    p = pattern(x)
    lv = level(x)
    sr, rp, rest, tempo = prescribe(p, lv)
    steps = [s.strip() for s in x['instruction_steps']['es'] if s.strip()]
    prim = es_mus(x['muscle_group'])
    seen = {prim, TARGET.get(x['target'], x['target'].title())}
    sec = []
    for m in x['secondary_muscles']:
        v = es_mus(m)
        if v not in seen:
            seen.add(v); sec.append(v)
    items.append({
        'i': x['id'],
        'n': tr.translate(x['name'], x['equipment']),
        'o': x['name'],
        'b': bodies.index(x['body_part']),
        'e': equips.index(x['equipment']),
        't': targets.index(x['target']),
        'p': PATTERNS.index(p),
        'l': lv,
        'g': prim,
        'm': sec[:4],
        's': steps,
        'k': 1 if x['name'].lower() in ESSENTIAL else 0,
        'x': [sr, rp, rest, tempo],
    })

# orden: esenciales primero, luego por parte y nombre
items.sort(key=lambda a: (-a['k'], a['b'], a['n']))

out = {'B': B, 'E': E, 'T': T, 'P': [PAT_ES[p] for p in PATTERNS], 'X': items}
js = json.dumps(out, ensure_ascii=False, separators=(',', ':'))
open('data.json', 'w', encoding='utf-8').write(js)
print('items', len(items), 'bytes', len(js.encode('utf-8')))
print('esenciales', sum(i['k'] for i in items))
print('patrones', collections.Counter(PATTERNS[i['p']] for i in items))
print('niveles', collections.Counter(i['l'] for i in items))
