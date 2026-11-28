import httpService from './http.service';

const API_URL = '/api/sucursales';

/**
 * Servicio para gestionar sucursales del profesional
 */
const sucursalService = {
  /**
   * Obtiene todas las sucursales disponibles en el sistema
   */
  getAllSucursales: async () => {
    try {
      const response = await httpService.get(API_URL);
      return response.data;
    } catch (error) {
      console.error('Error al obtener sucursales:', error);
      throw error;
    }
  },

  /**
   * Crea una nueva sucursal en el sistema
   * @param {Object} data - Datos de la sucursal
   * @param {string} data.nombre - Nombre de la sucursal
   * @param {string} data.direccion - Dirección de la sucursal
   */
  crearSucursal: async (data) => {
    try {
      const response = await httpService.post(API_URL, data);
      return response.data;
    } catch (error) {
      console.error('Error al crear sucursal:', error);
      throw error;
    }
  },

  /**
   * Actualiza una sucursal del sistema
   * @param {number} id - ID de la sucursal
   * @param {Object} data - Datos a actualizar
   */
  actualizarSucursal: async (id, data) => {
    try {
      const response = await httpService.put(`${API_URL}/sistema/${id}`, data);
      return response.data;
    } catch (error) {
      console.error('Error al actualizar sucursal:', error);
      throw error;
    }
  },

  /**
   * Obtiene todas las sucursales de un profesional
   * @param {number} profesionalId - ID del profesional
   */
  getSucursalesPorProfesional: async (profesionalId) => {
    try {
      const response = await httpService.get(`${API_URL}/profesional/${profesionalId}`);
      return response.data;
    } catch (error) {
      console.error('Error al obtener sucursales del profesional:', error);
      throw error;
    }
  },

  /**
   * Obtiene una sucursal específica por ID
   * @param {number} id - ID de la relación profesional-sucursal
   */
  getSucursalPorId: async (id) => {
    try {
      const response = await httpService.get(`${API_URL}/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error al obtener sucursal:', error);
      throw error;
    }
  },

  /**
   * Crea una nueva asignación de sucursal para un profesional
   * @param {Object} data - Datos de la sucursal
   * @param {number} data.profesionalId - ID del profesional
   * @param {number} data.sucursalId - ID de la sucursal
   * @param {number[]} data.diasAtencion - Array de días (0-6, 0=Domingo)
   * @param {string} data.horaInicio - Hora de inicio (HH:MM)
   * @param {string} data.horaFin - Hora de fin (HH:MM)
   */
  crearSucursalProfesional: async (data) => {
    try {
      const response = await httpService.post(`${API_URL}/profesional`, data);
      return response.data;
    } catch (error) {
      console.error('Error al crear sucursal del profesional:', error);
      throw error;
    }
  },

  /**
   * Actualiza una sucursal de un profesional
   * @param {number} id - ID de la relación profesional-sucursal
   * @param {Object} data - Datos a actualizar
   */
  actualizarSucursalProfesional: async (id, data) => {
    try {
      const response = await httpService.put(`${API_URL}/${id}`, data);
      return response.data;
    } catch (error) {
      console.error('Error al actualizar sucursal:', error);
      throw error;
    }
  },

  /**
   * Elimina (desactiva) una sucursal de un profesional
   * @param {number} id - ID de la relación profesional-sucursal
   */
  eliminarSucursalProfesional: async (id) => {
    try {
      const response = await httpService.delete(`${API_URL}/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error al eliminar sucursal:', error);
      throw error;
    }
  }
};

export default sucursalService;
