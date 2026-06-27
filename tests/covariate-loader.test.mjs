/**
 * covariate-loader.test.mjs
 * Pruebas mínimas para Clinical VarOps en APU-03.
 */

import assert from 'node:assert/strict';
import {
  COVARIATE_LOADER_ERRORS,
  loadMasterVariablesFile,
  validateAndNormalizeClinicalVarOps
} from '../src/core/covariate-loader.js';

console.log('🧪 Ejecutando pruebas Clinical VarOps de APU-03...');

const validClinical = {
  project: {
    name: 'Protocolo de prueba',
    specialty: 'Pediatría',
    date: '2026-06-26'
  },
  variables: [
    {
      name: 'sexo',
      type: 'Nominal Dicotómica',
      description: 'Sexo biológico del paciente',
      metadata: {
        question: '¿Cuál es el sexo biológico?',
        unit: '',
        range: { min: '', max: '' },
        categories: [
          { label: 'Masculino', synonyms: ['m', '1'] },
          { label: 'Femenino', synonyms: ['f', '2'] }
        ]
      }
    },
    {
      name: 'edad',
      type: 'Cuantitativa Discreta',
      description: 'Edad cronológica en años cumplidos',
      metadata: {
        question: '¿Qué edad tiene el paciente?',
        unit: 'años',
        range: { min: '0', max: '115' },
        categories: []
      }
    }
  ]
};

const normalized = validateAndNormalizeClinicalVarOps(validClinical);
assert.equal(normalized.project.name, 'Protocolo de prueba');
assert.equal(normalized.variables.length, 2);
assert.equal(normalized.variables[0].label, '¿Cuál es el sexo biológico?');
assert.equal(normalized.variables[1].range.max, '115');
assert.deepEqual(normalized.variables[0].categories[0].synonyms, ['m', '1']);

const fileLike = {
  name: 'protocolo.clinical',
  async text() {
    return JSON.stringify(validClinical);
  }
};

const loaded = await loadMasterVariablesFile(fileLike);
assert.equal(loaded.success, true);
assert.equal(loaded.schema, 'Clinical VarOps');
assert.equal(loaded.variables[0].name, 'sexo');

assert.throws(
  () => validateAndNormalizeClinicalVarOps({ variables: [] }),
  error => error.message.includes(COVARIATE_LOADER_ERRORS.INVALID_STRUCTURE)
);

assert.throws(
  () => validateAndNormalizeClinicalVarOps({
    project: {},
    variables: [{ ...validClinical.variables[0], name: 'Sexo Malo' }]
  }),
  error => error.message.includes(COVARIATE_LOADER_ERRORS.INVALID_VARIABLE)
);

assert.throws(
  () => validateAndNormalizeClinicalVarOps({
    project: {},
    variables: [{ ...validClinical.variables[1], metadata: { ...validClinical.variables[1].metadata, range: { min: '120', max: '10' } } }]
  }),
  error => error.message.includes(COVARIATE_LOADER_ERRORS.INVALID_VARIABLE)
);

assert.throws(
  () => validateAndNormalizeClinicalVarOps({
    project: {},
    variables: [{ ...validClinical.variables[0], metadata: { ...validClinical.variables[0].metadata, categories: [] } }]
  }),
  error => error.message.includes(COVARIATE_LOADER_ERRORS.INVALID_VARIABLE)
);

console.log('✅ Pruebas Clinical VarOps completadas exitosamente.');
