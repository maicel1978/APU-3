# DEVELOPER GUIDE — APU-03

**Versión:** 2026-06-26  
**Objetivo:** Facilitar que otros desarrolladores o agentes puedan entender, modificar y extender APU-03 de forma ordenada.

---

## 1. Estructura del Proyecto

```
APU-03/
├── index.html                 # Interfaz principal
├── src/
│   ├── core/                  # Lógica de negocio (sin DOM)
│   │   ├── file-validation.js
│   │   ├── session-controller.js
│   │   ├── speaker-manager.js
│   │   ├── enrichment-calculator.js
│   │   ├── export-controller.js
│   │   └── covariate-loader.js      # ← Carga de variables flexibles
│   ├── ui/                    # Capa de interfaz
│   │   ├── app.js
│   │   ├── table-renderer.js
│   │   ├── speaker-form.js
│   │   └── search.js
│   └── workers/               # (Reservado para futuro)
├── docs/                      # Documentación
├── tests/                     # Pruebas
├── INICIAME.bat / .ps1
├── serve.py
├── netlify.toml
└── vercel.json
```

**Regla importante:** 
- `src/core/` → Solo lógica (sin manipular DOM)
- `src/ui/` → Solo interfaz y eventos

---

## 2. Cómo Ejecutar el Proyecto

```bash
# Opción recomendada
python serve.py

# O
python -m http.server 8080
```

Abre: `http://localhost:8080`

---

## 3. Convenciones de Código

- Usar **Vanilla JavaScript** (sin frameworks).
- Cada archivo debe tener **menos de 350 líneas** (preferiblemente).
- Usar nombres descriptivos y en inglés para funciones.
- Los archivos de Core **no deben** manipular el DOM.
- Los archivos de UI pueden llamar a funciones del Core.
- Usar `console.log` con prefijo `[APU-03]` para depuración.

---

## 4. Cómo Añadir Nuevas Funcionalidades

### Ejemplo: Añadir una nueva exportación

1. Modificar `src/core/export-controller.js`
2. Añadir una nueva función (ej: `exportCustomFormat()`)
3. Añadir el botón en `index.html`
4. Manejar el evento en `src/ui/app.js`

### Ejemplo: Añadir un nuevo campo de covariable

- Si es fijo → modificar `speaker-form.js`
- Si es dinámico → se maneja automáticamente con `covariate-loader.js`

---

## 5. Cómo Extender las Covariables Flexibles

El sistema de covariables flexibles está diseñado para ser **extensible**.

### Flujo actual:

1. El usuario carga un archivo maestro (`.json`)
2. `covariate-loader.js` lo procesa
3. `speaker-form.js` renderiza los campos dinámicamente

### Para añadir soporte a nuevos tipos de variables:

Modifica la función de renderizado en `speaker-form.js` dentro del bloque:

```js
if (hasMasterVariables) {
    // Aquí se renderizan los campos dinámicamente
}
```

**Recomendación:** Mantener la compatibilidad con el sistema de covariables fijas.

---

## 6. Cómo Añadir Nuevas Exportaciones

1. Crear la función en `export-controller.js`
2. Añadir el botón en `index.html` con `data-export="nombre"`
3. Manejar el caso en `app.js`:

```js
if (action === 'nueva-exportacion') {
    exportController.exportNuevaExportacion();
}
```

---

## 7. Cómo Modificar la Interfaz (UI)

- Los cambios visuales van en `index.html`
- La lógica de renderizado de tablas y formularios está en:
  - `table-renderer.js`
  - `speaker-form.js`

**Consejo:** Evita modificar `app.js` para cambios puramente visuales.

---

## 8. Notas de Escalabilidad

### Buenas prácticas actuales:

- Separación clara entre **Core** y **UI**
- Funcionalidades avanzadas (audio, covariables flexibles) son **opcionales**
- El archivo `covariate-loader.js` está aislado
- Las exportaciones están centralizadas en un solo archivo

### Recomendaciones para mantener escalabilidad:

- No mezclar lógica de negocio con DOM
- Cada nueva funcionalidad avanzada debe ser **explícitamente activada** por el usuario
- Evitar dependencias externas (mantener Vanilla JS)
- Documentar cualquier cambio importante en `docs/`

---

## 9. Recomendaciones para Agentes Futuros

Si otro agente va a continuar el desarrollo de APU-03, se recomienda seguir este orden:

1. Leer primero este documento (`DEVELOPER-GUIDE.md`)
2. Revisar `APU-03-ARCHITECTURE.md`
3. Revisar `APU-03-DATA-CONTRACTS.md`
4. Entender la separación **Core ↔ UI**
5. Hacer cambios pequeños y probarlos
6. Actualizar la documentación cuando se añada funcionalidad relevante

---

## 10. Contacto y Mantenimiento

Este proyecto forma parte del ecosistema **APU**.

Para mantener la coherencia con el ecosistema, se recomienda:

- Seguir las mismas convenciones de APU-01 y APU-02
- Mantener el enfoque **local-first** y **sin frameworks**
- Priorizar la simplicidad para usuarios no técnicos

---

**Fin del documento**  
Creado para facilitar el mantenimiento y la escalabilidad de APU-03.