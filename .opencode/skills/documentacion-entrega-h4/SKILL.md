---
name: Documentación y entrega del Hito 4
description: Reglas para actualizar README.md con la sección Hito 4 (SPA con mapa ruta → vista y rutas con sesión), crear DECISIONES.md desde una plantilla con huecos para pasos reales con IA y revisar el checklist de entrega (commits de varios días, ESLint a cero, hitos anteriores funcionando, tag h4). Úsala solo en el bloque de documentación/entrega aprobado.
---

# Documentación y entrega del Hito 4

Esta skill se aplica en su propio bloque, al final de la migración, con los
textos aprobados por la persona antes de escribirlos. No documentes como
hecho nada que `@verifier` no haya marcado PASS.

## 1. `README.md`

1. **Backlog:** marca como terminadas solo las piezas que la auditoría de
   vistas confirmó funcionando. Las que sigan pendientes se dejan como
   están, con su estado real; no se maquilla el backlog.
2. **Sección «Hito 4» nueva**, con este contenido mínimo:
   - Qué hace ahora la app como SPA: un único `index.html`, cambio de vista
     sin recarga, enrutador propio (su clase y su fichero) y sincronización
     estado ↔ URL (recargar o pegar la URL abre la misma vista).
   - **Tabla ruta → vista** final, indicando en cada fila si requiere sesión
     y qué ocurre sin ella (redirección al login).
   - Cómo se pone en marcha sigue siendo lo ya documentado (`npm run api` +
     servir la carpeta): actualiza solo lo que la SPA cambie de verdad
     (p. ej. ya no se abre cada HTML por separado).
   - Qué se conserva de los Hitos 1–3 y dónde quedó el muestrario
     `componentes.html`, si el plan lo trató aparte.
3. No reescribas las secciones de Hitos 2 y 3: siguen siendo la explicación
   de validación y de la API falsa. La sección nueva enlaza a ellas.
4. `CHANGELOG.md` ya es el registro de IA del repo: añade la entrada del
   bloque con el mismo formato de los hitos anteriores (qué se pidió, qué
   devolvió la IA, qué se conservó y qué se corrigió), sin inventar pasos.

## 2. `DECISIONES.md` (se crea en este bloque, no antes)

Crea el fichero con la plantilla siguiente. Los huecos se rellenan con pasos
**reales** ya dados con el agente en la entrega —al menos uno— usando las
palabras de la persona; si un hueco no tiene ejemplo real todavía, se deja
preparado y sin rellenar, nunca con una respuesta inventada.

```md
# Decisiones y uso de IA — StarLift

Registro breve por paso: qué se le pidió al agente, qué cambió la persona
sobre lo propuesto y por qué, y qué se entendió del código al defenderlo.

## <AAAA-MM-DD> · <bloque o paso, p. ej. «Hito 4 · enrutador SPA»>

- **Qué le pedí a la IA:** <el encargo, con mis palabras>
- **Qué devolvió / qué propuso:** <resumen de la propuesta>
- **Qué cambié yo y por qué:** <ajustes, rechazos o matices y su motivo>
- **Archivos afectados:** <rutas>
- **Qué reconocí de la OOP al escribir/defender mi clase:**
  <características presentes de verdad en la clase del enrutador —clase,
  constructor, métodos, encapsulación…— explicadas en una línea cada una>
- **Cómo lo comprobé:** <lint / pruebas manuales y su resultado>

## <AAAA-MM-DD> · <siguiente paso>
<!-- repetir el bloque; dejar en blanco hasta tener un paso real -->
```

## 3. Checklist de entrega (antes del tag)

Revisa con evidencia, sin dar nada por hecho:

- [ ] **Commits de varios días:** `git log --format='%ad %s' --date=short`
  muestra el trabajo repartido en días y por bloques; ningún commit
  monolítico al final ni commits hechos por el agente sin la persona.
- [ ] **ESLint sin errores:** `npm run lint` a cero, salida registrada por
  `@verifier` en este bloque.
- [ ] **Todo lo anterior sigue funcionando:** datos, formularios con
  validación y guardado, búsqueda y sesión de los Hitos 1–3, comprobados en
  la auditoría de vistas. La sesión sigue siendo la simulada del Hito 3
  (sin contraseña real): eso ya quedó explicado en la sección del Hito 3 y
  no se vende como seguridad real.
- [ ] **Sin muertos:** 0 enlaces sin destino y 0 botones sin acción.
- [ ] **Documentación coherente:** README (backlog + «Hito 4» + tabla de
  rutas), `DECISIONES.md` con al menos un paso real y `CHANGELOG.md` al día.
- [ ] **Etiqueta `h4`:** la pone la persona sobre el commit de entrega. El
  agente no crea tags: como mucho, recuerda el comando propuesto
  (`git tag h4`) cuando la persona dé el visto bueno final.

Si algún punto queda NO VERIFICADO, la entrega se anuncia como tal: mejor
honesto y sin tag que pulido sobre algo sin comprobar.
