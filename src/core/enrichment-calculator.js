/**
 * enrichment-calculator.js
 * Cálculos automáticos de tiempo, dominancia y pausas
 */

export function calculateSpeakerStats(session) {
  const { segments, speakers } = session;

  const stats = {
    totalDuration: 0,
    speakerDominance: {},
    longPauses: 0,
    speakerDurations: {}
  };

  // Calcular duración total y por hablante
  segments.forEach((seg, index) => {
    const duration = (seg.end || 0) - (seg.start || 0);
    stats.totalDuration += duration;

    const speakerId = seg.speakerId;
    if (!stats.speakerDurations[speakerId]) {
      stats.speakerDurations[speakerId] = 0;
    }
    stats.speakerDurations[speakerId] += duration;

    // Pausas largas (> 3 segundos)
    if (index > 0) {
      const prev = segments[index - 1];
      const pause = (seg.start || 0) - (prev.end || 0);
      if (pause > 3) stats.longPauses++;
    }
  });

  // Calcular dominancia
  Object.keys(stats.speakerDurations).forEach(id => {
    const dur = stats.speakerDurations[id];
    stats.speakerDominance[id] = stats.totalDuration > 0 
      ? +(dur / stats.totalDuration).toFixed(4) 
      : 0;
  });

  // Añadir stats al session
  session.stats = stats;
  return stats;
}

export function getSpeakerTime(session, speakerId) {
  if (!session.stats) calculateSpeakerStats(session);
  return session.stats.speakerDurations[speakerId] || 0;
}