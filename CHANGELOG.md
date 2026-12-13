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

#### Iteración 10: Tokens de Figma y base ITCSS
- **Qué se pidió:** Extraer las variables de Figma («Primitivos» y «Semánticos», con sintaxis de código y scopes) a `scss/settings/_tokens.scss` y `scss/settings/_custom-properties.scss`, con primitivos literales, semánticos con `light-dark()` y tipografía en `rem` con `clamp()`, y ordenar `scss/` en las siete capas ITCSS declaradas con `@layer` en `scss/main.scss`.
- **Qué devolvió la IA:** Extraje las 48 variables a custom properties con el nombre de su sintaxis de código normalizada y declaré el orden completo de capas en `scss/main.scss`.
- **Qué se conservó:** La paleta, la escala tipográfica en `rem` y el aspecto visual del SCSS de prueba.
- **Qué se cambió:** Dejé los primitivos con valor literal solo en `settings/` y cada semántico apuntando siempre a un primitivo.

#### Iteración 11: Consolidación del árbol y componentes BEM
- **Qué se pidió:** Consolidar `scss/` al árbol original de 22 archivos con un parcial por componente real en `scss/components/` (`button`, `input`, `card`, `badge`, `tracker-note`, `navigation`, `section`), definir selectores BEM de una sola clase con tokens de componente por bloque (`--button-bg`, `--card-padding`…) cuyos estados (`hover`, `focus-visible`, `disabled`, error) solo reasignan esos tokens, y ajustar `light-dark()`, `color-scheme: light dark`, superficies oscuras progresivas sin negro puro, contraste AA y `prefers-reduced-motion`.
- **Qué devolvió la IA:** Usé SubQ Savant 1.4 Free (OpenCode) para la reorganización y fusión de parciales en el árbol original y para los renombres masivos de clases BEM en los HTML al fusionar variantes de tarjeta. Consolidé `components/` en siete parciales reales e implanté el modo oscuro con `light-dark()`, superficies oscuras progresivas sin negro puro, contraste AA en ambos modos y `prefers-reduced-motion`.
- **Qué se conservó:** El aspecto visual, los tokens de Figma, la `@container` de `.card`, `prefers-reduced-motion` y los objetivos táctiles de 44 px.
- **Qué se cambió:** Las variantes `auth-card`, `summary-card`, `filter-panel`, `selection-bar`, `sidebar`, `tracker-preview` y `highlight` pasaron a modificadores BEM de `card` en `scss/components/_card.scss`.

#### Iteración 12: Listas, cabecera y navegación superior
- **Qué se pidió:** Quitar las viñetas de las listas con clase (`ul[class]` en `scss/generic/_reset.scss`) conservando la numeración de los `<ol>` de ejercicios, ordenar `Contacto` primero en `login.html` y `contacto.html`, añadir `Registrarse` como botón primario junto a `Iniciar sesión` en la cabecera de todas las pantallas copiando `index.html`, y sustituir la columna lateral por la navegación superior circular con SVG bajo la cabecera en `comunidad.html`, `biblioteca.html` y `crear-rutina.html` con el destino actual marcado y su texto para lector de pantalla.
- **Qué devolvió la IA:** Añadí la regla `ul[class]` en el reset, moví `Contacto` al primer puesto en login y contacto, inserté `Registrarse` tras el slot de sesión en las siete pantallas que no lo tenían y recolocé los cinco enlaces circulares bajo la cabecera: sobre los filtros en comunidad y biblioteca y antes del contenido en crear-rutina.
- **Qué se conservó:** Los `href` y las clases BEM de los enlaces, la numeración `decimal` de los ejercicios y los objetivos táctiles de 44 px.
- **Qué se cambió:** La cabecera quedó solo con la marca, las notificaciones y la sesión; la columna lateral y su etiqueta inferior desaparecieron.

