/**
 * export-controller.test.mjs
 * Pruebas mínimas de exportaciones confiables.
 */

import assert from 'node:assert/strict';
import {
  buildCSVOutput,
  buildEditedOnlyOutput,
  buildJSONOutput,
  buildManifestOutput,
  collectCovariateKeys,
  csvEscape
} from '../src/core/export-controller.js';

console.log('🧪 Ejecutando pruebas de exportación de APU-03...');

const session = {
  id: 'test-session',
  sourceFiles: {
    json: { name: 'entrevista.json' },
    csv: { name: 'entrevista.csv' }
  },
  audioMeta: { name: 'entrevista.wav', size: 1000, type: 'audio/wav' },
  masterVariablesMeta: { name: 'variables.json', size: 500, type: 'application/json' },
  masterVariables: [
    { name: 'grupo_estudio', label: 'Grupo del estudio', type: 'Nominal' },
    { name: 'rol_clinico', label: 'Rol clínico', type: 'Nominal' }
  ],
  speakers: [
    {
      id: 'spk-1',
      label: 'Paciente, principal',
      covariates: {
        grupo_estudio: 'Intervención',
        rol_clinico: 'Paciente'
      }
    },
    {
      id: 'spk-2',
      label: 'Entrevistador "A"',
      covariates: {
        rol_clinico: 'Médico'
      }
    }
  ],
  segments: [
    {
      id: 'seg-001',
      start: 0,
      end: 2.5,
      text: 'Hola, "buenos días"',
      speakerId: 'spk-1',
      speaker: 'Paciente, principal',
      edited: true
    },
    {
      id: 'seg-002',
      start: 3,
      end: 4,
      text: 'Segunda línea\ncon salto',
      speakerId: 'spk-2',
      speaker: 'Entrevistador "A"'
    }
  ]
};

assert.equal(csvEscape('a,b "c"'), '"a,b ""c"""');
assert.deepEqual(collectCovariateKeys(session.speakers), ['grupo_estudio', 'rol_clinico']);

const csv = buildCSVOutput(session);
assert.ok(csv.startsWith('"id","start","end","text","speakerId","label","grupo_estudio","rol_clinico","edited"'));
assert.ok(csv.includes('"Hola, ""buenos días"""'));
assert.ok(csv.includes('"Paciente, principal"'));
assert.ok(csv.includes('"Entrevistador ""A"""'));
assert.ok(csv.includes('"Segunda línea\ncon salto"'));

const json = buildJSONOutput(session);
assert.equal(json.schemaVersion, '3.0.0');
assert.equal(json.segments[0].edited, true);
assert.equal(json.segments[1].edited, false);
assert.equal(json.covariateSchema.length, 2);
assert.ok(json.stats.totalDuration > 0);

const manifest = buildManifestOutput(session);
assert.equal(manifest.sourceFiles.transcript, 'entrevista.json');
assert.equal(manifest.sourceFiles.audio, 'entrevista.wav');
assert.equal(manifest.sourceFiles.masterVariables, 'variables.json');
assert.equal(manifest.counts.editedSegments, 1);
assert.equal(manifest.audio.persistedAsBinary, false);

const editedOnly = buildEditedOnlyOutput(session);
assert.equal(editedOnly.count, 1);
assert.equal(editedOnly.segments[0].id, 'seg-001');

console.log('✅ Pruebas de exportación completadas exitosamente.');
