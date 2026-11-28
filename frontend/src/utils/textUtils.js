/**
 * Normaliza texto removiendo acentos/tildes para búsquedas
 * @param {string} text - Texto a normalizar
 * @returns {string} - Texto sin acentos en minúsculas
 */
export function removeAccents(text) {
  if (!text || typeof text !== 'string') return '';
  
  return text
    .normalize('NFD') // Descompone caracteres con acentos
    .replace(/[\u0300-\u036f]/g, '') // Remueve los diacríticos
    .toLowerCase(); // Convertir a minúsculas
}

/**
 * Verifica si text contiene searchTerm ignorando acentos y mayúsculas
 * @param {string} text 
 * @param {string} searchTerm 
 * @returns {boolean}
 */
export function includesIgnoringAccents(text, searchTerm) {
  if (!text || !searchTerm) return false;
  return removeAccents(text).includes(removeAccents(searchTerm));
}

/**
 * Verifica si text comienza con searchTerm ignorando acentos y mayúsculas
 * @param {string} text 
 * @param {string} searchTerm 
 * @returns {boolean}
 */
export function startsWithIgnoringAccents(text, searchTerm) {
  if (!text || !searchTerm) return false;
  return removeAccents(text).startsWith(removeAccents(searchTerm));
}
