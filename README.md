# APU-03 — Refinamiento de Hablantes y Enriquecimiento de Microdatos

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Privacy: Local-First](https://img.shields.io/badge/Privacy-100%25%20Local--First-brightgreen.svg)](https://github.com/maicel1978/APU-03)
[![Status: Beta](https://img.shields.io/badge/Status-Beta%20Avanzada-blue.svg)](https://github.com/maicel1978/APU-03)

Herramienta **local y privada** para **refinamiento manual de hablantes** y **enriquecimiento de microdatos** en transcripciones cualitativas.

Esta aplicación es la tercera unidad del ecosistema APU:

```
APU-01 — Preparación Acústica
 ↓
APU-02 — Transcripción
 ↓
APU-03 — Refinamiento de Hablantes
 ↓
APU-04 — Limpieza textual
```

## 🎯 Objetivo

Permitir a médicos e investigadores (sin conocimientos técnicos profundos) corregir y enriquecer las salidas de APU-02 de forma sencilla, manteniendo **privacidad absoluta**.

---

## ✨ Funcionalidades Principales

### Core
- Carga simple de archivos de APU-02 (`transcript.json`)
- **Edición de texto** por segmento (corrige errores de transcripción)
- Corrección y unión de hablantes
- Añadir covariables por hablante (sexo, edad, rol, grupo)

### Avanzado
- **Audio opcional** (WAV): reproduce segmentos exactos (`start` → `end`)
- **Covariables flexibles**: importa un archivo maestro de variables del estudio
- Cálculo automático de tiempo por hablante y dominancia

### Exportación
- `speakers.json` (con campo `edited`)
- `speakers.csv` (enriquecido)
- `manifest.json`
- Texto por hablante (compatible con NVivo / MAXQDA)
- Solo segmentos editados

---

## 🚀 Inicio Rápido

```bash
# Opción recomendada
python serve.py

# Alternativa
python -m http.server 8080
```

Abre: `http://localhost:8080`

---

## 📁 Estructura del Proyecto

```
APU-03/
├── src/
│   ├── core/           # Lógica de negocio
│   │   ├── covariate-loader.js     # Covariables flexibles
│   │   ├── export-controller.js
│   │   └── ...
│   └── ui/             # Interfaz de usuario
├── docs/               # Documentación completa
├── tests/
├── INICIAME.bat
├── INICIAME.ps1
├── serve.py
├── netlify.toml
├── vercel.json
└── index.html
```

---

## 🔒 Privacidad

- **100% local-first**
- Ningún dato sale del navegador
- Sin telemetría ni CDN obligatoria

---

## 📚 Documentación

| Documento                        | Contenido |
|----------------------------------|---------|
| `docs/APU-03-ARCHITECTURE.md`    | Arquitectura y decisiones técnicas |
| `docs/APU-03-DATA-CONTRACTS.md`  | Esquemas de datos y exportaciones |
| `docs/DEVELOPER-GUIDE.md`        | Guía para desarrolladores y agentes |
| `docs/APU-03-IMPLEMENTATION-PLAN.md` | Plan de desarrollo |

---

## 🛠️ Estado Actual

**Versión:** Beta Avanzada

**Funcionalidades completadas:**
- Edición de texto por segmento
- Gestión de hablantes
- Covariables flexibles (carga explícita)
- Audio opcional con reproducción precisa
- Persistencia de sesión
- Exportaciones completas
- Mejoras de UX

---

## 📜 Licencia

Este proyecto está bajo la **Licencia MIT**.

---

## 🔗 Ecosistema APU

- [APU-01](https://github.com/maicel1978/APU)
- [APU-02](https://github.com/maicel1978/APU-2)
- APU-03 (este repositorio)

---

**Desarrollado como parte del ecosistema APU** para investigación cualitativa clínica con enfoque local-first y privacidad por defecto.