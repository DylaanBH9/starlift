---
name: Revisión OWASP para la SPA
description: Guía práctica de revisión de seguridad OWASP aterrizada a StarLift (SPA con único index.html, enrutador propio, formularios del Hito 2, búsqueda y sesión de la API falsa del Hito 3). Úsala al revisar cualquier cambio que toque renderizado del DOM, rutas del enrutador, formularios, búsqueda, almacenamiento o sesión.
---

# Revisión OWASP para la SPA (Hito 4)

Revisión **de lectura**: esta skill no autoriza a editar código. Sirve para
que `@reviewer` inspeccione cada bloque que toque renderizado del DOM, rutas
del enrutador, formularios, búsqueda, almacenamiento o sesión, y reporte cada
hallazgo con **archivo, línea, riesgo real y cambio mínimo** explicado para
poder defenderlo. El arreglo, si procede, va en un bloque nuevo aprobado.

Alcance fijo: sin librerías externas nuevas (nada de sanitizadores de
dependencia), sin romper nada de los Hitos 1–3 y sin aprovechar la revisión
para pulido del Hito 5. Todo lo de abajo es control de flujo en cliente: la
API del Hito 3 es falsa (json-server sin autenticación), así que ningún
hallazgo se cierra diciendo «el servidor ya lo protege» ni «el cliente lo
impide de verdad».

## 1. Inyección y XSS en el DOM

Busca en `js/` y en el `index.html`:

```text
innerHTML · outerHTML · insertAdjacentHTML · document.write · eval · new Function
```

- **Bloqueante:** cualquier uso de esas APIs con datos interpolados —datos de
  `db.json` (títulos de rutinas, mensajes de contacto, nombres de usuario),
  texto de búsqueda, parámetros de la URL (p. ej. el `id` del detalle),
  `error.message` o respuestas de la API— porque quien crea el dato puede
  ser otra persona y quien lo ve es el navegador del usuario (XSS guardado o
  reflejado).
- Hoy el patrón seguro del proyecto es `textContent` con creación/clonado de
  nodos (`js/ui.js` clona plantillas y pinta con `textContent`; `ayuda.txt`
  se pinta con `textContent`). El **cambio mínimo** ante un hallazgo es
  volver a ese patrón: `textContent`, `createElement` o clonar el nodo de la
  plantilla y rellenar sus campos, nunca concatenar HTML con datos.
- `innerHTML` con una cadena literal sin datos es riesgo bajo, pero se
  reporta igual como mayor: basta que mañana alguien le meta una
  interpolación para que pase a bloqueante sin que nadie lo note.
- Revisa también `href` y `setAttribute`: asignar un `href` construido con
  datos sin validar puede acabar en un esquema peligroso. Construye enlaces
  solo desde rutas de la tabla aprobada, con los parámetros escapados
  (`encodeURIComponent`), como ya se hace al componer la query de búsqueda.

## 2. Control de acceso en rutas y redirecciones

- Toda ruta marcada «requiere sesión» debe pasar por la guarda del
  enrutador **antes** de renderizar la vista y antes de lanzar sus peticiones
  de datos. Ocultar un enlace o un botón no es una guarda.
- La guarda reutiliza `leerSesion()` de `js/almacen.js`; nada de segundo
  almacén de sesión ni de fiarse de una variable en memoria que la propia URL
  pueda manipular.
- **Redirecciones seguras:** cualquier destino que venga de la URL (volver
  del login a la ruta pedida, parámetro «siguiente», enlace compartido) solo
  se acepta si es una ruta interna válida de la tabla aprobada. Se bloquean
  `https://…` externos, `//…`, `javascript:`, `data:` y cualquier destino que
  no case exactamente con una ruta conocida; ante la duda, destino por
  defecto (portada o login). Sin esto, un enlace preparado lleva al usuario
  donde el atacante quiera (open redirect) o ejecuta script en su página
  (`javascript:`).

## 3. Gestión de sesión y datos en cliente

- **Al cerrar sesión** debe limpiarse todo: la clave en `sessionStorage`
  (`borrarSesion()` en `js/almacen.js`), el estado en memoria (usuario
  actual, datos cacheados de vistas protegidas) y la interfaz (cabecera con
  `renderSesion(null)`, botones de editar/borrar usuarios que solo se ven con
  sesión). Si queda algo visible o usable tras cerrar sesión, es hallazgo.
