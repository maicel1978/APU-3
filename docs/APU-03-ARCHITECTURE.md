# ARCHITECTURE — APU-03 Refinamiento de Hablantes y Enriquecimiento de Microdatos

PRISMA+ v5.2 — Estado actual (Fase 11 + Mejoras UX)

## 1. Objetivo arquitectónico

App web estática, minimalista y orientada a médicos e investigadores para el refinamiento manual de transcripciones cualitativas. Prioriza simplicidad, privacidad local y una experiencia de usuario amigable.

## 2. Estado actual del proyecto

**Fases completadas:**
- Fase 7: Edición de texto por segmento
- Fase 8: Gestión avanzada de hablantes y covariables
- Fase 9: Persistencia con localStorage
- Fase 10: Exportaciones mejoradas (incluye campo `edited`)
- Fase 11: Soporte de audio opcional con reproducción precisa

**Mejoras de UX implementadas:**
- Indicadores visuales de estado (badges)
- Guía dinámica de pasos
- Botones de sesión discretos
- Feedback al editar ("Cambios guardados")
- Flujo visual ordenado (1. Transcripción → 2. Audio opcional → Tabla)

## 3. Stack

- Vanilla JS ES2022+ Modules
- Sin frameworks
- Sin build step
- Web Workers: No requeridos en MVP
- Almacenamiento: localStorage (sesión)

## 4. Capas actuales

```
UI (index.html + src/ui)
    ↓
Core (src/core)
    - file-validation.js
    - session-controller.js (con persistencia)
    - speaker-manager.js
    - enrichment-calculator.js
    - export-controller.js
```

## 5. Características implementadas

### Carga de datos
- Carga flexible de `transcript.json` de APU-02
- Zona separada y claramente diferenciada para audio opcional (WAV)

### Edición
- Edición de texto por segmento (con indicador visual de edición)
- Renombrar hablantes
- Unión de hablantes
- Añadir covariables por hablante

### Audio opcional
- Carga separada de archivo WAV
- Reproducción precisa de segmentos (`start` → `end`)
- Botón ▶ Reproducir en cada fila de la tabla

### Persistencia
- Guardado automático en `localStorage`
- Carga de última sesión al iniciar

### Exportación
- JSON actualizado (con campo `edited`)
- CSV enriquecido
- Manifest
- Texto por hablante (formato NVivo/MAXQDA)
- Exportación de solo segmentos editados

## 6. Privacidad y local-first

- 100% procesamiento en el navegador
- Ningún dato se envía a servidores
- Uso de localStorage solo para sesión del usuario

## 7. Próximas fases planificadas

- Diseño flexible de covariables (basado en Clinical VarOps)
- Mejoras adicionales de UX
- Documentación final y pruebas exhaustivas

---

**Versión del documento:** 2026-06-26 (Post Fase 11 + UX)