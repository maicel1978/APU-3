# DATA CONTRACTS — APU-03 Refinamiento de Hablantes

PRISMA+ v5.2 — Estado actual

## 1. Objetivo

Definir los esquemas de entrada (APU-02) y salida de APU-03, incluyendo soporte para audio opcional y campo de edición.

## 2. Entrada esperada de APU-02

**Archivo principal:**
- `transcript.json` (nombre flexible)

**Estructura aceptada:**
- `schemaVersion`: 1.0.0 o 2.x
- `segments[]` con soporte para:
  - `speaker` o `speaker_id`
  - `start` / `end` o `timestamp_start` / `timestamp_end`

## 3. Salida principal: speakers.json

```json
{
  "schemaVersion": "3.0.0",
  "ecosystem": "APU",
  "unit": "APU-03",
  "stage": "speaker-refinement",
  "sourceSession": "xxx",
  "speakers": [...],
  "segments": [
    {
      "id": "seg-001",
      "speakerId": "spk-1",
      "start": 0.0,
      "end": 4.2,
      "text": "...",
      "edited": true
    }
  ],
  "stats": {...}
}
```

## 4. Campo `edited`

- Se añade automáticamente cuando el usuario modifica el texto de un segmento.
- Se incluye en:
  - `speakers.json`
  - `speakers.csv`
  - Exportación de segmentos editados

## 5. Soporte de Audio Opcional

- El archivo WAV se carga de forma separada.
- No se incluye en los contratos de datos principales.
- Solo se usa para reproducción en el navegador.

## 6. Covariables (Diseño actual)

Actualmente se soportan campos fijos:
- `sexo`
- `edad`
- `rol`
- `grupo`

**Nota:** Se deja preparado el diseño para soportar covariables dinámicas en fases futuras (basado en Clinical VarOps / *.clinical).

## 7. Exportaciones disponibles

- `speakers.json`
- `speakers.csv`
- `manifest.json`
- `entrevista_por_hablante.txt`
- `segmentos_editados.json`

---

**Versión del documento:** 2026-06-26 (Post Fase 11)