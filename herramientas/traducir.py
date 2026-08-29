# -*- coding: utf-8 -*-
"""Traductor EN->ES de nombres de ejercicios con concordancia de genero/numero."""
import json, re, collections, sys

raw = json.load(open('exercises.json', encoding='utf-8'))

# ---------------------------------------------------------------- equipamiento
# clave: (etiqueta corta, sintagma, genero, tokens a limpiar del nombre)
EQUIP = {
 'body weight':        ('Peso corporal',   ''),
 'dumbbell':           ('Mancuerna',       'con mancuerna'),
 'barbell':            ('Barra',           'con barra'),
 'ez barbell':         ('Barra EZ',        'con barra EZ'),
 'olympic barbell':    ('Barra olímpica',  'con barra olímpica'),
 'trap bar':           ('Barra hexagonal', 'con barra hexagonal'),
 'cable':              ('Polea',           'en polea'),
 'leverage machine':   ('Máquina',         'en máquina'),
 'smith machine':      ('Multipower',      'en multipower'),
 'sled machine':       ('Trineo',          'en trineo'),
 'band':               ('Banda',           'con banda'),
 'resistance band':    ('Banda elástica',  'con banda elástica'),
 'kettlebell':         ('Kettlebell',      'con kettlebell'),
 'weighted':           ('Lastre',          'con lastre'),
 'assisted':           ('Asistido',        'asistido'),
 'stability ball':     ('Fitball',         'en fitball'),
 'bosu ball':          ('Bosu',            'en bosu'),
 'medicine ball':      ('Balón medicinal', 'con balón medicinal'),
 'rope':               ('Cuerda',          'con cuerda'),
 'roller':             ('Rueda',           'con rueda'),
 'wheel roller':       ('Rueda abdominal', 'con rueda abdominal'),
 'hammer':             ('Mazo',            'con mazo'),
 'tire':               ('Neumático',       'con neumático'),
 'stationary bike':    ('Bicicleta',       'en bicicleta estática'),
 'elliptical machine': ('Elíptica',        'en elíptica'),
 'stepmill machine':   ('Escaladora',      'en escaladora'),
 'skierg machine':     ('SkiErg',          'en skierg'),
 'upper body ergometer':('Ergómetro',      'en ergómetro de brazos'),
}

