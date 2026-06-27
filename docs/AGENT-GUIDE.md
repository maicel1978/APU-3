# AGENT GUIDE — APU-03

**Versión:** 2026-06-26  
**Propósito:** Reglas obligatorias para agentes IA o desarrolladores que trabajen en APU-03.

---

## 1. Identidad del proyecto

APU-03 es una app web **local-first**, **sin frameworks**, orientada a médicos e investigadores no técnicos.

Su función es refinar salidas de APU-02:

- editar texto por segmento,
- revisar audio por segmento si el usuario carga WAV,
- corregir/renombrar/unir hablantes cuando hay múltiples hablantes,
- añadir covariables dinámicas solo con archivo Clinical VarOps,
- exportar resultados trazables.

APU-03 **no transcribe**, **no limpia audio** y **no analiza contenido clínico**.

---

## 2. Flujo APU correcto

```text
APU-01 → prepara WAV
APU-02 → transcribe con timestamps
APU-03 → refina texto/hablantes/microdatos
APU-04 → limpieza textual
```

Regla importante:

- APU-01 prepara audio.
- APU-02 genera transcript.
- APU-03 solo reproduce audio para revisión humana.

No añadas a APU-03 funciones pesadas de conversión, limpieza acústica o transcripción.

---

## 3. Comportamiento contextual obligatorio

### 3.1 Un solo hablante

Mostrar:

- tabla de segmentos,
- texto editable,
- reproductor si el usuario cargó audio,
- botón por segmento si tiene duración reproducible,
- exportaciones.

Ocultar:

- columna de hablante,
- renombrar hablantes,
- unir hablantes,
- covariables.

### 3.2 Dos o más hablantes

Mostrar:

- columna de hablante,
- panel de hablantes,
- renombrado,
- unión mediante selector visual,
- covariables dinámicas solo si se cargó Clinical VarOps.

---

## 4. Reglas de activación avanzada

| Funcionalidad | ¿Automática? | Condición |
|---|---:|---|
| Audio opcional | No | Usuario carga WAV explícitamente |
| Covariables Clinical VarOps | No | Usuario carga `.clinical` o `.json` válido |
| Persistencia | Sí | `localStorage`, solo datos serializables |

**Regla de oro:** nada avanzado debe activarse sin acción explícita del usuario.

---

## 5. Clinical VarOps

APU-03 solo debe aceptar el contrato inferido de la app de planificación Clinical VarOps:

```json
{
  "project": {},
  "variables": []
}
```

Tipos permitidos:

- `Nominal Dicotómica`
- `Nominal Politómica`
- `Ordinal`
- `Cuantitativa Discreta`
- `Cuantitativa Continua`

Reglas importantes:

- `name` debe estar en `snake_case`.
- No se permiten nombres duplicados.
- Cualitativas requieren categorías.
- Cuantitativas requieren rango numérico `min <= max`.
- No inventar covariables fijas en modo básico.

Archivo clave:

```text
src/core/covariate-loader.js
```

---

## 6. Audio

APU-03 acepta WAV para reproducción local por segmento.

Preferencia del ecosistema:

```text
*_prepared.wav
```

producido por APU-01.

Reglas:

- no convertir audio,
- no limpiar audio,
- no almacenar audio binario en `localStorage`,
- usar `sourceAudio` de APU-02 para advertir si el WAV no coincide,
- no reproducir segmentos con `end <= start`,
- limpiar listeners previos antes de reproducir otro segmento.

Archivo clave:

```text
src/core/audio-segment.js
```

---

## 7. Errores comunes que debes evitar

- Mostrar covariables en modo básico.
- Mostrar controles de hablante en monólogos.
- Activar covariables por número de hablantes o segmentos.
- Persistir archivos `File`/`Blob` en `localStorage`.
- Meter lógica DOM en `src/core/`.
- Romper exportaciones CSV con comas/comillas/saltos de línea.
- Cambiar el contrato Clinical VarOps sin actualizar docs y tests.
- Usar librerías externas sin justificación fuerte.

---

## 8. Antes de modificar código

Lee:

1. `docs/APU-03-ARCHITECTURE.md`
2. `docs/APU-03-DATA-CONTRACTS.md`
3. `docs/DEVELOPER-GUIDE.md`
4. `docs/MANUAL-TEST-CHECKLIST.md`

Si tocas covariables:

- revisar `src/core/covariate-loader.js`,
- actualizar `tests/covariate-loader.test.mjs`.

Si tocas audio:

- revisar `src/core/audio-segment.js`,
- actualizar `tests/audio-segment.test.mjs`.

Si tocas exportaciones:

- revisar `src/core/export-controller.js`,
- actualizar `tests/export-controller.test.mjs`.

---

## 9. Pruebas obligatorias

Ejecutar siempre:

```bash
npm test
```

No consideres terminado un cambio si falla algún test.

---

## 10. Principio final

APU-03 debe ser **simple por defecto** y **potente solo cuando el usuario lo pide explícitamente**.