#### Iteración 13: Filtros, acceso y diálogo de condiciones
- **Qué se pidió:** Mover los filtros de `comunidad.html` y `biblioteca.html` a una barra horizontal en rejilla adaptable sobre el listado manteniendo los `id` que usa el JS, convertir el filtro de origen de `biblioteca.html` en un `<select name="origin">` con los valores anteriores, transformar el selector de modo de `login.html` en dos botones con el radio recortado a `1px` gobernando cada formulario desde `:checked` por CSS sin tocar el JS, y ocultar el diálogo de condiciones cerrado con `dialog:not([open])` en `utilities/`.
- **Qué devolvió la IA:** Reorganicé los controles en `.filters__form` (una columna, dos desde `$bp-md`, `auto-fit` desde `$bp-xl`), sustituí el `fieldset` de radios de Biblioteca por el campo `select` con `label for="library-origin"`, convertí las opciones de acceso en `.slot--mode` con tokens `--slot-mode-*` y oculté el formulario inactivo desde `.card__mode:has(...) ~` en `scss/components/_input.scss`, y restauré el cerrado nativo del diálogo en `scss/utilities/_visually-hidden.scss` con la caja solo en `dialog[open]`.
- **Qué se conservó:** Los `id`, `name`, `for`, `value` y `checked` que lee el JS (`input[name="auth-mode"]`, `#form-login`, `#form-registro`), el backdrop con `--color-scrim` y el cierre del diálogo con `Entendido` y `Escape`.
- **Qué se cambió:** El filtro de origen dejó de ser un grupo de radios apilados y el selector de modo dejó de mostrar el círculo nativo del radio, sin `display: none` sobre el control.

#### Iteración 14: Tarjetas de rutina y validación
- **Qué se pidió:** Mantener la `@container` de `.card` para distribuir cabecera y pie en horizontal desde `30rem` dejando la lista de ejercicios en una sola columna vertical, atenuar el texto de los ejercicios frente al título si el tono ya estaba aplicado, y validar las pantallas tocadas en W3C.
- **Qué devolvió la IA:** Retiré `columns: 2` de la query en `scss/components/_card.scss`, de modo que rige siempre la base en columna, y atenué los ejercicios con el token de componente `--card-list-color: var(--color-on-surface-variant)` aplicado en `.card__list` (6,87:1 en claro y 5,76:1 en oscuro sobre el fondo de la tarjeta, frente a 16,22:1 y 14,63:1 del título). Validé las pantallas tocadas con `vnu-jar` usando SubQ Savant 1.4 Free (OpenCode): 0 errores y 0 avisos.
- **Qué se conservó:** El contenedor `card-slot / inline-size` sobre `.card`, la distribución de cabecera y pie desde 30 rem y la numeración en orden vertical de los ejercicios.
- **Qué se cambió:** La lista dejó de partirse en dos columnas cuando el hueco era ancho y su texto dejó de competir con el blanco del título de la rutina.

#### Iteración 15: Corrección de capas, paleta terracota y tipografía Barlow
- **Qué se pidió:** Corregir los fallos reales de la auditoría de Órbita 3 sin fragmentar el árbol consolidado de `scss/`: mover `[hidden]` a `utilities/` para que venza a `.o-stack` y `.button`, restaurar el render de `detalle-rutina.html` conservando `id="contenido"` en el `<main>`, reubicar skip-link, `prefers-reduced-motion` y los modificadores de muestrario a `utilities/`, eliminar la regla muerta y el `$bp-lg` sin uso, devolver la numeración visible a los `<ol>` de ejercicios, completar el muestrario y corregir `marcarNavegacionActiva()`; y aplicar a la vez la paleta propia terracota/óxido quemado con primitivos renombrados en español y la fuente Barlow (400 y 700).
- **Qué devolvió la IA:** Moví `[hidden]`, `.u-skip-link` (con altura mínima de 44 px), el bloque de movimiento reducido y los `color-scheme` del muestrario a `scss/utilities/_visually-hidden.scss`, saqué `.card__fieldset` y su cuerpo flotado en `_card.scss` para meter el `<legend>` en la caja, pasé `.card__list` a bloque con separación por token en `elements/`, eliminé `.field__hint:any-link` y `--color-on-success` con los primitivos huérfanos, sustituí el literal de decoración del pie por token, añadí `id="detalle-rutina"` en el contenedor interior del detalle (verificado: la ficha carga desde la API), `aria-live="polite"` en el contador de comunidad y acoté `marcarNavegacionActiva()` a `header nav a` en `js/ui.js`. Renombré los primitivos a `arena-*`, `blanco`, `oxido-*`, `carmesi-*`, `ambar-*` y `bosque-*`, con `Barlow` en las nueve cabeceras, y añadí al muestrario el `select`, la tarjeta destacada, el diálogo, `user-badge`, el botón de condiciones y el `choice` obligatorio en claro y oscuro.
- **Qué se conservó:** El árbol consolidado de 22 archivos SCSS, las siete capas con `@layer`, la `@container` de `.card`, los ganchos de JS (ids, `name="auth-mode"`, `name="origin"`) y el aspecto general de las pantallas.
- **Qué se corrigió:** El botón «Cancelar edición» ya no se muestra con `hidden` en modo registro, el borde sin seleccionar del selector de modo y todos los pares de texto pasaron a la nueva paleta con contraste AA medido, y `AGENTS.md`, `ORBITA3.md` y esta declaración quedaron alineados con el estado real (árbol consolidado, excepción `:has()` formal, Barlow y pendientes de Figma y de DWEC).
- **Archivos afectados:** `scss/**`, `css/main.css` (26.021 bytes), las nueve pantallas HTML, `js/ui.js` (solo el selector de `marcarNavegacionActiva()`), `AGENTS.md`, `ORBITA3.md` y `CHANGELOG.md`.

