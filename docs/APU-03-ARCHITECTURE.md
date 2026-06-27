# ARCHITECTURE — APU-03 Refinamiento de Hablantes y Enriquecimiento de Microdatos

PRISMA+ v5.2 — Estado actual (Fase 11 + lógica contextual)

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
- Resumen dinámico de sesión (segmentos, hablantes, editados, audio y variables)
- Guía dinámica de pasos
- Botones de sesión discretos
- Feedback al editar ("Cambios guardados")
- Flujo visual ordenado (1. Transcripción → 2. Audio opcional → Tabla)
- Unión de hablantes mediante selector visual en lugar de pedir IDs manualmente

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

## 5. Comportamiento contextual obligatorio

La interfaz de APU-03 debe adaptarse al estado actual de la sesión para no abrumar a médicos e investigadores no técnicos.

### 5.1 Sesiones con 1 solo hablante

Caso común: monólogos, narrativas clínicas o mensajes de voz de una sola persona.

Debe mostrarse:
- Tabla de segmentos.
- Edición de texto por segmento.
- Reproductor de audio si el usuario cargó audio explícitamente.
- Botón por fila para reproducir el segmento si hay audio cargado.
- Botones de exportación.

Debe ocultarse:
- Columna de hablante.
- Opciones de renombrar hablantes.
- Opciones de unir hablantes.
- Covariables en modo básico.

### 5.2 Sesiones con 2 o más hablantes

Debe mostrarse:
- Tabla de segmentos.
- Edición de texto por segmento.
- Columna de hablante.
- Herramientas de corrección/renombrado de hablantes.
- Herramienta de unión de hablantes.
- Reproductor y botones de audio por segmento, si hay audio cargado.
- Exportaciones.

Las covariables dinámicas solo se muestran si el usuario carga explícitamente un archivo maestro de variables.

### 5.3 Covariables

APU-03 tiene dos modos:

- **Modo básico**: predeterminado, sin archivo maestro. No se muestran covariables.
- **Modo avanzado**: opcional. Solo se activa cuando el usuario carga explícitamente un archivo maestro `.clinical` o `.json` compatible con Clinical VarOps. En este modo se muestran covariables dinámicas para sesiones con 2 o más hablantes.

El contrato Clinical VarOps aceptado se deriva de la aplicación de planificación: raíz `project` + `variables[]`, tipos estadísticos controlados, `name` en `snake_case`, metadata obligatoria, categorías para variables cualitativas y rangos para variables cuantitativas.

Regla de oro: las covariables flexibles nunca deben activarse automáticamente.

## 6. Características implementadas

### Carga de datos
- Carga flexible de `transcript.json` de APU-02.
- Zona separada y claramente diferenciada para audio opcional (WAV/audio compatible con navegador).
- Zona separada para archivo maestro de variables opcional (`.clinical` o `.json`).

### Edición
- Edición de texto por segmento con campo `edited`.
- Corrección de hablantes solo cuando hay 2 o más hablantes.
- Unión de hablantes solo cuando hay 2 o más hablantes.

### Audio opcional
- El audio se carga mediante una zona separada del drag & drop principal.
- No se activa automáticamente.
- APU-03 no limpia ni convierte audio; esa responsabilidad corresponde a APU-01.
- El audio recomendado es el WAV preparado por APU-01 (`_prepared.wav`), mono 16 kHz PCM 16-bit cuando esté disponible.
- Cuando se carga audio, aparece un reproductor global.
- En cada fila de la tabla aparece un botón de reproducción de segmento solo si el segmento tiene duración reproducible (`end > start`).
- Segmentos sin duración reproducible se muestran como `Sin duración`.
- La reproducción usa los tiempos del segmento (`start`/`end` normalizados desde `timestamp_start`/`timestamp_end` cuando aplica).
- La app compara el WAV cargado con `sourceAudio` de APU-02 cuando ese campo existe y advierte si el nombre no parece corresponder.
- La reproducción limpia listeners previos antes de iniciar otro segmento para evitar solapamientos.

**Limitación del navegador:** la reproducción con `HTMLAudioElement` es suficientemente útil para revisión cualitativa, pero no debe presentarse como corte acústico analítico con precisión de laboratorio al milisegundo.

### Persistencia
- Guardado automático en `localStorage` para datos serializables de la sesión.
- Los archivos `File`/`Blob` de audio no deben persistirse en `localStorage`; si se restaura una sesión, el usuario debe volver a cargar el audio si desea reproducirlo.

### Exportación
- JSON actualizado (con campo `edited`, proyecto Clinical VarOps y esquema dinámico de covariables si aplica).
- CSV enriquecido con escapado robusto de todos los campos.
- CSV con columnas dinámicas para covariables presentes en `speaker.covariates`.
- Manifest con nombres reales de archivos fuente cuando estén disponibles.
- Texto por hablante (formato NVivo/MAXQDA).
- Exportación de solo segmentos editados.
- Estadísticas recalculadas antes de exportar.

## 7. Privacidad y local-first

- 100% procesamiento en el navegador
- Ningún dato se envía a servidores
- Uso de localStorage solo para sesión del usuario

## 8. Próximas fases planificadas

- Diseño flexible de covariables (basado en Clinical VarOps)
- Mejoras adicionales de UX
- Documentación final y pruebas exhaustivas

---

**Versión del documento:** 2026-06-26 (Post Fase 11 + lógica contextual)