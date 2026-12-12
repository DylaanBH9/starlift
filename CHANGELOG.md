# Changelog & Registro de Uso de Inteligencia Artificial

Este documento registra el uso transparente de herramientas de IA generativa durante el desarrollo de las **Órbitas 1, 2 y 3** del proyecto **StarLift**.

---

## ÓRBITA 1: Investigación, Estrategia UX y Wireframes

### 1. Herramientas Utilizadas
- **Modelo:** Gemini 3.8 Flash

- **Ámbito de aplicación:** Estructuración de fichas de usuarios personas, redacción de argumentación técnica para el MVP y auditoría de trazabilidad entre FigJam y el Brief.


---

### 2. Registro de Prompts e Iteraciones (Órbita 1)

#### Iteración 1: Estructuración y trazabilidad de Personas
- **Qué se pidió:** Plantilla estructurada para maquetar rápidamente las fichas de personas (Kevin, Alberto y Marcos Reyes) conectando sus frustraciones con las citas extraídas de las entrevistas P1 y P2.

- **Qué devolvió la IA:** Un borrador organizativo con bloques de contexto de uso, frustraciones, necesidades y dimensiones de accesibilidad.

- **Qué se conservó:** La estructura del layout en formato Markdown/FigJam y los campos de accesibilidad táctil.

- **Qué se cambió:** Se sustituyó el texto genérico por las citas directas de los participantes de las entrevistas reales.


#### Iteración 2: Argumentación de Restricciones del MVP y Sostenibilidad
- **Qué se pidió:** Argumentación técnica para justificar en el documento la exclusión de características pesadas en el MVP basándose en restricciones ambientales y de red.

- **Qué devolvió la IA:** Redacción justificativa aplicando pautas de accesibilidad y una métrica de carga inferior a 1.5 MB por página para entornos de baja cobertura (3G/4G).

- **Qué se conservó:** La justificación del límite de peso de 1.5 MB y el rechazo de vídeo/reproducción automática en beneficio de la velocidad.

- **Qué se cambió:** Se adaptó la redacción para enfocarlo al uso real en salas de musculación sin cobertura y al uso en movilidad.


#### Iteración 3: Auditoría del Tablero de FigJam
- **Qué se pidió:** Revisión de coherencia entre los 8 pasos metodológicos del tablero de FigJam y la matriz del Brief original.

- **Qué devolvió la IA:** Identificación de pequeñas discrepancias en la nomenclatura de los nombres de los usuarios entre el User Flow 1 y las tarjetas iniciales.

- **Qué se conservó:** Las correcciones sugeridas para homogeneizar los nombres en todo el tablero.

- **Qué se cambió:** Se unificó manualmente la nomenclatura en los diagramas de flujo.


---

## ÓRBITA 2

### 1. Herramientas Utilizadas
- **Modelo:** Gemini 3.8 Flash

- **Ámbito de aplicación:** Mapeo de tokens de color, automatización de descripciones de variables, redacción de prompts para refactorización en Figma y borrador del resumen `ORBITA2.md`.


---

### 2. Registro de Prompts e Iteraciones (Órbita 2)

#### Iteración 4: Mapeo de Tokens Semánticos y Comprobación de Contraste WCAG
- **Qué se pidió:** Transformar la paleta de colores primitivos (`blue-50` a `blue-900`, `gray-50` a `gray-950`) en una tabla organizada de alias semánticos para el modo Claro y Oscuro, indicando el ratio de contraste de la pareja texto/fondo.

- **Qué devolvió la IA:** Una tabla completa de correspondencia semántica (`color/primary`, `color/surface`, `color/on-surface`, etc.) con sus respectivos valores de contraste calculados.

- **Qué se conservó:** La estructura completa de la tabla y los nombres de las variables semánticas en formato barra (`color/...`).

- **Qué se cambió:** Se ajustaron los alias del modo oscuro para asegurar que el tono de acento fuera un `blue-200` más desaturado y evitar deslumbramientos.


#### Iteración 5: Asignación Masiva de Variables mediante Selection Colors
- **Qué se pidió:** Un prompt con instrucciones precisas para usar la función *Selection Colors* de Figma y sustituir de un solo golpe los colores HEX fijos de los componentes por las variables semánticas (`color/surface`, `color/primary`, etc.).