#### Iteración 16: Logotipo vectorial de StarLift
- **Qué se pidió:** Diseñar un isotipo vectorial propio para StarLift, añadirlo en Figma en el componente maestro `logo-starlift` con las variantes de isotipo e imagotipos en claro y oscuro, en el bloque de marca de la guía de estilos, en la portada del archivo y en las cabeceras de mockups y wireframes, e integrarlo en el repositorio como icono de cabecera con SVG inline y como `img/favicon.svg` enlazado desde el `<head>` de las nueve pantallas, con estilo BEM desde tokens en `components/` y sin tocar `js/*` ni `db.json`.
- **Qué devolví:** Dibujé el isotipo sobre `viewBox="0 0 32 32"` como una estrella de cuatro puntas ascendente cruzada por una barra con discos laterales en un solo `<path>`, sin filtros ni texto, para que se lea a 16 px. Creé en Figma el conjunto `logo-starlift` con `isotipo`, `imagotipo-light` e `imagotipo-dark` ligados a `color/primary` y `color/on-surface` y a Barlow Bold, añadí el bloque `marca-logo` en la guía con los tamaños mínimos de 16 px y 24 px y el área de respeto, sustituí el grupo de marca de la portada por una instancia del imagotipo oscuro y sustituí los textos de marca de mockups y wireframes por instancias del imagotipo claro, vaciando y ocultando los textos que vivían dentro de instancias. En el repo creé `img/favicon.svg` con bloque `<style>` interno (`#a93f1a` por defecto y `#f08d67` en `prefers-color-scheme: dark`), inserté el isotipo inline `24 × 24` junto a `STARLIFT` y el `<link rel="icon">` en las nueve páginas, definí `.header__logo-icon` con token de componente en `scss/components/_navigation.scss` y actualicé la excepción de enlaces del `<head>` en `AGENTS.md` §2. Compilé `css/main.css` sin errores ni avisos y validé con `vnu-jar` las nueve páginas: 0 errores y 0 avisos.
- **Qué se conservó:** El nombre accesible del enlace de marca, los tokens semánticos existentes, la paleta terracota sin negro puro y las colecciones de variables, los estilos Barlow y el efecto `elevation-2` de Figma.
- **Qué se cambió:** El texto plano de marca pasó a incluir el isotipo en cabecera y un favicon propio por página, y las instancias antiguas de texto de marca en los mockups quedaron vacías y ocultas bajo el imagotipo nuevo.
- **Archivos afectados:** `img/favicon.svg`, las nueve pantallas HTML, `scss/components/_navigation.scss`, `css/main.css`, `AGENTS.md`, `ORBITA3.md` y `CHANGELOG.md`.

