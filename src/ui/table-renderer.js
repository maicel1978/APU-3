/**
 * table-renderer.js
 * Renderizado y edición de la tabla de segmentos
 */

import { formatSegmentTime, isPlayableSegment } from '../core/audio-segment.js';

export function createTableRenderer(container, onSpeakerChange, onMergeRequest, onTextChange) {
  let tableEl = null;

  function render(session) {
    container.innerHTML = '';

    const table = document.createElement('table');
    table.style.width = '100%';
    table.style.borderCollapse = 'collapse';
    table.style.marginTop = '16px';

    const hasMultipleSpeakers = session.speakers.length > 1;

    const thead = document.createElement('thead');
    thead.innerHTML = `
      <tr>
        <th style="text-align:left;padding:8px;border-bottom:1px solid #ccc;">ID</th>
        <th style="text-align:left;padding:8px;border-bottom:1px solid #ccc;">Tiempo</th>
        <th style="text-align:left;padding:8px;border-bottom:1px solid #ccc;">Texto (editable)</th>
        ${hasMultipleSpeakers ? `<th style="text-align:left;padding:8px;border-bottom:1px solid #ccc;">Hablante</th>` : ''}
        <th style="padding:8px;border-bottom:1px solid #ccc;">Acciones</th>
      </tr>
    `;
    table.appendChild(thead);

    const tbody = document.createElement('tbody');

    session.segments.forEach((segment, index) => {
      const row = document.createElement('tr');

      const speaker = session.speakers.find(s => s.id === segment.speakerId) || 
                      { label: segment.speaker || 'Desconocido' };

      const isEdited = !!segment.edited;
      const bgColor = isEdited ? '#fefce8' : '#fff'; // Fondo amarillo claro si fue editado
      const isLastSegment = index === session.segments.length - 1;
      const canPlayExactSegment = session.wavFile && isPlayableSegment(segment);
      const canPlayOpenLastSegment = session.wavFile && !isPlayableSegment(segment) && isLastSegment && Number.isFinite(Number(segment.start));

      row.innerHTML = `
        <td style="padding:8px;border-bottom:1px solid #eee;">${segment.id}</td>
        <td style="padding:8px;border-bottom:1px solid #eee;">${formatSegmentTime(segment)}</td>
        <td style="padding:8px;border-bottom:1px solid #eee;max-width:420px;">
          <textarea data-segment-id="${segment.id}"
                    spellcheck="true"
                    lang="es"
                    autocomplete="on"
                    autocapitalize="sentences"
                    style="width:100%;min-height:42px;padding:6px;border:1px solid #ddd;border-radius:4px;background:${bgColor};font-size:0.95rem;"
                    >${segment.text}</textarea>
        </td>
        ${hasMultipleSpeakers ? `
        <td style="padding:8px;border-bottom:1px solid #eee;">
          <input type="text" value="${speaker.label}" 
                 data-segment-id="${segment.id}"
                 style="width:140px;padding:4px;">
        </td>` : ''}
        <td style="padding:8px;border-bottom:1px solid #eee; display:flex; gap:4px; flex-wrap:wrap;">
          ${session.speakers.length > 1 ? `<button data-merge="${segment.speakerId}" style="font-size:0.85rem;">Unir</button>` : ''}
          ${canPlayExactSegment ? `<button data-play="${segment.id}" style="font-size:0.85rem;">▶ Reproducir segmento</button>` : ''}
          ${canPlayOpenLastSegment ? `<button data-play-open="${segment.id}" title="El último segmento no tiene fin registrado; se reproducirá desde su inicio hasta el final del audio" style="font-size:0.85rem;">▶ Reproducir hasta el final</button>` : ''}
          ${session.wavFile && !canPlayExactSegment && !canPlayOpenLastSegment ? `<span title="Este segmento no tiene duración reproducible" style="font-size:0.8rem;color:#94a3b8;">Sin duración</span>` : ''}
        </td>
      `;

      // === Evento de edición de texto ===
      const textarea = row.querySelector('textarea');
      textarea.addEventListener('blur', (e) => {
        const newText = e.target.value.trim();
        if (newText !== segment.text) {
          onTextChange(segment.id, newText);
          // Actualizar fondo
          e.target.style.background = '#fefce8';
        }
      });

      // === Evento de cambio de hablante ===
      const speakerInput = row.querySelector('input[type="text"]');
      if (speakerInput) {
        speakerInput.addEventListener('change', (e) => {
          onSpeakerChange(segment.id, e.target.value.trim());
        });
      }

      // === Eventos de botones ===
      const buttons = row.querySelectorAll('button');
      buttons.forEach(btn => {
        if (btn.dataset.merge) {
          btn.addEventListener('click', () => onMergeRequest(segment.speakerId));
        }
        if (btn.dataset.play || btn.dataset.playOpen) {
          btn.addEventListener('click', () => {
            // Dispara evento global para reproducir (start → end). En el último segmento
            // sin end válido se envía openEnded para reproducir hasta el final del audio.
            const event = new CustomEvent('play-segment', {
              detail: {
                segmentId: segment.id,
                start: segment.start,
                end: btn.dataset.playOpen ? null : segment.end,
                openEnded: !!btn.dataset.playOpen
              }
            });
            document.dispatchEvent(event);
          });
        }
      });

      tbody.appendChild(row);
    });

    table.appendChild(tbody);
    container.appendChild(table);
    tableEl = table;
  }

  function updateSpeakerInTable(segmentId, newLabel) {
    if (!tableEl) return;
    const input = tableEl.querySelector(`input[data-segment-id="${segmentId}"]`);
    if (input) input.value = newLabel;
  }

  return { render, updateSpeakerInTable };
}