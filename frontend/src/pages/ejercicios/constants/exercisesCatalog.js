import { getZonas, getTiposEjercicio } from "/src/services/ejerciciosService.js";

// Cache para evitar múltiples llamadas a la API
let zonasCache = null;
let tiposCache = null;

// Función para obtener zonas (con cache)
export const getZonasCache = async () => {
  if (!zonasCache) {
    try {
      zonasCache = await getZonas();
    } catch (error) {
      console.error('Error loading zones:', error);
      zonasCache = [];
    }
  }
  return zonasCache;
};

// Función para obtener tipos (con cache)
export const getTiposCache = async () => {
  if (!tiposCache) {
    try {
      tiposCache = await getTiposEjercicio();
    } catch (error) {
      console.error('Error loading types:', error);
      tiposCache = [];
    }
  }
  return tiposCache;
};

// Función para mapear ID de tipo a nombre
export const mapTipo = async (id) => {
  const tipos = await getTiposCache();
  return tipos.find(t => Number(t.id || t.value) === Number(id))?.nombre || 
         tipos.find(t => Number(t.id || t.value) === Number(id))?.label || 
         String(id);
};

// Función para mapear ID de zona a nombre
export const mapZona = async (id) => {
  const zonas = await getZonasCache();
  return zonas.find(z => Number(z.id || z.value) === Number(id))?.nombre || 
         zonas.find(z => Number(z.id || z.value) === Number(id))?.label || 
         String(id);
};

// Funciones síncronas para cuando ya tienes los datos cargados
export const mapTipoSync = (id, tipos) => {
  return tipos.find(t => Number(t.id || t.value) === Number(id))?.nombre || 
         tipos.find(t => Number(t.id || t.value) === Number(id))?.label || 
         String(id);
};

export const mapZonaSync = (id, zonas) => {
  return zonas.find(z => Number(z.id || z.value) === Number(id))?.nombre || 
         zonas.find(z => Number(z.id || z.value) === Number(id))?.label || 
         String(id);
};
