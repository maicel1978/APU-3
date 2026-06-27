# DEVELOPER GUIDE — APU-03

**Versión:** 2026-06-26  
**Objetivo:** Guía técnica para mantener y extender APU-03 sin romper la metodología del ecosistema APU.

---

## 1. Stack y principios

- Vanilla JavaScript ES2022+ Modules.
- Sin frameworks.
- Sin build step.
- App estática local-first.
- Core sin DOM.
- UI separada de lógica de negocio.
- No se suben datos a servidores.

---

## 2. Estructura actual

```text
APU-03/
├── index.html
├── src/
│   ├── core/
│   │   ├── audio-segment.js          # Audio opcional por segmento
│   │   ├── covariate-loader.js       # Clinical VarOps
│   │   ├── enrichment-calculator.js  # Estadísticas
│   │   ├── error-handler.js
│   │   ├── export-controller.js      # Exportaciones testeables
│   │   ├── file-validation.js
│   │   ├── session-controller.js     # Sesión + localStorage
│   │   └── speaker-manager.js
│   └── ui/
│       ├── app.js                    # Orquestación UI
│       ├── search.js
│       ├── speaker-form.js
│       └── table-renderer.js
├── docs/
├── tests/
├── serve.py
├── package.json
├── netlify.toml
└── vercel.json
```

Regla:

- `src/core/` no debe manipular DOM.
- `src/ui/` puede usar DOM y llamar a `core`.

---

## 3. Cómo ejecutar

```bash
python serve.py
```

o:

```bash
python -m http.server 8080
```

Abrir:

```text
http://localhost:8080
```

No usar `file://`.

---

## 4. Pruebas

```bash
npm test
```

Ejecuta:

- `tests/core-smoke.mjs`
- `tests/audio-segment.test.mjs`
- `tests/covariate-loader.test.mjs`
- `tests/export-controller.test.mjs`
- `tests/static-audit.mjs`

Cuando modifiques una funcionalidad, actualiza o añade pruebas.

---

## 5. Lógica contextual de UI

### 1 hablante

Mostrar:

- tabla,
- texto editable,
- audio por segmento si hay WAV,
- exportaciones.

Ocultar:

- columna hablante,
- renombrado,
- unión,
- covariables.

### 2+ hablantes

Mostrar:

- columna hablante,
- panel de hablantes,
- renombrado,
- unión con selector visual.

Covariables solo si hay Clinical VarOps cargado.

---

## 6. Sesión y persistencia

Archivo:

```text
src/core/session-controller.js
```

Reglas:

- Guardar inmediatamente cambios relevantes.
- No persistir `File`/`Blob`.
- Guardar metadata de audio, no el binario.
- Al restaurar sesión, `wavFile` debe ser `null` y el usuario debe recargar audio si desea reproducirlo.

---

## 7. Audio

Archivos:

```text
src/core/audio-segment.js
src/ui/app.js
src/ui/table-renderer.js
```

APU-03 no procesa audio. Solo reproduce WAV localmente.

Reglas:

- aceptar WAV,
- recomendar WAV preparado por APU-01,
- usar `sourceAudio` de APU-02 para comparación de nombres,
- no reproducir segmentos con duración cero,
- limpiar listener y timer previos antes de reproducir otro segmento,
- mostrar duración en tabla.

Limitación: `HTMLAudioElement` no ofrece precisión acústica de laboratorio.

---

## 8. Clinical VarOps

Archivo:

```text
src/core/covariate-loader.js
```

Acepta:

- `.clinical`
- `.json`

Estructura requerida:

```json
{
  "project": {},
  "variables": []
}
```

Tipos aceptados:

- `Nominal Dicotómica`
- `Nominal Politómica`
- `Ordinal`
- `Cuantitativa Discreta`
- `Cuantitativa Continua`

Reglas:

- `name` en `snake_case`,
- sin duplicados,
- `description` obligatoria,
- `metadata` obligatoria,
- cualitativas con categorías,
- cuantitativas con rango numérico válido.

No añadir covariables fijas al modo básico.

---

## 9. Exportaciones

Archivo:

```text
src/core/export-controller.js
```

Funciones puras exportadas para test:

- `buildJSONOutput(session)`
- `buildCSVOutput(session)`
- `buildManifestOutput(session)`
- `buildTextBySpeakerOutput(session)`
- `buildEditedOnlyOutput(session)`
- `csvEscape(value)`
- `collectCovariateKeys(speakers)`

Reglas:

- recalcular estadísticas antes de exportar,
- CSV debe escapar todos los campos,
- CSV debe incluir covariables dinámicas,
- JSON debe incluir `covariateProject` y `covariateSchema` si existen,
- manifest debe usar nombres reales cuando estén disponibles,
- no exportar audio binario.

---

## 10. Añadir nuevas funcionalidades

Orden seguro:

1. Definir si es básica o avanzada.
2. Si es avanzada, exigir acción explícita del usuario.
3. Implementar lógica pura en `src/core/`.
4. Conectar UI en `src/ui/`.
5. Añadir tests.
6. Actualizar docs.
7. Ejecutar `npm test`.

---

## 11. Despliegue estático

- `netlify.toml` publica la raíz.
- `vercel.json` evita reescrituras agresivas que rompan módulos ES.
- `index.html` incluye favicon inline para evitar 404 típico.

---

## 12. Recomendaciones finales

- Mantener claridad por encima de sofisticación.
- No añadir dependencias externas salvo necesidad fuerte.
- No romper el modo monólogo.
- No ocultar errores críticos: mostrar mensajes comprensibles.
- Conservar compatibilidad con APU-01 y APU-02.
