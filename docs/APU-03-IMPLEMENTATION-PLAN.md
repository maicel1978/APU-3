# PLAN DE IMPLEMENTACIÓN — APU-03

## Resumen de la primera entrega

Se han creado los documentos obligatorios:

1. `docs/APU-03-ARCHITECTURE.md`
2. `docs/APU-03-DATA-CONTRACTS.md`
3. Este plan de implementación por fases.

## Fases de implementación (conservadoras)

### Fase 1 — Documentación (COMPLETADA)
- Arquitectura
- Contratos de datos
- Plan de implementación

**Próximo paso**: Aprobación del usuario.

### Fase 2 — Estructura base del proyecto (solo después de aprobación)
- Crear carpetas siguiendo exactamente APU-01:
  - `/src/ui`
  - `/src/core`
  - `/src/workers`
  - `/assets`
  - `/tests`
- Archivos base obligatorios:
  - `INICIAME.bat`
  - `INICIAME.ps1`
  - `serve.py`
  - `netlify.toml`
  - `vercel.json`
  - `index.html` (skeleton)
  - `README.md` actualizado

### Fase 3 — Core (capa de datos)
- `file-validation.js`
- `session-controller.js`
- `speaker-manager.js`
- `enrichment-calculator.js`

### Fase 4 — UI (tabla y edición de hablantes)
- Tabla de segmentos editable
- Búsqueda simple
- Formulario de covariables

### Fase 5 — Exportaciones
- JSON actualizado
- CSV actualizado
- Manifest
- Exportación por hablante (texto NVivo/MAXQDA)

### Fase 6 — Pruebas y pulido
- Smoke tests
- Mensajes de error amigables
- Auditoría estática

## Mejoras futuras (post-MVP)

- Soporte de audio opcional para verificación de turnos.
- Worker para cálculo avanzado de pausas.
- Múltiples sesiones (APU-03.1).
- Integración directa con APU-04.

---

**Solicitud de aprobación**

¿Apruebas los documentos `APU-03-ARCHITECTURE.md`, `APU-03-DATA-CONTRACTS.md` y este plan de implementación?

Si la respuesta es **sí**, procederemos a la Fase 2 (estructura de carpetas y archivos base).