- **Qué devolvió la IA:** Una guía paso a paso para mapear cada tono de la interfaz antigua con su token correspondiente según el rol visual.

- **Qué se conservó:** La correspondencia de colores propuesta para vincular los fondos a `color/surface` y los textos a `color/on-surface`.

- **Qué se cambió:** Se ajustó manualmente la asignación en las cajas de formulario para que los bordes usaran el token `color/border` en lugar de un tono neutro fijo.


#### Iteración 6: Generación del Borrador del Documento ORBITA2.md
- **Qué se pidió:** Generar la plantilla inicial del archivo `ORBITA2.md` estructurando las tablas de enlaces y redactando el borrador de las decisiones de diseño (color, retícula y componentes).
- **Qué devolvió la IA:** La estructura completa en Markdown del documento con la lista de comprobación de requisitos y los apartados pre-rellenados.
- **Qué se conservó:** La plantilla general en Markdown, el orden de las secciones y el formato de las tablas.
- **Qué se cambió:** Se sustituyeron las URLs de plantilla por los enlaces reales a Figma y al prototipo, y se ajustaron los nombres exactos de los componentes.


---

## HITO 3 (SPA en JavaScript)

### Herramientas utilizadas
- **Modelo:** GLM 5.3 (asistente de código OpenCode)

- **Ámbito de aplicación:** reescritura del módulo `almacen.js` con `fetch`/`async-await` contra json-server, adaptación de `main.js` a la asincronía con estados de carga/vacio/error, parámetros de búsqueda en URL y redacción de la sección Hito 3 del README.

### Registro de prompts e iteraciones (Hito 3)

#### Iteración 7: Migración de la capa de datos a json-server
- **Qué se pidió:** Pasar las colecciones del proyecto (categorías, rutinas, usuarios y mensajes) de `datos.js`/`localStorage` a una API falsa con json-server, reescribiendo `almacen.js` con `fetch` y adaptando los consumidores a la asincronía.
- **Qué devolvió la IA:** El `db.json` con las colecciones, el módulo `almacen.js` reescrito con las cinco funciones asíncronas y los cambios de `try/catch` en los manejadores de formularios.
- **Qué se conservó:** La estructura del proyecto (mismos módulos y mismas cinco funciones de `almacen.js`) para que el resto de la app no cambiara su forma de trabajar.
- **Qué se cambió:** Se ajustaron los mensajes de error al tono del proyecto, se decidió usar `PATCH` en lugar de `PUT` para conservar la semántica del hito 2 y se verificó manualmente cada vista con la API en marcha y con la API parada.

#### Iteración 8: Búsqueda, filtro y ordenación por el servidor
- **Qué se pidió:** Que la búsqueda por texto, los filtros y la ordenación del listado de rutinas los resolviera json-server mediante parámetros en la URL.
- **Qué devolvió la IA:** La construcción de `URLSearchParams` en `main.js` y el pequeño retardo (debounce) para no lanzar una petición por cada tecla.
- **Qué se conservó:** El marcado y los estilos de los selectores ya existentes en `comunidad.html`.
- **Qué se cambió:** Se corrigieron los valores del filtro de nivel para que coincidieran con los datos reales y se añadió el selector de ordenación.

#### Iteración 9: Inicio de sesión simulado y documentación
- **Qué se pidió:** El formulario de acceso con usuario y correo contra `/usuarios`, la sesión en `sessionStorage` con cabecera común y la sección Hito 3 del README.
- **Qué devolvió la IA:** El flujo de comprobación de credenciales, la función `renderSesion` y el borrador de la documentación.
- **Qué se conservó:** El patrón de validación del hito 2 (`novalidate`, validación en `blur`/`input`, `aria-invalid`).
- **Qué se cambió:** Se reescribió la documentación con el enfoque y las decisiones concretas del proyecto, y se comprobó a mano el flujo completo de entrar, editar y cerrar sesión en el navegador.

---

## ÓRBITA 3 (Maquetación HTML5 + Sass)