# --------------------------------------------------- nucleos: (es, genero, num)
MOVE = [
 ('bench press',('Press de banca','m','s')),('chest press',('Press de pecho','m','s')),
 ('shoulder press',('Press de hombro','m','s')),('military press',('Press militar','m','s')),
 ('overhead press',('Press sobre la cabeza','m','s')),('floor press',('Press en el suelo','m','s')),
 ('leg press',('Prensa de piernas','f','s')),('french press',('Press francés','m','s')),
 ('skull crusher',('Press francés','m','s')),('jm press',('JM press','m','s')),
 ('push press',('Push press','m','s')),('landmine press',('Press landmine','m','s')),
 ('press',('Press','m','s')),

 ('preacher curl',('Curl predicador','m','s')),('concentration curl',('Curl concentrado','m','s')),
 ('hammer curl',('Curl martillo','m','s')),('spider curl',('Curl araña','m','s')),
 ('drag curl',('Curl drag','m','s')),('zottman curl',('Curl Zottman','m','s')),
 ('wrist curl',('Curl de muñeca','m','s')),('leg curl',('Curl femoral','m','s')),
 ('bicep curl',('Curl de bíceps','m','s')),('biceps curl',('Curl de bíceps','m','s')),
 ('curls',('Curl','m','s')),('curl',('Curl','m','s')),

 ('lateral raise',('Elevación lateral','f','s')),('front raise',('Elevación frontal','f','s')),
 ('rear delt raise',('Elevación posterior','f','s')),('calf raise',('Elevación de talones','f','s')),
 ('leg raise',('Elevación de piernas','f','s')),('knee raise',('Elevación de rodillas','f','s')),
 ('hip raise',('Elevación de cadera','f','s')),('heel raise',('Elevación de talones','f','s')),
 ('shoulder raise',('Elevación de hombros','f','s')),('raises',('Elevación','f','s')),
 ('raise',('Elevación','f','s')),('lift',('Elevación','f','s')),

 ('upright row',('Remo al mentón','m','s')),('inverted row',('Remo invertido','m','s')),
 ('renegade row',('Remo renegado','m','s')),('rows',('Remo','m','s')),('row',('Remo','m','s')),

 ('lat pulldown',('Jalón al pecho','m','s')),('pulldown',('Jalón','m','s')),
 ('pullover',('Pullover','m','s')),('pull-ups',('Dominadas','f','p')),
 ('pull-up',('Dominadas','f','p')),('pull up',('Dominadas','f','p')),
 ('chin-ups',('Dominadas supinas','f','p')),('chin-up',('Dominadas supinas','f','p')),
 ('chin up',('Dominadas supinas','f','p')),('pull-in',('Encogimiento','m','s')),
 ('face pull',('Face pull','m','s')),('pull',('Tracción','f','s')),

 ('push-ups',('Flexiones','f','p')),('push-up',('Flexiones','f','p')),
 ('push up',('Flexiones','f','p')),('pushup',('Flexiones','f','p')),
 ('pushdown',('Extensión en polea','f','s')),('push-down',('Extensión en polea','f','s')),
 ('kickbacks',('Patada','f','s')),('kickback',('Patada','f','s')),('push',('Empuje','m','s')),

 ('hack squat',('Sentadilla hack','f','s')),('split squat',('Sentadilla búlgara','f','s')),
 ('sissy squat',('Sentadilla sissy','f','s')),('goblet squat',('Sentadilla goblet','f','s')),
 ('front squat',('Sentadilla frontal','f','s')),('jump squat',('Sentadilla con salto','f','s')),
 ('squats',('Sentadilla','f','s')),('squat',('Sentadilla','f','s')),

 ('romanian deadlift',('Peso muerto rumano','m','s')),
 ('stiff leg deadlift',('Peso muerto piernas rígidas','m','s')),
 ('sumo deadlift',('Peso muerto sumo','m','s')),('deadlift',('Peso muerto','m','s')),
 ('good morning',('Buenos días','m','p')),('hip thrust',('Empuje de cadera','m','s')),
 ('thrust',('Empuje','m','s')),('glute bridge',('Puente de glúteo','m','s')),
 ('bridge',('Puente','m','s')),

 ('lunges',('Zancada','f','s')),('lunge',('Zancada','f','s')),
 ('step-ups',('Subida al cajón','f','s')),('step-up',('Subida al cajón','f','s')),
 ('step up',('Subida al cajón','f','s')),
 ('leg extension',('Extensión de cuádriceps','f','s')),
 ('triceps extension',('Extensión de tríceps','f','s')),
 ('tricep extension',('Extensión de tríceps','f','s')),
 ('back extension',('Extensión lumbar','f','s')),('hyperextension',('Hiperextensión','f','s')),
 ('hip extension',('Extensión de cadera','f','s')),('extension',('Extensión','f','s')),

 ('reverse fly',('Aperturas invertidas','f','p')),('flyes',('Aperturas','f','p')),
 ('flys',('Aperturas','f','p')),('fly',('Aperturas','f','p')),('flye',('Aperturas','f','p')),
 ('cross-over',('Cruce de poleas','m','s')),('crossover',('Cruce de poleas','m','s')),
 ('pec deck',('Contractor de pecho','m','s')),

 ('russian twist',('Giro ruso','m','s')),('twists',('Giro','m','s')),('twist',('Giro','m','s')),
 ('rotation',('Rotación','f','s')),('side bend',('Inclinación lateral','f','s')),
 ('bend',('Flexión','f','s')),

 ('sit-ups',('Abdominal','m','s')),('sit-up',('Abdominal','m','s')),('sit up',('Abdominal','m','s')),
 ('crunches',('Crunch','m','s')),('crunch',('Crunch','m','s')),
 ('plank',('Plancha','f','s')),('hollow',('Hollow','m','s')),('v-up',('V-up','m','s')),
 ('leg lift',('Elevación de piernas','f','s')),
 ('rollerout',('Rueda abdominal','f','s')),('roll-out',('Rueda abdominal','f','s')),
 ('rollout',('Rueda abdominal','f','s')),
 ('scissor kick',('Tijeras','f','p')),('flutter kick',('Aleteo','m','s')),
 ('toe touch',('Toque de puntas','m','s')),('mountain climber',('Escaladores','m','p')),
 ('burpee',('Burpee','m','s')),('jumping jack',('Jumping jack','m','s')),
 ('shrugs',('Encogimientos','m','p')),('shrug',('Encogimientos','m','p')),
 ('dips',('Fondos','m','p')),('dip',('Fondos','m','p')),

 ('clean',('Cargada','f','s')),('snatch',('Arrancada','f','s')),('jerk',('Envión','m','s')),
 ('swings',('Swing','m','s')),('swing',('Swing','m','s')),('thruster',('Thruster','m','s')),
 ('carry',('Paseo','m','s')),('drag',('Arrastre','m','s')),('sled',('Trineo','m','s')),
 ('stretch',('Estiramiento','m','s')),('mobility',('Movilidad','f','s')),
 ('run',('Carrera','f','s')),('sprint',('Sprint','m','s')),('walk',('Caminata','f','s')),
 ('jumps',('Salto','m','s')),('jump',('Salto','m','s')),('throw',('Lanzamiento','m','s')),
 ('slam',('Golpe','m','s')),('hold',('Isometría','f','s')),
 ('front lever',('Front lever','m','s')),('back lever',('Back lever','m','s')),
 ('muscle up',('Muscle-up','m','s')),('l-sit',('L-sit','m','s')),('planche',('Planche','m','s')),
 ('handstand',('Pino','m','s')),('bird dog',('Bird dog','m','s')),('superman',('Superman','m','s')),
 ('windmill',('Molino','m','s')),('wiper',('Limpiaparabrisas','m','s')),
 ('circles',('Círculos','m','p')),('adduction',('Aducción','f','s')),
 ('abduction',('Abducción','f','s')),('pronation',('Pronación','f','s')),
 ('supination',('Supinación','f','s')),('flexion',('Flexión','f','s')),
 ('kick',('Patada','f','s')),('tilt',('Báscula','f','s')),('reach',('Alcance','m','s')),
 ('tap',('Toque','m','s')),('hang',('Suspensión','f','s')),('pose',('Postura','f','s')),
]
MOVE.sort(key=lambda kv: -len(kv[0]))

