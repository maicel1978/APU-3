/**
 * speaker-form.js
 * Formulario contextual de hablantes y covariables
 */

export function createSpeakerForm(container, onCovariateChange, onSpeakerRename) {
  function renderSpeakers(speakers, session) {
    const hasMultipleSpeakers = session.speakers && session.speakers.length > 1;
    const hasMasterVariables = session.masterVariables && session.masterVariables.length > 0;

    // En sesiones de un solo hablante se mantiene el modo básico: sin panel de hablantes ni covariables.
    if (!hasMultipleSpeakers) {
      container.innerHTML = '';
      return;
    }

    container.innerHTML = `
      <h3 style="margin-top:32px; margin-bottom:12px;">Hablantes</h3>
      <p style="color:#666; font-size:0.9rem; margin-bottom:16px;">
        Revisa y renombra los hablantes detectados. Las covariables solo aparecen si cargaste un archivo maestro de variables.
      </p>
      ${!hasMasterVariables ? `
        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:10px 12px;margin-bottom:16px;color:#475569;font-size:0.9rem;">
          Modo básico: covariables ocultas. Si tu estudio requiere variables clínicas, carga el archivo maestro en la sección opcional avanzada.
        </div>
      ` : ''}
    `;

    speakers.forEach(speaker => {
      const div = document.createElement('div');
      div.style.border = '1px solid #ccc';
      div.style.padding = '16px';
      div.style.marginBottom = '16px';
      div.style.borderRadius = '8px';
      div.style.background = '#fafafa';

      let fieldsHTML = '';

      if (hasMasterVariables) {
        // Renderizado dinámico desde archivo maestro
        fieldsHTML = '<div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">';

        session.masterVariables.forEach(variable => {
          const currentValue = (speaker.covariates && speaker.covariates[variable.name]) || '';

          if (variable.categories && variable.categories.length > 0) {
            let options = `<option value="">—</option>`;
            variable.categories.forEach(cat => {
              const selected = String(currentValue) === String(cat.label) ? ' selected' : '';
              options += `<option value="${cat.label}"${selected}>${cat.label}</option>`;
            });
            fieldsHTML += `
              <div>
                <label style="font-size:0.85rem; color:#555;">${variable.label}</label><br>
                <select data-speaker="${speaker.id}" data-key="${variable.name}" style="width:100%; padding:6px;">
                  ${options}
                </select>
              </div>
            `;
          } else {
            const inputType = String(variable.type || '').toLowerCase().includes('cuantitativa') ? 'number' : 'text';
            fieldsHTML += `
              <div>
                <label style="font-size:0.85rem; color:#555;">${variable.label}</label><br>
                <input type="${inputType}" data-speaker="${speaker.id}" data-key="${variable.name}" 
                       value="${currentValue}" style="width:100%; padding:6px;" placeholder="${variable.unit || ''}">
              </div>
            `;
          }
        });

        fieldsHTML += '</div>';
      }

      div.innerHTML = `
        <div style="display:flex; align-items:center; gap:12px; margin-bottom:${hasMasterVariables ? '12px' : '0'}; flex-wrap:wrap;">
          <label style="font-size:0.85rem; color:#555;">Nombre del hablante</label>
          <input type="text" value="${speaker.label}" 
                 data-speaker-id="${speaker.id}"
                 style="font-weight:600; font-size:1.05rem; width:220px; padding:6px 10px; border:1px solid #ccc; border-radius:4px;">
          <span style="color:#888; font-size:0.8rem;">(${speaker.id})</span>
        </div>
        ${fieldsHTML}
      `;

      // Evento de renombrar hablante
      const nameInput = div.querySelector('input[data-speaker-id]');
      nameInput.addEventListener('change', () => {
        const newName = nameInput.value.trim();
        if (newName && newName !== speaker.label) {
          onSpeakerRename(speaker.id, newName);
        }
      });

      // Eventos de covariables dinámicas
      const inputs = div.querySelectorAll('select, input[data-key]');
      inputs.forEach(el => {
        const key = el.dataset.key;
        if (speaker.covariates && speaker.covariates[key] != null) {
          el.value = speaker.covariates[key];
        }

        el.addEventListener('change', () => {
          let value = el.value;
          if (el.type === 'number' && value) {
            value = Number(value);
          }
          onCovariateChange(speaker.id, key, value);
        });
      });

      container.appendChild(div);
    });
  }

  return { renderSpeakers };
}
