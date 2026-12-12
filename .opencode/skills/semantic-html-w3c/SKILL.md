---
name: semantic-html-w3c
description: "Escribe y audita HTML5 semántico de StarLift (pantallas estáticas y plantillas que renderizará JavaScript en DWEC): landmarks, encabezados sin saltos, elementos nativos accesibles, lectura lógica sin CSS y preparación para 0 errores/0 avisos en W3C Validator. Úsala al crear o revisar cualquier HTML."
---

# HTML semántico y validación W3C

El HTML de StarLift debe tener sentido por sí solo: sin CSS, sin JavaScript y con lector de pantalla. La validación W3C es una consecuencia de escribirlo bien, no un parche final.

## Esqueleto de página

```html
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Tracker · StarLift</title>
  <meta name="description" content="Ejecuta tu entrenamiento serie a serie con el cue técnico fijado.">
  <link rel="stylesheet" href="css/main.css">
</head>
<body>
  <a class="skip-link" href="#contenido">Saltar al contenido</a>

  <header class="header">
    <a class="header__logo" href="index.html">StarLift</a>
    <nav class="main-nav" aria-label="Principal">
      <ul class="main-nav__list">
        <li><a class="main-nav__link" href="comunidad.html">Comunidad</a></li>
        <li><a class="main-nav__link" href="biblioteca.html">Biblioteca</a></li>
      </ul>
    </nav>
  </header>

  <main id="contenido">
    <h1>Modo tracker</h1>
    <!-- secciones con h2, h3… -->
  </main>

  <footer class="footer">
    <p>StarLift · <a href="contacto.html">Soporte</a></p>
  </footer>
</body>
</html>
```

## Checklist accionable

### Documento y metadatos

- [ ] `<!doctype html>` en la primera línea.
- [ ] `lang="es"` (o el idioma real del contenido).
- [ ] `meta charset="utf-8"` y `meta name="viewport" content="width=device-width, initial-scale=1"`.
- [ ] `<title>` único y descriptivo (`Pantalla · StarLift`).
- [ ] `meta name="description"` específica.
- [ ] Sin atributos obsoletos (`align`, `bgcolor`, `cellpadding`…).

### Landmarks y estructura

- [ ] `header`, `nav`, `main`, `footer` cuando correspondan; `section`, `article`, `aside` solo con contenido que lo justifique.
- [ ] **Un solo `main`** por página y visible.
- [ ] Cada `nav` con nombre accesible si hay más de uno (`aria-label="Principal"`, `aria-label="Pie"`).
- [ ] Cada `section` con nombre accesible (encabezado o `aria-labelledby`).
- [ ] Enlace «Saltar al contenido» como primer elemento enfocable.
- [ ] `aside` para contenido tangencial; `article` para piezas autónomas (tarjeta de rutina, reseña).

### Encabezados

- [ ] Un solo `h1` por página, con el tema principal.
- [ ] Sin saltos: `h1` → `h2` → `h3` → `h4`. No `h1` → `h3`.
- [ ] El nivel se elige por estructura, **nunca por tamaño** (el tamaño lo da el token).
- [ ] El texto del encabezado describe la sección.

### Elementos nativos

| Necesidad | Elemento correcto | Antipatrón |
| :--- | :--- | :--- |
| Acción en la misma página | `button type="button"` | `div onclick`, `a href="#"` |
| Navegación | `a href="…"` | `button` que cambia de URL |
| Envío de formulario | `button type="submit"` | `a` con JS |
| Modal | `dialog` + botón de cierre | `div role="dialog"` |
| Desplegable | `details`/`summary` | `div` + JS |
| Progreso | `progress` | `div` con anchos |
| Tiempo | `time datetime="…"` | `span` |
| Resultado calculado | `output` | `span` |
| Lista | `ul`/`ol` + `li` (o `role="list"`) | `div` por cada ítem |

- [ ] Prohibido `div`/`span` interactivos, `onclick` inline, `href="#"` y `javascript:`.
- [ ] `button` dentro de `form` con el `type` correcto.
- [ ] Si un control no es nativo (raro), debe tener `role`, `tabindex="0"` y manejo de teclado; mejor no hacerlo.

