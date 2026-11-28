import CryptoJS from "crypto-js";

// Clave de cifrado - usar variable de entorno ENCRYPTION_KEY en producción
const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || "ugoke-demo-encryption-key-local-only-32-chars";

// Cache de descifrado para mejorar rendimiento
const decryptCache = new Map();
const CACHE_MAX_SIZE = 1000;
const CACHE_TTL = 60000; // 1 minuto

/**
 * Cifra un valor usando AES-256
 * @param {string} text - Texto a cifrar
 * @returns {string} - Texto cifrado en base64
 */
export function encrypt(text) {
  if (!text || text === null || text === undefined) return text;
  if (typeof text !== "string") text = String(text);
  
  try {
    const encrypted = CryptoJS.AES.encrypt(text, ENCRYPTION_KEY).toString();
    return encrypted;
  } catch (error) {
    console.error("Error al cifrar:", error);
    throw error;
  }
}

/**
 * Descifra un valor cifrado con AES-256 (con cache para mejorar rendimiento)
 * @param {string} encryptedText - Texto cifrado
 * @returns {string} - Texto original
 */
export function decrypt(encryptedText) {
  if (!encryptedText || encryptedText === null || encryptedText === undefined) return encryptedText;
  if (typeof encryptedText !== "string") return encryptedText;
  
  // Verificar cache
  const cached = decryptCache.get(encryptedText);
  if (cached && (Date.now() - cached.timestamp) < CACHE_TTL) {
    return cached.value;
  }
  
  try {
    const decrypted = CryptoJS.AES.decrypt(encryptedText, ENCRYPTION_KEY);
    const result = decrypted.toString(CryptoJS.enc.Utf8);

    if (!result) {
      return encryptedText;
    }
    
    // Guardar en cache
    if (decryptCache.size >= CACHE_MAX_SIZE) {
      // Limpiar cache si está lleno
      const firstKey = decryptCache.keys().next().value;
      decryptCache.delete(firstKey);
    }
    decryptCache.set(encryptedText, { value: result, timestamp: Date.now() });
    
    return result;
  } catch (error) {
    console.error("Error al descifrar:", error);
    // Si falla el descifrado, puede ser que el dato no esté cifrado aún
    return encryptedText;
  }
}

/**
 * Verifica si un texto parece estar cifrado (formato base64 típico de AES)
 * @param {string} text 
 * @returns {boolean}
 */
export function isEncrypted(text) {
  if (!text || typeof text !== "string") return false;
  // Los datos cifrados con crypto-js tienen un patrón específico
  return text.includes("U2FsdGVkX1") || /^[A-Za-z0-9+/=]{20,}$/.test(text);
}

/**
 * Limpia el cache de descifrado (útil para testing o cuando se reinicia el servidor)
 */
export function clearDecryptCache() {
  decryptCache.clear();
}
