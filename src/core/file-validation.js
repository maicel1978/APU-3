/**
 * file-validation.js
 * Validación defensiva de archivos de entrada de APU-02
 * Parte del Core de APU-03
 */

export const ERRORS = {
  NO_FILES: 'ERR_NO_FILES',
  MISSING_TRANSCRIPT_JSON: 'ERR_MISSING_TRANSCRIPT_JSON',
  MISSING_TRANSCRIPT_CSV: 'ERR_MISSING_TRANSCRIPT_CSV',
  INVALID_SCHEMA: 'ERR_INVALID_SCHEMA',
  MULTIPLE_SESSIONS: 'ERR_MULTIPLE_SESSIONS',
  FILE_TOO_LARGE: 'ERR_FILE_TOO_LARGE',
  UNSUPPORTED_VERSION: 'ERR_UNSUPPORTED_VERSION'
};

const MAX_TOTAL_SIZE = 8 * 1024 * 1024; // 8 MB

export function validateAPU02Files(files) {
  if (!files || files.length === 0) {
    throw new Error(ERRORS.NO_FILES);
  }

  // Buscar cualquier archivo JSON (más flexible)
  console.log('[APU-03 Validation] Archivos recibidos:', files.map(f => f.name));
  
  const jsonFiles = files.filter(f => f.name.toLowerCase().endsWith('.json'));

  console.log('[APU-03 Validation] Archivos JSON detectados:', jsonFiles.map(f => f.name));

  if (jsonFiles.length === 0) {
    throw new Error(ERRORS.MISSING_TRANSCRIPT_JSON);
  }

  if (jsonFiles.length > 1) {
    throw new Error(ERRORS.MULTIPLE_SESSIONS);
  }

  const jsonFile = jsonFiles[0];
  const totalSize = files.reduce((sum, f) => sum + f.size, 0);

  if (totalSize > MAX_TOTAL_SIZE) {
    throw new Error(ERRORS.FILE_TOO_LARGE);
  }

  return {
    valid: true,
    files: {
      json: jsonFile,
      csv: files.find(f => f.name.endsWith('.csv')),
      wav: files.find(f => f.name.endsWith('.wav') || f.name.endsWith('.WAV'))
    }
  };
}

export function validateTranscriptJson(jsonData) {
  if (!jsonData || typeof jsonData !== 'object') {
    throw new Error(ERRORS.INVALID_SCHEMA);
  }

  if (!jsonData.segments || !Array.isArray(jsonData.segments)) {
    throw new Error(ERRORS.INVALID_SCHEMA);
  }

  // Aceptamos tanto schemaVersion 1.0.0 como 2.x (APU-02 real)
  if (jsonData.schemaVersion && 
      !jsonData.schemaVersion.startsWith('1.') && 
      !jsonData.schemaVersion.startsWith('2.')) {
    throw new Error(ERRORS.UNSUPPORTED_VERSION);
  }

  return true;
}