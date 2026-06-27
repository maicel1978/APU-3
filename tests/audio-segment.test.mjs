/**
 * audio-segment.test.mjs
 * Pruebas mínimas para audio opcional por segmento.
 */

import assert from 'node:assert/strict';
import {
  checkAudioFileMatch,
  formatSegmentTime,
  getExpectedAudioName,
  getSegmentDuration,
  isPlayableSegment,
  isSupportedAudioFile
} from '../src/core/audio-segment.js';

console.log('🧪 Ejecutando pruebas de audio por segmento de APU-03...');

assert.equal(isSupportedAudioFile({ name: 'entrevista_prepared.wav' }), true);
assert.equal(isSupportedAudioFile({ name: 'entrevista.mp3' }), false);

assert.equal(getSegmentDuration({ start: 1, end: 4.2 }), 3.2);
assert.equal(getSegmentDuration({ start: 4.2, end: 4.2 }), 0);
assert.equal(isPlayableSegment({ start: 1, end: 1.02 }), false);
assert.equal(isPlayableSegment({ start: 1, end: 1.1 }), true);
assert.equal(formatSegmentTime({ start: 0, end: 4.2 }), '0.0 - 4.2 · 4.2s');

const session = {
  data: { sourceAudio: 'oncologia_p001_prepared.wav' },
  sourceFiles: {}
};

assert.equal(getExpectedAudioName(session), 'oncologia_p001_prepared.wav');
assert.equal(checkAudioFileMatch(session, { name: 'oncologia_p001_prepared.wav' }).level, 'exact');
assert.equal(checkAudioFileMatch(session, { name: 'oncologia_p001.wav' }).level, 'related');
assert.equal(checkAudioFileMatch(session, { name: 'otra_entrevista.wav' }).ok, false);

console.log('✅ Pruebas de audio por segmento completadas exitosamente.');
