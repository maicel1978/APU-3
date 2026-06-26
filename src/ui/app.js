/**
 * app.js
 * Punto de entrada de la interfaz de APU-03
 */

import { validateAPU02Files, validateTranscriptJson } from '../core/file-validation.js';
import { getFriendlyError } from '../core/error-handler.js';
import { createSessionController } from '../core/session-controller.js';
import { updateSpeakerLabel, mergeSpeakers, addCovariate } from '../core/speaker-manager.js';
import { calculateSpeakerStats } from '../core/enrichment-calculator.js';
import { createTableRenderer } from './table-renderer.js';
import { createSpeakerForm } from './speaker-form.js';
import { createSearch } from './search.js';
import { createExportController } from '../core/export-controller.js';
import { loadMasterVariablesFile } from '../core/covariate-loader.js';

const sessionController = createSessionController();

const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('file-input');
const tableContainer = document.getElementById('table-container');
const speakerContainer = document.getElementById('speaker-container');
const searchInput = document.getElementById('search-input');
const statusEl = document.getElementById('status');
const exportButtons = document.getElementById('export-buttons');

let tableRenderer = null;
let speakerForm = null;
let currentSession = null;

function showStatus(msg, type = 'info') {
  statusEl.textContent = msg;
  statusEl.style.color = type === 'error' ? '#b91c1c' : '#166534';
  statusEl.style.fontWeight = type === 'error' ? '600' : 'normal';

  // Actualizar guía según estado
  const guide = document.getElementById('guide-text');
  if (guide) {
    if (msg.includes('Sesión cargada')) {
      guide.textContent = 'Paso 2: Puedes editar el texto y los hablantes. Cuando termines, exporta los resultados.';
    } else if (msg.includes('Audio cargado')) {
      guide.textContent = 'Audio listo. Usa el botón ▶ en cada segmento para reproducirlo.';
    }
  }
}

// Función para actualizar badges de estado
function updateStatusBadges() {
  const badgeJson = document.getElementById('badge-json');
  const badgeAudio = document.getElementById('badge-audio');

  if (currentSession) {
    if (badgeJson) badgeJson.style.display = 'inline';
    if (currentSession.wavFile && badgeAudio) badgeAudio.style.display = 'inline';
  }
}

function initUI() {
  // Drag & drop
  dropZone.addEventListener('dragover', e => {
    e.preventDefault();
    dropZone.style.borderColor = '#3b82f6';
  });

  dropZone.addEventListener('dragleave', () => {
    dropZone.style.borderColor = '#ccc';
  });

  dropZone.addEventListener('drop', async (e) => {
    e.preventDefault();
    dropZone.style.borderColor = '#ccc';
    
    const droppedFiles = e.dataTransfer.files;
    console.log('[APU-03] Archivos recibidos:', Array.from(droppedFiles).map(f => f.name));
    
    await handleFiles(droppedFiles);
  });

  fileInput.addEventListener('change', () => {
    console.log('[APU-03] Archivos seleccionados vía botón:', Array.from(fileInput.files).map(f => f.name));
    handleFiles(fileInput.files);
  });

  // === Carga separada de Audio (Opcional) ===
  const audioDropZone = document.getElementById('audio-drop-zone');
  const audioFileInput = document.getElementById('audio-file-input');

  audioDropZone.addEventListener('dragover', e => {
    e.preventDefault();
    audioDropZone.style.borderColor = '#3b82f6';
  });

  audioDropZone.addEventListener('dragleave', () => {
    audioDropZone.style.borderColor = '#64748b';
  });

  audioDropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    audioDropZone.style.borderColor = '#64748b';
    handleAudioFile(e.dataTransfer.files[0]);
  });

  audioFileInput.addEventListener('change', () => {
    handleAudioFile(audioFileInput.files[0]);
  });

  // === Carga de Archivo Maestro de Variables (Opcional y Avanzado) ===
  const masterDropZone = document.getElementById('master-drop-zone');
  const masterFileInput = document.getElementById('master-file-input');

  if (masterDropZone && masterFileInput) {
    masterDropZone.addEventListener('dragover', e => {
      e.preventDefault();
      masterDropZone.style.borderColor = '#ca8a04';
    });

    masterDropZone.addEventListener('dragleave', () => {
      masterDropZone.style.borderColor = '#854d0e';
    });

    masterDropZone.addEventListener('drop', (e) => {
      e.preventDefault();
      masterDropZone.style.borderColor = '#854d0e';
      handleMasterFile(e.dataTransfer.files[0]);
    });

    masterFileInput.addEventListener('change', () => {
      handleMasterFile(masterFileInput.files[0]);
    });
  }

  // Exportaciones
  exportButtons.addEventListener('click', (e) => {
    if (e.target.tagName === 'BUTTON' && currentSession) {
      const exportController = createExportController(currentSession);
      
      const action = e.target.dataset.export;
      
      if (action === 'json') exportController.exportJSON();
      else if (action === 'csv') exportController.exportCSV();
      else if (action === 'manifest') exportController.exportManifest();
      else if (action === 'text') exportController.exportTextBySpeaker();
      else if (action === 'edited') exportController.exportEditedOnly();

      // Confirmación de exportación
      showStatus('✅ Exportación completada.', 'info');
      setTimeout(() => {
        if (currentSession) {
          showStatus(`✅ Sesión cargada: ${currentSession.segments.length} segmentos • ${currentSession.speakers.length} hablantes`);
        }
      }, 1800);
    }
  });
}

