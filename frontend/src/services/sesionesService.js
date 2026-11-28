import httpService from './http.service';

/**
 * Obtener todas las sesiones de un paciente
 * @param {number} pacienteId - ID del paciente
 * @returns {Promise<Array>} Lista de sesiones
 */
export const getSesionesByPaciente = async (pacienteId) => {
  try {
    const response = await httpService.get(`/api/sesiones/paciente/${pacienteId}`);
    return response.data;
  } catch (error) {
    console.error('Error al obtener sesiones:', error);
    throw error;
  }
};

/**
 * Crear una nueva sesión
 * @param {Object} sesionData - Datos de la sesión
 * @returns {Promise<Object>} Sesión creada
 */
export const createSesion = async (sesionData) => {
  try {
    const response = await httpService.post('/api/sesiones', sesionData);
    return response.data;
  } catch (error) {
    console.error('Error al crear sesión:', error);
    throw error;
  }
};

/**
 * Obtener una sesión por ID
 * @param {number} id - ID de la sesión
 * @returns {Promise<Object>} Sesión
 */
export const getSesionById = async (id) => {
  try {
    const response = await httpService.get(`/api/sesiones/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error al obtener sesión:', error);
    throw error;
  }
};

/**
 * Actualizar una sesión
 * @param {number} id - ID de la sesión
 * @param {Object} sesionData - Datos actualizados
 * @returns {Promise<Object>} Sesión actualizada
 */
export const updateSesion = async (id, sesionData) => {
  try {
    const response = await httpService.put(`/api/sesiones/${id}`, sesionData);
    return response.data;
  } catch (error) {
    console.error('Error al actualizar sesión:', error);
    throw error;
  }
};

/**
 * Eliminar una sesión
 * @param {number} id - ID de la sesión
 * @returns {Promise<void>}
 */
export const deleteSesion = async (id) => {
  try {
    await httpService.delete(`/api/sesiones/${id}`);
  } catch (error) {
    console.error('Error al eliminar sesión:', error);
    throw error;
  }
};
