# StarLift — Gym Tracker

- **Aplicación publicada:** https://dylaanbh9.github.io/starlift/
- **Órbita 3 (maquetación):** [ORBITA3.md](./ORBITA3.md) · [Página de componentes](https://dylaanbh9.github.io/starlift/componentes.html)

Aplicación web para el seguimiento de entrenamientos de fuerza e hipertrofia. Permite compartir rutinas con notas técnicas fijadas y ejecutar los entrenamientos sin distracciones.

- **Demo en GitHub Pages:** https://dylaanbh9.github.io/starlift/ (la versión publicada lee `db.json` y guarda los cambios en `localStorage`, sin servidor; en local se usa json-server con `npm run api` y, si no responde, la página cae al mismo modo estático)

---

## Cómo poner en marcha el proyecto

Los datos viven en el fichero `db.json` de la raíz. En local los sirve una API REST falsa montada con **json-server**; en la versión publicada en GitHub Pages no hay servidor Node, así que la página carga `db.json` con `fetch` en ruta relativa y persiste altas, ediciones y borrados en `localStorage` (clave `starlift_datos_v1`).

1. **Instalar las dependencias** (solo la primera vez):

    ```bash
    npm install
    ```

2. **Arrancar la API** en una terminal (debe quedar abierta, watching `db.json`):

    ```bash
    npm run api
    ```

    Esto levanta json-server en `http://localhost:3000` y crea las rutas `/categorias`, `/rutinas`, `/usuarios` y `/mensajes`.

3. **Abrir la web** en otra terminal o con Live Server (VS Code): servir la carpeta del proyecto (por ejemplo con la extensión *Live Server*) y abrir `index.html`.

> En local la página intenta primero json-server en el puerto 3000; si no responde, continúa en modo estático con `db.json` y `localStorage`, así que verás tus cambios solo en ese navegador. La demo de GitHub Pages funciona siempre en ese modo estático, sin servidor encendido.

---

## Enlaces de la Entrega (Órbita 1)

1. **Tablero de Investigación (FigJam):** [Enlace al FigJam](https://www.figma.com/board/vNkTZqsDbqTOO8d2rqQYn2/StarLift?version-id=2411695622180585569&node-id=44-223&t=AFJSUkfzpqqzLQHJ-0)
2. **Wireframes y Prototipo (Figma Design):** [Enlace al Figma](https://www.figma.com/design/s6KViUM1yLafNmhchZWnOL/StarLift---Wireframes-y-Prototipo?version-id=2411682016770904965&node-id=4-6&p=f&t=zUTwnMUUcRfObaBf-0)
3. **Prototipo Interactivo (Modo Presentación):** [Enlace al Prototipo de Figma](https://www.figma.com/proto/s6KViUM1yLafNmhchZWnOL/StarLift---Wireframes-y-Prototipo?node-id=596-307&p=f&t=9RnCBpdzOHqtZjeC-1&scaling=min-zoom&content-scaling=fixed&page-id=4%3A6)
4. **Repositorio de Código (GitHub):** [Enlace a este Repositorio](https://github.com/DylaanBH9/starlift)

## Enlaces de la Entrega (Órbita 2)

1. **Resumen de Entrega:** [ORBITA2.md](ORBITA2.md)
2. **Diseño en Figma (Versión "Entrega Órbita 2"):** [Ver Archivo en Figma](https://www.figma.com/design/s6KViUM1yLafNmhchZWnOL/StarLift---Wireframes-y-Prototipo?version-id=2419558822526903939&node-id=670-783&p=f&t=27vmHQb65HxFgBUV-0)
3. **Prototipo Interactivo Navegable:** [Probar Prototipo en Figma](https://www.figma.com/proto/s6KViUM1yLafNmhchZWnOL/StarLift---Wireframes-y-Prototipo?node-id=700-11867&p=f&t=L3qaizzUrlfAALKt-1&scaling=min-zoom&content-scaling=fixed&page-id=670%3A783&starting-point-node-id=700%3A11867&show-proto-sidebar=1)

---

## Estructura de la Documentación
- [Brief Completo del Proyecto](BRIEF.md)
- [Registro de Uso de IA](CHANGELOG.md)

---

## Planificación del Desarrollo SPA (JavaScript)

### 1. Backlog del Proyecto (ordenado por prioridad)

| Prioridad | Historia / Funcionalidad | Estado |
| :--- | :--- | :--- |
| 1 | **Estructura del proyecto, menú de navegación y datos base** (`datos.js`, `ui.js`, `main.js`) | Completado |
| 2 | **Listado dinámico de rutinas** en la comunidad cruzando categorías y creadores | Completado |
| 3 | **Vista de detalle de rutina** con ejercicios, series, repeticiones y notas técnicas fijadas | Completado |
| 4 | **Capa de persistencia (`almacen.js`) y validación (`validacion.js`)** en `localStorage` y cookies | Completado |
| 5 | **Registro, edición y listado de usuarios** en la vista `#/login` sin guardar contraseñas en claro | Completado |
| 6 | **Formulario de contacto y soporte** en la vista `#/contacto` con validación cruzada, cookie e historial | Completado |
| 7 | **Filtrado, búsqueda en tiempo real y ordenación** por tipo de entrenamiento, nivel y texto, resueltos por el servidor | Completado |
| 8 | **Formulario de creación y edición de rutinas** con validación en cliente y ejercicios dinámicos | Completado |
| 9 | **Rutinas propias y guardadas** en la vista Biblioteca (`#/biblioteca`), persistidas vía la API falsa / modo estático | Completado |
| 10 | **Modo Tracker interactivo** con cronómetro de sesión y progreso de series completadas | Completado |
| 11 | **Sistema de reseñas y valoraciones** en la ficha de cada rutina | Pendiente |

### 2. Mapa de Pantallas

| Pantalla | Ruta / vista en la SPA | Propósito | Datos que muestra |
| :--- | :--- | :--- | :--- |
| **Portada (Landing)** | `#/` en `index.html` | Presentación de la plataforma y acceso rápido | Propuesta de valor, vista previa del Tracker y rutinas destacadas |
| **Comunidad (Listado)** | `#/comunidad` en `index.html` | Explorador principal de entrenamientos públicos | Listado de rutinas con categoría, nivel, creador, ejercicios resumidos y valoraciones |
| **Detalle de Rutina** | `#/rutina/:id` en `index.html` | Ficha técnica completa de una rutina seleccionada | Título, categoría, duración, autor, lista completa de ejercicios con series/reps/descanso/notas técnicas y rutinas hermanas |
| **Crear Rutina** | `#/crear-rutina` y `#/crear-rutina/:id` en `index.html` | Constructor y edición de entrenamientos | Formulario de metadatos (nombre, descripción, categoría, nivel, duración) y bloques dinámicos de ejercicios |
| **Mi Biblioteca** | `#/biblioteca` en `index.html` | Colección personal de rutinas creadas y guardadas | Rutinas propias y guardadas de la comunidad con acceso directo al Tracker |
| **Modo Tracker** | `#/tracker/:id` en `index.html` | Ejecución guiada del entrenamiento serie a serie | Ejercicio activo, nota técnica fijada, carga opcional en memoria, cronómetro y barra de progreso |
| **Acceso y Registro** | `#/login` en `index.html` | Inicio de sesión, alta/edición de cuentas y gestión de usuarios | Selector de modo, formularios de acceso/registro, modal de condiciones y vista de **Usuarios** |
| **Soporte y Contacto** | `#/contacto` en `index.html` | Reporte de incidencias y propuestas de rutinas | Formulario de contacto con contador de caracteres, autocompletado por cookie y vista de **Mensajes enviados** |

---

## Hito 2

### Mapa de validación

| Formulario | Campo | Regla de validación | Mensaje de error |
| :--- | :--- | :--- | :--- |
| **Registro** (`login.html`) | Nombre de usuario | Obligatorio (`required`), entre `minlength` (3) y `maxlength` (20) caracteres, sin espacios (`/\s/`) | *El nombre de usuario es obligatorio.* / *Mínimo 3 caracteres.* / *Máximo 20 caracteres.* / *No puede contener espacios.* |
| **Registro** (`login.html`) | Correo electrónico | Obligatorio (`required`), expresión regular `/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/` | *El correo electrónico es obligatorio.* / *Introduce un correo válido (ej. atleta@starlift.es).* |
| **Registro** (`login.html`) | Contraseña | Obligatorio (`required`), mínimo `minlength` (8) caracteres, al menos 1 mayúscula y 1 número | *La contraseña es obligatoria.* / *Mínimo 8 caracteres.* / *Debe incluir al menos una mayúscula.* / *Debe incluir al menos un número.* |
| **Registro** (`login.html`) | Repetir contraseña | Obligatorio (`required`), debe coincidir exactamente con el campo Contraseña | *Repite la contraseña.* / *Las contraseñas no coinciden.* |
| **Registro** (`login.html`) | Fecha de nacimiento | Obligatorio (`required`), formato ISO `AAAA-MM-DD`, entre `min` (`1920-01-01`) y `max` (hoy, no futura) y edad mínima de 16 años | *La fecha de nacimiento es obligatoria.* / *La fecha no puede ser futura.* / *La fecha debe ser posterior a 1920-01-01.* / *Debes tener al menos 16 años para registrarte.* |
| **Registro** (`login.html`) | Condiciones de uso | Obligatorio (`required`, `checked === true`) | *Debes aceptar las condiciones de uso.* |
| **Contacto** (`contacto.html`) | Nombre | Obligatorio (`required`), entre `minlength` (2) y `maxlength` (60) caracteres | *El nombre es obligatorio.* / *Mínimo 2 caracteres.* / *Máximo 60 caracteres.* |
| **Contacto** (`contacto.html`) | Correo electrónico | Obligatorio (`required`), expresión regular `/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/` | *El correo electrónico es obligatorio.* / *Introduce un correo válido (ej. atleta@starlift.es).* |
| **Contacto** (`contacto.html`) | Teléfono | Opcional por defecto; pasa a obligatorio si se marca «Prefiero que me llaméis». Si se rellena o es obligatorio, regex `/^(?:\+34[\s-]?)?[6789]\d{2}(?:[\s-]?\d{3}){2}$/` | *El teléfono es obligatorio si prefieres que te llamemos.* / *Introduce un teléfono válido de 9 dígitos.* |
| **Contacto** (`contacto.html`) | Motivo | Obligatorio (`required`, opción distinta de vacío) | *Selecciona un motivo de contacto.* |
| **Contacto** (`contacto.html`) | Mensaje | Obligatorio (`required`), entre `minlength` (20) y `maxlength` (300) caracteres con contador en vivo | *Escribe un mensaje.* / *Mínimo 20 caracteres (llevas X).* / *Máximo 300 caracteres.* |

### Qué se ha hecho
- Creado el módulo `js/almacen.js` como capa única de acceso a `localStorage` (`obtenerTodos`, `obtenerPorId`, `crear`, `actualizar`, `borrar`) y gestión de cookies con caducidad (`guardarCookie`, `leerCookie`).
- Creado el módulo `js/validacion.js` con funciones puras que leen las restricciones directamente desde los atributos HTML (`required`, `min`, `max`, `minlength`, `maxlength`) y devuelven el mensaje de error o `null`.
- Integrado el formulario de registro en `login.html` con alternancia entre *Iniciar sesión* y *Registrarse*, botón para mostrar contraseñas, modal `<dialog>` de condiciones, alta y edición en el mismo formulario sin guardar contraseñas en `localStorage` y vista **Usuarios**.
- Creada la vista de soporte `contacto.html` con validación cruzada entre la casilla «Prefiero que me llaméis» y el teléfono, contador de caracteres con `<output>`, cookie `starlift_contacto` con caducidad de 30 días para autorrellenar nombre y correo, y listado de **Mensajes enviados**.
- Implementada validación sin `novalidate` nativo del navegador, activada en `blur` y en `input` (una vez tocado el campo), mensajes accesibles con `aria-invalid` y `aria-describedby`, foco automático en el primer campo erróneo al enviar, confirmación previa con `window.confirm()` y delegación de eventos para editar y borrar.

### Qué ha costado más
- Coordinar la edición de un usuario existente en `login.html` cambiando automáticamente de pestaña y rellenando sus datos sin haber guardado la contraseña en `localStorage`.
- Mantener sincronizado `aria-describedby` cuando un campo combina una pista permanente (como `#hint-reg-password`) con el mensaje dinámico de error (`#error-reg-password`).

---

## Hito 3

### Qué se ha hecho
- Montada una API REST falsa con **json-server 0.17.4** a partir de un `db.json` con las colecciones `categorias`, `rutinas`, `usuarios` y `mensajes` (script `npm run api`). `datos.js` desaparece y `localStorage` deja de usarse para datos: todo pasa por `almacen.js`.
- Reescrito `almacen.js` con `fetch` + `async/await`: `GET` (`obtenerTodos`, `obtenerPorId`), `POST` (`crear`), `PATCH` (`actualizar`) y `DELETE` (`borrar`), comprobando `response.ok` y lanzando el error yo mismo. Las funciones de cookies del hito 2 se quedan igual.
- La app espera los datos con `await` dentro de funciones `async` y captura los fallos con `try/catch`: el formulario se vacía y la vista se actualiza solo si el guardado ha ido bien. Estados visibles de «cargando», lista vacía y error de servidor (parando `npm run api` se ve el aviso en todas las vistas).
- Además del JSON, `contacto.html` carga con `fetch` el fichero de texto `ayuda.txt` y lo muestra tal cual con `response.text()`.
- En `comunidad.html` la búsqueda por texto (mientras escribes, con un pequeño retardo para no lanzar una petición por tecla), el filtro por categoría/nivel y la ordenación por valoración o guardados se combinan en una sola petición: viajan en la URL con `URLSearchParams` (`q`, `categoriaId`, `nivel`, `_sort`, `_order`) y los resuelve el servidor.
- Inicio de sesión simulado en `login.html` con **nombre de usuario y correo** (sin contraseña: nunca se guardó y en una app real se comprueba en el servidor). Se pide al servidor solo esa cuenta con `obtenerTodos('usuarios', parametros)`; si llega una lista vacía, el acceso falla con un mensaje junto al formulario. El usuario entra en `sessionStorage`, su nombre aparece en la cabecera de todas las páginas con botón de «Cerrar sesión», y los botones de editar/borrar usuarios solo aparecen con sesión iniciada.

### Cargar los datos de forma asíncrona frente a tenerlos en el código
La ventaja principal es que los datos dejan de ser de solo lectura: en el hito 1 `datos.js` era un fichero estático que solo podía cambiar yo editando el código, y en el hito 2 `localStorage` solo veía los cambios mi navegador. Ahora varias pestañas (o varias personas) comparten los mismos datos del `db.json`, y crear un mensaje o un usuario se guarda de verdad en el servidor. Además la primera carga de la página no arrastra las 10 rutinas con sus ejercicios en el HTML/JS.

El inconveniente es que el dato ya no está *ahí* al arrancar: llega cuando llega. Eso me ha obligado a cambiar `main.js` por dentro: el render ya no puede ser la última línea de un bucle sincrónico, sino que espera (`await`) dentro de funciones `async`, y cada vista necesita tres estados que antes no existían («cargando…», lista vacía y el aviso de que el servidor no responde). También hay que decidir qué pasa si falla un guardado: yo conservo lo escrito y muestro el error en vez de vaciar el formulario.

### Por qué `fetch` con `async/await` y no las alternativas
`XMLHttpRequest` exige manejar eventos (`onreadystatechange`), comprobar `readyState` a mano y anidar callbacks: para cinco operaciones (`GET`, `POST`, `PATCH`, `DELETE`…) acabarías con el mismo código repetido cinco veces en un estilo totalmente distinto al resto del módulo. Con `fetch` + `.then()` el código queda en cadena pero se rompe en cuanto necesitas combinar dos awaits condicionales: en el detalle de rutina primero espero la rutina y **después**, según su categoría, pido las hermanas; con `.then()` eso es una pirámide de funciones anónimas, y con `async/await` son dos líneas seguidas que se leen como suena:

```js
const categorias = await obtenerTodos('categorias');
rutina = await obtenerPorId('rutinas', idBuscado);

let hermanas = [];
if (rutina) {
    const filtroCategoria = new URLSearchParams({ categoriaId: rutina.categoriaId });
    hermanas = (await obtenerTodos('rutinas', filtroCategoria))
        .filter((item) => item.id !== rutina.id);
}
```

Y el `try/catch` de alrededor captura de golpe todo el bloque: con `.then()` habría que encadenar un `.catch()` por cada llamada.

### Qué protege (y qué no) el inicio de sesión simulado
Lo único que hace de verdad es preguntarle al servidor si existe una cuenta con ese usuario y ese correo, y acordarse de quién entró en `sessionStorage` para pintar su nombre en la cabecera. No protege absolutamente nada: yo compruebo la sesión en el navegador, y el navegador es del cliente. El aviso de «inicia sesión para editar o borrar» solo oculta botones, pero cualquiera puede abrir la consola (o el propio `db.json`) y lanzar un `DELETE http://localhost:3000/usuarios/1` directamente contra json-server, que se lo permite sin preguntar. Tampoco hay contraseña, así que entrar con la cuenta de otro es cuestión de acertar dos campos de texto.

En una app real haría falta que el servidor comprobara credenciales (contraseña con hash + salt), devolviera un token o cookie de sesión firmada, y **él mismo** rechazara con un 401 cualquier `POST/PUT/DELETE` que no llegara con ese token. El frontend entonces solo sería la interfaz: la decisión de quién puede qué no podría tomarse nunca en el navegador.

### Una petición real de la app: qué va en la URL y qué en el cuerpo
Al guardar un mensaje de contacto, `crear('mensajes', dato)` lanza:

- **URL:** `POST http://localhost:3000/mensajes` — el *verbo* y el *destino* van aquí, y nada más. El `id` no se envía: lo genera json-server.
- **Cuerpo:** el dato en JSON, porque `method` es `POST`, con la cabecera `Content-Type: application/json` y `JSON.stringify(dato)`:

    ```json
    { "nombre": "Dylan", "email": "dylan@ejemplo.com", "telefono": "", "prefiereLlamada": false,
      "motivo": "sugerencia", "motivoTexto": "Sugerencia de mejora", "mensaje": "…", "fechaEnvio": "2026-12-08" }
    ```

- **Respuesta:** JSON también (el registro creado, con su `id` nuevo), que se lee con `response.json()`.

Es el reparto contrario al de la búsqueda del listado: en `GET /rutinas?q=full%20body&nivel=Avanzado&_sort=valoracion&_order=desc` no hay cuerpo, los criterios viajan en la URL, porque `GET` sirve para *pedir* datos filtrados, no para *mandarlos*.

Con el fichero de texto la diferencia es solo el formato de llegada: `obtenerTexto('ayuda.txt')` hace un `GET` sin cuerpo igual que el de una colección, pero el servidor devuelve texto plano (`Content-Type: text/plain`), así que se lee con `response.text()` y se pinta tal cual en la página, conservando los saltos de línea con `white-space: pre-line`.

---

## Hito 4

### Qué hace ahora la app como SPA

La aplicación funciona ya como una **SPA con un único `index.html`**: las ocho pantallas del mapa son secciones de esa única página y se cambia de vista sin recargar. El estado (vista y ruta actuales, secuencia de navegación para descartar respuestas asíncronas obsoletas, limpieza de listeners y timers al salir de cada vista) vive en memoria mientras dura la visita; el Tracker mantiene además su progreso y su cronómetro solo en memoria.

La navegación la resuelve un **enrutador propio**, la clase `Enrutador` de `js/enrutador.js` (instanciada una sola vez en `js/main.js`): parte el *path* por `/`, valida los parámetros `:id` como enteros positivos y solo usa `URLSearchParams` si la ruta trae *query string* tras el hash. Las URLs son **hash** (`index.html#/comunidad`, `index.html#/rutina/1`…): como el fragmento nunca llega al servidor estático, **recargar la página o pegar la URL directa en la barra de direcciones abre la misma vista sin dar 404**, tanto con Live Server en local como en la demo de GitHub Pages, sin configuración de *fallback* en el servidor. Las anclas `#contenido` (salto al contenido) y `#caracteristicas` siguen siendo anclas normales, no rutas.

### Mapa ruta → vista

| Ruta | Vista | ¿Pide sesión? | Sin sesión |
| :--- | :--- | :--- | :--- |
| `#/` | Portada | No | — |
| `#/comunidad` | Comunidad / listado | No | — |
| `#/rutina/:id` (y `#/rutina` sin id) | Detalle de rutina | No | Id inválido, ausente o inexistente: «Rutina no encontrada» |
| `#/login` | Acceso y registro | No | Es el destino de la guarda (abajo) |
| `#/contacto` | Soporte y contacto | No | — |
| `#/crear-rutina` | Crear rutina | **Sí** | Redirige con *replace* a `#/login` con aviso |
| `#/crear-rutina/:id` | Editar rutina | **Sí** | Redirige con *replace* a `#/login` con aviso; además solo se puede editar si `creadorId` coincide con la sesión |
| `#/biblioteca` | Mi biblioteca | **Sí** | Redirige con *replace* a `#/login` con aviso |
| `#/tracker` (sin id) | — (eliges rutina en la biblioteca) | **Sí** | La guarda va directa a `#/login`, sin pasar por la biblioteca |
| `#/tracker/:id` | Modo Tracker | **Sí** | Redirige con *replace* a `#/login` con aviso |

**Guarda de sesión:** las rutas marcadas comprueban la sesión *antes* de pintar la vista o pedir sus datos, reutilizando `leerSesion()` de `js/almacen.js`. Si no hay sesión válida, el destino interno pedido se guarda solo en memoria (nunca en la URL), se va a `#/login` con *replace* mostrando el aviso «Inicia sesión para continuar.» junto al formulario, y al iniciar sesión se vuelve a esa ruta consumiéndola una sola vez; si no había ruta pendiente, la app se queda en `#/login` (el registro por sí solo no inicia sesión). Al cerrar sesión se limpia `sessionStorage`, la ruta pendiente y la interfaz dependiente de la sesión (cabecera y botones de gestión), y se vuelve a `#/` con *replace*. Cualquier ruta desconocida redirige a la portada.

### Datos, sesión y vistas propias

Se conserva lo de los hitos anteriores: los datos siguen viniendo de `js/almacen.js` (API falsa con json-server en local y modo estático con `db.json`/`localStorage` en la demo publicada), la búsqueda/filtros/ordenación del listado se resuelven en el servidor, los formularios validan con `js/validacion.js` como en el Hito 2 y todo se pinta con `textContent`/nodos (la ayuda de `ayuda.txt` incluida), sin `innerHTML`.

La sesión sigue siendo la **simulada** del Hito 3 —sin contraseña real y guardada en `sessionStorage` solo con `id`, `usuario` y `email`; `leerSesion()` valida esa forma y devuelve `null` ante datos rotos o incompletos—. Como ya se explica en la sección del Hito 3, la guarda es control de flujo en el cliente, no seguridad real: la API falsa no autentica, y ningún control de la SPA debe venderse como protección verificada en servidor.

Las vistas propias funcionan ya dentro de la SPA:

- **Crear/editar rutina:** ejercicios dinámicos (añadir/quitar filas desde una plantilla) con validación de textos y números. Al crear, el `creadorId` se asigna en código desde la sesión (nunca desde el formulario) junto al `creador` `@usuario`; las rutinas antiguas sin ese campo se siguen mostrando pero no son editables. Al guardar (crear o actualizar) se redirige al detalle de la rutina. El formulario no incluye botón de borrador: se retiró por no tener persistencia asignada en este hito.
- **Biblioteca:** «Mis rutinas creadas» filtra por `creadorId` igual al usuario de la sesión, y «Rutinas guardadas» usa la colección plana `guardados` de `db.json` con registros `{id, usuarioId, rutinaId}` sin pares repetidos; el `usuarioId` sale siempre de `leerSesion().id` en código. Quitar una guardada solo borra ese registro (la rutina original queda intacta), y una rutina guardada que ya no exista se muestra como «Rutina no disponible» pudiendo quitarse su registro.
- **Tracker:** serie a serie con cronómetro y progreso en memoria; la carga es un dato opcional que solo vive en el input durante la visita (se valida entre 0 y 500 kg y no se guarda en ningún sitio: no se ha añadido ningún campo `carga` a las rutinas de `db.json`). Al salir de la ruta o cerrar sesión se detiene el temporizador y se descarta el estado.

### Componentes y URLs antiguas

`componentes.html` se mantiene **aparte, como catálogo de componentes fuera del mapa de pantallas** (el muestrario de la Órbita 3): no es una vista de la SPA, conserva su contenido y sus botones de muestra no son funcionalidad de la app; sus enlaces de vuelta enlazan ya a `index.html#/<ruta>`.

Las siete páginas `.html` antiguas de la etapa multipágina (`comunidad.html`, `detalle-rutina.html`, `crear-rutina.html`, `biblioteca.html`, `tracker.html`, `login.html` y `contacto.html`) se han **borrado sin stubs de redirección**: esas URLs devuelven 404 a propósito, porque el objetivo del hito es que solo exista `index.html` como entrada de la app. En la raíz quedan únicamente `index.html` (la app) y `componentes.html` (el catálogo).

La forma de poner el proyecto en marcha no cambia (ver «Cómo poner en marcha el proyecto» arriba): `npm run api` para la API falsa y servir la carpeta para abrir la app por su único punto de entrada, `index.html`.