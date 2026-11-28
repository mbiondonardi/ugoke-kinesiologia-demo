import http from './http.service';

const API_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

/**
 * Sincroniza turnos desde Google Calendar
 * Elimina de la BD solo los turnos FUTUROS que fueron eliminados en Google Calendar
 * Los turnos pasados se mantienen siempre para métricas e historial
 */
export const sincronizarConGoogleCalendar = async ({ silent = false } = {}) => {
  try {
    const response = await http.post(`${API_URL}/google-calendar/sync`, {}, {
      silent,
      skipLoading: silent,
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Verifica si el profesional tiene Google Calendar conectado
 */
export const verificarEstadoGoogleCalendar = async ({ silent = false } = {}) => {
  try {
    const response = await http.get(`${API_URL}/google-calendar/status`, {
      silent,
      skipLoading: silent,
    });
    return response.data;
  } catch (error) {
    return { connected: false };
  }
};

export const obtenerAuthUrlGoogleCalendar = async () => {
  const response = await http.get(`${API_URL}/google-calendar/auth`);
  return response.data;
};

export const desconectarGoogleCalendar = async () => {
  const response = await http.post(`${API_URL}/google-calendar/disconnect`);
  return response.data;
};
