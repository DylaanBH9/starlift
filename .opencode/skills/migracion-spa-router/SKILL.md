---
name: Migración SPA con enrutador propio
description: Guía para pasar StarLift de multipágina a un único index.html sin recargas, con estado en memoria y URL sincronizada (al recargar y al pegar la dirección), enrutador propio como clase JS y rutas protegidas con redirección al login. Úsala al implementar cada bloque de migración del Hito 4.
---

# Migración SPA con enrutador propio (Hito 4)

Objetivo: sustituir las páginas actuales (`index.html`, `comunidad.html`,
`detalle-rutina.html`, `crear-rutina.html`, `biblioteca.html`, `tracker.html`,
`login.html`, `contacto.html`) por **un único `index.html`** cuyas vistas
cambian sin recargar. Esta skill se aplica bloque a bloque, siempre sobre un
plan ya aprobado por la persona (`@planner`); nunca la uses para rediseñar.

## Antes de tocar código

1. Lee `AGENTS.md`, la tabla ruta → vista aprobada y el inventario de lógica
   actual. No implementes una ruta que no esté en la tabla.
2. Anuncia el bloque: archivos que tocas y por qué, resultado visible y cómo
   se comprobará. Espera aprobación.
3. Confirma el mecanismo de URL decidido en el plan. Hoy la demo se sirve con
   Live Server en local y GitHub Pages en estático (ver `README.md`): el
   mecanismo elegido (rutas History frente a hash) tiene que permitir que
   **recargar y pegar la URL abran la misma vista** en ese modo de servicio.
   Si el plan no lo decidió, es una pregunta previa, no una improvisación.

## Piezas del diseño (sin librería externa)

El enrutador es **una clase en un fichero bajo `js/`** (para que `npm run
lint` lo cubra), reutilizada desde `main.js`. Sus responsabilidades mínimas:

- **Resolver:** dada una URL, qué vista toca y con qué parámetros (el detalle
  hoy lee `?id=` de la query string; decide su equivalente en la tabla de
  rutas aprobada).
- **Navegar:** pintar la vista destino, actualizar el estado en memoria
  (ruta y vista actuales) y reflejar la ruta en la URL sin recargar
  (`pushState` o el mecanismo aprobado).
- **Arranque:** al cargar `index.html`, leer la URL actual y resolver desde
  ahí. Esto es lo que hace que recargar o pegar la dirección abran la vista
  correcta y no la portada.
- **Historial:** responder a atrás/adelante (`popstate` o equivalente)
  volviendo a resolver la URL.
- **Guarda de sesión:** si la ruta exige sesión y `leerSesion()` (de
  `js/almacen.js`) no devuelve usuario, redirigir al login y no pintar la
  vista protegida. Al iniciar sesión se vuelve a la ruta pedida o a la que
  fije el plan.
- **Cambio de vista:** al salir de una vista, su limpieza: quitar los
  listeners que el bloque haya añadido, parar timers (debounce de la
  búsqueda) y descartar respuestas asíncronas que ya no pertenecen a la
  vista visible. Nada se duplica al volver a entrar.

La clase debe poder explicarse en voz alta: qué estado guarda, qué hace el
constructor, qué hace cada método y qué queda encapsulado dentro. Si una
pieza no se sabe explicar en dos frases, se simplifica antes de seguir
(regla de oro de `AGENTS.md`).

## Mover el marcado sin romper Hitos 1–3

1. Cada vista actual pasa a ser una sección del `index.html` único, oculta
   salvo la activa. Se conserva su marcado y clases (la Órbita 3 no se
   rediseña en este hito) y se adaptan solo los enlaces/navegación.
2. Los bloques guardados por página de `js/main.js` (busca los
   `if (contenedor…)`) se convierten en funciones de inicialización de cada
   vista, llamadas por el enrutador al entrar. Lo que hoy funciona —
   listado con búsqueda en servidor, detalle, formularios con
   `conectarFormulario`, sesión, contacto con `ayuda.txt` — se reutiliza;
   no se reescribe su lógica dentro del enrutador.
3. La navegación compartida (cabecera, menú lateral de `renderNavegacion`)
   se pinta una sola vez y la clase «activa» sigue a la ruta actual. Entradas
   sin destino actual (p. ej. `href: ''` en `enlacesNavegacion`) solo se
   enlazan si la tabla aprobada les da una ruta real.
4. Ojo con las anclas existentes: `#contenido` (skip-link) y
   `#caracteristicas` ya se usan. Si el mecanismo de rutas es por hash,
   resuelve la colisión en el diseño; no las dejes rotas en silencio.
5. `componentes.html` (muestrario Órbita 3) queda como decida el plan:
   página separada no enrutada, o vista más. No desaparece por accidente.

## Comprobar cada bloque

- `npm run lint` con **cero errores** antes de dar el bloque por terminado.
- Navega sin recarga por las rutas del bloque; recarga en cada una; pega la
  URL en una pestaña nueva; retrocede/avanza en el historial.
- Ruta protegida sin sesión → login; con sesión → vista.
- Repite entradas/salidas de la vista: sin duplicados ni timers vivos.
- Si falla: evidencia de la causa primero, y arreglo mínimo en un bloque
  nuevo aprobado. Nada de pulido de Hito 5 de paso.

El checklist completo de pruebas manuales lo ejecuta `@verifier`; esta skill
solo cubre las comprobaciones propias del bloque en curso.
