/**
 * table-renderer.js
 * Renderizado y edición de la tabla de segmentos
 */

export function createTableRenderer(container, onSpeakerChange, onMergeRequest, onTextChange) {
  let tableEl = null;
  const editedSegments = new Set(); // Para marcar segmentos editados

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

    session.segments.forEach(segment => {
      const row = document.createElement('tr');

      const speaker = session.speakers.find(s => s.id === segment.speakerId) || 
                      { label: segment.speaker || 'Desconocido' };

      const isEdited = editedSegments.has(segment.id);
      const bgColor = isEdited ? '#fefce8' : '#fff'; // Fondo amarillo claro si fue editado

      row.innerHTML = `
        <td style="padding:8px;border-bottom:1px solid #eee;">${segment.id}</td>
        <td style="padding:8px;border-bottom:1px solid #eee;">${segment.start.toFixed(1)} - ${segment.end.toFixed(1)}</td>
        <td style="padding:8px;border-bottom:1px solid #eee;max-width:420px;">
          <textarea data-segment-id="${segment.id}" 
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
          ${session.wavFile ? `<button data-play="${segment.id}" style="font-size:0.85rem;">▶ Reproducir</button>` : ''}
        </td>
      `;

      // === Evento de edición de texto ===
      const textarea = row.querySelector('textarea');
      textarea.addEventListener('blur', (e) => {
        const newText = e.target.value.trim();
        if (newText !== segment.text) {
          editedSegments.add(segment.id);
          onTextChange(segment.id, newText);
          // Actualizar fondo
          e.target.style.background = '#fefce8';
        }
      });

      // === Evento de cambio de hablante ===
      const speakerInput = row.querySelector('input[type="text"]');
      speakerInput.addEventListener('change', (e) => {
        onSpeakerChange(segment.id, e.target.value.trim());
      });

      // === Eventos de botones ===
      const buttons = row.querySelectorAll('button');
      buttons.forEach(btn => {
        if (btn.dataset.merge) {
          btn.addEventListener('click', () => onMergeRequest(segment.speakerId));
        }
        if (btn.dataset.play) {
          btn.addEventListener('click', () => {
            // Dispara evento global para reproducir (start → end)
            const event = new CustomEvent('play-segment', { 
              detail: { 
                segmentId: segment.id, 
                start: segment.start,
                end: segment.end 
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