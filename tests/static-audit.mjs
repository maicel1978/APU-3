/**
 * static-audit.mjs
 * Auditoría estática mínima de APU-03
 */

import fs from 'fs';
import path from 'path';

const requiredFiles = [
  'src/core/file-validation.js',
  'src/core/session-controller.js',
  'src/core/speaker-manager.js',
  'src/core/enrichment-calculator.js',
  'src/core/export-controller.js',
  'src/ui/app.js',
  'src/ui/table-renderer.js',
  'src/ui/speaker-form.js',
  'index.html',
  'netlify.toml',
  'vercel.json'
];

let passed = 0;
let failed = 0;

console.log('🔍 Auditoría estática de APU-03\n');

requiredFiles.forEach(file => {
  if (fs.existsSync(file)) {
    console.log(`✅ ${file}`);
    passed++;
  } else {
    console.log(`❌ FALTA: ${file}`);
    failed++;
  }
});

console.log(`\nResultado: ${passed} correctos, ${failed} faltantes`);

if (failed > 0) {
  process.exit(1);
} else {
  console.log('✅ Auditoría estática aprobada.');
}