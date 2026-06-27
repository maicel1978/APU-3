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

- El archivo de audio se carga de forma separada desde la interfaz.
- El audio es opcional y nunca se exige para editar o exportar.
- APU-03 no procesa, limpia ni convierte audio. El WAV limpio/preparado debe venir de APU-01 cuando se siga el flujo completo del ecosistema.
- Formato recomendado por APU-01: WAV PCM signed 16-bit, mono, 16 kHz, con sufijo `_prepared.wav`.
- No se incluye el audio binario en `speakers.json`, `speakers.csv` ni `manifest.json`.
- El audio se usa únicamente para reproducción local en el navegador.
- Los botones por segmento reproducen el intervalo temporal normalizado del segmento:
  - `start` → `end`
  - o, si la entrada viene de APU-02 con otros nombres, `timestamp_start` → `timestamp_end` normalizados internamente.
- Solo se habilita reproducción si el segmento tiene duración reproducible (`end > start`).
- Segmentos con duración cero o inválida no reproducen audio y deben mostrarse como no reproducibles.
- Si APU-02 incluye `sourceAudio`, APU-03 lo usa como referencia para advertir si el WAV cargado parece no corresponder.
- Los archivos `File`/`Blob` de audio no deben guardarse en `localStorage`; tras restaurar una sesión, el usuario puede tener que volver a cargar el audio.

**Limitación:** `HTMLAudioElement` permite una reproducción suficientemente precisa para corrección cualitativa, pero no debe tratarse como herramienta de análisis acústico de precisión milimétrica.

## 6. Covariables y lógica contextual

APU-03 distingue dos modos:

### 6.1 Modo básico — predeterminado

- Se activa cuando el usuario solo carga la transcripción de APU-02.
- No muestra covariables.
- No requiere archivo maestro.
- Debe funcionar correctamente con 1 hablante o con múltiples hablantes.

### 6.2 Modo avanzado — opcional

- Solo se activa cuando el usuario carga explícitamente un archivo maestro de variables.
- El archivo puede tener extensión `.clinical` o `.json`.
- El contenido debe seguir el contrato Clinical VarOps inferido desde la aplicación de planificación: raíz con `project` y `variables[]`.
- No se aceptan archivos maestros sin `project` ni sin `variables[]`.

Ejemplo mínimo válido:

```json
{
  "project": {
    "name": "Protocolo clínico",
    "specialty": "Pediatría",
    "date": "2026-06-26"
  },
  "variables": [
    {
      "name": "grupo_estudio",
      "type": "Nominal Politómica",
      "description": "Grupo del participante en el estudio",
      "metadata": {
        "question": "Grupo del estudio",
        "unit": "",
        "range": { "min": "", "max": "" },
        "categories": [
          { "label": "Intervención", "synonyms": ["1", "intervencion"] },
          { "label": "Control", "synonyms": ["0"] }
        ]
      }
    }
  ]
}
```

Tipos Clinical VarOps aceptados:

- `Nominal Dicotómica`
- `Nominal Politómica`
- `Ordinal`
- `Cuantitativa Discreta`
- `Cuantitativa Continua`

Reglas validadas:

- `name` es obligatorio y debe estar en `snake_case`.
- `type` debe ser uno de los tipos Clinical VarOps aceptados.
- `description` es obligatoria.
- `metadata` es obligatorio.
- Variables cualitativas (`Nominal*`, `Ordinal`) requieren `metadata.categories[]` con `label`.
- Variables cuantitativas requieren `metadata.range.min` y `metadata.range.max`, ambos numéricos y con `min <= max`.
- `metadata.categories[].synonyms` es opcional, pero si existe debe ser un array.
- No se permiten nombres de variables duplicados.

La app normaliza internamente cada variable a campos mínimos:

- `name`
- `type`
- `description`
- `label`
- `categories`
- `unit`
- `range`
- `metadata`

Las covariables dinámicas se asocian a cada objeto de `speakers[]` dentro de `speaker.covariates`.

- En sesiones de 1 solo hablante, el modo básico no muestra covariables ni controles de hablantes para mantener una interfaz simple.
- En sesiones de 2 o más hablantes, las covariables dinámicas se muestran únicamente si existe archivo maestro válido cargado.

**Regla obligatoria:** las covariables flexibles nunca se activan por número de segmentos, por número de hablantes ni automáticamente. Solo se activan por carga explícita de un archivo maestro Clinical VarOps válido.

## 7. Lógica contextual de hablantes

### 7.1 Un solo hablante

La salida conserva `speakers[]` y `speakerId` para mantener compatibilidad, pero la UI debe ocultar:

- columna de hablante,
- renombrado,
- unión de hablantes,
- covariables.

La tabla mantiene:

- `id`,
- tiempo,
- texto editable,
- acciones de audio si hay audio cargado.

### 7.2 Dos o más hablantes

La UI puede mostrar:

- columna de hablante,
- renombrado/corrección,
- unión de hablantes mediante selector visual,
- panel de hablantes para renombrado,
- covariables dinámicas si hay archivo maestro.

## 8. Exportaciones disponibles

- `speakers.json`
- `speakers.csv`
- `manifest.json`
- `entrevista_por_hablante.txt`
- `segmentos_editados.json`

### 8.1 Reglas de exportación confiable

- Antes de exportar se recalculan estadísticas de la sesión.
- `speakers.json` incluye `edited` en todos los segmentos y, si existe, `covariateProject` + `covariateSchema` derivados del archivo maestro Clinical VarOps.
- `speakers.csv` debe escapar todos los campos como CSV válido, incluyendo comas, comillas y saltos de línea.
- `speakers.csv` debe incluir covariables dinámicas detectadas en `speaker.covariates`.
- `manifest.json` debe registrar nombres reales de archivos fuente cuando estén disponibles: transcripción, CSV, audio opcional y archivo maestro de variables.
- El binario de audio nunca se exporta; solo se registra metadata si existe.
- `segmentos_editados.json` exporta únicamente segmentos con `edited: true`.

---

**Versión del documento:** 2026-06-26 (Post Fase 11 + lógica contextual)