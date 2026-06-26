/**
 * export-controller.js
 * Generación de todas las salidas de APU-03
 */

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
    const output = {
      schemaVersion: "3.0.0",
      ecosystem: "APU",
      unit: "APU-03",
      stage: "speaker-refinement",
      sourceSession: session.id,
      speakers: session.speakers,
      segments: session.segments.map(seg => ({
        ...seg,
        edited: !!seg.edited
      })),
      stats: session.stats || {}
    };
    download('speakers.json', JSON.stringify(output, null, 2), 'application/json');
  }

  function exportCSV() {
    let csv = 'id,start,end,text,speakerId,label,sexo,rol,edad,grupo,edited\n';

    session.segments.forEach(seg => {
      const speaker = session.speakers.find(s => s.id === seg.speakerId) || {};
      const cov = speaker.covariates || {};

      const row = [
        seg.id,
        seg.start,
        seg.end,
        `"${(seg.text || '').replace(/"/g, '""')}"`,
        seg.speakerId || '',
        speaker.label || '',
        cov.sexo || '',
        cov.rol || '',
        cov.edad || '',
        cov.grupo || '',
        seg.edited ? 'true' : 'false'
      ].join(',');

      csv += row + '\n';
    });

    download('speakers.csv', csv, 'text/csv');
  }

  function exportManifest() {
    const manifest = {
      schemaVersion: "3.0.0",
      ecosystem: "APU",
      unit: "APU-03",
      stage: "speaker-refinement",
      sourceFiles: ["transcript.json", "transcript.csv"],
      outputFiles: ["speakers.json", "speakers.csv"],
      privacy: {
        processedLocally: true,
        networkUpload: false
      },
      processingDate: new Date().toISOString(),
      sessionId: session.id
    };
    download('manifest.json', JSON.stringify(manifest, null, 2), 'application/json');
  }

  function exportTextBySpeaker() {
    let content = `=== APU-03 — Exportación por hablante ===\n`;
    content += `Sesión: ${session.id}\nFecha: ${new Date().toLocaleString()}\n\n`;

    session.speakers.forEach(speaker => {
      content += `\n=== ${speaker.label.toUpperCase()} ===\n`;

      const speakerSegments = session.segments
        .filter(s => s.speakerId === speaker.id)
        .sort((a, b) => a.start - b.start);

      speakerSegments.forEach(seg => {
        const start = new Date(seg.start * 1000).toISOString().substr(11, 8);
        const end = new Date(seg.end * 1000).toISOString().substr(11, 8);
        const editedMark = seg.edited ? ' [EDITADO]' : '';
        content += `[${start} - ${end}]${editedMark} ${seg.text}\n`;
      });
    });

    if (session.stats && session.stats.longPauses > 0) {
      content += `\n=== PAUSAS IMPORTANTES (> 3s) ===\n`;
      content += `Total de pausas largas detectadas: ${session.stats.longPauses}\n`;
    }

    download('entrevista_por_hablante.txt', content);
  }

  // Exportar solo los segmentos que fueron editados
  function exportEditedOnly() {
    const editedSegments = session.segments.filter(s => s.edited);

    if (editedSegments.length === 0) {
      alert('No hay segmentos editados para exportar.');
      return;
    }

    const output = {
      schemaVersion: "3.0.0",
      ecosystem: "APU",
      unit: "APU-03",
      stage: "speaker-refinement",
      note: "Solo segmentos editados",
      segments: editedSegments
    };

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