### Formularios

- [ ] Cada campo con `label` asociado (`for`/`id`) o envuelto por el `label`.
- [ ] `fieldset` + `legend` para grupos (radios, checkboxes).
- [ ] `input` con su `type` (`email`, `password`, `number`, `date`, `search`…), `name`, `autocomplete` correcto.
- [ ] Ayuda con `aria-describedby`; error con `aria-invalid="true"` y mensaje en región `role="alert"` o `aria-live="polite"`.
- [ ] `required` solo cuando de verdad lo sea; no confiar solo en el color.
- [ ] Botón de envío con texto claro; `output` para contadores.

### Imágenes, iconos y multimedia

- [ ] `img` con `alt` descriptivo; decorativas con `alt=""`.
- [ ] Iconos decorativos `aria-hidden="true"`; si comunican, texto alternativo.
- [ ] Sin autoplay; sin vídeo en la Órbita 3 (restricción de peso).
- [ ] SVGs inline con `focusable="false"` y `aria-hidden="true"` si son decorativos.

### Listas, tablas y citas

- [ ] Listas reales con `ul`/`ol`/`li`.
- [ ] Tablas de datos con `caption`, `thead`, `th scope="col"`/`row`.
- [ ] `blockquote` + `cite` cuando se cite una fuente.

### HTML generado por JS (DWEC)

- [ ] La plantilla (`<template>`) produce exactamente la misma semántica que el HTML estático.
- [ ] Nada de `innerHTML` con cadenas sin escapar; usa `template` o creación de nodos.
- [ ] Los estados dinámicos actualizan atributos (`aria-invalid`, `aria-expanded`, `hidden`), no clases de estilo sueltas.
- [ ] Valida el **DOM renderizado** (la página en el navegador), no solo el archivo fuente.
- [ ] Sin `id` duplicados al repetir componentes.

### Validación W3C

- [ ] 0 errores y 0 avisos en https://validator.w3.org/nu/ (marcar «Show warnings»).
- [ ] Sin errores de anidamiento (`p` dentro de `p`, `div` dentro de `ul`, `button` dentro de `a`…).
- [ ] Sin `id` duplicados.
- [ ] Sin atributos ARIA incorrectos o innecesarios.
- [ ] Validar también `componentes.html` y las vistas generadas por JS.

## Errores W3C frecuentes y cómo evitarlos

| Error/aviso | Causa | Solución |
| :--- | :--- | :--- |
| «Element `div` not allowed as child of `ul`» | Items falsos | Usa `li`. |
| «Duplicate ID» | Componente repetido con el mismo `id` | `id` solo si es único; usa clases para estilo. |
| «The `button` element must not appear as a descendant of an `a`» | Acción dentro de enlace | Un solo elemento interactivo. |
| «Section lacks heading» | `section` sin nombre | Añade encabezado o usa `div`. |
| «Bad value … for attribute `aria-…`» | ARIA inventado | Consulta el patrón ARIA o usa HTML nativo. |
| «Trailing slash on void elements» | `/>` en HTML5 | Escribe `<img …>` sin `/`. |

## Verificación rápida

```bash
# Interactivos no nativos
rg -n "onclick=|<div[^>]*role=\"button\"|href=\"#\"|javascript:" *.html

# Saltos de encabezado (revisión manual de la secuencia)
rg -n "<h[1-6]" *.html

# CSS inline prohibido
rg -n "style=|<style" *.html

# IDs duplicados (script rápido)
rg -o 'id="[^"]+"' *.html | sort | uniq -d
```

## Antipatrones

- `<div class="button">Enviar</div>`.
- `<h3>` para que el título se vea más pequeño.
- `section` sin encabezado.
- `label` sin `for` y sin envolver al input.
- `img` sin `alt`.
- Un `main` dentro de otro `main`.
- Validar solo el HTML fuente cuando la vista se renderiza por JS.
