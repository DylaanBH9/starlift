# Changelog & Registro de Uso de Inteligencia Artificial

Este documento registra el uso transparente de herramientas de IA generativa (Gemini) durante el desarrollo de la **Órbita 1** y la **Órbita 2** para el proyecto **StarLift**.

---

## ÓRBITA 1: Investigación, Estrategia UX y Wireframes

### 1. Herramientas Utilizadas
- **Modelo:** Gemini 3.8 Flash

- **Ámbito de aplicación:** Estructuración de fichas de usuarios personas, redacción de argumentación técnica para el MVP y auditoría de trazabilidad entre FigJam y el Brief.


---

### 2. Registro de Prompts e Iteraciones (Órbita 1)

#### Iteración 1: Estructuración y trazabilidad de Personas
- **Qué se pidió:** Plantilla estructurada para maquetar rápidamente las fichas de personas (Kevin, Alberto y Marcos Reyes) conectando sus frustraciones con las citas extraídas de las entrevistas P1 y P2.

- **Qué devolvió la IA:** Un borrador organizativo con bloques de contexto de uso, frustraciones, necesidades y dimensiones de accesibilidad.

- **Qué se conservó:** La estructura del layout en formato Markdown/FigJam y los campos de accesibilidad táctil.

- **Qué se cambió:** Se sustituyó el texto genérico por las citas directas de los participantes de las entrevistas reales.


#### Iteración 2: Argumentación de Restricciones del MVP y Sostenibilidad
- **Qué se pidió:** Argumentación técnica para justificar en el documento la exclusión de características pesadas en el MVP basándose en restricciones ambientales y de red.

- **Qué devolvió la IA:** Redacción justificativa aplicando pautas de accesibilidad y una métrica de carga inferior a 1.5 MB por página para entornos de baja cobertura (3G/4G).

- **Qué se conservó:** La justificación del límite de peso de 1.5 MB y el rechazo de vídeo/reproducción automática en beneficio de la velocidad.

- **Qué se cambió:** Se adaptó la redacción para enfocarlo al uso real en salas de musculación sin cobertura y al uso en movilidad.


#### Iteración 3: Auditoría del Tablero de FigJam
- **Qué se pidió:** Revisión de coherencia entre los 8 pasos metodológicos del tablero de FigJam y la matriz del Brief original.

- **Qué devolvió la IA:** Identificación de pequeñas discrepancias en la nomenclatura de los nombres de los usuarios entre el User Flow 1 y las tarjetas iniciales.

- **Qué se conservó:** Las correcciones sugeridas para homogeneizar los nombres en todo el tablero.

- **Qué se cambió:** Se unificó manualmente la nomenclatura en los diagramas de flujo.


---

## ÓRBITA 2

### 1. Herramientas Utilizadas
- **Modelo:** Gemini 3.8 Flash

- **Ámbito de aplicación:** Mapeo de tokens de color, automatización de descripciones de variables, redacción de prompts para refactorización en Figma y borrador del resumen `ORBITA2.md`.


---

### 2. Registro de Prompts e Iteraciones (Órbita 2)

#### Iteración 4: Mapeo de Tokens Semánticos y Comprobación de Contraste WCAG
- **Qué se pidió:** Transformar la paleta de colores primitivos (`blue-50` a `blue-900`, `gray-50` a `gray-950`) en una tabla organizada de alias semánticos para el modo Claro y Oscuro, indicando el ratio de contraste de la pareja texto/fondo.

- **Qué devolvió la IA:** Una tabla completa de correspondencia semántica (`color/primary`, `color/surface`, `color/on-surface`, etc.) con sus respectivos valores de contraste calculados.

- **Qué se conservó:** La estructura completa de la tabla y los nombres de las variables semánticas en formato barra (`color/...`).

- **Qué se cambió:** Se ajustaron los alias del modo oscuro para asegurar que el tono de acento fuera un `blue-200` más desaturado y evitar deslumbramientos.


#### Iteración 5: Asignación Masiva de Variables mediante Selection Colors
- **Qué se pidió:** Un prompt con instrucciones precisas para usar la función *Selection Colors* de Figma y sustituir de un solo golpe los colores HEX fijos de los componentes por las variables semánticas (`color/surface`, `color/primary`, etc.).

- **Qué devolvió la IA:** Una guía paso a paso para mapear cada tono de la interfaz antigua con su token correspondiente según el rol visual.

- **Qué se conservó:** La correspondencia de colores propuesta para vincular los fondos a `color/surface` y los textos a `color/on-surface`.

