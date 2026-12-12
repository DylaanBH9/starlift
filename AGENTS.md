# AGENTS.md — StarLift · Órbita 3: Maquetar para dar forma

> Instrucciones permanentes del repositorio para cualquier agente de IA o persona que toque la maquetación.
> Fuente de verdad del producto: [BRIEF.md](BRIEF.md). Fuente de verdad del sistema visual: [ORBITA2.md](ORBITA2.md) y el archivo de Figma de la entrega.
> Si una instrucción de este archivo choca con una petición puntual, pregunta antes de romper una regla de la rúbrica.

---

## 1. Contexto y alcance

**StarLift** es una aplicación web de seguimiento de entrenamientos de fuerza e hipertrofia: rutinas compartidas con notas técnicas fijadas y un tracker para ejecutar el entrenamiento sin distracciones.

La **Órbita 3** convierte el sistema visual de la Órbita 2 en una maqueta real: HTML5 semántico + Sass con arquitectura ITCSS + BEM + tokens de Figma + modo oscuro con `light-dark()`, publicada en GitHub Pages.

### Entra en esta órbita

- Maquetar las pantallas del **happy path** definidas en la Órbita 2 (`index.html`, `comunidad.html`, `detalle-rutina.html`, `crear-rutina.html`, `biblioteca.html`, `tracker.html`, `login.html`, `contacto.html` y las vistas que necesite DWEC).
- Crear `componentes.html` con **todas las variantes y estados** de cada componente, en claro y oscuro.
- Compilar y **versionar** `css/main.css` (GitHub Pages sirve estático: no hay build en el servidor).
- Escribir `ORBITA3.md`, enlazarlo desde `README.md` y registrar **cada uso de IA** en `CHANGELOG.md`.
- Mantener la restricción ambiental WSG 2.4: **cada página pesa menos de 1.5 MB**.

### No entra / prohibido

- **Frameworks CSS**: Bootstrap, Tailwind, Bulma, Foundation, Pico, Materialize, utilidades generadas por framework, etc. Solo Sass propio y CSS nativo.
- `!important`, estilos inline, bloques `<style>` en HTML o enlazar CSS distinto de `css/main.css`.
- Generar pantallas, componentes o parciales que no se hayan pedido en el turno.
- Dependencias JavaScript nuevas para maquetar (la interacción de DWEC se resuelve con HTML nativo y JS propio del proyecto).

### Personas (todas las decisiones deben poder justificarse con una de ellas)

| Persona | Perfil | Lo que exige a la maqueta |
| :--- | :--- | :--- |
| **Kevin** (principal) | 21 años, estudiante de Ingeniería Informática, portátil Windows | Crear y compartir rutinas rápido; escritorio de 1280 px; jerarquía clara y formularios cortos. |
| **Alberto** (secundaria) | Novato/intermedio, sigue rutinas de TikTok o de un amigo | Móvil con una sola mano libre en el gimnasio; cue técnico fijado; botones grandes y flujo sin distracciones. |
| **Marcos** (diversidad funcional) | 20 años, baja visión y astigmatismo; entrena sin gafas | Alto contraste, texto ampliable al 200 %, zonas táctiles mínimas de 44 × 44 px y compatibilidad con lector de pantalla (TalkBack/VoiceOver). |

### Sistema de diseño heredado (Órbita 2)

- **Color:** `blue-600` como primario en claro y `blue-200` en oscuro; `green-700` para éxito y `red-600` para error. Modo oscuro sobre `gray-900`.
- **Tipografía:** Inter, 6 niveles (`display`, `h1`, `h2`, `h3`, `body`, `caption`), probados al 200 % de zoom.
- **Espaciado:** escala de 4/8 px (`space-1` = 4 px … `space-12` = 48 px).
- **Retícula:** móvil de 4 columnas a 360 px; escritorio de 12 columnas a 1280 px; contenedor máximo de 1200 px.
- **Componentes de Figma:** `Boton`, `Entrada`, `Estado`, `Nota tecnica` (molécula fija).
- **Figma (versión «Entrega Órbita 2»):** https://www.figma.com/design/s6KViUM1yLafNmhchZWnOL/StarLift---Wireframes-y-Prototipo?version-id=2419558822526903939&node-id=670-783&p=f&t=27vmHQb65HxFgBUV-0

### Estado de partida (no asumir que ya cumple)

