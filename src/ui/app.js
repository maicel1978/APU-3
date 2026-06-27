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
import { checkAudioFileMatch, getSegmentDuration, isPlayableSegment, isSupportedAudioFile } from '../core/audio-segment.js';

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
let activeAudioStopHandler = null;
let activeAudioTimer = null;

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
    if (badgeAudio) badgeAudio.style.display = currentSession.wavFile ? 'inline' : 'none';
  } else {
    if (badgeJson) badgeJson.style.display = 'none';
    if (badgeAudio) badgeAudio.style.display = 'none';
  }
}

function persistCurrentSession({ recalculateStats = false } = {}) {
  if (!currentSession) return false;
  if (recalculateStats) {
    calculateSpeakerStats(currentSession);
  }
  return sessionController.saveToLocalStorage(currentSession);
}

function showSessionStatus(prefix = '✅ Sesión cargada') {
  if (!currentSession) return;
  const editedCount = currentSession.segments.filter(s => s.edited).length;
  const audioNote = currentSession.audioMeta && !currentSession.wavFile
    ? ' • audio no restaurado'
    : currentSession.wavFile
      ? ' • audio cargado'
      : '';
  showStatus(`${prefix}: ${currentSession.segments.length} segmentos • ${currentSession.speakers.length} hablantes • ${editedCount} editados${audioNote}`);
}

function updateSessionSummary() {
  const summaryEl = document.getElementById('session-summary');
  if (!summaryEl) return;

  if (!currentSession) {
    summaryEl.style.display = 'none';
    summaryEl.textContent = '';
    return;
  }

  const editedCount = currentSession.segments.filter(segment => segment.edited).length;
  const hasMasterVariables = currentSession.masterVariables && currentSession.masterVariables.length > 0;
  const audioState = currentSession.wavFile
    ? 'audio cargado'
    : currentSession.audioMeta
      ? 'audio pendiente de recargar'
      : 'sin audio';
  const variableState = hasMasterVariables
    ? `${currentSession.masterVariables.length} variables cargadas`
    : 'modo básico sin covariables';

  summaryEl.textContent = `Resumen: ${currentSession.segments.length} segmentos · ${currentSession.speakers.length} hablante(s) · ${editedCount} editado(s) · ${audioState} · ${variableState}`;
  summaryEl.style.display = 'block';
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

    const replaceCurrentSession = currentSession
      ? confirm('Ya existe una sesión cargada. ¿Deseas reemplazarla?')
      : false;

    if (currentSession && !replaceCurrentSession) {
      return;
    }

    try {
      currentSession = sessionController.loadSession(validation.files, jsonData, replaceCurrentSession);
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

  if (!currentSession) {
    alert('Primero debes cargar una transcripción de APU-02 antes de cargar audio.');
    showStatus('Carga primero la transcripción JSON; el audio es opcional y se carga después.', 'error');
    return;
  }

  if (!isSupportedAudioFile(file)) {
    alert('Por favor carga un archivo WAV preparado por APU-01.');
    return;
  }

  stopActiveSegmentPlayback();

  currentSession.wavFile = file;
  currentSession.audioMeta = {
    name: file.name,
    size: file.size,
    type: file.type,
    lastModified: file.lastModified,
    expectedFromTranscript: currentSession.data?.sourceAudio || null
  };

  const audioContainer = document.getElementById('audio-player-container');
  const audioPlayer = document.getElementById('audio-player');

  if (audioPlayer.src) {
    URL.revokeObjectURL(audioPlayer.src);
  }

  const url = URL.createObjectURL(file);
  audioPlayer.src = url;
  audioContainer.style.display = 'block';

  const match = checkAudioFileMatch(currentSession, file);
  if (!match.ok) {
    showStatus(`⚠️ ${match.message} Verifica que pertenezca a la misma sesión.`, 'error');
  } else if (match.level === 'unknown') {
    showStatus(`✅ Audio cargado. ${match.message}`);
  } else {
    showStatus('✅ Audio WAV cargado correctamente. Ahora puedes reproducir segmentos.');
  }

  updateStatusBadges();
  renderAll();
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
    currentSession.masterVariablesProject = result.project;
    currentSession.masterVariablesMeta = {
      name: file.name,
      size: file.size,
      type: file.type,
      lastModified: file.lastModified,
      schema: result.schema
    };

    persistCurrentSession();
    showStatus(`✅ ${result.variables.length} variables cargadas del estudio.`);

    // Refrescamos la interfaz para mostrar campos dinámicos solo si corresponde.
    renderAll();

  } catch (error) {
    console.error('[APU-03] Error al cargar archivo maestro:', error);
    
    let message = 'Error al cargar el archivo de variables.';
    
    if (error.message.includes('INVALID_FILE')) {
      message = 'El archivo debe ser .json o .clinical válido.';
    } else if (error.message.includes('INVALID_JSON')) {
      message = 'El archivo no contiene JSON válido.';
    } else if (error.message.includes('INVALID_STRUCTURE')) {
      message = 'El archivo maestro debe tener estructura Clinical VarOps: project + variables[].';
    } else if (error.message.includes('NO_VARIABLES')) {
      message = 'El archivo maestro no contiene variables definidas.';
    } else if (error.message.includes('INVALID_VARIABLE')) {
      message = `Hay una variable incompleta o inválida en el archivo maestro. ${error.message}`;
    } else if (error.message.includes('DUPLICATE_VARIABLE')) {
      message = `Hay variables duplicadas en el archivo maestro. ${error.message}`;
    }
    
    alert(message);
    showStatus('Error al cargar el archivo de variables.', 'error');
  }
}

