# -*- coding: utf-8 -*-
"""
Ensambla los módulos de src/ en public/index.html.

    python herramientas/ensamblar.py

No hay bundler ni dependencias: el sitio se sirve como un único archivo
autocontenido. Este script existe para que el código fuente se pueda leer y
editar por partes en lugar de como un HTML de un megabyte.
"""
import os
import sys

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(RAIZ, 'src')
SALIDA = os.path.join(RAIZ, 'public', 'index.html')


def leer(*partes):
    with open(os.path.join(SRC, *partes), encoding='utf-8') as f:
        return f.read()


ESTILO = ['01-cabecera-y-tokens.html', '02-componentes.css', '03-interaccion.css',
          '04-barra-3d.css', '05-movimiento.css', '06-acabado.css',
          '07-perfil-y-registro.css', '08-nutricion.css', '09-cuenta.css', '10-tactil.css']
GUION = ['01-nucleo.js', '02-sesion-y-ux.js', '03-barra-3d.js', '04-coreografia.js',
         '05-ejecucion-3d.js', '06-url-y-seo.js', '07-perfil.js', '08-registro.js',
         '09-nutricion.js', '10-cuenta.js']

(cab, comp, inter, barra, mov, acab, perfil, nutricss,
 cuentacss, tactilcss) = [leer('estilo', n) for n in ESTILO]
cuerpo = leer('marcado', 'cuerpo.html')
(nucleo, sesion, barra3d, coreo, ejec, urlseo, perfjs, registro,
 nutrijs, cuentajs) = [leer('guion', n) for n in GUION]


def sub(txt, a, b, donde):
    assert a in txt, 'no encontrado en ' + donde + ': ' + a[:70]
    return txt.replace(a, b, 1)


# ── correcciones aplicadas al núcleo en tiempo de ensamblado ──────────────
cab = sub(cab, """.region{
  fill:var(--line); stroke:var(--surface); stroke-width:1.1;""",
               """.region{
  fill:var(--rf,var(--line)); stroke:var(--surface); stroke-width:1.1;""", 'cabecera')

nucleo = sub(nucleo, 'X.forEach((x,i)=>{ x._i=i;',
             'const norm = s => s.normalize("NFD").replace(/[\\u0300-\\u036f]/g,"").toLowerCase();\n'
             'X.forEach((x,i)=>{ x._i=i;', 'núcleo')
nucleo = sub(nucleo, 'x._q=(x.n+" "+x.o+" "+T[x.t]+" "+B[x.b]+" "+E[x.e]+" "+x.g).toLowerCase(); });',
             'x._q=norm(x.n+" "+x.o+" "+T[x.t]+" "+B[x.b]+" "+E[x.e]+" "+x.g); });', 'núcleo')
nucleo = sub(nucleo, 'state.q = qi.value.trim().toLowerCase();',
             'state.q = norm(qi.value.trim());', 'núcleo')

# ── los módulos de comportamiento se marcan con /*==NOMBRE==*/ ────────────
bloques = {}
for fuente in (sesion, barra3d, coreo, ejec, urlseo, perfjs, registro, nutrijs, cuentajs):
    for trozo in fuente.split('/*==')[1:]:
        nombre, cuerpo_bloque = trozo.split('==*/', 1)
        bloques[nombre.strip()] = cuerpo_bloque

ESPERADOS = {'TRACE', 'SESION', 'UX', 'RIG', 'EXEC', 'BOOT', 'URL', 'SEO', 'PERFIL',
             'REGISTRO', 'NUTRI', 'CUENTA'}
faltan = ESPERADOS - set(bloques)
assert not faltan, 'faltan bloques: ' + ', '.join(sorted(faltan))


def cortar(txt, ini, fin, reemplazo):
    i = txt.index(ini)
    j = txt.index(fin, i)
    return txt[:i] + reemplazo + txt[j:]


nucleo = cortar(nucleo,
                '/* ═══════════════════════ trazo de barra (portada) ═══════════════════════ */',
                '/* ═══════════════════════ esquema corporal ═══════════════════════════════ */',
                bloques['TRACE'])
nucleo = cortar(nucleo,
                '/* ═══════════════════════ la sesión ══════════════════════════════════════ */',
                '/* ═══════════════════════ tema, contadores, reveal ═══════════════════════ */',
                bloques['SESION'])

ORDEN = ['REGISTRO', 'EXEC', 'BOOT', 'RIG', 'URL', 'SEO', 'PERFIL', 'NUTRI', 'CUENTA', 'UX']
nucleo = sub(nucleo, """/* ═══════════════════════ arranque ═══════════════════════════════════════ */
buildFigure();
syncChips();
render(true);
renderSession();""",
             ''.join(bloques[k] for k in ORDEN) + """
/* ═══════════════════════ arranque ═══════════════════════════════════════ */
initMotion();
buildFigure();
syncChips();
render(true);
initUX();
renderSession();
initURL();
initSEO();
initPerfil();
initRegistro();
initNutricion();
initCuenta();""", 'arranque')

# ── ensamblado ────────────────────────────────────────────────────────────
comp = sub(comp, '</style>',
           inter + barra + mov + acab + perfil + nutricss + cuentacss + tactilcss + '\n</style>', 'estilos')
html = cab + comp + '\n</head>\n<body>\n' + cuerpo + nucleo + '\n</body>\n</html>\n'

# El motor analizaría un literal de objeto de 950 KB como código fuente. Pasarlo
# como cadena y abrirlo con JSON.parse usa un analizador mucho más simple:
# domInteractive baja de 160 ms a 108 ms.
nutri = leer('datos', 'nutricion.json')
assert '/*__NUTRI__*/' in html, 'falta el hueco de los datos de nutricion'
html = html.replace('/*__NUTRI__*/', nutri)

datos = leer('datos', 'movimientos.json')
assert '/*__DATA__*/' in html
BS = chr(92)
literal = (datos.replace(BS, BS + BS)
                .replace(chr(39), BS + chr(39))
                .replace(chr(0x2028), BS + 'u2028')
                .replace(chr(0x2029), BS + 'u2029'))
html = html.replace('/*__DATA__*/', "JSON.parse('" + literal + "')")

os.makedirs(os.path.dirname(SALIDA), exist_ok=True)
with open(SALIDA, 'w', encoding='utf-8') as f:
    f.write(html)

kb = os.path.getsize(SALIDA) / 1024
print('public/index.html  {:,.0f} KB  ({:,} movimientos, {} recetas)'
      .format(kb, datos.count('"i":'), nutri.count('"n":')))
