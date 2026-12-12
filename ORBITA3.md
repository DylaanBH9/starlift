# Órbita 3: maquetación de StarLift

## Enlaces
| Qué | Enlace |
|---|---|
| Aplicación publicada | https://dylaanbh9.github.io/starlift/ |
| Página de componentes | https://dylaanbh9.github.io/starlift/componentes.html |
| Archivo de Figma (versión "Entrega Órbita 2") | https://www.figma.com/design/s6KViUM1yLafNmhchZWnOL/StarLift---Wireframes-y-Prototipo?node-id=670-783&p=f&t=hp3ivmlVgXAgTUq3-0 |

## Decisiones

**Sass.**
- **Orden de capas:** declaré las siete capas ITCSS con `@layer settings, tools, generic, elements, objects, components, utilities;` en `scss/main.scss` y organicé el código en 22 archivos, el árbol original del repositorio.
- **Capas base:** conservé los parciales originales de `settings/`, `generic/`, `elements/` y `objects/`. Eliminé `tools/_functions.scss` porque `rem()` convertía valores que ahora escribo directamente en `rem` en `settings/`; en `tools/` queda solo el mixin `from($bp)`.
- **Componentes:** dejé un parcial por familia real en `scss/components/` (`button`, `input`, `card`, `badge`, `tracker-note`, `navigation`, `section`). Las variantes de tarjeta son modificadores BEM de `card` (`--auth`, `--featured`, `--filter`, `--highlight`, `--preview`, `--selection`) y el tracker se reparte entre `card`, `badge` y `tracker-note`.
- **Layouts:** concentré `shell`, `filters`, `split`, `auth`, `hero`, `page-header`, `routine-hero` y `routines` en `objects/_grid.scss` y `objects/_stack.scss`, sin color, borde ni tipografía. La tipografía de esos bloques vive en `components/_section.scss`.
- **Excepciones:** mantengo tres, documentadas en el código y en esta entrega: el `:has()` del selector de modo de `login.html`, pedido en el encargo para que la opción seleccionada y el formulario visible dependan solo del radio marcado sin tocar el JS; `[hidden] { display: none }` en `utilities/_visually-hidden.scss` para que venza a `.o-stack` y `.button` sin `!important`; y el contenedor de la query declarado sobre la propia `.card`, porque las tarjetas aparecen dentro de rejillas, listas y columnas y la consulta afecta a sus descendientes.

**Del sistema al código.**
- **Cambio de paleta y fuente:** sustituí la paleta tipo Tailwind (`#2563eb`, `blue-*`, `gray-*`) y `Inter` heredadas del primer borrador de mockups por `Barlow` (400 y 700) y la terracota y el óxido quemado (`#a93f1a` en claro y `#f08d67` en oscuro). Busqué la energía física y la cercanía comunitaria del naranja rebajada hacia tonos tierra para encajar con el entrenamiento de fuerza y la lectura pausada entre series, sin solaparse con el rojo de error, el ámbar de aviso ni el verde de éxito.
- **Mapeo:** mapeé las variables de Figma a custom properties con su sintaxis de código normalizada (`color/primary` → `--color-primary` desde `oxido-600`/`oxido-200`, `Espaciados/space-4` → `--space-4`, `Radios/radius-md` → `--radius-md`) y rellené en Figma el campo de sintaxis, que estaba vacío.
- **Limpieza:** no declaro primitivos sin consumidor. Fuera quedaron los pasos de escala que la interfaz no usa y eliminé `--color-on-success`, que aliasaba azul sin pareja legible.
- **Escalón intermedio:** añadí los primitivos `arena-300` y `arena-700` y el semántico `--color-on-surface-mid` en código y en Figma para la lista de ejercicios, entre el título y la línea de autoría.
- **Nombres:** renombré en Figma `Boton` a `Button`, `ENtrada` a `Input`, `Estado` a `Badge` y `Nota Tecnica` a `TrackerNote`, de modo que el nombre del bloque coincide con el código (`.button`, `.input`, `.badge`, `.tracker-note`).
- **Figma:** religé los dos bindings de `Badge` (texto de aviso a `color/on-warning` y fondo de éxito a `color/success`) y creé la variante `--danger` de botón como `Type=Danger` con `Default`, `Hover`, `Focus` y `Disabled`.
- **Marca:** diseñé el logotipo como una estrella de cuatro puntas ascendente cruzada por una barra con discos sobre `viewBox="0 0 32 32"`, legible a 16 px. En Figma lo registré como `logo-starlift` con las variantes `isotipo`, `imagotipo-light` e `imagotipo-dark` ligadas a `color/primary` y `color/on-surface` y a Barlow Bold, lo mostré en el bloque `marca-logo` de la guía con los mínimos de 16 px (favicon) y 24 px (cabecera) y su área de respeto, y lo puse en la portada y en las cabeceras de mockups y wireframes. En el repo el isotipo va inline junto a `STARLIFT` en las nueve cabeceras y como `img/favicon.svg` con `#a93f1a` en claro y `#f08d67` en oscuro según `prefers-color-scheme`; su color en cabecera sale del token de componente `--header-logo-icon-color` de `.header__logo`.