### 1. Herramientas utilizadas
- **Modelo:** SubQ Savant 1.4 Free (OpenCode).
- **Ámbito de aplicación:** rehacer la capa de estilos de la Órbita 3 (`scss/` y `css/main.css`) con ITCSS, BEM, tokens de Figma, modo oscuro y responsive con `@container`, sin modificar HTML, `img/` ni JavaScript; coordinación de la planificación y la revisión estática con subagentes.

### 2. Registro de prompts e iteraciones (Órbita 3)

#### Iteración 10: Rehacer la capa de estilos conservando el aspecto del SCSS de prueba
- **Qué se pidió:** reorganizar todo `scss/` en capas ITCSS (`settings`, `tools`, `generic`, `elements`, `objects`, `components`, `utilities`) con `@layer` explícito; mapear 1:1 las variables de Figma del archivo «Entrega Órbita 2» (nodo `670:783`); un parcial por componente con BEM de una sola clase; modo oscuro con `light-dark()`; breakpoints en `rem` con `from($bp)`; al menos una `@container` en la tarjeta; `prefers-reduced-motion`; y compilar `css/main.css` sin errores ni avisos. Los HTML eran contrato de solo lectura.
- **Qué devolvió la IA:** una arquitectura de 62 archivos SCSS (settings, tools, reset, elementos, 4 objetos, 35 componentes y 4 utilidades), un `main.scss` con el orden `settings, tools, generic, elements, objects, components, utilities`, tokens primitivos y semánticos, tipografía en `rem` con `clamp()`, y el CSS compilado.
- **Qué se conservó:** todas las clases y la estructura del HTML congelado; la jerarquía visual, proporciones y ritmos del SCSS de prueba; los nombres de clase existentes (`.button`, `.input`, `.card`, `.o-*`, `.u-visually-hidden`…); la paleta y la escala tipográfica del sistema de Figma.
- **Qué se corrigió:** `blue-600` pasa de `#1d64f2` a `#2563eb` y los grises a los valores de Figma; `radius/lg` de 12 a 16 px; pesos 600/800 sustituidos por 400/700 (los únicos de Figma); `caption` de 13 a 14 px; `space/3` eliminado (no existe en Figma); `elevation-1/3` sustituidos por `elevation-2`; `color/success` pasa de azul a verde tras la revisión; se añade `--color-error-strong` para alcanzar 5.09:1 sobre `surface-subtle`; los estados de input/choice/icon-button reasignan tokens de componente; los enlaces de navegación tienen 44 px de alto.
- **Archivos afectados:** `scss/**`, `css/main.css`.

#### Iteración 11: Revisión estática y correcciones de contraste, estados y objetivos táctiles
- **Qué se pidió:** auditar el SCSS y el CSS contra la rúbrica 9–10 (sin editar HTML) y corregir los bloqueantes: nombres de componente frente a Figma, `color/success` en azul, contraste del error sobre superficie sutil y objetivos táctiles menores de 44 px.
- **Qué devolvió la IA:** un informe con 4 bloqueantes, 5 mayores y 14 menores, además de avisos de HTML fuera de alcance; después, una segunda pasada que verificó las correcciones de contraste (5.09:1), 44 px, estados por token y `gap` inerte.
- **Qué se conservó:** los nombres de bloque del HTML congelado (`.button`, `.input`, `.tracker-note`), documentando el mapeo con Figma en comentarios; las excepciones `[hidden]` en `utilities` y `:focus-visible` global.
- **Qué se corrigió:** verde de éxito, rojo de error reforzado, objetivos táctiles, `display:flex` del encabezado de `auth-card`, tokens de estado de `input`, `choice` e `icon-button`, `--hero-columns` y referencias muertas a `ORBITA3.md`.
- **Archivos afectados:** `scss/settings/_tokens.scss`, `scss/settings/_custom-properties.scss`, `scss/components/**`, `css/main.css`.

> Nota de alcance: los HTML no se han modificado en esta órbita; sus avisos (`href="#"`, falta de «Saltar al contenido», `componentes.html` vacío, errores sin `aria-describedby`) quedan registrados para un turno con permiso de edición de marcado. `ORBITA3.md` no existe todavía, así que no se ha podido actualizar. Los cambios en `js/*`, `db.json`, `AGENTS.md` y `.opencode/` ya estaban en el árbol al iniciar este turno (trabajo previo y configuración del entorno); no forman parte de la maquetación de la Órbita 3.

