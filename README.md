# Brújula · tu norte en el gimnasio

Atlas interactivo de **1.324 movimientos de gimnasio en español**, clasificados por
patrón mecánico, músculo objetivo y equipo. Incluye mapa corporal, figura 3D de
ejecución, constructor de sesión que mide el equilibrio del entrenamiento, test de
perfil que genera una rutina semanal y registro de peso con progresión automática.

Proyecto propio. Marca de concepto: **Brújula** no es un gimnasio real.
Antes se llamaba *Calibre*; el nombre cambió porque describe mejor el problema
que resuelve: quien entra a un gimnasio sin saber qué hacer está perdido, no
le falta precisión.

---

## Qué hay dentro

| | |
|---|---|
| **Catálogo** | 1.324 movimientos con instrucciones paso a paso en español |
| **Mapa corporal** | Esquema geométrico donde cada región filtra el atlas; la intensidad del relleno indica cuántos movimientos existen |
| **Figura 3D de ejecución** | Esqueleto de cinemática directa, orbitable, con 27 arquetipos de movimiento |
| **Barra 3D** | Tu sesión cargada como discos calibrados: color = familia, diámetro = series, lado = cadena anterior o posterior |
| **Test de perfil** | Cuatro preguntas → reparto semanal completo con series, reps, descanso y tempo |
| **Registro** | Peso por movimiento, salto de disco sugerido, historial y volumen acumulado |
| **Alimentación** | 38 recetas con macros; descartas lo que no comes, marcas lo que te gusta y sale un día completo con su lista de mercado |
| **Perfiles** | Varias personas en el mismo navegador, cada una con su rutina, su historial y su plan de comidas |
| **Bienvenida** | Primera visita: tres caminos claros en vez de una portada que hay que descifrar |

## Pila

**Sin framework, sin bundler, sin dependencias en tiempo de ejecución.**

- HTML, CSS y JavaScript planos, servidos como un único archivo autocontenido
- CSS con propiedades personalizadas, grid, `content-visibility`, `color-mix`,
  View Transitions — todo con alternativa declarada para navegadores sin soporte
- Canvas 2D con proyección en perspectiva escrita a mano para los tres gráficos
- SVG para el esquema corporal
- `IntersectionObserver`, `ResizeObserver`, History API, `localStorage`
- Fuentes: Archivo variable y Chivo Mono desde Google Fonts (única petición externa)

**No hay backend.** Cero servidores, cero API, cero base de datos. Sesión, perfil,
historial y plan de comidas viven en el navegador de quien visita. Los perfiles son
exactamente eso — cajones separados en `localStorage` — y en pantalla se dice así:
no hay contraseña porque no hay nada que proteger de nadie remoto. El formulario de valoración no
envía nada a ninguna parte: el plan se calcula en el cliente.

## Estructura

```
public/index.html            el sitio construido, lo que Netlify publica
src/
  estilo/                    7 módulos de CSS
  marcado/cuerpo.html        el cuerpo del documento
  guion/                     8 módulos de comportamiento
  datos/movimientos.json     dataset derivado (965 KB)
herramientas/
  ensamblar.py               une los módulos y produce public/index.html
  traducir.py                traductor EN→ES con concordancia de género y número
  exportar.py                clasifica y genera el dataset
docs/
  documentacion-de-diseno.html   sistema de interacción, movimiento e ingeniería
```

## Construir

```bash
python herramientas/ensamblar.py
```

Sale `public/index.html`. No hace falta nada más: ni npm, ni instalación.

Para regenerar el dataset desde cero se necesita `exercises.json` del repositorio
original en la raíz, y entonces:

```bash
python herramientas/exportar.py
```

## Rendimiento

| Medida | Valor |
|---|---|
| `domInteractive` | 108 ms |
| CLS | 0 |
| Peso servido | ~250 KB (brotli sobre 1,17 MB) |
| Nodos DOM | 1.380 |

Los datos se pasan como cadena y se abren con `JSON.parse` en lugar de como
literal de objeto: eso solo bajó `domInteractive` de 160 ms a 108 ms.

## Accesibilidad

Contraste AA verificado en ambos temas (mínimo 4,9:1 en claro, 6,3:1 en oscuro),
jerarquía de encabezados sin saltos, secciones con nombre accesible, enlace para
saltar al contenido, foco de doble anillo, soporte de colores forzados y de
`prefers-reduced-motion`.

## Datos y licencias

Los 1.324 registros de ejercicio proceden de
[hasaneyldrm/exercises-dataset](https://github.com/hasaneyldrm/exercises-dataset),
publicados bajo licencia MIT.

Los nombres en español, la clasificación por patrón mecánico y familia, las
prescripciones, los arquetipos de la figura 3D y todo el material visual son
trabajo propio.

**El material multimedia del repositorio original es propiedad de Gym visual y no
se reproduce aquí.** Su licencia no permite redistribuirlo; clonar aquel
repositorio no concede derechos sobre ese material. Por eso las animaciones de
ejecución están dibujadas desde cero.

Testimonios, precios y la marca son ilustrativos: es una maqueta de diseño.
