# Decisiones del Hito 4

## Paso revisado con el agente (`opencode`): diseño de rutas y clase `Enrutador`

### Qué le pedí

Antes de tocar archivos ni borrar las páginas del Hito 1, le pedí al agente un plan completo para pasar la app a SPA dentro de un único `index.html`: tabla `ruta -> vista` indicando qué rutas requieren sesión, estrategia de URL para que recargar o pegar la dirección siga cargando la misma vista, diseño de una clase propia en JavaScript para el enrutador y reparto del trabajo en bloques pequeños para poder hacer commits en varios días.

### Qué cambié yo y por qué

1. **Extracción de `:id` sin `URLSearchParams`:** en la propuesta inicial el agente planteó usar `URLSearchParams` para resolver la ruta y el parámetro `:id`. Lo corregí antes de implementar porque `URLSearchParams` está pensado para cadenas de consulta (`?clave=valor`) y no para segmentos de ruta como `#/rutina/42`. En `#resolver(hash)` se parte la ruta por `/` y se valida `:id` como entero positivo (`!/^\d+$/.test(valor) || Number(valor) === 0`), dejando `URLSearchParams` solo para la parte posterior a `?` si una ruta trae consulta.
2. **Rutas con hash (`#/…`) frente a History API:** elegí rutas con hash porque la app se sirve en estático (tanto en local como en GitHub Pages) sin fallback de servidor a `index.html`. Con rutas de tipo `/comunidad`, recargar o pegar la URL en una pestaña nueva devolvería un 404; con `#/…` el fragmento no sale hacia el servidor y siempre carga `index.html`. En `#procesar()` solo se tratan como rutas los hashes que empiezan por `#/`, dejando `#contenido` y `#caracteristicas` como anclas internas.
3. **Skip-link `#contenido` sin pisar la ruta activa:** al probar la navegación desde `#/comunidad`, usar el enlace de salto `#contenido` cambiaba el hash y hacía que al recargar se abriera la portada. Se guardó la ruta activa en `#rutaActual` para restaurar el fragmento de la vista con `replaceState` sin perder el desplazamiento al contenido principal.
4. **Guarda directa en `#/tracker` sin `:id`:** en el plan inicial `#/tracker` redirigía primero a `#/biblioteca` y allí saltaba la comprobación de sesión hacia `#/login`. Lo cambié para que la guarda actúe antes que `entrada.redirigeA`, guardando `entrada.redirigeA ?? ruta` en `#rutaPendiente` y yendo con un único `replace` a `#/login` cuando no hay sesión activa.
5. **Endurecimiento de sesión, edición y biblioteca:** ajusté el guardado de sesión para conservar solo `id`, `usuario` y `email` (validando su forma dentro de `try/catch` al leer y limpiando sesión y ruta pendiente al salir), la revalidación de `creadorId` al editar una rutina para evitar cambios si la sesión cambia a mitad del formulario, y la re-lectura antes de guardar en biblioteca para no duplicar pares usuario-rutina. En el tracker dejé la carga opcional y el progreso únicamente en memoria para no alterar el esquema de `db.json`.
6. **Páginas antiguas y catálogo de componentes:** eliminé las 7 páginas `.html` migradas sin dejar archivos puente de redirección para respetar el único `index.html` (asumiendo el 404 en esas rutas antiguas) y mantuve `componentes.html` aparte como muestrario de componentes fuera del mapa de pantallas, actualizando sus enlaces a `index.html#/…`.

## Características de orientación a objetos de JavaScript reconocidas en `Enrutador`

Al revisar `js/enrutador.js` he identificado estas piezas reales de orientación a objetos en JavaScript (sin herencia ni jerarquías de subclases, porque no hacían falta para un único enrutador):

- **Clase (`export class Enrutador`) e instancia única:** agrupa en un mismo objeto la tabla de rutas, el estado de navegación y los métodos que coordinan el cambio de vista, instanciándose una sola vez desde `js/main.js`.
- **Constructor (`constructor(rutas, alMostrar)`) sin efectos de pintado:** guarda las rutas y el callback de notificación en campos privados, pero no toca el DOM ni renderiza la vista inicial hasta que se llama a `iniciar()`.
- **Encapsulación con campos y métodos privados (`#`):** el estado interno (`#rutas`, `#alMostrar`, `#vistaActiva`, `#rutaActual`, `#secuencia`, `#limpiarVistaActiva`, `#rutaPendiente` y `#avisoSesion`) y los pasos internos (`#procesar`, `#resolver`, `#mostrar` y `#haySesion`) quedan ocultos con `#`, dejando expuesta solo la interfaz pública (`iniciar`, `navegar` y `tomarRutaPendiente`).
- **Vinculación léxica de `this` en eventos:** al suscribirse a `hashchange` con `() => this.#procesar()`, la función flecha conserva la referencia a la instancia para seguir accediendo a sus campos y métodos privados.
- **Control de estado por instancia frente a respuestas asíncronas:** cada llamada a `#mostrar` incrementa `#secuencia` y captura su valor en un cierre (`contexto.esVigente = () => secuencia === this.#secuencia`); si al resolverse un `await` ya no coincide, la vista descarta la respuesta vieja.
- **Composición y delegación mediante funciones inyectadas:** en lugar de heredar de una clase base por pantalla, cada entrada de ruta aporta su función `iniciar(contexto)`, que devuelve opcionalmente una función de limpieza almacenada en `#limpiarVistaActiva` para ejecutarse al salir.