# Adjetivos flexivos: 'X|o' -> o/a/os/as ; 'X|' invariable con plural en -es
FLEX = {
 'incline':'inclinad|o','decline':'declinad|o','flat':'plan|o','seated':'sentad|o',
 'lying':'tumbad|o','kneeling':'de rodillas','prone':'en prono','supine':'en supino',
 'hanging':'colgad|o','reverse':'invers|o','inverse':'invers|o','alternate':'altern|o',
 'alternating':'altern|o','full':'complet|o','straight':'rect|o','deep':'profund|o',
 'explosive':'explosiv|o','slow':'lent|o','static':'estátic|o','dynamic':'dinámic|o',
 'isometric':'isométric|o','weighted':'lastrad|o','assisted':'asistid|o','close':'cerrad|o',
 'wide':'abiert|o','narrow':'estrech|o','neutral':'neutr|o','high':'alt|o','low':'baj|o',
 'inner':'intern|o','outer':'extern|o','upper':'superior','lower':'inferior',
 'internal':'intern|o','external':'extern|o','lateral':'lateral','side':'lateral',
 'front':'frontal','rear':'posterior','vertical':'vertical','circular':'circular',
 'oblique':'oblicu|o','pelvic':'pélvic|o','extended':'extendid|o','raised':'elevad|o',
 'twisted':'girad|o','single':'unilateral','double':'doble','plyo':'pliométric|o',
 'plyometric':'pliométric|o','partial':'parcial','military':'militar','olympic':'olímpic|o',
 'romanian':'roman|o','bulgarian':'búlgar|o','scapular':'escapular','scapula':'escapular',
 'suspended':'en suspensión','bent':'flexionad|o','walking':'en marcha','squatting':'en sentadilla',
}

def inflect(tpl, g, n):
    if '|' not in tpl:
        if n == 'p':
            if tpl.endswith(('l','r','n','d','z')): return tpl + 'es'
            if tpl.endswith('e'): return tpl + 's'
        return tpl
    base, _ = tpl.split('|', 1)
    suf = ('o' if g == 'm' else 'a') + ('s' if n == 'p' else '')
    return base + suf

