---
name: orbita3-audit-docs
description: Actualiza CHANGELOG.md con el registro trazable de cada uso de IA y redacta/verifica ORBITA3.md con la plantilla de entrega (enlaces a GitHub Pages, componentes.html y Figma «Entrega Órbita 2», decisiones de Sass, tokens, componentes, breakpoints por persona, @container, modo oscuro, IA y pendientes), más un guion breve para la auditoría oral. Úsala al cerrar un turno o la entrega.
---

# Documentación y auditoría de la Órbita 3

La entrega no existe hasta que está documentada: `ORBITA3.md` cuenta las decisiones y `CHANGELOG.md` demuestra qué hizo la IA y qué revisó una persona.

## A. `CHANGELOG.md` — registro obligatorio de IA

### Reglas

- [ ] Cada uso de IA se registra en el mismo turno, sin agrupar varios prompts en una entrada vaga.
- [ ] Continúa la numeración existente (la última iteración es la 9; la Órbita 3 empieza en la **Iteración 10**).
- [ ] No reescribas entradas antiguas.
- [ ] Sé honesto: si la IA se equivocó y se corrigió, dilo.
- [ ] Los archivos citados deben coincidir con los que realmente cambiaron (`git status` / `git diff --name-only`).

### Formato

```md
## ÓRBITA 3 (Maquetación HTML5 + Sass)

### Herramientas utilizadas
- **Modelo:** <modelo y versión>
- **Ámbito de aplicación:** <maquetación, tokens, revisión…>

### Registro de prompts e iteraciones (Órbita 3)

#### Iteración 10: <título corto>
- **Qué se pidió:** <prompt resumido, con la intención real>
- **Qué devolvió la IA:** <qué generó>
- **Qué se conservó:** <qué se aceptó tal cual>
- **Qué se corrigió:** <qué se cambió y por qué>
- **Archivos afectados:** `AGENTS.md`, `scss/…`, `componentes.html`, `ORBITA3.md`
```

## B. `ORBITA3.md` — plantilla de la entrega

Copia esta estructura y rellena cada apartado; no borres secciones.

```md
# Órbita 3: Maquetar para dar forma

## 1. Enlaces de la entrega
| Qué | Enlace |
| :--- | :--- |
| Demo en GitHub Pages | https://dylaanbh9.github.io/starlift/ |
| Muestrario de componentes | https://dylaanbh9.github.io/starlift/componentes.html |
| Diseño de referencia (Figma, «Entrega Órbita 2») | https://www.figma.com/design/s6KViUM1yLafNmhchZWnOL/StarLift---Wireframes-y-Prototipo?version-id=2419558822526903939&node-id=670-783&p=f&t=27vmHQb65HxFgBUV-0 |
| Repositorio | https://github.com/DylaanBH9/starlift |

## 2. Resumen de la entrega
<Qué se entrega: pantallas del happy path, muestrario, CSS compilado, docs.>

## 3. Arquitectura Sass
### ITCSS + @layer
<Orden de capas y por qué; qué vive en cada una.>
### BEM
<Un parcial por componente; una clase; mapeo con Figma.>
### Estructura de parciales
<Árbol resumido real.>

## 4. Sistema de tokens
### Figma → CSS
<Tabla de nombres: variable → custom property.>
### Tipografía
<Escala en rem, clamp, line-height sin unidad, pesos cargados.>
### Modo oscuro y contraste
<light-dark(), superficies, ratios AA medidos en claro y oscuro, sin negro puro.>

## 5. Componentes
| Componente | Parcial | Variantes | Estados | ¿@container? |
| :--- | :--- | :--- | :--- | :--- |

## 6. Responsive: breakpoints por persona
| Token | Valor | Persona / dispositivo | Justificación |
| :--- | :--- | :--- | :--- |
| base | 360 px | Alberto y Marcos | … |
| `$bp-md` | 48 rem | … | … |
| `$bp-lg` | 64 rem | … | … |
| `$bp-xl` | 80 rem | … | … |

## 7. Container queries
<Componente que las usa, contenedor, umbral y por qué.>

## 8. Accesibilidad y rendimiento
<Foco, 44×44, 200 %, reduced motion, W3C, peso < 1.5 MB (WSG 2.4).>

## 9. Uso de IA
<Resumen; enlace a CHANGELOG.md.>

## 10. Pendientes
<Lo que no entra o queda para la siguiente órbita. Si no hay, decirlo.>

## 11. Checklist de entrega
- [ ] HTML semántico validado (0 errores / 0 avisos)
- [ ] Un parcial por componente y BEM estricto
- [ ] Tokens 1:1 con Figma y sin literales fuera de settings
- [ ] Modo oscuro con light-dark() y contraste AA
- [ ] Breakpoints por persona y @container
- [ ] 200 % de zoom y prefers-reduced-motion
- [ ] css/main.css compilado y enlazado
- [ ] componentes.html en claro y oscuro
- [ ] README enlaza ORBITA3.md
- [ ] CHANGELOG registra la IA del turno
```

### Verificación de enlaces

```bash
# Enlaces locales de ORBITA3.md y README.md
rg -o "\[[^]]+\]\(([^)]+)\)" ORBITA3.md README.md

# Comprobar que los archivos locales existen
rg -o "\[[^]]+\]\(([^)]+)\)" ORBITA3.md README.md \
  | rg -o "\(([^)]+)\)" | tr -d "()" \
  | rg -v "^https?://" \
  | while read -r f; do test -e "$f" || echo "ROTO: $f"; done
```

- [ ] `README.md` enlaza `ORBITA3.md`.
- [ ] GitHub Pages responde.
- [ ] `componentes.html` abre desde Pages.
- [ ] El enlace de Figma apunta a la versión «Entrega Órbita 2».

## C. Guion de auditoría oral (60–90 s)

> «StarLift es una app para compartir y ejecutar rutinas. En la Órbita 2 definimos el sistema visual; en la Órbita 3 lo he llevado a HTML y Sass. La arquitectura es ITCSS con capas declaradas con `@layer`, y cada componente vive en su parcial BEM. Todos los colores, espacios y radios vienen de tokens que replican la sintaxis de Figma: los primitivos guardan el valor, los semánticos deciden el rol con `light-dark()` y cada componente reasigna sus propios tokens en los estados. El layout es mobile-first: parto de 360 px, que es el móvil de Alberto y Marcos en el gimnasio, y subo a 48, 64 y 80 rem justificando cada ancho con su dispositivo; la tarjeta usa `@container` para adaptarse al hueco, no al viewport. En oscuro no uso negro puro y las superficies elevadas se aclaran. La evidencia está en `componentes.html` en claro y oscuro, en el validador W3C sin errores ni avisos y en `ORBITA3.md`; el registro de IA está en `CHANGELOG.md`. Lo que queda pendiente es…»

Checklist para defender:

- [ ] Puedes citar una persona por cada breakpoint.
- [ ] Puedes explicar `light-dark()` en una frase.
- [ ] Puedes enseñar un componente con sus estados en claro y oscuro.
- [ ] Puedes decir qué token de Figma usaste y cómo se llama en CSS.
- [ ] Puedes enseñar el validador y el build sin warnings.
- [ ] Puedes admitir un pendiente sin inventar que está hecho.

## D. Antipatrones documentales

- Enlaces inventados o de plantilla.
- «Se ha usado IA para todo» sin detalle por iteración.
- `ORBITA3.md` sin ratios de contraste o sin tabla de breakpoints.
- `CHANGELOG.md` con archivos que no cambiaron.
- Copiar la plantilla sin rellenar los apartados.
