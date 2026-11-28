
import planificacionRepository from '../repositories/planificacionRepository.js';
import Profesional from '../models/profesional.js';

class PlanificacionService {
  async obtenerTodasLasPlanificaciones(profesionalId = null) {
    return await planificacionRepository.obtenerTodasLasPlanificaciones(profesionalId);
  }
  
  async crearPlanificacion(data, profesionalIdForzado = null) {
    let profesionalId = profesionalIdForzado ?? data.profesionalId ?? null;
    const profesionalUsuarioId = data.profesionalUsuarioId ?? null;

    // Validar que el plan tenga al menos un ejercicio
    if (!Array.isArray(data.ejercicios) || data.ejercicios.length === 0) {
      throw new Error('El plan debe tener al menos un ejercicio.');
    }

    if (profesionalIdForzado) {
      const profesional = await Profesional.findByPk(profesionalIdForzado);
      if (!profesional) {
        throw new Error('Profesional autenticado no encontrado');
      }
      profesionalId = profesional.id;
    } else if (profesionalId) {
      const profesional = await Profesional.findByPk(profesionalId);
      if (!profesional) {
        const profesionalDesdeUsuario = await Profesional.findOne({ where: { usuarioId: profesionalId } });
        if (profesionalDesdeUsuario) {
          profesionalId = profesionalDesdeUsuario.id;
          } else if (profesionalUsuarioId) {
          const profesionalPorUsuario = await Profesional.findOne({ where: { usuarioId: profesionalUsuarioId } });
          if (profesionalPorUsuario) {
            profesionalId = profesionalPorUsuario.id;
            } else {
              throw new Error('Profesional no encontrado para el usuario indicado');
          }
        } else {
          throw new Error('Profesional no encontrado');
        }
      }
    } else if (profesionalUsuarioId) {
      const profesional = await Profesional.findOne({ where: { usuarioId: profesionalUsuarioId } });
      if (!profesional) {
        throw new Error('Profesional no encontrado para el usuario indicado');
      } else {
        profesionalId = profesional.id;
      }
    } else {
      throw new Error('El plan requiere un profesional asociado');
    }

    const { profesionalUsuarioId: _omit, ...payload } = {
      ...data,
      profesionalId,
    };

    // Al crear un nuevo plan, desactivar el anterior si existe
    if (payload.pacienteId) {
      const planActual = await planificacionRepository.obtenerPlanActualPorPaciente(payload.pacienteId);
      if (planActual) {
        // Aquí podrías agregar lógica para desactivar el plan anterior si es necesario
        // Por ahora mantenemos la lógica existente donde solo hay un plan activo
      }
    }
    return await planificacionRepository.crearPlanificacion(payload);
  }

  async obtenerPlanificacionesPorPaciente(pacienteId, profesionalId = null) {
    return await planificacionRepository.obtenerPlanificacionesPorPaciente(pacienteId, profesionalId);
  }

  async obtenerPlanificacionPorId(id, profesionalId = null) {
    return await planificacionRepository.obtenerPlanificacionPorId(id, profesionalId);
  }

  async obtenerPlanActualPorPaciente(pacienteId, profesionalId = null) {
    return await planificacionRepository.obtenerPlanActualPorPaciente(pacienteId, profesionalId);
  }

  async obtenerHistorialPlanesPorPaciente(pacienteId, profesionalId = null) {
    return await planificacionRepository.obtenerHistorialPlanesPorPaciente(pacienteId, profesionalId);
  }

  async obtenerPlanesConEstado(pacienteId, profesionalId = null) {
    const historial = await this.obtenerHistorialPlanesPorPaciente(pacienteId, profesionalId);
    if (!historial || historial.length === 0) {
      return { planActual: null, historial: [] };
    }

    const planActual = historial.find(plan => plan.esActual) || null;
    const historialPrevio = historial.filter(plan => !plan.esActual);

    return {
      planActual,
      historial: historialPrevio
    };
  }

  async actualizarPlanificacion(id, data, profesionalIdForzado = null) {
    let profesionalId = profesionalIdForzado ?? data.profesionalId ?? null;
    const profesionalUsuarioId = data.profesionalUsuarioId ?? null;

    // Validar que el plan tenga al menos un ejercicio si se están actualizando
    if (data.ejercicios !== undefined && (!Array.isArray(data.ejercicios) || data.ejercicios.length === 0)) {
      throw new Error('El plan debe tener al menos un ejercicio.');
    }

    // Lógica de búsqueda del profesional (igual que en crear)
    if (profesionalIdForzado) {
      const profesional = await Profesional.findByPk(profesionalIdForzado);
      if (!profesional) {
        throw new Error('Profesional autenticado no encontrado');
      }
      profesionalId = profesional.id;
    } else if (profesionalId) {
      const profesional = await Profesional.findByPk(profesionalId);
      if (!profesional) {
        const profesionalDesdeUsuario = await Profesional.findOne({ where: { usuarioId: profesionalId } });
        if (profesionalDesdeUsuario) {
          profesionalId = profesionalDesdeUsuario.id;
        } else if (profesionalUsuarioId) {
          const profesionalPorUsuario = await Profesional.findOne({ where: { usuarioId: profesionalUsuarioId } });
          if (profesionalPorUsuario) {
            profesionalId = profesionalPorUsuario.id;
          }
        }
      }
    } else if (profesionalUsuarioId) {
      const profesional = await Profesional.findOne({ where: { usuarioId: profesionalUsuarioId } });
      if (profesional) {
        profesionalId = profesional.id;
      }
    }

    const { profesionalUsuarioId: _omit, ...payload } = {
      ...data,
      ...(profesionalId && { profesionalId }),
    };

    return await planificacionRepository.actualizarPlanificacion(id, payload);
  }

  async actualizarFavorito(id, favorito) {
    return await planificacionRepository.actualizarPlanificacion(id, { favorito });
  }

  async activarPlan(id) {
    return await planificacionRepository.activarPlan(id);
  }
}

export default new PlanificacionService();
