---
name: figma-tokens-itcss
description: Mapea 1:1 las variables de Figma a custom properties de StarLift (primitivos → semánticos con light-dark() → tokens de componente), tipografía en rem con clamp() y line-height sin unidad, contraste en claro/oscuro y superficies oscuras sin negro puro. Úsala al tocar scss/settings, tokens o modo oscuro.
---

# Figma → ITCSS: tokens de StarLift

Esta skill convierte las variables de Figma («Entrega Órbita 2») en el sistema de tokens de la Órbita 3 sin inventar nombres ni valores.

## Regla de oro

Cada token CSS debe llamarse **exactamente igual** que la sintaxis de código de su variable en Figma. Convención del proyecto:

```text
Figma: color/primary   →  código: var(--color-primary)  →  CSS: --color-primary
Figma: space/4         →  código: var(--space-4)        →  CSS: --space-4
Figma: radius/md       →  código: var(--radius-md)      →  CSS: --radius-md
Figma: elevation/2     →  código: var(--elevation-2)    →  CSS: --elevation-2
Figma: font/body       →  código: var(--font-body)      →  CSS: --font-body
```

- Minúsculas, kebab-case, sin espacios.
- Si Figma usa otro separador, se traduce solo el separador (`/` → `-`, `_` → `-`), nunca el nombre.
- Si un nombre cambia en Figma, se actualiza en todo el proyecto y se documenta en `ORBITA3.md`.

## Checklist accionable

### 1. Inventario desde Figma

- [ ] Exporta o lee las colecciones de variables: **primitivos** y **semánticos**, con sus modos claro/oscuro y su *code syntax*.
- [ ] Anota también los estilos de texto, efecto y retícula vinculados.
- [ ] Compara con `scss/settings/_tokens.scss` y `_custom-properties.scss`: qué existe, qué falta y qué sobra.
- [ ] Si falta un token, márcalo como propuesta (`--color-…`) y documéntalo; **no lo inventes en silencio**.

### 2. Tres niveles, sin saltos

- [ ] **Primitivos**: valor literal solo en `scss/settings/_tokens.scss` (mapa Sass) y en `:root` de `_custom-properties.scss`. Ej.: `--blue-600: #1d64f2;`.
- [ ] **Semánticos**: alias de primitivos, nunca literales. Ej.: `--color-primary: light-dark(var(--blue-600), var(--blue-200));`.
- [ ] **Tokens de componente**: se definen en el bloque BEM y apuntan a semánticos. Ej.: `--button-bg: var(--color-primary);`.
- [ ] Ningún parcial fuera de `settings/` contiene un literal de color, espacio, radio, sombra o tamaño.

### 3. `light-dark()` y modo oscuro

- [ ] `:root { color-scheme: light dark; }`.
- [ ] Cada pareja de modos se declara una sola vez: `light-dark(<claro>, <oscuro>)`.
- [ ] Las llamadas a `light-dark()` viven en `settings/` (semánticos o tokens de componente), no repartidas por componentes.
- [ ] Sin negro puro: ni `#000`, ni `black`, ni `rgb(0 0 0)`.
- [ ] Superficies oscuras progresivamente más claras al elevar: base < sutil < elevada (p. ej. `gray-900` → `gray-800` → `gray-700`).
- [ ] Comprueba el modo oscuro forzando `color-scheme: dark` en el navegador, no solo confiando en el sistema.

### 4. Tipografía

- [ ] `font-size` siempre en `rem` (nunca `px`).
- [ ] `line-height` **sin unidad** (`1.5`, no `24px` ni `1.5rem`).
- [ ] Títulos grandes con `clamp()` fluido en `rem`: `clamp(2rem, 1.5rem + 1.5vw, 3rem)`.
- [ ] Pesos usados, y solo esos: si el diseño usa 400/600/700/800, no cargues 100–900.
- [ ] `font-display: swap` y familia con fallback (`system-ui`, `sans-serif`).
- [ ] `max-inline-size: 65ch` en prosa para no pasar de ~75 caracteres por línea.

### 5. Contraste

- [ ] Texto normal ≥ 4.5:1; texto grande (≥ 24 px o 18.66 px bold) y componentes/estados ≥ 3:1.
- [ ] Comprueba **cada pareja** que se usa de verdad: `on-surface`/`surface`, `on-primary`/`primary`, `error`/`surface`, `on-surface-variant`/`surface-subtle`, etc.
- [ ] En claro y en oscuro. Anota los ratios en `ORBITA3.md`.
- [ ] Un estado nunca se comunica solo por color (añade texto, icono o forma).
- [ ] El foco visible no depende solo del color: `outline` + `outline-offset`.

### 6. Espaciado, radios y elevación

- [ ] Espaciados de la escala de Figma (`space/1`…`space/12`).
- [ ] Radios (`radius/sm`, `md`, `lg`, `full`).
- [ ] Elevación (`elevation/1`…`3`) con sombras suaves; en oscuro, si la sombra no se ve, refuerza con borde/superficie, no con negro puro.

## Patrón de referencia

```scss
// settings/_tokens.scss  (solo datos, sin selectores)
$primitives: (
  "blue-600": #1d64f2,
  "blue-200": #bfdbfe,
  "gray-50": #f8fafc,
  "gray-900": #0f172a,
  "white": #ffffff
);

$semantic: (
  "primary":    ("blue-600", "blue-200"),
  "on-primary": ("white",    "gray-900"),
  "surface":    ("gray-50",  "gray-900"),
  "on-surface": ("gray-900", "white")
);

// settings/_custom-properties.scss
:root {
  color-scheme: light dark;

  @each $name, $value in $primitives {
    --#{$name}: #{$value};
  }

  @each $name, $pair in $semantic {
    --color-#{$name}: light-dark(var(--#{nth($pair, 1)}), var(--#{nth($pair, 2)}));
  }
}

// components/_button.scss
.button {
  --button-bg: var(--color-primary);
  --button-fg: var(--color-on-primary);
  --button-bg-hover: var(--color-primary-hover);

  background-color: var(--button-bg);
  color: var(--button-fg);
}

.button:hover { --button-bg: var(--button-bg-hover); }
```

## Verificación rápida

```bash
# Literales de color fuera de settings
rg -n "#[0-9a-fA-F]{3,8}|rgb\(|hsl\(" scss --glob '!settings/**'

# px en tipografía
rg -n "font-size:\s*[0-9.]+px|line-height:\s*[0-9.]+(px|rem)" scss

# !important
rg -n "!important" scss css

# light-dark fuera de settings
rg -n "light-dark\(" scss --glob '!settings/**'

# negro puro
rg -n "#000\b|:\s*black\b|rgb\(0 0 0" scss
```

## Antipatrones que debes rechazar

- `--color-primary: #2563eb;` en un componente (literal fuera de settings).
- `light-dark()` repetido en cada parcial en vez de en los tokens.
- `font-size: 16px` o `line-height: 24px`.
- `#000` como fondo oscuro.
- Un token llamado distinto que en Figma («porque queda más bonito»).
- Cargar toda la familia Inter con todos los pesos.
- Estado `hover` que inventa un color en vez de reasignar `--button-bg-hover`.