async function handleFiles(fileList) {
  try {
    const filesArray = Array.from(fileList);
    
    console.log('%c[APU-03 DEBUG] ===== INICIO DE CARGA =====', 'color:#3b82f6');
    console.log('[APU-03 DEBUG] Cantidad de archivos:', filesArray.length);
    
    filesArray.forEach((file, i) => {
      console.log(`[APU-03 DEBUG] Archivo ${i+1}:`, {
        name: file.name,
        size: file.size,
        type: file.type,
        extension: file.name.split('.').pop()
      });
    });

    showStatus('Validando archivos...');
    const validation = validateAPU02Files(filesArray);

    const jsonFile = validation.files.json;
    const jsonText = await jsonFile.text();
    const jsonData = JSON.parse(jsonText);

    validateTranscriptJson(jsonData);

    try {
      currentSession = sessionController.loadSession(validation.files, jsonData);
    } catch (e) {
      if (e.message === 'ERR_SESSION_ALREADY_LOADED') {
        const replace = confirm('Ya existe una sesión cargada. ¿Deseas reemplazarla?');
        if (replace) {
          currentSession = sessionController.loadSession(validation.files, jsonData, true);
        } else {
          return;
        }
      } else {
        throw e;
      }
    }
    calculateSpeakerStats(currentSession);

    // Cargar WAV opcionalmente
    if (validation.files.wav) {
      currentSession.wavFile = validation.files.wav;
      showStatus(`✅ Sesión cargada: ${currentSession.segments.length} segmentos • ${currentSession.speakers.length} hablantes (+ WAV)`);
      
      // Mostrar reproductor de audio
      const audioContainer = document.getElementById('audio-player-container');
      const audioPlayer = document.getElementById('audio-player');
      
      if (audioContainer && audioPlayer) {
        const url = URL.createObjectURL(validation.files.wav);
        audioPlayer.src = url;
        audioContainer.style.display = 'block';
      }
      updateStatusBadges();
    } else {
      showStatus(`✅ Sesión cargada: ${currentSession.segments.length} segmentos • ${currentSession.speakers.length} hablantes`);
      updateStatusBadges();
    }

    // Actualizar badges cuando se carga audio
    if (validation.files.wav) {
      updateStatusBadges();
    }

    renderAll();
    updateStatusBadges();
  } catch (err) {
    console.error('[APU-03 Error]', err);
    
    const friendly = getFriendlyError(err);
    
    // Mostrar error detallado en pantalla
    const errorHtml = `
      <div style="background:#fef2f2;border:1px solid #fecaca;padding:16px;border-radius:8px;margin:16px 0;">
        <strong style="color:#b91c1c;">❌ ${friendly.title}</strong><br>
        <span style="color:#7f1d1d;">${friendly.message}</span><br>
        <small style="color:#991b1b;">💡 ${friendly.suggestion}</small>
      </div>
    `;
    
    statusEl.innerHTML = errorHtml;
    statusEl.style.color = 'inherit';
  }
}

// Función para manejar el audio opcional
function handleAudioFile(file) {
  if (!file) return;

  if (!file.name.toLowerCase().endsWith('.wav')) {
    alert('Por favor carga un archivo WAV.');
    return;
  }

  currentSession.wavFile = file;

  const audioContainer = document.getElementById('audio-player-container');
  const audioPlayer = document.getElementById('audio-player');

  const url = URL.createObjectURL(file);
  audioPlayer.src = url;
  audioContainer.style.display = 'block';

  // Validación básica: advertir si el audio no parece coincidir con el JSON
  const jsonFileName = currentSession.sourceFiles?.json?.name || '';
  const audioBase = file.name.replace(/\.[^/.]+$/, "").toLowerCase();
  const jsonBase = jsonFileName.replace(/\.[^/.]+$/, "").toLowerCase();

  if (jsonFileName && !audioBase.includes(jsonBase) && !jsonBase.includes(audioBase)) {
    showStatus('⚠️ El audio y la transcripción parecen no coincidir. Verifica que pertenezcan a la misma sesión.', 'error');
  } else {
    showStatus('✅ Audio cargado correctamente. Ahora puedes reproducir segmentos.');
  }
}