#### Iteración 12: Cierre completo de la Órbita 3 con permiso de edición de HTML
- **Qué se pidió:** eliminar `rem()` de Sass y dejar CSS plano con `from($bp)`; comprobar el `clamp()` en `rem`; mover los parciales de layout (`auth-layout`, `detail-layout`, `feed-layout`, `feed-results`, `page-header`, `routine-hero`, `routines`) a `objects/`; emitir las 12 variables de Figma omitidas; unificar nombres BEM entre Figma, SCSS y HTML; cargar Inter 400/700; añadir enlace «Saltar al contenido»; sustituir los `href="#"`; asociar errores de formulario; dejar el validador W3C en 0/0; crear `componentes.html` en claro y oscuro; escribir `ORBITA3.md` y enlazarlo desde `README.md`.
- **Qué devolvió la IA:** `tools/_functions.scss` eliminado y tokens en `rem` directos; 72 archivos SCSS con los layouts en `objects/` (`shell`, `filters`, `split`, `auth`, `hero`) y `.exercise-name` en su parcial propio; 12 tokens emitidos en `settings/`; en Figma, scopes y sintaxis de código en las 48 variables, `color/success` en verde y componentes renombrados a `Button`, `Input`, `Badge` y `TrackerNote`; HTML con Inter 400/700, skip link, `href` reales, `aria-describedby` en errores y sin `role="list"` redundante; `componentes.html` con dos paneles (`showcase__panel--light/dark`) visibles a la vez; `ORBITA3.md` con la plantilla pedida y enlace en `README.md`. El validador W3C da 0 errores y 0 avisos en las 9 páginas.
- **Qué se conservó:** las clases de componente y objetos ya en uso (`.button`, `.card`, `.o-container`…), los textos de las pantallas y la jerarquía de encabezados salvo el marketing de `login`/`index`, que pasó a `h2`/`h1` según correspondía con un `h1` único por página.
- **Qué se corrigió:** B-01 se resolvió renombrando en Figma en vez de en el código; `color/success` ajustado a verde en Figma; los `href="#"` de Privacidad/Términos ahora apuntan a `contacto.html`; «Ver condiciones» es un `<button>`; los títulos de ejercicio en `crear-rutina` son `<h3 class="exercise-name">` (h1 → h2 → h3 sin saltos); la validación local corrigió además el `h1` de `tracker` fuera de `<section>` y los cierres del muestrario. Tras la primera revisión se movieron a `components/` la tipografía de `hero`, `routine-hero`, `page-header`, `routines`, `results` y `auth-intro`; se creó el bloque `.badge` con sus tres variantes; se alineó la sintaxis de los primitivos en Figma a los nombres CSS (`--blue-600`, `--space-4`…); se corrigieron los cierres de `index.html`; los objetivos táctiles de logo, `summary` y enlaces de pie miden 44 px; los `hover` de enlaces reasignan tokens; los grupos de radio usan un solo componente (`.slot`); y `componentes.html` muestra también paneles y estados desactivado/error.
- **Archivos afectados:** `scss/**` (72 archivos), `css/main.css`, `index.html`, `comunidad.html`, `detalle-rutina.html`, `crear-rutina.html`, `biblioteca.html`, `tracker.html`, `login.html`, `contacto.html`, `componentes.html`, `ORBITA3.md`, `README.md`, `CHANGELOG.md`, y el archivo de Figma (scopes, sintaxis de código, `color/success` y nombres de componentes).

