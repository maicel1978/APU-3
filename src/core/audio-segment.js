/**
 * audio-segment.js
 * Utilidades pequeñas para audio opcional en APU-03.
 *
 * APU-03 no prepara ni limpia audio. Solo reproduce localmente WAV preparado,
 * preferiblemente producido por APU-01, usando los timestamps de APU-02.
 */

const WAV_EXT_RE = /\.wav$/i;
const MIN_PLAYABLE_DURATION_SECONDS = 0.05;

export function isSupportedAudioFile(file) {
  return !!file && WAV_EXT_RE.test(file.name || '');
}

export function getSegmentDuration(segment) {
  const start = Number(segment?.start);
  const end = Number(segment?.end);

  if (!Number.isFinite(start) || !Number.isFinite(end)) return 0;
  return Math.max(0, end - start);
}

export function isPlayableSegment(segment) {
  return getSegmentDuration(segment) >= MIN_PLAYABLE_DURATION_SECONDS;
}

export function formatSeconds(seconds) {
  const value = Number(seconds);
  if (!Number.isFinite(value) || value < 0) return '0.0s';
  return `${value.toFixed(1)}s`;
}

export function formatSegmentTime(segment) {
  const start = Number(segment?.start) || 0;
  const end = Number(segment?.end) || 0;
  const duration = getSegmentDuration(segment);
  return `${start.toFixed(1)} - ${end.toFixed(1)} · ${formatSeconds(duration)}`;
}

function normalizeStem(name) {
  return String(name || '')
    .toLowerCase()
    .replace(/\.[^/.]+$/, '')
    .replace(/(_prepared|_transcript|_transcript_transcript|_speakers)$/g, '')
    .replace(/[^a-z0-9]+/g, '');
}

export function getExpectedAudioName(session) {
  return session?.data?.sourceAudio || session?.sourceFiles?.wav?.name || '';
}

export function checkAudioFileMatch(session, file) {
  const expectedName = getExpectedAudioName(session);
  if (!expectedName || !file?.name) {
    return {
      ok: true,
      level: 'unknown',
      message: 'No hay nombre de audio esperado para comparar; verifica manualmente que sea el WAV correcto.'
    };
  }

  if (String(expectedName).toLowerCase() === String(file.name).toLowerCase()) {
    return {
      ok: true,
      level: 'exact',
      message: 'El audio coincide con el nombre registrado por APU-02.'
    };
  }

  const expectedStem = normalizeStem(expectedName);
  const actualStem = normalizeStem(file.name);
  const looksRelated = expectedStem && actualStem && (
    expectedStem.includes(actualStem) || actualStem.includes(expectedStem)
  );

  if (looksRelated) {
    return {
      ok: true,
      level: 'related',
      message: 'El audio parece corresponder a la transcripción, aunque el nombre no coincide exactamente.'
    };
  }

  return {
    ok: false,
    level: 'mismatch',
    message: `El audio cargado (${file.name}) no coincide con el esperado (${expectedName}).`
  };
}