function requestSpeakerMerge(sourceSpeakerId) {
  if (!currentSession || currentSession.speakers.length < 2) return;

  const sourceSpeaker = currentSession.speakers.find(speaker => speaker.id === sourceSpeakerId);
  const targets = currentSession.speakers.filter(speaker => speaker.id !== sourceSpeakerId);
  if (!sourceSpeaker || targets.length === 0) return;

  const overlay = document.createElement('div');
  overlay.style.position = 'fixed';
  overlay.style.inset = '0';
  overlay.style.background = 'rgba(15, 23, 42, 0.35)';
  overlay.style.display = 'flex';
  overlay.style.alignItems = 'center';
  overlay.style.justifyContent = 'center';
  overlay.style.zIndex = '9999';

  const dialog = document.createElement('div');
  dialog.style.background = '#fff';
  dialog.style.borderRadius = '10px';
  dialog.style.padding = '20px';
  dialog.style.maxWidth = '420px';
  dialog.style.width = 'calc(100% - 32px)';
  dialog.style.boxShadow = '0 18px 45px rgba(15, 23, 42, 0.25)';

  dialog.innerHTML = `
    <h3 style="margin:0 0 8px 0;">Unir hablantes</h3>
    <p style="margin:0 0 14px 0; color:#475569; font-size:0.92rem;">
      Vas a unir <strong>${sourceSpeaker.label}</strong> con otro hablante. Los segmentos del hablante seleccionado se reasignarán.
    </p>
    <label style="font-size:0.85rem; color:#334155;">Unir con:</label>
    <select id="merge-target-select" style="width:100%; margin-top:4px; padding:8px; border:1px solid #cbd5e1; border-radius:6px;">
      ${targets.map(speaker => `<option value="${speaker.id}">${speaker.label} (${speaker.id})</option>`).join('')}
    </select>
    <div style="display:flex; gap:8px; justify-content:flex-end; margin-top:18px;">
      <button id="merge-cancel-btn">Cancelar</button>
      <button id="merge-confirm-btn" style="background:#334155;color:white;border:none;padding:8px 12px;border-radius:6px;">Unir hablantes</button>
    </div>
  `;

  overlay.appendChild(dialog);
  document.body.appendChild(overlay);

  const close = () => overlay.remove();

  dialog.querySelector('#merge-cancel-btn').addEventListener('click', close);
  overlay.addEventListener('click', event => {
    if (event.target === overlay) close();
  });

  dialog.querySelector('#merge-confirm-btn').addEventListener('click', () => {
    const targetId = dialog.querySelector('#merge-target-select').value;
    const targetSpeaker = currentSession.speakers.find(speaker => speaker.id === targetId);

    if (!targetSpeaker) {
      close();
      return;
    }

    const confirmed = confirm(`¿Confirmas unir "${targetSpeaker.label}" dentro de "${sourceSpeaker.label}"?`);
    if (!confirmed) return;

    mergeSpeakers(currentSession, sourceSpeakerId, targetId);
    calculateSpeakerStats(currentSession);
    renderAll();
    showStatus('Hablantes unidos y guardados automáticamente.');
    close();
  });
}