- `scss/` ya tiene un andamiaje ITCSS y tokens base; `css/main.css` existe compilado; `componentes.html` está vacío.
- Deuda detectada que se corrige de forma incremental, sin romper lo que ya funciona:
  - `scss/main.scss` aún no declara la capa `tools` en el orden de `@layer`.
  - `scss/components/_index.scss` concentra muchos componentes; debe tender a **un parcial por componente**.
  - Hay selectores y valores que no cumplen todavía el nivel 9–10 (por ejemplo, `position: sticky`, `rgb(0 0 0 / …)` en `::backdrop` o selectores por `id`). No se copian: se corrigen al tocar cada pieza.

---

## 2. Estructura obligatoria

```text
.
├── AGENTS.md
├── ORBITA3.md
├── README.md                     # enlaza ORBITA3.md y la demo
├── CHANGELOG.md                  # registro obligatorio de IA
├── index.html
├── comunidad.html
├── detalle-rutina.html
├── crear-rutina.html
├── biblioteca.html
├── tracker.html
├── login.html
├── contacto.html
├── componentes.html              # muestrario: variantes y estados, claro y oscuro
├── scss/
│   ├── main.scss                 # ÚNICO punto de entrada Sass
│   ├── settings/
│   │   ├── _tokens.scss          # primitivos, semánticos y escalas (solo datos)
│   │   ├── _custom-properties.scss
│   │   └── _breakpoints.scss     # $bp-*: ...rem;
│   ├── tools/
│   │   └── _mixins.scss          # from($bp), focus-ring(), visually-hidden
│   ├── generic/
│   │   └── _reset.scss
│   ├── elements/
│   │   ├── _page.scss
│   │   ├── _headings.scss
│   │   └── _links.scss
│   ├── objects/
│   │   ├── _container.scss
│   │   ├── _stack.scss
│   │   ├── _cluster.scss
│   │   └── _grid.scss
│   ├── components/            # árbol consolidado: agrupación pragmática por familia
│   │   ├── _index.scss          # solo @forward de los parciales
│   │   ├── _button.scss         # Button e icon-button
│   │   ├── _input.scss          # Input, campo, choice, slot y error
│   │   ├── _card.scss           # Card y sus variantes como modificadores
│   │   ├── _badge.scss          # Badge de Figma
│   │   ├── _tracker-note.scss   # TrackerNote de Figma
│   │   ├── _navigation.scss     # cabecera, navegaciones y pie (contenedor estructural, no componente de Figma)
│   │   └── _section.scss        # tipografía de cabeceras de página (contenedor estructural, no componente de Figma)
│   └── utilities/
│       └── _visually-hidden.scss  # recortes, [hidden], skip-link, reduced-motion y muestrario
├── css/
│   └── main.css                 # compilado desde scss/main.scss y versionado
├── img/
└── .opencode/
    ├── agents/
    │   ├── planner.md
    │   ├── reviewer.md
    │   └── verifier.md
    └── skills/
        ├── figma-tokens-itcss/SKILL.md
        ├── bem-component-builder/SKILL.md
        ├── semantic-html-w3c/SKILL.md
        └── orbita3-audit-docs/SKILL.md
```

Reglas de estructura:

- `scss/main.scss` es el **único** punto de entrada; ningún HTML enlaza parciales ni `scss/`.
- Todo HTML enlaza **exactamente** `css/main.css` (una vez) y nada más de CSS propio. Como excepción permitida, el `<head>` puede enlazar además la fuente Barlow (400 y 700, `display=swap`) desde Google Fonts; sin ella el sistema usa el fallback del sistema.
- Cada parcial vive en la capa que le corresponde y está importado desde `main.scss` (o desde el `_index.scss` de su capa).
- `img/` contiene solo imágenes optimizadas; los iconos preferiblemente en SVG inline o sprite.

---

## 3. Reglas estrictas de código (nivel sobresaliente 9–10)

### 3.1 HTML semántico (RA2-a)

