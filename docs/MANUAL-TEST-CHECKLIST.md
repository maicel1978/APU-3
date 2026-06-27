# MANUAL TEST CHECKLIST — APU-03

**Versión:** 2026-06-26  
**Objetivo:** Verificar manualmente el flujo completo antes de publicar cambios.

---

## 1. Preparación

Ejecutar servidor local:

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

Abrir consola del navegador y verificar que no haya errores iniciales.

---

## 2. Escenario A — Transcripción con 1 hablante

Usar un `transcript.json` monólogo.

Verificar:

- [ ] La app carga la transcripción.
- [ ] Aparece tabla de segmentos.
- [ ] No aparece columna de hablante.
- [ ] No aparecen botones de unir hablantes.
- [ ] No aparece panel de hablantes.
- [ ] No aparecen covariables.
- [ ] Aparece resumen de sesión.
- [ ] Se puede editar texto.
- [ ] Al editar, aparece feedback de guardado.
- [ ] El segmento editado queda marcado visualmente.
- [ ] Exportaciones aparecen disponibles.

---

## 3. Escenario B — Persistencia

Después de editar texto:

- [ ] Recargar página.
- [ ] Pulsar “Cargar sesión anterior”.
- [ ] Confirmar que la edición sigue presente.
- [ ] Confirmar que el resumen muestra segmentos editados.
- [ ] Confirmar que no aparece audio reproducible si no se recargó WAV.

---

## 4. Escenario C — Audio opcional

Con JSON cargado, cargar WAV preparado por APU-01.

Verificar:

- [ ] No se puede cargar audio antes de transcripción.
- [ ] Se acepta WAV.
- [ ] Se rechaza formato no WAV.
- [ ] Aparece reproductor.
- [ ] Aparece botón “Reproducir segmento” en segmentos con duración válida.
- [ ] Segmentos con `end <= start` muestran “Sin duración”.
- [ ] Pulsar varios segmentos seguidos no solapa audio.
- [ ] Si el WAV no coincide con `sourceAudio`, aparece advertencia.
- [ ] Si coincide o parece relacionado, no aparece error bloqueante.

---

## 5. Escenario D — Transcripción con 2+ hablantes

Usar un JSON con varios hablantes.

Verificar:

- [ ] Aparece columna de hablante.
- [ ] Aparece panel de hablantes.
- [ ] Se puede renombrar un hablante.
- [ ] El cambio se refleja en segmentos/exportaciones.
- [ ] Aparece botón “Unir”.
- [ ] Al pulsar “Unir” aparece selector visual.
- [ ] La unión requiere confirmación.
- [ ] Tras unir, se actualiza tabla y panel.
- [ ] Se guarda automáticamente.

---

## 6. Escenario E — Clinical VarOps válido

Usar un archivo `.clinical` generado por la app de planificación.

Verificar:

- [ ] La app acepta `.clinical`.
- [ ] La app acepta `.json` con estructura Clinical VarOps.
- [ ] Se muestra mensaje de variables cargadas.
- [ ] En 2+ hablantes aparecen campos dinámicos.
- [ ] En 1 hablante no se muestran covariables, aunque se haya cargado maestro.
- [ ] Los campos select muestran categorías.
- [ ] Los campos cuantitativos usan input numérico.
- [ ] Cambiar covariable guarda automáticamente.

---

## 7. Escenario F — Clinical VarOps inválido

Probar archivos inválidos.

Debe rechazar:

- [ ] Archivo sin `project`.
- [ ] Archivo sin `variables[]`.
- [ ] Variable sin `name`.
- [ ] `name` que no esté en `snake_case`.
- [ ] Tipo fuera de la lista permitida.
- [ ] Cualitativa sin categorías.
- [ ] Cuantitativa sin rango.
- [ ] Rango con `min > max`.
- [ ] Variables duplicadas.

Debe mostrar mensaje comprensible, no romper la app.

---

## 8. Escenario G — Exportaciones

Con texto editado y, si aplica, covariables cargadas:

Exportar:

- [ ] `speakers.json`
- [ ] `speakers.csv`
- [ ] `manifest.json`
- [ ] `entrevista_por_hablante.txt`
- [ ] `segmentos_editados.json`

Verificar:

- [ ] `speakers.json` incluye `edited` en todos los segmentos.
- [ ] `speakers.json` incluye `covariateProject` si se cargó Clinical VarOps.
- [ ] `speakers.json` incluye `covariateSchema` si se cargó Clinical VarOps.
- [ ] CSV abre correctamente en LibreOffice/Excel.
- [ ] CSV no se rompe con comas, comillas o saltos de línea.
- [ ] CSV incluye columnas dinámicas de covariables.
- [ ] Manifest contiene nombres reales cuando están disponibles.
- [ ] Manifest no contiene audio binario.
- [ ] `segmentos_editados.json` solo contiene editados.

---

## 9. Escenario H — Consola limpia

Durante todos los escenarios:

- [ ] No hay 404 de favicon.
- [ ] No hay errores de módulos JS.
- [ ] No hay errores al cargar audio inválido.
- [ ] No hay errores al cancelar diálogos.
- [ ] No hay errores al cargar una nueva transcripción tras detectar sesión guardada.

---

## 10. Pruebas automatizadas

Ejecutar:

```bash
npm test
```

Debe pasar todo antes de publicar.
