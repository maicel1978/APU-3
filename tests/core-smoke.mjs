/**
 * core-smoke.mjs
 * Smoke test básico para APU-03 Core
 * Ejecutar: node tests/core-smoke.mjs
 */

import { validateAPU02Files } from '../src/core/file-validation.js';
import { createSessionController } from '../src/core/session-controller.js';
import { calculateSpeakerStats } from '../src/core/enrichment-calculator.js';

console.log('🧪 Ejecutando smoke test de APU-03 Core...\n');

try {
  // Test 1: Validación de archivos
  const mockFiles = [
    { name: 'transcript.json', size: 1024 },
    { name: 'transcript.csv', size: 512 }
  ];
  const result = validateAPU02Files(mockFiles);
  console.log('✅ Validación de archivos: OK');

  // Test 2: Sesión
  const controller = createSessionController();
  const mockJson = {
    schemaVersion: "2.0.0",
    segments: [
      { id: "seg-001", start: 0, end: 4.2, text: "Hola", speaker: "Speaker 1" }
    ]
  };
  const session = controller.loadSession(result.files, mockJson);
  console.log('✅ Creación de sesión: OK');

  // Test 3: Estadísticas
  calculateSpeakerStats(session);
  console.log('✅ Cálculo de estadísticas: OK');

  console.log('\n✅ Smoke test completado exitosamente.');
  process.exit(0);
} catch (error) {
  console.error('❌ Error en smoke test:', error.message);
  process.exit(1);
}