- Documento válido: `<!doctype html>`, `lang="es"`, `meta charset`, `meta viewport`, `<title>` único y descriptivo, `meta name="description"`.
- Zonas/landmarks: `header`, `nav`, `main` (uno por página), `section`, `article`, `aside`, `footer`. Cada `section` con nombre accesible (encabezado o `aria-labelledby`).
- Jerarquía de encabezados **sin saltos**: un solo `h1` por página; `h2` → `h3` → `h4`; nunca elegir un encabezado por su tamaño (el tamaño lo da el token).
- Elemento nativo correcto:
  - Acción en la misma página → `button`.
  - Navegación → `a href`.
  - Modal → `dialog`.
  - Desplegable → `details`/`summary`.
  - Formulario → `form`, `fieldset`/`legend`, `label`, `input` con su `type`.
  - Progreso → `progress`; tiempo → `time`; medida → `output`.
- Prohibido `div`/`span` interactivos, `onclick` en HTML, `href="#"` o `href="javascript:…"`.
- Formularios: `label` asociado, `autocomplete` correcto, error con `aria-invalid`, `aria-describedby` y región `role="alert"`/`aria-live` cuando aparezca dinámicamente.
- Imágenes: `alt` descriptivo; decorativas `alt=""`. Iconos decorativos `aria-hidden="true"`.
- Legible sin CSS: el orden del documento debe tener sentido sin hojas de estilo.
- **0 errores y 0 avisos** en W3C Validator (https://validator.w3.org/nu/).
- El HTML que genere JavaScript en DWEC debe seguir **exactamente** la misma semántica (validar el DOM renderizado, no solo la plantilla).

### 3.2 ITCSS y `@layer` (RA2-c)

`scss/main.scss` declara el orden explícito y carga cada capa dentro de su capa:

```scss
@use "sass:meta";

@layer settings, tools, generic, elements, objects, components, utilities;

@layer settings  { @include meta.load-css("settings/custom-properties"); }
@layer tools     { /* solo mixins/functions: no emite CSS */ }
@layer generic   { @include meta.load-css("generic/reset"); }
@layer elements  { /* page, headings, links, forms, media */ }
@layer objects   { /* container, stack, cluster, grid */ }
@layer components{ @include meta.load-css("components/index"); }
@layer utilities { /* visually-hidden, motion */ }
```

- Ninguna regla fuera de su capa. Si una regla no encaja en ninguna capa, la pieza está mal clasificada.
- `settings/`: solo tokens y breakpoints (datos Sass / custom properties). Sin selectores de elementos.
- `tools/`: funciones, mixins y placeholders; **no debe emitir CSS**.
- `generic/`: reset y box-sizing. Sin clases.
- `elements/`: etiquetas desnudas (`h1`, `a`, `body`, `input`…). Sin clases.
- `objects/`: layout puro. Sin color, borde ni tipografía.
- `components/`: BEM. Un parcial por componente.
- `utilities/`: excepciones pequeñas y documentadas (`visually-hidden`, reduced motion).
- Usa `@use`/`@forward`; prohibido `@import`.

### 3.3 Tokens (RA1-b, RA2-c, RA2-e)

**Regla de oro:** todos los colores, tamaños, espaciados, radios y elevación salen de custom properties cuyo nombre coincide **exactamente** con la sintaxis de código de la variable en Figma.

| Figma (nombre) | Sintaxis de código | Custom property |
| :--- | :--- | :--- |
| `color/primary` | `var(--color-primary)` | `--color-primary` |
| `color/surface` | `var(--color-surface)` | `--color-surface` |
| `space/4` | `var(--space-4)` | `--space-4` |
| `radius/md` | `var(--radius-md)` | `--radius-md` |
| `elevation/2` | `var(--elevation-2)` | `--elevation-2` |
| `font/body` | `var(--font-body)` | `--font-body` |

Tres niveles, sin saltos:

1. **Primitivos** (valor literal, solo en `settings/_tokens.scss`): `--blue-600`, `--gray-900`, `--space-4`…
2. **Semánticos** (alias de primitivos, con `light-dark()` cuando cambian de modo): `--color-primary`, `--color-surface`, `--color-on-surface`…
3. **Tokens de componente** (definidos en el bloque BEM): `--button-bg`, `--button-fg`, `--button-border`, `--card-padding`…

```scss
// settings/_tokens.scss (solo datos)
$primitives: ("blue-600": #1d64f2, "blue-200": #bfdbfe, "gray-900": #0f172a, "gray-50": #f8fafc);

// settings/_custom-properties.scss
:root {
  color-scheme: light dark;
  --blue-600: #1d64f2; // literal SOLO aquí
  --color-primary: light-dark(var(--blue-600), var(--blue-200));
}

// components/_button.scss
.button {
  --button-bg: var(--color-primary);
  --button-bg-hover: var(--color-primary-hover);
  background-color: var(--button-bg);
}
.button:hover { --button-bg: var(--button-bg-hover); }
```

- **Sin valores sueltos** en `elements/`, `objects/`, `components/` o `utilities/`: ni colores, ni `rem`/`px`, ni radios, ni sombras. Excepciones permitidas y nada más: `0`, `100%`, `auto`, `none`, `1fr`, `currentColor`, `inherit`, `transparent` cuando sea semánticamente transparente.
- **Sin `px` en tipografía**: `font-size` en `rem`; `line-height` **sin unidad**; títulos grandes con `clamp()` fluido en `rem`.
- Carga de fuente limitada a los pesos usados (Inter 400/600/700/800 si son los que aparecen), con `font-display: swap`. Nada de cargar la familia completa.
- Si falta un token en Figma: no lo inventes. Propón el nombre, documenta la decisión y añádelo a `ORBITA3.md`.

### 3.4 Modo oscuro y movimiento (RA2-d)

- `color-scheme: light dark` en `:root` y modo oscuro con `light-dark()`; todas las parejas `light-dark()` viven en `settings/` (semánticos o tokens de componente), no dispersas por los parciales.
- **Sin negro puro** (`#000`, `black`) en ninguna superficie oscura.
- Superficies oscuras **progresivamente más claras** al elevar: base → sutil → elevada (p. ej. `gray-900` → `gray-800` → `gray-700`).
- Contraste mínimo WCAG 2.2 AA **comprobado en ambos modos**: 4.5:1 texto normal, 3:1 texto grande y componentes/estados. Documenta los ratios en `ORBITA3.md`.
- Transiciones cortas con tokens (`--duration-fast: 150ms`), solo de propiedades concretas; **nunca `transition: all`**.
- Respeto obligatorio de `prefers-reduced-motion: reduce`, en la capa `utilities/`, **sin `!important`**:

```scss
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms;
    animation-iteration-count: 1;
    transition-duration: 0.01ms;
    scroll-behavior: auto;
  }
}
```

### 3.5 Base y objetos (RA2-e, RA2-f)

- Reset en `generic/`; estilos de etiquetas desnudas en `elements/`.
- Objetos de layout en `objects/` (`.container`, `.stack`, `.cluster`, `.grid`…), **sin color, bordes ni tipografía**.
- Prohibido: `!important`, alturas fijas (`height` para layout) y `position: absolute/fixed` para maquetar. Usa `min-block-size`, Flexbox, Grid y `gap`.
- `position: sticky` solo como mejora no esencial (si se quita, el layout sigue funcionando).
- Propiedades lógicas (`margin-inline`, `padding-block`, `inline-size`) siempre que sea posible.

### 3.6 BEM y componentes (RA2-g, RA1-f)

- **Un parcial por componente**: `scss/components/_<componente>.scss`, registrado en `_index.scss`.
- BEM estricto: `.bloque`, `.bloque__elemento`, `.bloque--modificador`. El nombre del bloque coincide con el componente de Figma (kebab-case) y se documenta el mapeo.
- El idioma del nombre es el de Figma y no se mezcla dentro del componente: si Figma dice `Boton`, el bloque es `.boton` y sus tokens `--boton-*`; si dice `Button`, `.button` y `--button-*`. Los ejemplos de este documento usan `button` como ilustración.
- **Un selector de una sola clase BEM** por regla. Se permite como máximo una pseudo-clase de estado (`:hover`, `:focus-visible`, `:disabled`, `:checked`, `:open`) o el propio modificador. Nunca dos clases, nunca descendiente (`.card .title`), nunca por `id`, nunca por etiqueta dentro de un componente.
- **Excepción formal y acotada (selector de modo de `login.html`):** se admite `:has()` con descendiente y el combinador de hermanos `~` únicamente en `scss/components/_input.scss` para el bloque `.slot--mode` y la visibilidad de `.auth-fields--login`/`--register`, porque el radio va recortado a 1 px y ni el estado seleccionado ni el formulario visible pueden pintarse con un selector de una sola clase sin que el JS añada clases. La excepción no se extiende a ningún otro componente: allí siguen prohibidos los selectores compuestos y los descendientes. Los estados solo reasignan los tokens `--slot-mode-*` del bloque.
- El estado `error` se expone con modificador BEM (`.input--error`, `.field--error`) y en HTML se acompaña de `aria-invalid="true"`; no estilices por atributo.
- Cada componente define sus **tokens de componente** en el bloque y sus variantes/estados **solo reasignan esos tokens**. Nada de valores nuevos en `:hover`.
- Cubre todos los estados: `hover`, `focus-visible`, `disabled`, `error` (si aplica), en claro y oscuro.
- El foco siempre visible con `outline` (nunca `outline: none` sin sustituto).
- Un componente debe poder montarse en una pantalla nueva **solo con objetos y componentes**, sin escribir CSS nuevo.

### 3.7 Responsive y container queries (RA1-a, RA2-f)

Breakpoints en `settings/_breakpoints.scss` como variables Sass en `rem`:

```scss
$bp-md: 48rem;  // 768px
$bp-xl: 80rem;  // 1280px
```

Consumidos con el mixin `from($bp)` de `tools/_mixins.scss`:

```scss
@mixin from($bp) {
  @media (width >= $bp) { @content; }
}
```

Cada breakpoint debe justificarse por el ancho de una persona/dispositivo:

| Token | Valor | Persona / dispositivo | Justificación |
| :--- | :--- | :--- | :--- |
| base | 360 px | Alberto y Marcos (móvil, una mano) | Retícula de 4 columnas de la Órbita 2; dedo y lector de pantalla. |
| `$bp-md` | 48 rem | Marcos con zoom 200 % / tablet | Gana sitio para dos columnas sin scroll horizontal y sin perder el cue técnico. |
| `$bp-xl` | 80 rem | Kevin (portátil Windows, 1280 px) | Retícula de 12 columnas de Figma; contenedor máximo 1200 px. |

- Mobile-first: base sin media query y mejora con `from()`.
- **Al menos un componente reutilizado** (la tarjeta es el caso obligatorio) debe usar `@container`, con el contenedor declarado en un objeto/wrapper:

```scss
// objects/_grid.scss
.grid { container: card-grid / inline-size; }

// components/_card.scss
@container card-grid (min-width: 30rem) {
  .card { --card-direction: row; }
}
```

- La jerarquía debe sostenerse con **zoom de texto al 200 %** (probar también zoom solo de texto en Firefox) y con ancho de 320 px.
- Objetivos táctiles mínimos de 44 × 44 px (`2.75rem`).
- Líneas de lectura de 45–75 caracteres (`max-inline-size: 65ch` en prosa).

### 3.8 Accesibilidad y rendimiento

- Enlace «Saltar al contenido» como primer elemento enfocable.
- Contraste AA en claro y oscuro; foco visible; estado nunca solo por color.
- Todos los controles con nombre accesible; errores anunciados; `prefers-reduced-motion` respetado.
- Sin autoplay, sin vídeo, imágenes optimizadas (WebP/AVIF cuando se pueda) y fuente subseteada: **< 1.5 MB por página** (WSG 2.4).
- Sin errores en consola del navegador.

---

## 4. Criterios de sobresaliente (9–10): qué evidencia hace falta

| Criterio | Evidencia que se revisa | Dónde se documenta |
| :--- | :--- | :--- |
| HTML semántico (RA2-a) | W3C Validator 0 errores / 0 avisos; landmarks; encabezados sin saltos | `ORBITA3.md` |
| ITCSS + `@layer` (RA2-c) | `@layer` completo en `main.scss`; ninguna regla fuera de capa | `ORBITA3.md` |
| Tokens 1:1 con Figma (RA1-b, RA2-e) | Nombres de Figma → custom properties; cero literales fuera de `settings/` | `ORBITA3.md` + `componentes.html` |
| Modo oscuro y movimiento (RA2-d) | `light-dark()`, sin negro puro, contraste AA, `prefers-reduced-motion` | `ORBITA3.md` |
| Base y objetos (RA2-e, RA2-f) | Reset, elementos, objetos sin color; sin `!important` ni alturas fijas | Revisión estática |
| BEM y componentes (RA2-g, RA1-f) | Un parcial por componente; una clase; estados por tokens | `componentes.html` |
| Responsive y `@container` (RA1-a) | Breakpoints por persona; tarjeta en dos anchos; 200 % zoom | `ORBITA3.md` |
| Documentación y IA | `ORBITA3.md`, enlace en `README.md`, `CHANGELOG.md` del turno | Repositorio |

---

## 5. Plan de trabajo en 8 pasos

| Paso | Objetivo | Capas / parciales | Entregable |
| :--- | :--- | :--- | :--- |
| 1 | Auditar y congelar tokens de Figma | `settings/` | Tabla Figma → CSS y tokens primitivos/semánticos |
| 2 | Herramientas y base | `tools/`, `generic/`, `elements/` | Mixins `from`, `focus-ring`; reset; etiquetas |
| 3 | Objetos de layout | `objects/` | `.container`, `.stack`, `.cluster`, `.grid` |
| 4 | Componentes base | `components/` | Un parcial por componente con sus estados |
| 5 | Pantallas del happy path | HTML | Todas las pantallas enlazando `css/main.css` |
| 6 | Muestrario | `componentes.html` | Variantes y estados, claro y oscuro |
| 7 | Responsive, `@container`, oscuro, movimiento y 200 % | `settings/`, `tools/`, `components/`, `utilities/` | Evidencias de contraste y anchos |
| 8 | QA y entrega | Todo | W3C 0/0, build sin warnings, docs y Pages |

---

## 6. Flujo obligatorio de trabajo

```text
@planner → implementación → @reviewer → @verifier → entrada en CHANGELOG.md
```

1. **`@planner`** (solo lectura): desglosa el paso en tareas atómicas con capa ITCSS, parcial Sass, tokens de Figma, HTML afectado y justificación para la auditoría oral.
2. **Implementación** (agente principal): usa las skills `figma-tokens-itcss`, `bem-component-builder` y `semantic-html-w3c`; cambios pequeños; compila con frecuencia.
3. **`@reviewer`** (revisión estática): audita contra esta lista. Si devuelve **NO APTO**, no se avanza.
4. **`@verifier`** (ejecución): compila, comprueba `css/main.css`, enlaces, cobertura de `componentes.html` y documentación. Si devuelve **FAIL**, no se cierra.
5. **`CHANGELOG.md`**: registra qué se pidió a la IA, qué se aceptó/corrigió y qué archivo cambió.
6. **`ORBITA3.md`**: actualiza decisiones y evidencias; enlázalo desde `README.md`.

Cada decisión debe poder defenderse en una auditoría oral citando al menos una fuente: el sistema de diseño (Figma), una persona (Kevin/Alberto/Marcos), accesibilidad (WCAG 2.2) o sostenibilidad (WSG 2.4).

---

## 7. Comandos

```bash
npm run dev      # sass --watch scss/main.scss:css/main.css
npm run build    # compila comprimido y sin source map (entrega)
npm run api      # json-server para las vistas de DWEC que necesiten datos
npm run lint     # eslint de js/ (no toca SCSS)
```

Comprobación de que `css/main.css` está actualizado (el verificador la usa):

```bash
tmp="$(mktemp)"
npx sass --style=compressed --no-source-map scss/main.scss "$tmp"
diff -u css/main.css "$tmp"
```

---

## 8. Definition of Done

- [ ] W3C Validator: 0 errores y 0 avisos en todas las páginas.
- [ ] Cero `!important`; cero estilos inline; cero CSS fuera de `css/main.css`.
- [ ] `scss/main.scss` compila sin errores **ni warnings**.
- [ ] `css/main.css` está actualizado, versionado y enlazado en todos los HTML.
- [ ] `componentes.html` cubre todas las variantes y estados en claro y oscuro.
- [ ] Contraste AA comprobado en ambos modos; sin negro puro.
- [ ] Zoom de texto al 200 % sin pérdida de contenido ni scroll horizontal.
- [ ] `prefers-reduced-motion` respetado.
- [ ] Al menos un componente usa `@container` (la tarjeta).
- [ ] Sin frameworks CSS; sin alturas fijas; sin posicionamiento absoluto para maquetar.
- [ ] `README.md` enlaza `ORBITA3.md` y la demo de GitHub Pages.
- [ ] `CHANGELOG.md` registra el uso de IA de este turno.
- [ ] Cada página pesa menos de 1.5 MB (WSG 2.4).
- [ ] La demo funciona en GitHub Pages: https://dylaanbh9.github.io/starlift/