# Modificadores invariables (frase fija)
FIXED = [
 ('one arm','a un brazo'),('single arm','a un brazo'),('two arm','a dos brazos'),
 ('one leg','a una pierna'),('single leg','a una pierna'),('two leg','a dos piernas'),
 ('bent over','con torso inclinado'),('bent-over','con torso inclinado'),
 ('bent knee','con rodilla flexionada'),('bent legs','con piernas flexionadas'),
 ('close-grip','agarre cerrado'),('close grip','agarre cerrado'),
 ('wide-grip','agarre abierto'),('wide grip','agarre abierto'),
 ('narrow grip','agarre estrecho'),('neutral grip','agarre neutro'),
 ('reverse-grip','agarre invertido'),('reverse grip','agarre invertido'),
 ('underhand','agarre supino'),('overhand','agarre prono'),('parallel grip','agarre paralelo'),
 ('palms up','palmas arriba'),('palms down','palmas abajo'),('palm','de palma'),
 ('behind head','tras nuca'),('behind neck','tras nuca'),('behind back','tras la espalda'),
 ('over head','sobre la cabeza'),('overhead','sobre la cabeza'),
 ('cross body','cruzado'),('cross-body','cruzado'),('crossbody','cruzado'),('cross','cruzado'),
 ('straight arm','con brazos rectos'),('straight leg','con pierna recta'),
 ('straight back','con espalda recta'),('half','a medio recorrido'),
 ('wall','en pared'),('floor','en el suelo'),('bench','en banco'),('box','al cajón'),
 ('chair','en silla'),('ring','en anillas'),('bar','en barra'),('parallel','en paralelas'),
 ('elbow','de codo'),('knee','de rodilla'),('knees','de rodillas'),('shoulder','de hombro'),
 ('hip','de cadera'),('wrist','de muñeca'),('ankle','de tobillo'),('neck','de cuello'),
 ('chest','de pecho'),('glute','de glúteo'),('glutes','de glúteos'),('hamstring','isquiotibial'),
 ('calf','de gemelo'),('calves','de gemelos'),('quad','de cuádriceps'),('quads','de cuádriceps'),
 ('lat','dorsal'),('lats','dorsal'),('trap','de trapecio'),('traps','de trapecio'),
 ('bicep','de bíceps'),('biceps','de bíceps'),('tricep','de tríceps'),('triceps','de tríceps'),
 ('delt','de deltoides'),('delts','de deltoides'),('ab','abdominal'),('abs','abdominal'),
 ('leg','de pierna'),('legs','de piernas'),('arm','de brazo'),('arms','de brazos'),
 ('back','de espalda'),('body','corporal'),('head','de cabeza'),('foot','de pie'),
 ('feet','de pies'),('toe','de puntas'),('toes','de puntas'),('heel','de talón'),
 ('finger','de dedos'),('thumb','de pulgar'),('hand','de mano'),('hands','de manos'),
 ('waist','de cintura'),('spine','de columna'),('flexor','del flexor'),('chin','de mentón'),
 ('forward','hacia delante'),('backward','hacia atrás'),('up','arriba'),('down','abajo'),
 ('jump','con salto'),('bodyweight','con peso corporal'),('sumo','sumo'),
 ('spider','araña'),('preacher','predicador'),('concentration','concentrado'),
 ('hammer','martillo'),('goblet','goblet'),('zercher','Zercher'),('landmine','landmine'),
 ('pendlay','Pendlay'),('zottman','Zottman'),('arnold','Arnold'),('archer','arquero'),
 ('donkey','a burro'),('frog','rana'),('drop','en caída'),('step','con paso'),
 ('45','a 45°'),('90','a 90°'),('stork','postura de cigüeña'),('strap','con correa'),
 ('towel','con toalla'),('crab','de cangrejo'),('spiderman','Spiderman'),
 ('standing','de pie'),('sitted','sentado'),('twisting','con giro'),('rocking','con balanceo'),
 ('against','contra'),('pallof','Pallof'),('y-raise','en Y'),('t-raise','en T'),
 ('bradford','Bradford'),('rocky','Rocky'),('crawl','en reptación'),('pulley','en polea'),
 ('flip','volteo'),('v-bar','con barra V'),('rotational','rotacional'),('tuck','agrupado'),
 ('horizontal','horizontal'),('balance','con equilibrio'),('fixed','fijo'),
 ('piriformis','de piramidal'),('boxing','de boxeo'),('hook','gancho'),('uppercut','uppercut'),
 ('left','izquierdo'),('right','derecho'),('reclining','reclinado'),('big','grande'),
 ('knee touch','con toque de rodilla'),('touch','con toque'),('three','a tres apoyos'),
 ('bench dips','en banco'),('caster','caster'),('spell','spell'),('sitting','sentado'),
 ('side plank','plancha lateral'),('otis','Otis'),('waiter','de camarero'),
 ('finger','de dedos'),('scissors','en tijera'),('star','estrella'),('clap','con palmada'),
 ('diamond','diamante'),('pike','pica'),('decline bench','en banco declinado'),
]
FIXED.sort(key=lambda kv: -len(kv[0]))