- **Qué se cambió:** Se ajustó manualmente la asignación en las cajas de formulario para que los bordes usaran el token `color/border` en lugar de un tono neutro fijo.


#### Iteración 6: Generación del Borrador del Documento ORBITA2.md
- **Qué se pidió:** Generar la plantilla inicial del archivo `ORBITA2.md` estructurando las tablas de enlaces y redactando el borrador de las decisiones de diseño (color, retícula y componentes).
- **Qué devolvió la IA:** La estructura completa en Markdown del documento con la lista de comprobación de requisitos y los apartados pre-rellenados.
- **Qué se conservó:** La plantilla general en Markdown, el orden de las secciones y el formato de las tablas.
- **Qué se cambió:** Se sustituyeron las URLs de plantilla por los enlaces reales a Figma y al prototipo, y se ajustaron los nombres exactos de los componentes.


---

## HITO 3 (SPA en JavaScript)

### Herramientas utilizadas
- **Modelo:** GLM 5.3 (asistente de código OpenCode)

- **Ámbito de aplicación:** reescritura del módulo `almacen.js` con `fetch`/`async-await` contra json-server, adaptación de `main.js` a la asincronía con estados de carga/vacio/error, parámetros de búsqueda en URL y redacción de la sección Hito 3 del README.

### Registro de prompts e iteraciones (Hito 3)

#### Iteración 7: Migración de la capa de datos a json-server
- **Qué se pidió:** Pasar las colecciones del proyecto (categorías, rutinas, usuarios y mensajes) de `datos.js`/`localStorage` a una API falsa con json-server, reescribiendo `almacen.js` con `fetch` y adaptando los consumidores a la asincronía.
- **Qué devolvió la IA:** El `db.json` con las colecciones, el módulo `almacen.js` reescrito con las cinco funciones asíncronas y los cambios de `try/catch` en los manejadores de formularios.
- **Qué se conservó:** La estructura del proyecto (mismos módulos y mismas cinco funciones de `almacen.js`) para que el resto de la app no cambiara su forma de trabajar.
- **Qué se cambió:** Se ajustaron los mensajes de error al tono del proyecto, se decidió usar `PATCH` en lugar de `PUT` para conservar la semántica del hito 2 y se verificó manualmente cada vista con la API en marcha y con la API parada.

#### Iteración 8: Búsqueda, filtro y ordenación por el servidor
- **Qué se pidió:** Que la búsqueda por texto, los filtros y la ordenación del listado de rutinas los resolviera json-server mediante parámetros en la URL.
- **Qué devolvió la IA:** La construcción de `URLSearchParams` en `main.js` y el pequeño retardo (debounce) para no lanzar una petición por cada tecla.
- **Qué se conservó:** El marcado y los estilos de los selectores ya existentes en `comunidad.html`.
- **Qué se cambió:** Se corrigieron los valores del filtro de nivel para que coincidieran con los datos reales y se añadió el selector de ordenación.

#### Iteración 9: Inicio de sesión simulado y documentación
- **Qué se pidió:** El formulario de acceso con usuario y correo contra `/usuarios`, la sesión en `sessionStorage` con cabecera común y la sección Hito 3 del README.
- **Qué devolvió la IA:** El flujo de comprobación de credenciales, la función `renderSesion` y el borrador de la documentación.
- **Qué se conservó:** El patrón de validación del hito 2 (`novalidate`, validación en `blur`/`input`, `aria-invalid`).
- **Qué se cambió:** Se reescribió la documentación con el enfoque y las decisiones concretas del proyecto, y se comprobó a mano el flujo completo de entrar, editar y cerrar sesión en el navegador.

---

## 3. Declaración de Autoría

**3.1 Alcance del uso de IA.** La herramienta Gemini 3.8 Flash se empleó de forma transparente como asistente de productividad para: (a) estructurar tablas de datos y documentación Markdown, (b) automatizar la redacción repetitiva de la sintaxis CSS y descripciones en las variables de Figma, y (c) redactar justificativas técnicas basadas en las pautas WCAG 2.2 y WSG.

**3.2 Límites de la herramienta.** La IA no ejecutó cambios autónomos sin supervisión. La toma de decisiones visuales, la creación física de los componentes con Auto Layout, las variantes de estado, la lógica del prototipo interactivo y la jerarquía visual de la interfaz fueron diseñadas, maquetadas y auditadas manualmente por el autor.

**3.3 Verificación.** Todas las sugerencias de código, variables y textos generados por la IA fueron verificadas en Figma (mediante el panel de Local Variables) antes de incorporarse a la entrega definitiva.