- **Qué se guarda:** `guardarSesion()` persiste el objeto usuario; revisa que
  el objeto guardado lleve solo lo necesario (id, usuario, correo). Nunca
  contraseñas (el registro del Hito 2 ya las excluye de los datos que envía:
  se mantiene así) ni datos sensibles que vengan del servidor sin filtrar.
- Nada de contraseñas ni datos de sesión en la URL (ni en query ni en hash)
  ni en `console.log`/`console.warn`/trazas. Busca patrones `console.*` en
  `js/`: hoy no hay, y cualquier añadido con datos de usuario es hallazgo.
- **Nota obligatoria en el informe:** esta sesión es simulada y vive en el
  navegador; quien controle el cliente controla la sesión. El control de
  acceso aquí es de flujo de interfaz, no seguridad real. Dejarlo escrito por
  hallazgo (como ya hace el README en el Hito 3) es parte del arreglo.

## 4. Validación de entradas y código dinámico

- **Formularios (Hito 2) y buscador (Hito 3):** la validación con
  `js/validacion.js`, los `maxlength` y el `trim` existentes acotan lo que
  entra, y el objeto que se envía se construye campo a campo con claves
  conocidas. No se aceptan claves nuevas que vengan del usuario sin pasar
  por esa lista, ni parámetros de URL que se copien a peticiones sin
  `URLSearchParams`/`encodeURIComponent`.
- **JSON guardado:** mantener el patrón ya presente en `leerSesion()` y
  `leerCookie()` (`js/almacen.js`): todo `JSON.parse` va en `try/catch` y,
  si el parseo devuelve otra cosa de lo esperado (`null`, un string, un
  objeto sin los campos), se trata como «sin datos», no se revienta la
  vista. Que algo venga parseado no lo hace confiable en tipos: valida
  `typeof`/`Array.isArray` antes de usarlo.
- **Código dinámico:** cero `eval`, cero `new Function`, cero `setTimeout`
  con string. Sin excepciones en este proyecto.
- **Propiedades dinámicas:** prohibido asignar `objeto[claveDelUsuario] = …`
  o `Object.assign(destino, jsonNoConfiable)` sin filtrar antes las claves
  `__proto__`, `constructor` y `prototype` (contaminación del prototipo).
  El cambio mínimo es construir objetos literales con las claves prévues,
  como ya hace `main.js` al montar los datos de usuario y mensaje.

## 5. Alcance y dependencias

- Ninguna librería externa nueva para «arreglar» un hallazgo: si el arreglo
  parece necesitar una dependencia, se para y se plantea como decisión.
- Nada de Hito 5: ni rediseño, ni endurecer media app de paso. Cada hallazgo
  se corrige con el cambio mínimo que lo cierra y se defiende en una frase.
- Un hallazgo bloqueante deja el bloque en NO APTO aunque el resto funcione;
  el lint (`npm run lint`) lo sigue ejecutando `@verifier`, no esta revisión.

## Formato del hallazgo

```md
### [OWASP-01] <título corto>
- **Archivo:** `js/ui.js:88`
- **Evidencia:** `<fragmento exacto>`
- **Riesgo real:** quién introduce el dato, quién lo ve y qué consigue
- **Cambio mínimo:** <una sustitución concreta, sin librerías nuevas>
- **Cómo defenderlo:** <una frase para la auditoría oral>
```

## Checklist rápido

- [ ] 0 `innerHTML`/`outerHTML`/`document.write` con datos; pintado con `textContent`/nodos
- [ ] 0 `eval` / `new Function` / timers con string
- [ ] Rutas protegidas: guarda antes de renderizar y de pedir datos
- [ ] Redirecciones solo a rutas internas de la tabla; externos y `javascript:` bloqueados
- [ ] Logout limpia `sessionStorage`, memoria e interfaz
- [ ] Sin contraseñas ni sesión en URL ni en `console.*`
- [ ] Todo `JSON.parse` nuevo en `try/catch` con tipos comprobados
- [ ] 0 asignaciones dinámicas sin filtrar `__proto__`/`constructor`/`prototype`
- [ ] Nota en el informe: la API es falsa; el control es de flujo en cliente
