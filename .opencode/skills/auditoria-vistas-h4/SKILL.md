---
name: Auditoría de vistas del Hito 4
description: Procedimiento para recorrer el mapa de pantallas completo de la SPA (listado, detalle, formularios del Hito 2, búsqueda y sesión del Hito 3 y vistas propias), detectar vistas a medias, enlaces rotos o botones sin acción y dejar ESLint a cero. Úsala al auditar cada bloque migrado y antes de la entrega.
---

# Auditoría de vistas del Hito 4

Recorrido completo del mapa de pantallas ya dentro de la SPA. No auditas
impresiones: cada fila se marca con evidencia (`archivo:línea`, comando o
prueba manual observada) y lo no comprobable se dice.

## 1. Inventario: qué debe existir

Contrasta la tabla ruta → vista aprobada con el `index.html` único. Vistas
del mapa actual (`README.md`), más el destino decidido para el muestrario:

| Vista | Ruta (según tabla aprobada) | Origen multipágina |
|---|---|---|
| Portada | la de la tabla | `index.html` |
| Comunidad / listado | la de la tabla | `comunidad.html` |
| Detalle de rutina | la de la tabla, con id | `detalle-rutina.html` |
| Crear rutina | la de la tabla | `crear-rutina.html` |
| Mi biblioteca | la de la tabla | `biblioteca.html` |
| Modo tracker | la de la tabla | `tracker.html` |
| Acceso / registro | la de la tabla | `login.html` |
| Soporte y contacto | la de la tabla | `contacto.html` |
| Muestrario Órbita 3 | separada o vista, según plan | `componentes.html` |

Ojo con el estado real de partida: hoy `js/main.js` solo conecta listado,
detalle, acceso/registro y contacto. Crear-rutina, biblioteca y tracker
figuran *Pendiente* en el backlog del README y parten de marcado sin lógica:
una vista así, tal cual, es «a medias» hasta que su bloque le dé
comportamiento o el plan aprobado diga qué alcance tiene. No lo des por
bueno porque el HTML «se vea».

## 2. Recorrido por vista

Para cada vista marca sí/no y evidencia:

- **Visible y alcanzable:** tiene ruta en la tabla y se llega a ella desde la
  navegación o desde un enlace de otra vista (no solo tecleando la URL).
- **Datos:** pinta datos reales vía `js/almacen.js` (o el estado vacío /
  cargando / error de API que ya existía). Nada de contenido inventado en el
  HTML que contradiga `db.json`.
- **Formularios (Hito 2):** validación con `js/validacion.js` en `blur` e
  `input` tras tocar el campo, foco en el primer error, guardado solo si es
  válido, y lo escrito se conserva si el guardado falla. Sin contraseñas en
  claro en registro, como ya estaba.
- **Búsqueda (Hito 3):** texto, categoría, nivel y ordenación siguen
  resolviéndose en servidor y combinados; el debounce sigue activo.
- **Sesión (Hito 3):** cabecera muestra el usuario si hay sesión, cerrar
  sesión funciona y las rutas protegidas redirigen al login.
- **Salida:** toda vista tiene forma de volver/navegar a otra (menú o
  enlaces), y la navegación activa refleja dónde estás.

## 3. Enlaces muertos y botones sin acción

- Busca patrones en el `index.html` único y en `js/`:
  `href=""`, `href="#"`, destinos `*.html` antiguos, y entradas de navegación
  sin ruta. Punto de partida conocido: las entradas con `href: ''` de
  `enlacesNavegacion` en `js/main.js`. Cada hallazgo: archivo, línea y la
  ruta real que debería sustituirlo (o «retirar el enlace»).
- Lista todos los botones/enlaces de acción visibles y el handler que los
  ejecuta. Sin handler identificable = hallazgo bloqueante.
- Las anclas `#contenido` / `#caracteristicas` no cuentan como rutas de
  vista: si el mecanismo de rutas usa hash, verifica que no han quedado
  secuestradas por el enrutador.

## 4. URL y estado (lo que la SPA promete)

En cada ruta de la tabla: navegar sin recarga, recargar, pegar la URL en
pestaña nueva y atrás/adelante. La vista abierta debe ser siempre la de la
URL, y una ruta protegida sin sesión debe acabar en el login.

## 5. ESLint a cero

```bash
npm run lint
```

Cero errores y cero warnings sobre `js/` (incluido el fichero del
enrutador). Si falla, la auditoría no cierra: se reporta la salida literal y
el arreglo va en un bloque nuevo aprobado.

## Informe

Una tabla por vista (ruta, estado, evidencia, pendiente) más dos listas:
enlaces/botones muertos y bloqueos para `@verifier`. Cierra con el veredicto
del bloque auditado: APTO solo sin vistas a medias, sin muertos y con el
lint a cero.
