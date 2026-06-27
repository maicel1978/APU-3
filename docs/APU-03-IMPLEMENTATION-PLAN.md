# PLAN DE IMPLEMENTACIÓN — APU-03

**Versión:** 2026-06-26  
**Estado:** Beta avanzada estabilizada por fases.

---

## 1. Principio de implementación

APU-03 se desarrolla en fases pequeñas, con prioridad en:

1. estabilidad,
2. simplicidad para usuarios no técnicos,
3. privacidad local,
4. coherencia con APU-01 y APU-02,
5. exportaciones confiables.

---

## 2. Fases completadas

### Fase 1 — Documentación base

Completado:

- arquitectura,
- contratos de datos,
- plan inicial.

Archivos:

- `docs/APU-03-ARCHITECTURE.md`
- `docs/APU-03-DATA-CONTRACTS.md`
- `docs/APU-03-IMPLEMENTATION-PLAN.md`

---

### Fase 2 — Estructura base

Completado:

- `index.html`,
- `src/core/`,
- `src/ui/`,
- `tests/`,
- `serve.py`,
- scripts de inicio,
- configuración Netlify/Vercel.

---

### Fase 3 — Estabilidad básica

Completado:

- corrección de bug en sesiones de 1 hablante,
- tabla contextual,
- guardado inmediato tras editar texto,
- prevención de carga de audio sin transcripción,
- corrección de 404 típico de favicon,
- ajuste de Vercel para evitar romper módulos ES.

---

### Fase 4 — Persistencia y estado

Completado:

- persistencia centralizada,
- guardado tras cambios de texto, hablante, covariable y variables maestras,
- metadata de audio sin guardar binario,
- restauración segura de sesión,
- aviso para recargar audio tras restauración.

---

### Fase 5 — Exportaciones confiables

Completado:

- `speakers.json`,
- `speakers.csv`,
- `manifest.json`,
- `entrevista_por_hablante.txt`,
- `segmentos_editados.json`,
- CSV robusto,
- covariables dinámicas en CSV,
- estadísticas recalculadas antes de exportar,
- pruebas de exportación.

---

### Fase 6 — UX de hablantes

Completado:

- panel contextual de hablantes,
- ocultar controles en monólogos,
- renombrado de hablantes,
- unión mediante selector visual,
- resumen dinámico de sesión.

---

### Fase 7 — Clinical VarOps

Completado:

- carga `.clinical` o `.json`,
- validación de `project + variables[]`,
- tipos controlados,
- validación de `snake_case`,
- validación de categorías y rangos,
- exportación de `covariateProject` y `covariateSchema`,
- pruebas específicas.

---

### Fase 8 — Audio robusto

Completado:

- módulo `audio-segment.js`,
- validación WAV,
- recomendación explícita de WAV preparado por APU-01,
- comparación con `sourceAudio` de APU-02,
- duración visible por segmento,
- segmentos sin duración marcados como no reproducibles,
- limpieza de listeners/timers previos,
- pruebas específicas.

---

### Fase 9 — Documentación de estabilización

Completado:

- README actualizado,
- guía de agentes actualizada,
- guía de desarrolladores actualizada,
- checklist manual añadido,
- plan de implementación actualizado.

---

## 3. Estado funcional actual

APU-03 soporta:

- carga de transcript APU-02,
- edición de texto,
- guardado local,
- audio opcional por segmento,
- flujo contextual para 1 hablante y múltiples hablantes,
- Clinical VarOps opcional,
- exportaciones robustas,
- pruebas automatizadas.

---

## 4. Próximas mejoras posibles

No son urgentes para el MVP actual:

1. Accesibilidad avanzada de diálogos.
2. Restaurar texto original por segmento si se conserva `originalText`.
3. Mejor búsqueda/filtros por editados o hablante.
4. Soporte de múltiples sesiones en IndexedDB.
5. Integración directa con APU-04.
6. Tests de UI con navegador real.

---

## 5. Regla para fases futuras

Cualquier nueva fase debe:

1. mantener modo básico simple,
2. no activar funciones avanzadas automáticamente,
3. añadir pruebas,
4. actualizar documentación,
5. ejecutar `npm test`.
