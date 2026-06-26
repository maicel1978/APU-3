/**
 * speaker-manager.js
 * Gestión de corrección y unión de hablantes
 */

export function updateSpeakerLabel(session, segmentId, newLabel) {
  const segment = session.segments.find(s => s.id === segmentId);
  if (!segment) return false;

  // Actualizar o crear nuevo speaker
  let speaker = session.speakers.find(s => s.label === newLabel);
  if (!speaker) {
    speaker = {
      id: `spk-${session.speakers.length + 1}`,
      label: newLabel,
      originalLabel: segment.speaker,
      covariates: {}
    };
    session.speakers.push(speaker);
  }

  segment.speakerId = speaker.id;
  segment.speaker = newLabel; // compatibilidad
  return true;
}

export function mergeSpeakers(session, speakerIdA, speakerIdB) {
  if (speakerIdA === speakerIdB) return false;

  const speakerA = session.speakers.find(s => s.id === speakerIdA);
  const speakerB = session.speakers.find(s => s.id === speakerIdB);
  if (!speakerA || !speakerB) return false;

  // Reasignar todos los segmentos de B a A
  session.segments.forEach(seg => {
    if (seg.speakerId === speakerIdB) {
      seg.speakerId = speakerIdA;
      seg.speaker = speakerA.label;
    }
  });

  // Actualizar label de A si es necesario
  speakerA.label = speakerA.label || speakerB.label;

  // Eliminar speaker B
  session.speakers = session.speakers.filter(s => s.id !== speakerIdB);

  return true;
}

export function getSpeakerById(session, speakerId) {
  return session.speakers.find(s => s.id === speakerId);
}

export function addCovariate(session, speakerId, key, value) {
  const speaker = session.speakers.find(s => s.id === speakerId);
  if (!speaker) return false;

  if (!speaker.covariates) speaker.covariates = {};
  speaker.covariates[key] = value;
  return true;
}