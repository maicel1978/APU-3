# APU-03 — Refinamiento de Hablantes y Enriquecimiento de Microdatos

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Privacy: Local-First](https://img.shields.io/badge/Privacy-100%25%20Local--First-brightgreen.svg)](https://github.com/maicel1978/APU-03)
[![Status: Beta](https://img.shields.io/badge/Status-Beta%20Avanzada-blue.svg)](https://github.com/maicel1978/APU-03)

Herramienta **local y privada** para **refinamiento manual de hablantes**, **corrección de texto** y **enriquecimiento controlado de microdatos** en transcripciones cualitativas clínicas.

APU-03 forma parte del ecosistema APU:

```text
APU-01 — Preparación acústica del audio
 ↓
APU-02 — Transcripción con timestamps
 ↓
APU-03 — Refinamiento de hablantes y microdatos
 ↓
APU-04 — Limpieza textual
```

---

## 🎯 Objetivo

Permitir a médicos e investigadores no técnicos revisar transcripciones de APU-02 de forma sencilla, privada y trazable:

- corregir texto por segmento,
- escuchar fragmentos de audio si se carga el WAV preparado,
- corregir o unir hablantes cuando existen varios,
- añadir covariables dinámicas solo si existe un archivo Clinical VarOps,
- exportar resultados confiables para análisis posterior.

---

## 🧭 Flujo recomendado

1. Cargar `transcript.json` generado por APU-02.
2. Opcional: cargar WAV preparado por APU-01 (`*_prepared.wav`).
3. Opcional avanzado: cargar archivo maestro Clinical VarOps (`.clinical` o `.json`).
4. Corregir texto y hablantes.
5. Exportar resultados.

APU-03 **no convierte ni limpia audio**. Esa responsabilidad pertenece a APU-01.

---

## ✨ Comportamiento contextual

### Caso común: 1 solo hablante

APU-03 muestra solo lo necesario:

- tabla de segmentos,
- texto editable,
- audio por segmento si se cargó WAV,
- exportaciones.

APU-03 oculta:

- columna de hablante,
- renombrado/unión de hablantes,
- covariables.

### 2 o más hablantes

APU-03 muestra:

- columna de hablante,
- panel de hablantes,
- renombrado,
- unión mediante selector visual,
- covariables dinámicas si se cargó archivo Clinical VarOps.

---

## 🔊 Audio opcional

- Debe cargarse en la zona separada de audio.
- Formato recomendado: WAV preparado por APU-01.
- APU-03 usa `start`/`end` de cada segmento para reproducir fragmentos.
- Segmentos con duración cero se muestran como `Sin duración`.
- El audio binario no se guarda en `localStorage`; si restauras una sesión, debes volver a cargarlo.

Limitación honesta: `HTMLAudioElement` es suficiente para revisión cualitativa, pero no para análisis acústico exacto al milisegundo.

---

## ⚕️ Covariables Clinical VarOps

Modo básico por defecto:

- no muestra covariables,
- no exige archivo maestro,
- funciona con 1 o más hablantes.

Modo avanzado opcional:

- solo se activa si el usuario carga explícitamente `.clinical` o `.json`,
- requiere estructura Clinical VarOps con `project` y `variables[]`,
- acepta tipos controlados:
  - `Nominal Dicotómica`,
  - `Nominal Politómica`,
  - `Ordinal`,
  - `Cuantitativa Discreta`,
  - `Cuantitativa Continua`.

---

## 📤 Exportaciones

APU-03 genera:

- `speakers.json`
- `speakers.csv`
- `manifest.json`
- `entrevista_por_hablante.txt`
- `segmentos_editados.json`

Las exportaciones incluyen:

- campo `edited` en segmentos,
- CSV con escapado robusto,
- covariables dinámicas si existen,
- metadatos del archivo Clinical VarOps,
- metadatos del audio, sin incluir el binario.

---

## 🚀 Inicio rápido

```bash
# Opción recomendada
python serve.py

# Alternativa
python -m http.server 8080
```

Abre:

```text
http://localhost:8080
```

No abras `index.html` directamente con `file://`, porque los módulos ES pueden fallar.

---

## 🧪 Pruebas

```bash
npm test
```

Incluye:

- smoke test de core,
- pruebas de audio por segmento,
- pruebas de Clinical VarOps,
- pruebas de exportación,
- auditoría estática.

---

## 📁 Estructura

```text
APU-03/
├── index.html
├── src/
│   ├── core/
│   │   ├── audio-segment.js
│   │   ├── covariate-loader.js
│   │   ├── enrichment-calculator.js
│   │   ├── export-controller.js
│   │   ├── file-validation.js
│   │   ├── session-controller.js
│   │   └── speaker-manager.js
│   └── ui/
│       ├── app.js
│       ├── search.js
│       ├── speaker-form.js
│       └── table-renderer.js
├── docs/
├── tests/
├── serve.py
├── netlify.toml
├── vercel.json
└── package.json
```

---

## 🔒 Privacidad

- 100% local-first.
- No hay telemetría.
- No se suben audios, textos ni variables a servidores.
- `localStorage` solo guarda datos serializables de sesión, nunca el binario del audio.

---

## 📚 Documentación

| Documento | Contenido |
|---|---|
| `docs/APU-03-ARCHITECTURE.md` | Arquitectura y lógica contextual |
| `docs/APU-03-DATA-CONTRACTS.md` | Contratos de entrada/salida |
| `docs/DEVELOPER-GUIDE.md` | Guía técnica |
| `docs/AGENT-GUIDE.md` | Reglas para agentes IA |
| `docs/MANUAL-TEST-CHECKLIST.md` | Checklist de prueba manual |

---

## 🔗 Ecosistema APU

- [APU-01](https://github.com/maicel1978/APU)
- [APU-02](https://github.com/maicel1978/APU-2)
- APU-03 — este repositorio

---

**APU-03 mantiene el principio central del ecosistema APU: privacidad local, trazabilidad y revisión humana.**
