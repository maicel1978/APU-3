/**
 * search.js
 * Búsqueda simple en la tabla de segmentos
 */

export function createSearch(inputElement, tableContainer) {
  inputElement.addEventListener('input', () => {
    const term = inputElement.value.toLowerCase().trim();
    const rows = tableContainer.querySelectorAll('tbody tr');

    rows.forEach(row => {
      const text = row.textContent.toLowerCase();
      row.style.display = text.includes(term) ? '' : 'none';
    });
  });
}