import sesionRepository from '../repositories/sesionRepository.js';

class SesionService {
  /**
   * Obtener todas las sesiones de un paciente
   * @param {number} pacienteId - ID del paciente
   * @returns {Promise<Array>} Lista de sesiones
   */
  async getSesionesByPaciente(pacienteId) {
    try {
      return await sesionRepository.findByPacienteId(pacienteId);
    } catch (error) {
      throw error;
    }
  }

  /**
   * Obtener todas las sesiones de un profesional
   * @param {number} profesionalId - ID del profesional
   * @returns {Promise<Array>} Lista de sesiones
   */
  async getSesionesByProfesional(profesionalId) {
    try {
      return await sesionRepository.findByProfesionalId(profesionalId);
    } catch (error) {
      throw error;
    }
  }

  /**
   * Obtener una sesión por ID
   * @param {number} id - ID de la sesión
   * @returns {Promise<Object>} Sesión
   */
  async getSesionById(id) {
    try {
      const sesion = await sesionRepository.findById(id);
      if (!sesion) {
        throw new Error('Sesión no encontrada');
      }
      return sesion;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Crear una nueva sesión
   * @param {Object} sesionData - Datos de la sesión
   * @param {number} profesionalId - ID del profesional (del usuario autenticado)
   * @returns {Promise<Object>} Sesión creada
   */
  async createSesion(sesionData, profesionalId) {
    try {
      // Preparar los datos para guardar
      const dataToSave = {
        pacienteId: sesionData.pacienteId,
        profesionalId: profesionalId,
        turnoId: sesionData.turnoId || null,
        fechaConsulta: sesionData.fechaConsulta || new Date(),
        motivoConsulta: sesionData.motivoConsulta || null,
        
        // Evaluación postural - guardar como JSON string
        evaluacionPostural: sesionData.evaluacionPostural ? 
          JSON.stringify(sesionData.evaluacionPostural) : null,
        evaluacionPosturalObs: sesionData.evaluacionPosturalObs || null,
        
        // Evaluación funcional del dolor - guardar como JSON string
        evaluacionFuncionalDolor: sesionData.evaluacionFuncionalDolor ? 
          JSON.stringify(sesionData.evaluacionFuncionalDolor) : null,
        evaluacionFuncionalDolorObs: sesionData.evaluacionFuncionalDolorObs || null,
        
        // Test de movilidad - guardar como JSON string
        testMovilidad: sesionData.testMovilidad ? 
          JSON.stringify(sesionData.testMovilidad) : null,
        testMovilidadObs: sesionData.testMovilidadObs || null,
        
        // Trabajo de fuerza - guardar como JSON string
        trabajoFuerza: sesionData.trabajoFuerza ? 
          JSON.stringify(sesionData.trabajoFuerza) : null,
        trabajoFuerzaObs: sesionData.trabajoFuerzaObs || null,
        
        // Tratamientos y terapia
        tratamientosRealizados: sesionData.tratamientosRealizados || null,
        terapiaManual: sesionData.terapiaManual || null
      };

      return await sesionRepository.create(dataToSave);
    } catch (error) {
      throw error;
    }
  }

  /**
   * Actualizar una sesión
   * @param {number} id - ID de la sesión
   * @param {Object} sesionData - Datos actualizados
   * @returns {Promise<Object>} Sesión actualizada
   */
  async updateSesion(id, sesionData) {
    try {
      // Preparar los datos para actualizar
      const dataToUpdate = {
        motivoConsulta: sesionData.motivoConsulta,
        
        evaluacionPostural: sesionData.evaluacionPostural ? 
          JSON.stringify(sesionData.evaluacionPostural) : null,
        evaluacionPosturalObs: sesionData.evaluacionPosturalObs,
        
        evaluacionFuncionalDolor: sesionData.evaluacionFuncionalDolor ? 
          JSON.stringify(sesionData.evaluacionFuncionalDolor) : null,
        evaluacionFuncionalDolorObs: sesionData.evaluacionFuncionalDolorObs,
        
        testMovilidad: sesionData.testMovilidad ? 
          JSON.stringify(sesionData.testMovilidad) : null,
        testMovilidadObs: sesionData.testMovilidadObs,
        
        trabajoFuerza: sesionData.trabajoFuerza ? 
          JSON.stringify(sesionData.trabajoFuerza) : null,
        trabajoFuerzaObs: sesionData.trabajoFuerzaObs,
        
        tratamientosRealizados: sesionData.tratamientosRealizados,
        terapiaManual: sesionData.terapiaManual
      };

      return await sesionRepository.update(id, dataToUpdate);
    } catch (error) {
      throw error;
    }
  }

  /**
   * Eliminar una sesión
   * @param {number} id - ID de la sesión
   * @returns {Promise<void>}
   */
  async deleteSesion(id) {
    try {
      const sesion = await sesionRepository.findById(id);
      if (!sesion) {
        throw new Error('Sesión no encontrada');
      }
      await sesionRepository.delete(id);
    } catch (error) {
      throw error;
    }
  }
}

export default new SesionService();
