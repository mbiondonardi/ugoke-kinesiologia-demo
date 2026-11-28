import RepositorioBase from './repositorioBase.js';
import Sesion from '../models/sesion.js';
import Paciente from '../models/paciente.js';
import Profesional from '../models/profesional.js';
import Usuario from '../models/usuario.js';

class SesionRepository extends RepositorioBase {
  constructor() {
    super(Sesion);
  }

  /**
   * Obtener todas las sesiones de un paciente
   * @param {number} pacienteId - ID del paciente
   * @returns {Promise<Array>} Lista de sesiones
   */
  async findByPacienteId(pacienteId) {
    try {
      return await this.modelo.findAll({
        where: { pacienteId },
        include: [
          {
            model: Profesional,
            as: 'profesional',
            attributes: ['id', 'especialidad'],
            include: [
              {
                model: Usuario,
                as: 'usuario',
                attributes: ['nombre', 'apellido', 'email']
              }
            ]
          }
        ],
        order: [['fechaConsulta', 'DESC']]
      });
    } catch (error) {
      throw new Error(`Error al obtener sesiones del paciente: ${error.message}`);
    }
  }

  /**
   * Obtener todas las sesiones de un profesional
   * @param {number} profesionalId - ID del profesional
   * @returns {Promise<Array>} Lista de sesiones
   */
  async findByProfesionalId(profesionalId) {
    try {
      return await this.modelo.findAll({
        where: { profesionalId },
        include: [
          {
            model: Paciente,
            as: 'paciente',
            attributes: ['id'],
            include: [
              {
                model: Usuario,
                as: 'usuario',
                attributes: ['nombre', 'apellido', 'email']
              }
            ]
          }
        ],
        order: [['fechaConsulta', 'DESC']]
      });
    } catch (error) {
      throw new Error(`Error al obtener sesiones del profesional: ${error.message}`);
    }
  }

  /**
   * Crear una nueva sesión
   * @param {Object} sesionData - Datos de la sesión
   * @returns {Promise<Object>} Sesión creada
   */
  async create(sesionData) {
    try {
      return await this.modelo.create(sesionData);
    } catch (error) {
      throw new Error(`Error al crear sesión: ${error.message}`);
    }
  }

  /**
   * Actualizar una sesión
   * @param {number} id - ID de la sesión
   * @param {Object} sesionData - Datos a actualizar
   * @returns {Promise<Object>} Sesión actualizada
   */
  async update(id, sesionData) {
    try {
      const sesion = await this.findById(id);
      if (!sesion) {
        throw new Error('Sesión no encontrada');
      }
      return await sesion.update(sesionData);
    } catch (error) {
      throw new Error(`Error al actualizar sesión: ${error.message}`);
    }
  }
}

export default new SesionRepository();
