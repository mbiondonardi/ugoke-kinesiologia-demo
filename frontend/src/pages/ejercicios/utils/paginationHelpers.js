/**
 * Filtra ejercicios por tipo (Fuerza, Movilidad, etc.)
 * @param {Array} items - Array de ejercicios
 * @param {string|number} tipoId - ID del tipo a filtrar
 * @returns {Array} Ejercicios filtrados
 */
export function filterByTipo(items, tipoId) {
  if (!tipoId) return [];
  return items.filter(item => {
    const itemTipoId = item.tipoEjercicioId ?? item.tipo_ejercicio_id ?? item.tipo?.id;
    return String(itemTipoId) === String(tipoId);
  });
}

/**
 * Busca el ID de un tipo por su label
 * @param {string} label - Label del tipo (ej: "Fuerza")
 * @param {Array} tipos - Array de tipos disponibles
 * @returns {string|undefined} ID del tipo encontrado
 */
export function getTipoIdByLabel(label, tipos = []) {
  if (!label || !tipos || tipos.length === 0) return undefined;
  const tipo = tipos.find(t => 
    String(t.label).toLowerCase() === String(label).toLowerCase()
  );
  return tipo?.value;
}

/**
 * Genera array de números de página para la UI
 * @param {number} currentPage - Página actual
 * @param {number} totalPages - Total de páginas
 * @param {number} maxVisible - Máximo de números visibles
 * @returns {Array} Array con números de página y separadores
 */
export function generatePageNumbers(currentPage, totalPages, maxVisible = 5) {
  if (totalPages <= maxVisible) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const pages = [];
  const halfVisible = Math.floor(maxVisible / 2);

  // Siempre mostrar primera página
  pages.push(1);

  let start = Math.max(2, currentPage - halfVisible);
  let end = Math.min(totalPages - 1, currentPage + halfVisible);

  // Ajustar si estamos cerca del inicio
  if (currentPage <= halfVisible + 1) {
    end = maxVisible - 1;
  }

  // Ajustar si estamos cerca del final
  if (currentPage >= totalPages - halfVisible) {
    start = totalPages - maxVisible + 2;
  }

  // Agregar separador si es necesario
  if (start > 2) {
    pages.push('...');
  }

  // Agregar páginas del medio
  for (let i = start; i <= end; i++) {
    pages.push(i);
  }

  // Agregar separador si es necesario
  if (end < totalPages - 1) {
    pages.push('...');
  }

  // Siempre mostrar última página
  if (totalPages > 1) {
    pages.push(totalPages);
  }

  return pages;
}