function renderAll() {
  if (!currentSession) return;

  // Tabla
  if (!tableRenderer) {
    tableRenderer = createTableRenderer(
      tableContainer,
      (segmentId, newLabel) => {
        updateSpeakerLabel(currentSession, segmentId, newLabel);
        persistCurrentSession({ recalculateStats: true });
        tableRenderer.updateSpeakerInTable(segmentId, newLabel);
      },
      (speakerId) => {
        requestSpeakerMerge(speakerId);
      },
      (segmentId, newText) => {
        // Edición de texto
        const segment = currentSession.segments.find(s => s.id === segmentId);
        if (segment) {
          segment.text = newText;
          segment.edited = true;   // ← Marca correcta de edición
          persistCurrentSession();

          // Feedback visual de guardado
          showStatus('Cambios guardados automáticamente', 'info');
          setTimeout(() => {
            if (currentSession) {
              showSessionStatus();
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
        persistCurrentSession();
        showStatus('Covariable guardada automáticamente.');
      },
      (speakerId, newLabel) => {
        // Renombrar hablante desde el formulario
        const speaker = currentSession.speakers.find(s => s.id === speakerId);
        if (speaker) {
          speaker.label = newLabel;
          currentSession.segments.forEach(segment => {
            if (segment.speakerId === speakerId) {
              segment.speaker = newLabel;
            }
          });
          persistCurrentSession({ recalculateStats: true });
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

  updateSessionSummary();

  // Guardar automáticamente en localStorage
  persistCurrentSession();
}

function stopActiveSegmentPlayback() {
  const audioPlayer = document.getElementById('audio-player');

  if (activeAudioStopHandler && audioPlayer) {
    audioPlayer.removeEventListener('timeupdate', activeAudioStopHandler);
  }

  if (activeAudioTimer) {
    clearTimeout(activeAudioTimer);
  }

  activeAudioStopHandler = null;
  activeAudioTimer = null;

  if (audioPlayer && !audioPlayer.paused) {
    audioPlayer.pause();
  }
}

function playSegmentAudio(start, end, { openEnded = false } = {}) {
  const audioPlayer = document.getElementById('audio-player');
  const numericStart = Number(start);

  if (!audioPlayer || !currentSession?.wavFile) {
    alert('No hay archivo de audio cargado para reproducir.');
    return;
  }

  if (!Number.isFinite(numericStart) || numericStart < 0) {
    showStatus('Este segmento no tiene un inicio de audio válido.', 'error');
    return;
  }

  let effectiveEnd = Number(end);
  let shouldStopAtEnd = Number.isFinite(effectiveEnd) && effectiveEnd > numericStart;

  // Caso especial: último segmento sin `end` válido. APU-02 a veces deja el último
  // segmento con start=end; en ese caso permitimos escuchar desde start hasta el final del WAV.
  if (openEnded && (!shouldStopAtEnd)) {
    effectiveEnd = Number(audioPlayer.duration);
    shouldStopAtEnd = Number.isFinite(effectiveEnd) && effectiveEnd > numericStart;
  }

  if (!openEnded && !isPlayableSegment({ start: numericStart, end: effectiveEnd })) {
    showStatus('Este segmento no tiene duración reproducible.', 'error');
    return;
  }

  stopActiveSegmentPlayback();

  const tolerance = 0.06; // 60 ms: útil para revisión cualitativa, no análisis acústico exacto.

  audioPlayer.currentTime = numericStart;

  if (shouldStopAtEnd) {
    const duration = getSegmentDuration({ start: numericStart, end: effectiveEnd });

    activeAudioStopHandler = () => {
      if (audioPlayer.currentTime >= (effectiveEnd - tolerance)) {
        stopActiveSegmentPlayback();
      }
    };

    audioPlayer.addEventListener('timeupdate', activeAudioStopHandler);

    activeAudioTimer = setTimeout(() => {
      stopActiveSegmentPlayback();
    }, Math.max(120, duration * 1000 + 250));
  } else if (openEnded) {
    // Si el navegador aún no conoce duration, se reproduce hasta que el audio termine naturalmente.
    showStatus('Reproduciendo último segmento desde su inicio hasta el final del audio.');
  }

  audioPlayer.play().catch(() => {
    stopActiveSegmentPlayback();
    showStatus('No se pudo iniciar la reproducción. Haz clic nuevamente o revisa el archivo WAV.', 'error');
  });
}

// === Soporte de reproducción de audio precisa (start → end) ===
document.addEventListener('play-segment', (e) => {
  const { start, end, openEnded } = e.detail;
  playSegmentAudio(start, end, { openEnded });
});

// Inicialización
document.addEventListener('DOMContentLoaded', () => {
  initUI();

  // Verificar si hay sesión guardada
  const savedSession = sessionController.loadFromLocalStorage();
  if (savedSession) {
    // `loadFromLocalStorage` lee una sesión candidata; no debe bloquear la carga de una nueva transcripción.
    sessionController.resetSession();
    const persistenceDiv = document.getElementById('persistence-buttons');
    persistenceDiv.style.display = 'block';

    document.getElementById('load-saved-btn').addEventListener('click', () => {
      currentSession = savedSession;
      if (currentSession.audioMeta && !currentSession.wavFile) {
        showStatus('✅ Sesión anterior cargada. Para reproducir audio, vuelve a cargar el archivo de audio opcional.');
      } else {
        showStatus('✅ Sesión anterior cargada desde el navegador.');
      }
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