// Función para manejar el archivo maestro de variables
async function handleMasterFile(file) {
  if (!file || !currentSession) {
    alert('Primero debes cargar una sesión de APU-02.');
    return;
  }

  try {
    showStatus('Cargando archivo maestro de variables...');
    const result = await loadMasterVariablesFile(file);

    currentSession.masterVariables = result.variables;

    showStatus(`✅ ${result.variables.length} variables cargadas del estudio.`);

    // Refrescamos el formulario de hablantes con las nuevas variables
    if (speakerForm) {
      speakerForm.renderSpeakers(currentSession.speakers, currentSession);
    }

  } catch (error) {
    console.error('[APU-03] Error al cargar archivo maestro:', error);
    
    let message = 'Error al cargar el archivo de variables.';
    
    if (error.message.includes('INVALID_FILE')) {
      message = 'El archivo debe ser un .json válido.';
    } else if (error.message.includes('INVALID_STRUCTURE')) {
      message = 'El archivo maestro no tiene la estructura esperada.';
    } else if (error.message.includes('NO_VARIABLES')) {
      message = 'El archivo maestro no contiene variables definidas.';
    }
    
    alert(message);
    showStatus('Error al cargar el archivo de variables.', 'error');
  }
}

function renderAll() {
  if (!currentSession) return;

  // Tabla
  if (!tableRenderer) {
    tableRenderer = createTableRenderer(
      tableContainer,
      (segmentId, newLabel) => {
        updateSpeakerLabel(currentSession, segmentId, newLabel);
        tableRenderer.updateSpeakerInTable(segmentId, newLabel);
      },
      (speakerId) => {
        const otherId = prompt('ID del hablante con el que unir:');
        if (otherId) {
          mergeSpeakers(currentSession, speakerId, otherId);
          renderAll();
        }
      },
      (segmentId, newText) => {
        // Edición de texto
        const segment = currentSession.segments.find(s => s.id === segmentId);
        if (segment) {
          segment.text = newText;
          segment.edited = true;   // ← Marca correcta de edición

          // Feedback visual de guardado
          showStatus('Cambios guardados automáticamente', 'info');
          setTimeout(() => {
            if (currentSession) {
              showStatus(`✅ Sesión cargada: ${currentSession.segments.length} segmentos • ${currentSession.speakers.length} hablantes`);
            }
          }, 1400);
        }
      }
    );
  }
  tableRenderer.render(currentSession);

  // Formulario de hablantes
  if (!speakerForm) {
    speakerForm = createSpeakerForm(
      speakerContainer,
      (speakerId, key, value) => {
        addCovariate(currentSession, speakerId, key, value);
      },
      (speakerId, newLabel) => {
        // Renombrar hablante desde el formulario
        const speaker = currentSession.speakers.find(s => s.id === speakerId);
        if (speaker) {
          speaker.label = newLabel;
          renderAll(); // Refrescar toda la interfaz
        }
      }
    );
  }
  speakerForm.renderSpeakers(currentSession.speakers, currentSession);

  // Búsqueda
  if (searchInput) {
    createSearch(searchInput, tableContainer);
  }

  exportButtons.style.display = 'block';

  // Guardar automáticamente en localStorage
  sessionController.saveToLocalStorage(currentSession);
}

// === Soporte de reproducción de audio precisa (start → end) ===
document.addEventListener('play-segment', (e) => {
  const { start, end } = e.detail;
  const audioPlayer = document.getElementById('audio-player');

  if (audioPlayer && currentSession?.wavFile) {
    audioPlayer.currentTime = start;
    audioPlayer.play().catch(() => {});

    // Detener automáticamente al llegar al final del segmento (con tolerancia)
    const stopHandler = () => {
      const tolerance = 0.08; // 80ms de tolerancia
      if (audioPlayer.currentTime >= (end - tolerance)) {
        audioPlayer.pause();
        audioPlayer.removeEventListener('timeupdate', stopHandler);
      }
    };
    audioPlayer.addEventListener('timeupdate', stopHandler);

    // Fallback por si el segmento es el último
    setTimeout(() => {
      if (!audioPlayer.paused && audioPlayer.currentTime >= (end - 0.1)) {
        audioPlayer.pause();
      }
    }, (end - start) * 1000 + 300);
  } else {
    alert('No hay archivo de audio cargado para reproducir.');
  }
});

// Inicialización
document.addEventListener('DOMContentLoaded', () => {
  initUI();

  // Verificar si hay sesión guardada
  const savedSession = sessionController.loadFromLocalStorage();
  if (savedSession) {
    const persistenceDiv = document.getElementById('persistence-buttons');
    persistenceDiv.style.display = 'block';

    document.getElementById('load-saved-btn').addEventListener('click', () => {
      currentSession = savedSession;
      showStatus('✅ Sesión anterior cargada desde el navegador.');
      renderAll();
      persistenceDiv.style.display = 'none';
    });

    document.getElementById('clear-saved-btn').addEventListener('click', () => {
      sessionController.clearSavedSession();
      persistenceDiv.style.display = 'none';
      showStatus('Sesión guardada eliminada.');
    });

    // Botón para reiniciar sesión actual
    document.getElementById('reset-session-btn').addEventListener('click', () => {
      if (confirm('¿Estás seguro de que quieres reiniciar la sesión actual? Se perderán los cambios no guardados.')) {
        sessionController.resetSession();
        currentSession = null;
        location.reload(); // forma más limpia de reiniciar
      }
    });
  }

  showStatus('Listo para cargar archivos de APU-02.');
});