/**
 * Normaliza texto removiendo acentos/tildes para búsquedas
 * @param {string} text - Texto a normalizar
 * @returns {string} - Texto sin acentos
 */
export function removeAccents(text) {
  if (!text || typeof text !== 'string') return text;
  
  return text
    .normalize('NFD') // Descompone caracteres con acentos
    .replace(/[\u0300-\u036f]/g, '') // Remueve los diacríticos
    .toLowerCase(); // Convertir a minúsculas para comparación case-insensitive
}

/**
 * Compara dos textos ignorando acentos y mayúsculas
 * @param {string} text1 
 * @param {string} text2 
 * @returns {boolean}
 */
export function equalsIgnoringAccents(text1, text2) {
  return removeAccents(text1) === removeAccents(text2);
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
