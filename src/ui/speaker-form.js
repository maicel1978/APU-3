/**
 * speaker-form.js
 * Formulario avanzado de hablantes y covariables
 */

export function createSpeakerForm(container, onCovariateChange, onSpeakerRename) {
  function renderSpeakers(speakers, session) {
    const hasMultipleSpeakers = session.speakers && session.speakers.length > 1;
    const hasMasterVariables = session.masterVariables && session.masterVariables.length > 0;

    // La sección completa de Hablantes y Covariables solo se muestra si:
    // - Hay más de un hablante, Y
    // - El usuario cargó explícitamente un archivo maestro de variables
    if (!hasMultipleSpeakers || !hasMasterVariables) {
      container.innerHTML = '';
      return;
    }

    container.innerHTML = `
      <h3 style="margin-top:32px; margin-bottom:12px;">Hablantes y Covariables</h3>
      <p style="color:#666; font-size:0.9rem; margin-bottom:16px;">
        Edita el nombre del hablante y añade datos importantes para el análisis.
      </p>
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
              options += `<option value="${cat.label}">${cat.label}</option>`;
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
            const inputType = variable.type === 'cuantitativa' ? 'number' : 'text';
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

      } else {
        // Renderizado por defecto (covariables fijas)
        fieldsHTML = `
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
            <div>
              <label style="font-size:0.85rem; color:#555;">Sexo</label><br>
              <select data-speaker="${speaker.id}" data-key="sexo" style="width:100%; padding:6px;">
                <option value="">—</option>
                <option value="masculino">Masculino</option>
                <option value="femenino">Femenino</option>
                <option value="otro">Otro</option>
              </select>
            </div>
            <div>
              <label style="font-size:0.85rem; color:#555;">Edad</label><br>
              <input type="number" data-speaker="${speaker.id}" data-key="edad" 
                     style="width:100%; padding:6px;" placeholder="Ej: 45">
            </div>
            <div>
              <label style="font-size:0.85rem; color:#555;">Rol</label><br>
              <input type="text" data-speaker="${speaker.id}" data-key="rol" 
                     style="width:100%; padding:6px;" placeholder="entrevistador / paciente">
            </div>
            <div>
              <label style="font-size:0.85rem; color:#555;">Grupo</label><br>
              <input type="text" data-speaker="${speaker.id}" data-key="grupo" 
                     style="width:100%; padding:6px;" placeholder="intervención / control">
            </div>
          </div>
        `;
      }

      div.innerHTML = `
        <div style="display:flex; align-items:center; gap:12px; margin-bottom:12px;">
          <input type="text" value="${speaker.label}" 
                 data-speaker-id="${speaker.id}"
                 style="font-weight:600; font-size:1.05rem; width:220px; padding:6px 10px; border:1px solid #ccc; border-radius:4px;">
          <span style="color:#888; font-size:0.8rem;">(${speaker.id})</span>
        </div>
        ${fieldsHTML}
      `;

      // Evento de renombrar hablante
      const nameInput = div.querySelector('input[type="text"]');
      nameInput.addEventListener('change', () => {
        const newName = nameInput.value.trim();
        if (newName && newName !== speaker.label) {
          onSpeakerRename(speaker.id, newName);
        }
      });

      // Eventos de covariables
      const inputs = div.querySelectorAll('select, input[data-key]');
      inputs.forEach(el => {
        const key = el.dataset.key;
        if (speaker.covariates && speaker.covariates[key] != null) {
          el.value = speaker.covariates[key];
        }

        el.addEventListener('change', () => {
          let value = el.value;
          if (key === 'edad' && value) {
            value = parseInt(value, 10);
          }
          onCovariateChange(speaker.id, key, value);
        });
      });

      container.appendChild(div);
    });
  }

  return { renderSpeakers };
}