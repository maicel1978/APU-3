/**
 * session-controller.js
 * Gestión de una única sesión de APU-03
 */

let currentSession = null;
const STORAGE_KEY = 'apu03_session';

export function createSessionController() {
  return {
    loadSession,
    getCurrentSession,
    resetSession,
    saveToLocalStorage,
    loadFromLocalStorage,
    clearSavedSession,
    isSessionLoaded: () => !!currentSession
  };
}

export function loadSession(validatedFiles, jsonData, force = false) {
  if (currentSession && !force) {
    throw new Error('ERR_SESSION_ALREADY_LOADED');
  }

  if (force && currentSession) {
    resetSession();
  }

  // Normalizar segmentos para que siempre tengan start/end y speakerId
  const normalizedSegments = jsonData.segments.map((seg, index) => {
    return {
      id: seg.id || `seg-${String(index + 1).padStart(3, '0')}`,
      start: seg.start ?? seg.timestamp_start ?? 0,
      end: seg.end ?? seg.timestamp_end ?? 0,
      text: seg.text || '',
      speaker: seg.speaker || seg.speaker_id || 'spk_unknown',
      speakerId: null // se asignará después
    };
  });

  const speakers = extractInitialSpeakers(normalizedSegments);

  // Asignar speakerId a cada segmento
  normalizedSegments.forEach(seg => {
    const speaker = speakers.find(s => 
      s.originalLabel === seg.speaker || s.label === seg.speaker
    );
    seg.speakerId = speaker ? speaker.id : speakers[0].id;
  });

  currentSession = {
    id: Date.now().toString(36),
    sourceFiles: validatedFiles,
    data: jsonData,
    speakers: speakers,
    segments: normalizedSegments,
    createdAt: new Date().toISOString()
  };

  return currentSession;
}

function extractInitialSpeakers(segments) {
  const speakerMap = new Map();
  
  segments.forEach(seg => {
    const rawSpeaker = seg.speaker || seg.speaker_id || 'spk_unknown';
    
    if (!speakerMap.has(rawSpeaker)) {
      speakerMap.set(rawSpeaker, {
        id: `spk-${speakerMap.size + 1}`,
        label: rawSpeaker,
        originalLabel: rawSpeaker,
        covariates: {}
      });
    }
  });

  const speakers = Array.from(speakerMap.values());

  // Si solo hay un hablante, usar un nombre más natural
  if (speakers.length === 1) {
    const s = speakers[0];
    if (s.label === 'spk_unknown' || s.label === 'Speaker 1' || s.label === 'Hablante 1') {
      s.label = 'Participante';
    }
  }

  return speakers;
}

export function getCurrentSession() {
  return currentSession;
}

export function resetSession() {
  currentSession = null;
}

// === Persistencia en localStorage ===

export function saveToLocalStorage(session) {
  if (!session) return false;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(createSerializableSession(session)));
    return true;
  } catch (e) {
    console.warn('[APU-03] No se pudo guardar en localStorage:', e);
    return false;
  }
}

function fileToMeta(file) {
  if (!file) return null;
  return {
    name: file.name || '',
    size: file.size || 0,
    type: file.type || '',
    lastModified: file.lastModified || null
  };
}

function createSerializableSession(session) {
  const { wavFile, sourceFiles, ...rest } = session;

  const serializable = {
    ...rest,
    sourceFiles: sourceFiles ? {
      json: fileToMeta(sourceFiles.json),
      csv: fileToMeta(sourceFiles.csv),
      wav: fileToMeta(sourceFiles.wav)
    } : null
  };

  if (wavFile && !serializable.audioMeta) {
    serializable.audioMeta = fileToMeta(wavFile);
  }

  return serializable;
}

export function loadFromLocalStorage() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return null;

    const parsed = JSON.parse(saved);
    // Los objetos File/Blob no sobreviven a JSON/localStorage.
    // Si existe una clave antigua `wavFile`, se descarta para evitar falsos botones de audio.
    parsed.wavFile = null;
    currentSession = parsed;
    return parsed;
  } catch (e) {
    console.warn('[APU-03] Error al cargar sesión guardada:', e);
    return null;
  }
}

export function clearSavedSession() {
  localStorage.removeItem(STORAGE_KEY);
}