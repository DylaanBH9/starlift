# StarLift — trabajo en el repo (Hito 4)

Contexto corto para cualquier agente que entre aquí: qué hay ya hecho, qué toca
ahora, qué limites no se cruzan y cómo se trabaja. La skill preexistente
`.opencode/skills/metodo-dawfs/` sigue vigente junto a las skills del Hito 4.

## Estado actual (hitos anteriores)

- **Hito 1 · Datos.** `db.json` a través de `js/almacen.js`, navegación y
  render con `js/ui.js` y `js/main.js`. Listado dinámico de rutinas y vista de
  detalle con ejercicios, series, repeticiones y notas técnicas fijadas.
- **Hito 2 · Formularios.** Validación con `js/validacion.js` y conexión
  genérica de formularios en `js/main.js`: registro de usuarios en
  `login.html` (sin guardar contraseñas en claro) y contacto con validación
  cruzada, cookie e historial (`contacto.html`).
- **Hito 3 · API falsa, búsqueda y sesión.** json-server (`npm run api`) sobre
  `db.json`; `almacen.js` usa `fetch` + `async/await` (`obtenerTodos`,
  `obtenerPorId`, `crear`, `actualizar`, `borrar`). Búsqueda con debounce,
  filtros y ordenación resueltos en servidor en `comunidad.html`, y sesión
  simulada guardada en `sessionStorage` (`guardarSesion`, `leerSesion`,
  `borrarSesion` en `js/almacen.js`; cabecera en `renderSesion`, `js/ui.js`).

La app hoy es **multipágina**: `index.html`, `comunidad.html`,
`detalle-rutina.html`, `crear-rutina.html`, `biblioteca.html`,
`tracker.html`, `login.html` y `contacto.html` (más `componentes.html`, el
muestrario de la Órbita 3, que está fuera del mapa de pantallas del README).
`js/main.js` es un único módulo con bloques guardados por página y solo
conecta listado, detalle, acceso/registro y contacto; el resto de vistas
carecen aún de lógica siempre que el plan no diga otra cosa tras inventariar.

## Objetivo del Hito 4

Convertir esa multipágina en una **SPA funcionalmente completa**: un único
`index.html` desde el que se cambia de vista sin recargar, con **todas** las
vistas del mapa de pantallas funcionando: portada, listado, detalle,
formularios del Hito 2, búsqueda y sesión del Hito 3 y vistas propias
(crear-rutina, biblioteca, tracker). Sin pantallas a medias, sin enlaces que
no lleven a ningún sitio y sin botones que no hagan nada.

El pulido fino y la depuración gorda son del **Hito 5**: en el Hito 4 no se
rediseña la interfaz de la Órbita 3, no se optimiza de más y no se toca
`scss/` salvo que mover el marcado a la SPA lo exija de forma puntual y
aprobada en el plan.

## Reglas de alcance de la SPA

1. **Un único `index.html`.** La navegación entre vistas no recarga la página.
2. **Estado en memoria y URL sincronizada a la vez.** Si se recarga la página
   o se pega la URL de una vista directamente en la barra de direcciones, se
   abre esa misma vista, no la portada.
3. **Enrutador propio, una clase en JavaScript.** Nada de frameworks ni de
   dependencias nuevas. El plan aprobado fija el fichero (previsiblemente
   bajo `js/`, para que lo cubra ESLint) y el diseño de la clase; implementar
   antes de aprobar ese diseño está fuera de alcance.
4. **Rutas protegidas.** Las rutas que requieran sesión redirigen al login si
   no hay sesión activa. La comprobación reutiliza `leerSesion()` de
   `js/almacen.js`; no se crea otro almacén de sesión. La tabla
   ruta → vista indicando qué rutas piden sesión la propone `@planner` y la
   aprueba la persona antes de implementar.
5. **Reutilizar lo que hay.** `almacen.js`, `validacion.js` y `ui.js` se
   adaptan, no se reescriben desde cero ni se duplican.
6. **Nada muerto.** Todo enlace lleva a una ruta real y todo botón ejecuta la
   acción que anuncia. Lo que no exista como ruta no se enlaza.

## Cómo trabaja el agente

- Se trabaja **por bloques pequeños**, uno a uno. Antes de editar un bloque,
  se explica de forma directa: **qué archivos se tocan y por qué**, qué se
  va a ver al terminar el bloque y cómo se comprueba. Sin esa explicación y
  sin aprobación de la persona, no se edita (`[PLAN]` del método DAWFS, y al
  cerrar cada bloque, `[COMPROBACIÓN]`).
- **Regla de oro:** la persona tiene que entender y poder defender en la
  auditoría oral todo lo que entre en el repo. Si un bloque introduce algo
  que no se sabe explicar en dos frases, se simplifica o se parte en dos.
- Sin dependencias ni abstracciones innecesarias; el código sigue el estilo
  de `js/` (ES modules, `const`, `===`, funciones existentes).
- Una tarea **no se da por cerrada si `npm run lint` no pasa con cero
  errores**. No hay script de tests en `package.json`: las pruebas son las
  del `@verifier` (lint + lista manual).
- Ante un fallo, primero causa con evidencia; el arreglo se propone en un
  bloque nuevo, no se cuela de tapadillo.

## Git y trazabilidad (Langfuse)

- Los bloques se piensan para ir commiteando **a lo largo de varios días**:
  el agente propone el mensaje de cada commit, pero **no hace commits
  automáticos, no pushea y no crea el tag `h4`**. El tag lo pone la persona
  en el commit de entrega.
- La trazabilidad en Langfuse ya está configurada con el plugin declarado en
  `opencode.json` (`@langfuse/opencode-observability-plugin`). No se toca
  `opencode.json` ni se inventan variables de entorno sin aprobación
  expresa, y nunca entran secretos ni claves en commits, trazas ni en este
  fichero.
- Pasos limpios y fáciles de seguir en cada traza: bloque → archivos →
  comprobación. Si un paso no se puede explicar con esas tres cosas, no está
  bien cortado.

## Configuración de OpenCode de este repo

- `.opencode/agents/planner.md` · `.opencode/agents/reviewer.md` ·
  `.opencode/agents/verifier.md`: subagentes del Hito 4.
- `.opencode/skills/migracion-spa-router/SKILL.md`: multipágina → SPA.
- `.opencode/skills/auditoria-vistas-h4/SKILL.md`: recorrido del mapa de
  pantallas, enlaces muertos y ESLint a cero.
- `.opencode/skills/documentacion-entrega-h4/SKILL.md`: README, plantilla de
  `DECISIONES.md` y checklist de entrega.
- `.opencode/skills/revision-owasp/SKILL.md`: revisión OWASP (XSS en el DOM,
  guarda de rutas y redirecciones, sesión y almacenamiento, validación de
  entradas) al tocar renderizado, rutas, formularios, búsqueda o sesión.
- `.opencode/skills/metodo-dawfs/` ya existía y se respeta tal cual.
