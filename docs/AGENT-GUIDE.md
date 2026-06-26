# AGENT GUIDE — APU-03

**Versión:** 2026-06-26  
**Propósito:** Proporcionar contexto claro y preciso para que agentes de IA o desarrolladores puedan trabajar en APU-03 sin generar confusiones ni decisiones incorrectas.

---

## 1. Propósito de este Documento

Este documento existe para reducir el riesgo de confusión en agentes de IA. Contiene las **reglas del juego**, suposiciones correctas y limitaciones importantes del proyecto.

**Importante:**  
Si eres un agente de IA, **lee primero este documento** antes de proponer cambios o escribir código.

---

## 2. Suposiciones Correctas que Puede Hacer una IA

Una IA **puede asumir** lo siguiente:

- APU-03 es una aplicación **100% local** y **sin frameworks**.
- La funcionalidad de **covariables flexibles** **solo se activa** cuando el usuario carga explícitamente un archivo maestro de variables.
- Las covariables flexibles **no deben activarse automáticamente** (ni por número de hablantes ni por cantidad de segmentos).
- El sistema debe funcionar correctamente **aunque no se cargue ningún archivo maestro**.
- La aplicación debe mantenerse **simple** para usuarios no técnicos (médicos e investigadores).
- Se debe priorizar la **claridad** sobre la sofisticación técnica.

---

## 3. Reglas de Activación de Funcionalidades Avanzadas

| Funcionalidad              | ¿Se activa automáticamente? | Condición para activarse |
|---------------------------|-----------------------------|--------------------------|
| **Audio opcional**        | No                          | El usuario carga explícitamente un archivo WAV |
| **Covariables flexibles** | No                          | El usuario carga explícitamente un archivo maestro de variables |
| **Persistencia**          | Sí                          | Siempre está activa (localStorage) |

**Regla de oro:**  
**Nada avanzado debe activarse sin acción explícita del usuario.**

---

## 4. Flujo Recomendado de Uso

El flujo ideal que debe seguir un usuario es:

1. **Cargar transcripción** (`transcript.json` de APU-02)
2. **(Opcional)** Cargar audio WAV
3. **(Opcional y avanzado)** Cargar archivo maestro de variables
4. Editar texto y hablantes
5. Exportar resultados

Una IA **no debe** proponer cambiar este orden ni hacer que las funcionalidades opcionales aparezcan por defecto.

---

## 5. Qué es Modificable y Qué No

| Componente                        | Nivel de Modificabilidad | Comentario |
|-----------------------------------|---------------------------|----------|
| `src/core/`                       | Alta                      | Se puede extender con cuidado |
| `src/ui/`                         | Media-Alta                | Cambios visuales permitidos |
| Lógica de activación de covariables flexibles | **Baja**            | No modificar sin justificación fuerte |
| Comportamiento por defecto (sin archivo maestro) | **Muy Baja**     | Debe mantenerse simple |
| Estructura de carpetas            | Baja                      | Mantener coherencia con APU-01 y APU-02 |
| `index.html` (estructura general) | Media                     | Cambios visuales permitidos |

---

## 6. Errores Comunes que Debe Evitar una IA

Una IA **debe evitar** cometer los siguientes errores:

- Asumir que las covariables flexibles siempre están disponibles.
- Hacer que el archivo maestro de variables se cargue automáticamente.
- Cambiar el nombre de los hablantes por defecto ("Participante") sin que el usuario lo solicite.
- Añadir campos de covariables fijos adicionales sin considerar el sistema de variables dinámicas.
- Modificar la lógica de `covariate-loader.js` sin entender su propósito.
- Proponer funcionalidades que rompan la simplicidad para usuarios no técnicos.

---

## 7. Cómo Extender el Proyecto de Forma Segura

Si quieres añadir una nueva funcionalidad, sigue este orden:

1. Pregúntate: **¿Esta funcionalidad debe ser opcional o siempre activa?**
2. Si es avanzada → debe requerir carga explícita por parte del usuario.
3. Crea el archivo en `src/core/` si es lógica.
4. Crea/modifica archivos en `src/ui/` si es interfaz.
5. Actualiza el `DEVELOPER-GUIDE.md` si el cambio es relevante.
6. Actualiza este documento (`AGENT-GUIDE.md`) si cambia alguna regla importante.

---

## 8. Referencias Obligatorias

Antes de hacer cambios importantes, una IA debe revisar:

- `docs/DEVELOPER-GUIDE.md`
- `docs/APU-03-ARCHITECTURE.md`
- `docs/APU-03-DATA-CONTRACTS.md`
- `src/core/covariate-loader.js` (si toca covariables)

---

## 9. Resumen para Agentes de IA

| Pregunta                              | Respuesta |
|---------------------------------------|---------|
| ¿Puedo activar covariables flexibles automáticamente? | **No** |
| ¿Debo mantener la simplicidad para usuarios no técnicos? | **Sí** |
| ¿Las funcionalidades avanzadas deben ser explícitas? | **Sí** |
| ¿Puedo modificar la lógica de activación de covariables flexibles? | **Solo con justificación fuerte** |
| ¿Debo priorizar claridad sobre complejidad? | **Sí** |

---

## 10. Nota Final

Este documento existe para proteger la **coherencia y simplicidad** del proyecto.  
Cualquier cambio que vaya en contra de las reglas aquí establecidas debe ser **explícitamente justificado**.

---

**Fin del documento**  
Creado para que agentes de IA y desarrolladores trabajen de forma alineada con la visión del proyecto.