#### Iteración 17: Publicación en GitHub Pages con datos estáticos
- **Qué se pidió:** Configurar el proyecto para publicarse directamente en GitHub Pages sin servidor Node externo, haciendo que `js/` use `db.json` en modo estático más `localStorage` cuando no esté en entorno local con `npm run api`, conservar el script `api` de `package.json`, no tocar `scss/`, `css/main.css`, `img/` ni los datos de `db.json`, actualizar los enlaces públicos de `README.md` y `ORBITA3.md`, validar con `vnu-jar` y `node --check`, pasar `@reviewer` y `@verifier`, y cerrar con commit y push.
- **Qué devolví:** Comprobé que no había `Dockerfile`, `.dockerignore` ni script `start` que limpiar y que `api` seguía intacto. Añadí el modo estático en `js/almacen.js`: fuera de `localhost`/`127.0.0.1` o si falla la conexión con json-server, cargo `db.json` con `fetch` en ruta relativa, persisto los cambios en `localStorage` con la clave `starlift_datos_v1` y resuelvo la búsqueda `q`, los filtros y la ordenación en el cliente, devolviendo las mismas estructuras y errores 404 que la API. Sustituí en `README.md` el aviso de que la demo necesitaba la API local y enlacé en `ORBITA3.md` la página de componentes publicada. Validé `js/` con `node --check`, probé en Node los tres caminos (API viva, caída a estático en local y modo estático en Pages) y pasé `vnu-jar` a las nueve páginas con 0 errores y 0 avisos.
- **Qué se conservó:** El flujo contra json-server en local, `#detalle-rutina`, `marcarNavegacionActiva()` y las validaciones de formulario.
- **Qué se cambió:** La demo publicada ya no necesita un servidor encendido; sus cambios quedan en el `localStorage` del navegador de cada visitante y el `db.json` del repositorio no se toca al navegar.
- **Archivos afectados:** `js/almacen.js`, `README.md`, `ORBITA3.md` y `CHANGELOG.md`.

#### Iteración 18: Diálogo del muestrario en flujo y contraste por panel
- **Qué se pidió:** Corregir el diálogo de condiciones de `componentes.html` para que su muestra con `open` dejara de montarse sobre las tarjetas anteriores, sin romper el modal real de `login.html`, y corregir el contraste del muestrario claro cuando el navegador está en oscuro, manteniendo `light-dark()` solo en `settings/`, compilando, validando y cerrando con commit y push.
- **Qué devolví:** Añadí el modificador `.card--inline` (`position: static; inset: auto; margin: 0`) en `scss/components/_card.scss` y lo apliqué a las dos muestras de diálogo de `componentes.html`; el diálogo de `login.html` conserva su cerrado nativo, su centrado y su `::backdrop` con el token de scrim. Centralicé los semánticos con `light-dark()` en un mixin local de `scss/settings/_custom-properties.scss` y los re-declaré sobre `.showcase__panel--light` y `.showcase__panel--dark`, para que cada panel resuelva los tokens con su propio `color-scheme` en lugar de heredar los ya fijados en `:root`. Medí los pares del diálogo, las tarjetas y la nota técnica por encima de 4,5:1 en ambos paneles y recompilé `css/main.css` sin avisos.
- **Qué se conservó:** El comportamiento modal de `login.html`, la estructura de los dos muestrarios y los valores de los tokens.
- **Qué se cambió:** La muestra de diálogo ahora ocupa su hueco en el flujo del panel claro y del oscuro, y el texto del panel claro ya no hereda los valores oscuros resueltos en `:root`.
- **Archivos afectados:** `componentes.html`, `scss/components/_card.scss`, `scss/settings/_custom-properties.scss`, `css/main.css` y `CHANGELOG.md`.

---

## 3. Declaración de Autoría

**3.1 Alcance del uso de IA.** Gemini 3.8 Flash y SubQ Savant 1.4 Free (OpenCode) se emplearon de forma transparente como asistentes de productividad para: (a) generar la primera propuesta de mockups en la Órbita 2, cuya paleta azul e `Inter` heredadas motivaron después el cambio a terracota y `Barlow` en la Órbita 3; (b) estructurar tablas de datos y documentación Markdown; (c) reorganizar y fusionar parciales de SCSS, renombrar clases BEM en los HTML y validar pantallas con `vnu-jar` en la Órbita 3; y (d) siguiendo el orden original, (a) estructurar tablas de datos y documentación Markdown, (b) automatizar la redacción repetitiva de la sintaxis CSS y descripciones en las variables de Figma, y (c) redactar justificativas técnicas basadas en las pautas WCAG 2.2 y WSG.

**3.2 Límites de la herramienta.** La IA no ejecutó cambios autónomos sin supervisión. La toma de decisiones visuales, la creación física de los componentes con Auto Layout, las variantes de estado, la lógica del prototipo interactivo y la jerarquía visual de la interfaz fueron diseñadas, maquetadas y auditadas manualmente por el autor.

**3.3 Verificación.** Todas las sugerencias de código, variables y textos generados por la IA fueron verificadas en Figma (mediante el panel de Local Variables) antes de incorporarse a la entrega definitiva.
