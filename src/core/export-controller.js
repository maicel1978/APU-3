/**
 * export-controller.js
 * Generación de todas las salidas de APU-03
 */

import { calculateSpeakerStats } from './enrichment-calculator.js';

export function csvEscape(value) {
  const text = value == null ? '' : String(value);
  return `"${text.replace(/"/g, '""')}"`;
}

export function collectCovariateKeys(speakers = []) {
  const keys = new Set();

  speakers.forEach(speaker => {
    const covariates = speaker.covariates || {};
    Object.keys(covariates).forEach(key => keys.add(key));
  });

  return Array.from(keys).sort((a, b) => a.localeCompare(b));
}

function getFileName(fileOrMeta) {
  return fileOrMeta?.name || null;
}

function ensureFreshStats(session) {
  calculateSpeakerStats(session);
  return session.stats || {};
}

export function buildJSONOutput(session) {
  const stats = ensureFreshStats(session);

  return {
    schemaVersion: '3.0.0',
    ecosystem: 'APU',
    unit: 'APU-03',
    stage: 'speaker-refinement',
    sourceSession: session.id,
    speakers: session.speakers,
    segments: session.segments.map(seg => ({
      ...seg,
      edited: !!seg.edited
    })),
    covariateProject: session.masterVariablesProject || null,
    covariateSchema: session.masterVariables || [],
    stats
  };
}

export function buildCSVOutput(session) {
  ensureFreshStats(session);

  const covariateKeys = collectCovariateKeys(session.speakers);
  const headers = [
    'id',
    'start',
    'end',
    'text',
    'speakerId',
    'label',
    ...covariateKeys,
    'edited'
  ];

  const rows = session.segments.map(seg => {
    const speaker = session.speakers.find(s => s.id === seg.speakerId) || {};
    const covariates = speaker.covariates || {};

    return [
      seg.id,
      seg.start,
      seg.end,
      seg.text || '',
      seg.speakerId || '',
      speaker.label || '',
      ...covariateKeys.map(key => covariates[key] ?? ''),
      seg.edited ? 'true' : 'false'
    ].map(csvEscape).join(',');
  });

  return [headers.map(csvEscape).join(','), ...rows].join('\n') + '\n';
}

export function buildManifestOutput(session) {
  ensureFreshStats(session);

  const sourceFiles = {
    transcript: getFileName(session.sourceFiles?.json),
    csv: getFileName(session.sourceFiles?.csv),
    audio: getFileName(session.audioMeta) || getFileName(session.sourceFiles?.wav),
    masterVariables: getFileName(session.masterVariablesMeta)
  };

  return {
    schemaVersion: '3.0.0',
    ecosystem: 'APU',
    unit: 'APU-03',
    stage: 'speaker-refinement',
    sessionId: session.id,
    sourceFiles,
    outputFiles: [
      'speakers.json',
      'speakers.csv',
      'manifest.json',
      'entrevista_por_hablante.txt',
      'segmentos_editados.json'
    ],
    masterVariablesProject: session.masterVariablesProject || null,
    counts: {
      speakers: session.speakers.length,
      segments: session.segments.length,
      editedSegments: session.segments.filter(seg => seg.edited).length,
      covariates: collectCovariateKeys(session.speakers).length
    },
    audio: {
      loadedDuringSession: !!session.wavFile,
      persistedAsBinary: false,
      note: 'El audio se usa localmente para reproducción; el binario no se exporta ni se guarda en localStorage.'
    },
    privacy: {
      processedLocally: true,
      networkUpload: false
    },
    processingDate: new Date().toISOString(),
    stats: session.stats || {}
  };
}

export function buildTextBySpeakerOutput(session) {
  ensureFreshStats(session);

  let content = `=== APU-03 — Exportación por hablante ===\n`;
  content += `Sesión: ${session.id}\nFecha: ${new Date().toLocaleString()}\n\n`;

  session.speakers.forEach(speaker => {
    content += `\n=== ${(speaker.label || speaker.id).toUpperCase()} ===\n`;

    const speakerSegments = session.segments
      .filter(s => s.speakerId === speaker.id)
      .sort((a, b) => a.start - b.start);

    speakerSegments.forEach(seg => {
      const start = new Date((seg.start || 0) * 1000).toISOString().substr(11, 8);
      const end = new Date((seg.end || 0) * 1000).toISOString().substr(11, 8);
      const editedMark = seg.edited ? ' [EDITADO]' : '';
      content += `[${start} - ${end}]${editedMark} ${seg.text || ''}\n`;
    });
  });

  if (session.stats && session.stats.longPauses > 0) {
    content += `\n=== PAUSAS IMPORTANTES (> 3s) ===\n`;
    content += `Total de pausas largas detectadas: ${session.stats.longPauses}\n`;
  }

  return content;
}

export function buildEditedOnlyOutput(session) {
  const editedSegments = session.segments.filter(s => s.edited);

  return {
    schemaVersion: '3.0.0',
    ecosystem: 'APU',
    unit: 'APU-03',
    stage: 'speaker-refinement',
    note: 'Solo segmentos editados',
    count: editedSegments.length,
    segments: editedSegments.map(seg => ({
      ...seg,
      edited: true
    }))
  };
}

export function createExportController(session) {
  function download(filename, content, type = 'text/plain') {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  function exportJSON() {
    const output = buildJSONOutput(session);
    download('speakers.json', JSON.stringify(output, null, 2), 'application/json');
  }

  function exportCSV() {
    const csv = buildCSVOutput(session);
    download('speakers.csv', csv, 'text/csv;charset=utf-8');
  }

  function exportManifest() {
    const manifest = buildManifestOutput(session);
    download('manifest.json', JSON.stringify(manifest, null, 2), 'application/json');
  }

  function exportTextBySpeaker() {
    download('entrevista_por_hablante.txt', buildTextBySpeakerOutput(session));
  }

  // Exportar solo los segmentos que fueron editados
  function exportEditedOnly() {
    const output = buildEditedOnlyOutput(session);

    if (output.count === 0) {
      alert('No hay segmentos editados para exportar.');
      return;
    }

    download('segmentos_editados.json', JSON.stringify(output, null, 2), 'application/json');
  }

  return {
    exportJSON,
    exportCSV,
    exportManifest,
    exportTextBySpeaker,
    exportEditedOnly
  };
}