**Componentes.**
- **Tokens por bloque:** cada componente define los suyos (`--button-bg`, `--card-padding`…) y sus variantes y estados solo reasignan esos tokens.
- **Estados cubiertos:** `hover`, `focus-visible` (con un anillo global en `elements/`), `disabled`, `user-invalid`, `.input--error`/`.field--error` y `:empty`.
- **Muestrario:** muestro los componentes en `componentes.html`, con un panel claro y otro oscuro que fuerzan `color-scheme: light` y `color-scheme: dark`: botones, campos con hint, error y desactivado, `choice`, `slot`, `card`, nota técnica, las tres variantes de `badge` (éxito, aviso y neutra), temporizador, `progress`, icono con su variante activa de navegación circular, enlace de retorno y paneles.
- **Tamaño táctil:** los objetivos miden 44 px (`--size-touch-target`).
- **Revisión del profesor:** la navegación de la aplicación son cinco botones circulares con SVG (`Inicio`, `Explorar`, `Crear Rutina`, `Biblioteca`, `Mi Perfil`) colocados bajo la cabecera y alineados a la izquierda, justo encima de los filtros en Comunidad y Biblioteca y antes del contenido en Crear rutina, con el destino actual marcado con `aria-current="page"` y la variante activa de `icon-button`. En la portada añadí `Registrarse` como primario junto a `Iniciar sesión`, que ya pinta el JS de sesión como secundario.
- **Acceso:** en `login.html` el selector `Iniciar sesión`/`Registrarse` son dos botones en fila con el radio nativo recortado a 1 px y foco visible. El CSS oculta el formulario inactivo según el `:checked` mientras el JS conmuta `hidden` en ambos formularios; sin CSS se lee el modo por defecto, porque el de registro lleva `hidden`. Trasladé este ajuste al archivo de Figma.

**Diseño adaptable.**
- **Base:** trabajo con Flexbox y Grid con `gap`, sin alturas fijas ni posicionamiento absoluto para colocar bloques. La base es móvil-first y mejora con `from($bp)`.
- **Filtros:** en `comunidad.html` y `biblioteca.html` ocupan una barra horizontal sobre el listado (una columna en móvil, dos desde `$bp-md` y `auto-fit` desde `$bp-xl`), así que las tarjetas usan todo el ancho del contenedor.
- **Breakpoints:** los guardo en `scss/settings/_breakpoints.scss` y justifico cada uno por una persona:
  - **Base (360 px):** Alberto y Marcos, móvil a una mano en el gimnasio.
  - **`$bp-md` (48 rem):** Marcos con zoom del 200 % y tablet.
  - **`$bp-xl` (80 rem):** Kevin, escritorio de 1280 px de Figma.

- **Zoom:** la jerarquía se mantiene con zoom de texto al 200 % porque la tipografía está en `rem` y Display usa `clamp(2.25rem, 2rem + 1.25vw, 2.75rem)`.
- **Container query:** declaré el contenedor en `.card` (`container: card-slot / inline-size`). Desde 30 rem distribuyo su cabecera y su pie en horizontal, y la lista de ejercicios se mantiene siempre en una sola columna vertical, en orden, en cualquier ancho.

**Modo oscuro.**
- **Superficies:** base `arena-950` (#161513) y elevada `arena-800` (#211f1c), con el acento `oxido-200` (#f08d67). Las superficies elevadas se aclaran progresivamente y no uso negro puro. Los pares `light-dark()` viven solo en `settings/`, bajo `color-scheme: light dark`.

- **Movimiento:** las transiciones duran 150 ms con `--duration-fast` y `@media (prefers-reduced-motion: reduce)` vive en `utilities/_visually-hidden.scss`, sin `!important`.
- **Tipografía:** cargo Barlow solo en 400 y 700, con `display=swap`.

**Publicación.**
- **Datos sin servidor:** en local mantengo el flujo contra json-server (`npm run api`), y fuera de `localhost`/`127.0.0.1`, o si la conexión con la API local falla, `js/almacen.js` carga los datos iniciales con `fetch('db.json')` en ruta relativa y persiste altas, ediciones y borrados en `localStorage` bajo la clave `starlift_datos_v1`, devolviendo las mismas estructuras que espera la interfaz. Así publico en GitHub Pages sin depender de un servidor Node encendido; a cambio, los cambios de la demo quedan en el navegador de cada visitante. La búsqueda `q`, los filtros exactos y la ordenación `_sort`/`_order` se resuelven igual en ambos modos.

## Uso de IA y pendientes

Registré los cierres en `CHANGELOG.md` (Iteraciones 10 a 17). El diálogo de condiciones se oculta cerrado desde `utilities/` (`dialog:not([open])`) para que el `flex` de `.card` no lo deje visible bajo el pie, y el filtro de origen de Biblioteca es un `select` como el de ordenación (el JS no leía los radios anteriores).

Dejo pendientes:

- **En Figma:** la poda de variables sin uso ya está hecha (quedan 32 primitivos y 17 semánticos, todos con consumidor en código).
- **Para DWEC:** los controles dinámicos que hoy son maqueta (los filtros de Biblioteca, las acciones de Crear rutina, el botón de serie completada del tracker y la campana de notificaciones), la ocultación de «Registrarse» cuando hay sesión iniciada, el enlace «Saltar al contenido» en las pantallas que renderice JS y la aplicación de `.input--error`/`.field--error` desde JS junto a `aria-invalid="true"` (el CSS ya existe).

Los avisos W3C de las 9 páginas están en 0 errores y 0 avisos.