#### Iteración 13: Consolidación al árbol original de parciales a petición del autor
- **Qué se pidió:** reorganizar `scss/` recuperando la estructura de archivos previa (consultada en el HEAD del repositorio), reducir los 72 archivos a un parcial por componente real, sin perder los requisitos que ya pasan (capas, tokens, oscuro, `@container`, sin `!important` ni selectores por `id`), y sincronizar los HTML solo donde cambie un nombre de clase.
- **Qué devolvió la IA:** el árbol vuelve a 22 archivos: `settings/`, `generic/`, `elements/` y `objects/` conservan únicamente sus parciales originales, con el resto de reglas redistribuido en ellos (formularios, medios, diálogos, progreso, movimiento y `[hidden]` en `generic/` y `elements/`; layouts de pantalla en `objects/_grid.scss` y `objects/_stack.scss`). En `components/` quedan siete parciales reales (`button`, `input`, `card`, `badge`, `tracker-note`, `navigation`, `section`): `auth-card`, `summary-card`, `filter-panel`, `selection-bar`, `sidebar`, `tracker-preview` y `highlight` pasan a modificadores BEM de `card`, y el grupo del tracker se reparte entre `card`, `badge` y `tracker-note`. `css/main.css` recompilado (23.397 bytes), sin warnings; validador W3C local 0/0 en las 9 páginas.
- **Qué se conservó:** el aspecto visual (los modificadores de tarjeta reasignan los mismos tokens de superficie, radio, padding y gap), los tokens de Figma con `light-dark()`, `rem` y `clamp()`, la `@container` de la tarjeta, `prefers-reduced-motion` y los objetivos de 44 px.
- **Qué se corrigió:** al fusionar, el pie del tracker pasó a `card__footer-row` (sigue en fila con `space-between`) y el pie de la vista previa a `card__preview-footer` (gap de 4 px), para no alterar el ritmo original.
- **Archivos afectados:** `scss/**` (22 archivos), `css/main.css`, los 9 HTML (solo clases fusionadas) y `ORBITA3.md`.

#### Iteración 14: Viñetas junto a botones y tarjetas en listas con clase
- **Qué se pidió:** corregir los marcadores (`::marker`) que aparecían junto a botones y tarjetas dentro de `<ul>` con clases de layout o componente (portada y editor de rutina) sin modificar ningún HTML, sustituyendo el selector restringido por `ul[class]` con `list-style: none` y `padding-inline-start: 0` en la capa correspondiente, sin eliminar la numeración de los `<ol>` de ejercicios de las tarjetas, y comprobando la disposición de los botones del hero en la portada contra el nodo `670:783` de Figma.
- **Qué devolvió la IA:** en `scss/generic/_reset.scss` (capa `generic`), la regla `ul[class], menu[class], ol.o-stack, ol.o-grid, ol.o-cluster { list-style: none; padding-inline-start: 0; }`. Los `<ol>` de ejercicios de las tarjetas (`ol.card__list`, sin clase de layout) conservan su numeración `decimal`. En Figma, los botones del hero («Empieza gratis» e «Iniciar sesión», marco «Propuesta y acceso») están en columna vertical a ancho completo tanto en escritorio como en móvil, igual que el `menu.hero__actions.o-stack` actual; ajusté su separación a `--space-6` (24 px del mockup). Comprobación en navegador: `list-style-type: none` en el hero y en la navegación lateral del editor, `decimal` en los ejercicios, sin desbordamiento.
- **Qué se conservó:** todo el marcado (el diff de los HTML es idéntico antes y después de este ajuste; provienen de la Iteración 12, aún sin commitear), la numeración de los `<ol>` de ejercicios y la disposición en columna del hero.
- **Archivos afectados:** `scss/generic/_reset.scss`, `scss/objects/_cluster.scss`, `css/main.css` (23.492 bytes, compilado sin errores ni avisos) y `CHANGELOG.md`.

---

## 3. Declaración de Autoría

**3.1 Alcance del uso de IA.** La herramienta Gemini 3.8 Flash se empleó de forma transparente como asistente de productividad para: (a) estructurar tablas de datos y documentación Markdown, (b) automatizar la redacción repetitiva de la sintaxis CSS y descripciones en las variables de Figma, y (c) redactar justificativas técnicas basadas en las pautas WCAG 2.2 y WSG.

**3.2 Límites de la herramienta.** La IA no ejecutó cambios autónomos sin supervisión. La toma de decisiones visuales, la creación física de los componentes con Auto Layout, las variantes de estado, la lógica del prototipo interactivo y la jerarquía visual de la interfaz fueron diseñadas, maquetadas y auditadas manualmente por el autor.

**3.3 Verificación.** Todas las sugerencias de código, variables y textos generados por la IA fueron verificadas en Figma (mediante el panel de Local Variables) antes de incorporarse a la entrega definitiva.
