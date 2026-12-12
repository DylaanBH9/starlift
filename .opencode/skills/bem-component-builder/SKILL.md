---
name: bem-component-builder
description: Crea parciales de componente en scss/components/_<componente>.scss con BEM estricto de una sola clase, variantes y estados (hover, focus-visible, disabled, error) dirigidos solo por tokens de componente, soporte de @container y muestrario dual claro/oscuro en componentes.html. Úsala al añadir o modificar un componente.
---

# Constructor de componentes BEM

Un componente de StarLift es un bloque BEM autocontenido: se puede montar en cualquier pantalla con sus objetos de layout, sin CSS nuevo y sin depender del DOM que lo rodea.

## Antes de escribir

- [ ] Identifica el componente y su nombre exacto en Figma (`Boton`, `Entrada`, `Estado`, `Nota tecnica`…).
- [ ] Comprueba si ya existe un parcial en `scss/components/`.
- [ ] Revisa qué tokens semánticos usa y si faltan tokens de componente.
- [ ] Lee `AGENTS.md` §3.6 y la skill `figma-tokens-itcss`.

## Checklist de creación

### Archivo y registro

- [ ] Un parcial por componente: `scss/components/_<componente>.scss` (kebab-case).
- [ ] Registrado en `scss/components/_index.scss` (solo `@forward`/`@use`).
- [ ] Sin reglas de otros componentes dentro del parcial.

### Selectores

- [ ] Solo BEM: `.bloque`, `.bloque__elemento`, `.bloque--modificador`.
- [ ] El bloque conserva el idioma y el nombre del componente de Figma (`Boton` → `.boton` + `--boton-*`; `Button` → `.button` + `--button-*`). No se mezclan idiomas dentro del mismo componente. Los ejemplos de esta skill usan `button` como ilustración.
- [ ] **Una sola clase por selector**. Se permite una pseudo-clase de estado (`:hover`, `:focus-visible`, `:disabled`, `:checked`, `:open`) o el modificador.
- [ ] Prohibido: `#id`, `.bloque .hijo`, `.bloque.otro`, `div.bloque`, `.bloque > span`, `[class*="…"]`.
- [ ] El estado `error` se estiliza con `.input--error` / `.field--error`; `aria-invalid="true"` se usa en HTML para accesibilidad, no como selector.
- [ ] Sin anidamiento dependiente del DOM. En Sass, como máximo `&:hover`, `&:focus-visible`, `&:disabled`, `&--modificador`, `&__elemento` colgando del bloque.

### Tokens de componente

- [ ] El bloque define sus tokens al principio: `--button-bg`, `--button-fg`, `--button-border`, `--button-padding-inline`…
- [ ] Las propiedades usan **solo** `var(--button-…)` para color, espacio, radio, borde, sombra y tipografía.
- [ ] Las variantes y estados **solo reasignan** tokens de componente; no introducen valores nuevos.
- [ ] Los tokens de componente apuntan a semánticos (`--color-primary`), nunca a primitivos ni a literales.

```scss
.button {
  --button-bg: var(--color-primary);
  --button-fg: var(--color-on-primary);
  --button-border: var(--color-primary);
  --button-bg-hover: var(--color-primary-hover);
  --button-bg-disabled: var(--color-surface-subtle);
  --button-fg-disabled: var(--color-on-surface-variant);
  --button-radius: var(--radius-md);
  --button-padding-block: var(--space-2);
  --button-padding-inline: var(--space-4);
  --button-min-size: 2.75rem;

  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  min-block-size: var(--button-min-size);
  min-inline-size: var(--button-min-size);
  padding: var(--button-padding-block) var(--button-padding-inline);
  border: var(--border-width-1) solid var(--button-border);
  border-radius: var(--button-radius);
  background-color: var(--button-bg);
  color: var(--button-fg);
  font: var(--font-label);
  transition: background-color var(--duration-fast) ease;
}

.button:hover { --button-bg: var(--button-bg-hover); }

.button:focus-visible {
  outline: var(--focus-width) solid var(--color-focus);
  outline-offset: var(--focus-offset);
}

.button:disabled {
  --button-bg: var(--button-bg-disabled);
  --button-fg: var(--button-fg-disabled);
  cursor: not-allowed;
}

.button--secondary {
  --button-bg: var(--color-surface);
  --button-fg: var(--color-primary);
  --button-border: var(--color-border);
}
```

### Estados y variantes

- [ ] `default`, `hover`, `focus-visible`, `disabled` y `error` (si aplica), según Figma.
- [ ] Foco visible con `outline` (nunca `outline: none` sin sustituto).
- [ ] Objetivo táctil ≥ 44 × 44 px (`2.75rem`).
- [ ] `disabled` con `cursor: not-allowed` y sin depender solo de opacidad.
- [ ] Transiciones cortas y con `prefers-reduced-motion` cubierto en `utilities/`.

### `@container`

- [ ] El componente se adapta al ancho de su contenedor, no solo al viewport.
- [ ] El contenedor se declara en un objeto/wrapper: `.grid { container: card-grid / inline-size; }`.
- [ ] La consulta usa una clase BEM dentro: `@container card-grid (min-width: 30rem) { .card { … } }`.
- [ ] Prueba el mismo componente en un sidebar estrecho y en un main ancho.

```scss
// objects/_grid.scss
.grid { container: card-grid / inline-size; }

// components/_card.scss
.card { --card-direction: column; }
@container card-grid (min-width: 30rem) {
  .card { --card-direction: row; }
}
```

### HTML del componente

- [ ] Semántica nativa: `button` para acciones, `a` para navegación, `label` + `input` para campos, `dialog` para modales.
- [ ] Sin `div`/`span` interactivos; sin `onclick`.
- [ ] Atributos ARIA solo cuando el HTML nativo no basta.
- [ ] Clases BEM exactas, sin hooks de estilo para JS (usa `data-*` solo como hook, nunca como selector de estilo).
- [ ] Texto comprensible fuera de contexto (evita «Click aquí»).

```html
<button class="button button--secondary" type="button">
  <span class="button__label">Guardar rutina</span>
</button>
```

### Muestrario en `componentes.html`

- [ ] Todas las variantes y estados del componente, uno al lado del otro.
- [ ] **Claro y oscuro**: superficies que fuerzan ambos modos (`.demo--light` / `.demo--dark` con `color-scheme`), no depender del sistema.
- [ ] Cada muestra con su etiqueta visible (nombre de variante/estado).
- [ ] HTML semántico también en el muestrario.
- [ ] Sin CSS inline ni estilos de demostración fuera de `css/main.css`.

## Verificación

```bash
# Selectores sospechosos (id, compuestos, descendientes)
rg -n "#[a-zA-Z]|\\.[a-z-]+\\s+\\.[a-z-]+|\\.[a-z-]+\\.[a-z-]+" scss/components/

# Literales dentro de componentes
rg -n "#[0-9a-fA-F]{3,8}|[0-9]+px|[0-9.]+rem" scss/components/

# Estados sin token
rg -n ":hover|:focus-visible|:disabled" scss/components/
```

## Antipatrones

- `.card .title { … }` (depende del DOM).
- `#form-contacto { … }` (id).
- `.button.primary { … }` (dos clases).
- `.button:hover { background: #1d64f2; }` (literal en estado).
- Estilos de layout dentro del componente (usa objetos).
- Un componente que solo funciona dentro de una pantalla concreta.
- Estados que solo cambian el color.