DROP = {'with','and','the','on','to','a','an','of','or','in','at','for','v','vs','male','female',
        'pov','version','exercise','variation','using','support','supported','attachment',
        'machine','type','style','grip','stance','position','pattern','revers','apparatus',
        'over','through','from','motion','ball','wheel','self','short','stride','reps','rep',
        'gironda','sternum','butt','ups','one','two','more','less','out','off','no','into','by',
        'range','trainer','around','slingers','bike','reps','set','sets','use','your','you',
        'grips','bar','bars','benches','between','both','all','each','per','and','it'}


def clean_name(n):
    s = n.lower()
    s = re.sub(r'\(([^)]*)\)', ' ', s)
    s = re.sub(r'\bv\.?\s*\d+\b', ' ', s)
    s = s.replace('/', ' ').replace('_', ' ')
    s = re.sub(r'[^a-z0-9\- ]', ' ', s)
    s = re.sub(r'(?:^|(?<=\s))-+|-+(?=\s|$)', ' ', s)
    s = re.sub(r'\s+', ' ', s).strip()
    return s


unmapped = collections.Counter()


def take(s, key):
    pat = r'(?:^|\s)' + re.escape(key) + r'(?:\s|$)'
    if re.search(pat, s):
        return re.sub(r'\s+', ' ', re.sub(pat, ' ', s, count=1)).strip(), True
    return s, False


def translate(name, equipment):
    s = clean_name(name)
    eq_es = EQUIP.get(equipment, (equipment.title(), 'con ' + equipment))[1]
    for k in sorted(EQUIP, key=len, reverse=True):
        s, _ = take(s, k)
    for extra in ['lever','smith','cable','band','dumbbell','barbell','kettlebell','ez','ez-bar',
                  'bosu','stability','medicine','sled','ergometer','elliptical','stepmill',
                  'skierg','weighted','exercise ball','bar']:
        if extra == 'bar' and 'barra' not in eq_es:
            continue
        s, _ = take(s, extra)

    core = None
    for en, val in MOVE:
        s2, hit = take(s, en)
        if hit:
            core, s = val, s2
            break
    if core is None:
        core = ('Ejercicio', 'm', 's')
    label, g, n = core

    mods = []
    changed = True
    while changed and s:
        changed = False
        for en, tpl in sorted(FLEX.items(), key=lambda kv: -len(kv[0])):
            s2, hit = take(s, en)
            if hit:
                w = inflect(tpl, g, n)
                if w not in mods: mods.append(w)
                s, changed = s2, True
                break
        if changed: continue
        for en, es in FIXED:
            s2, hit = take(s, en)
            if hit:
                if es not in mods: mods.append(es)
                s, changed = s2, True
                break

    extra_cores = []
    changed = True
    while changed and s:
        changed = False
        for en, val in MOVE:
            s2, hit = take(s, en)
            if hit:
                w = val[0].lower()
                if w not in ' '.join([label] + mods).lower() and w not in extra_cores:
                    extra_cores.append(w)
                s, changed = s2, True
                break
    mods += extra_cores

    rest = [t for t in s.split() if t and t not in DROP]
    for t in rest:
        unmapped[t] += 1

    out = ' '.join([label] + mods + rest)
    if eq_es:
        out += ' ' + eq_es
    out = re.sub(r'\s+', ' ', out).strip()
    return out[0].upper() + out[1:]


res = [translate(x['name'], x['equipment']) for x in raw]

if '--dump' not in sys.argv:
    print('SIN MAPEAR:', unmapped.most_common(45))
    print()
    import random
    random.seed(11)
    for i in random.sample(range(len(raw)), 45):
        print(raw[i]['name'].ljust(50), '->', res[i])
