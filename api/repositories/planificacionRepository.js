import Plan from '../models/plan.js';
import PlanEjercicio from '../models/planEjercicio.js';
import Ejercicio from '../models/ejercicio.js';
import Zona from '../models/zona.js';
import TipoEjercicio from '../models/tipoEjercicio.js';
import Paciente from '../models/paciente.js';
import Profesional from '../models/profesional.js';
import Usuario from '../models/usuario.js';
import sequelize from '../db.js';

/**
 * Limpia los campos numéricos de ejercicio que tienen valor 0
 * para que no aparezcan en la respuesta
 */
function limpiarCamposEjercicio(item, ejercicio) {
  const ejercicioData = {
    id: ejercicio.id,
    nombre: ejercicio.nombre,
    descripcion: ejercicio.descripcion || '',
    imagenUrl: ejercicio.imagenUrl || '',
    videoUrl: ejercicio.videoUrl || '',
    zonaId: ejercicio.zonaId,
    tipoEjercicioId: ejercicio.tipoEjercicioId,
    dia: item.dia || 1,
    observaciones: item.observaciones || '',
    zona: ejercicio.zona
      ? { id: ejercicio.zona.id, nombre: ejercicio.zona.nombre }
      : null,
    tipo: ejercicio.tipo
      ? { id: ejercicio.tipo.id, nombre: ejercicio.tipo.nombre }
      : null,
  };
  
  // Solo incluir campos numéricos si son mayores a 0
  if (item.series && item.series > 0) ejercicioData.series = item.series;
  if (item.repeticiones && item.repeticiones > 0) ejercicioData.repeticiones = item.repeticiones;
  if (item.porcentajePeso && item.porcentajePeso > 0) ejercicioData.porcentajePeso = item.porcentajePeso;
  const tiempoRep = item.tiempoRepeticiones ?? item.tiempoRepeticion;
  if (tiempoRep && tiempoRep > 0) ejercicioData.tiempoRepeticiones = tiempoRep;
  
  return ejercicioData;
}

class PlanificacionRepository {
  async obtenerTodasLasPlanificaciones(profesionalId = null) {
    const planes = await Plan.findAll({
      where: profesionalId ? { profesionalId } : undefined,
      include: [
        {
          model: PlanEjercicio,
          as: 'items',
          include: [{
            model: Ejercicio,
            as: 'ejercicio',
            include: [
              { model: Zona, as: 'zona' },
              { model: TipoEjercicio, as: 'tipo' },
            ],
          }],
        },
        {
          model: Paciente,
          as: 'paciente',
          include: [{ model: Usuario, as: 'usuario' }],
        },
      ],
      order: [
        ['fechaCreacion', 'DESC'],
        [{ model: PlanEjercicio, as: 'items' }, 'orden', 'ASC']
      ],
    });
    // Mapear para agregar arrays ejercicios y pacientes
    return planes.map(plan => {
      // Extraer ejercicios desde items
      const ejercicios = (plan.items || []).map(item => {
        const ejercicio = item.ejercicio;
        if (!ejercicio) return null;
        return limpiarCamposEjercicio(item, ejercicio);
      }).filter(Boolean);
      // Paciente: incluir nombre y apellido si está disponible
      let pacientes = [];
      if (plan.paciente && plan.paciente.usuario) {
        pacientes = [{
          id: plan.paciente.id,
          nombre: plan.paciente.usuario.nombre,
          apellido: plan.paciente.usuario.apellido,
        }];
      } else if (plan.pacienteId) {
        pacientes = [{ id: plan.pacienteId }];
      }
      return {
        id: plan.id,
        pacienteId: plan.pacienteId,
        profesionalId: plan.profesionalId,
        nombre: plan.nombre,
        fechaCreacion: plan.fechaCreacion,
        descripcion: plan.descripcion,
        dias: plan.dias || 1,
        activo: plan.activo,
        favorito: plan.favorito || false,
        ejercicios,
        pacientes,
      };
    });
  }
  async crearPlanificacion({ pacienteId = null, profesionalId, nombre, descripcion, dias = 1, ejercicios, favorito = true }) {
    return await sequelize.transaction(async (t) => {
      // Si el plan es para un paciente específico, desactivar todos sus planes anteriores
      if (pacienteId) {
        await Plan.update(
          { activo: 0 },
          { 
            where: { 
              pacienteId: pacienteId,
              activo: 1
            },
            transaction: t 
          }
        );
      }
      
      // 1) Crear el plan principal (fecha_creacion se asigna automáticamente)
      const plan = await Plan.create({ 
        pacienteId: pacienteId ?? null, 
        profesionalId, 
        nombre, 
        descripcion, 
        dias: dias || 1,
        activo: 1,
        favorito: favorito // Usar el valor proporcionado, por defecto true para planes predefinidos
      }, { transaction: t });
      // 2) Agregar ejercicios al plan
      for (let i = 0; i < ejercicios.length; i++) {
        const ej = ejercicios[i];
        await PlanEjercicio.create({
          planId: plan.id,
          ejercicioId: ej.ejercicioId,
          orden: i + 1,
          dia: ej.dia || 1,
          series: ej.series,
          repeticiones: ej.repeticiones,
          porcentajePeso: ej.porcentajePeso ?? 0,
          tiempoRepeticiones: ej.tiempoRepeticiones ?? ej.tiempoRepeticion ?? 0,
          observaciones: ej.observaciones || '',
        }, { transaction: t });
      }
      return plan;
    });
  }

  async actualizarPlanificacion(id, { pacienteId = null, profesionalId, nombre, descripcion, dias, ejercicios, activo, favorito }) {
    return await sequelize.transaction(async (t) => {
      // 1) Buscar el plan existente
      const plan = await Plan.findByPk(id, { transaction: t });
      if (!plan) {
        throw new Error('Plan no encontrado');
      }

      // 2) Actualizar los datos del plan principal
      await plan.update({
        pacienteId: pacienteId ?? plan.pacienteId,
        profesionalId: profesionalId ?? plan.profesionalId,
        nombre: nombre ?? plan.nombre,
        descripcion: descripcion ?? plan.descripcion,
        dias: dias ?? plan.dias,
        activo: activo !== undefined ? activo : plan.activo,
        favorito: favorito !== undefined ? favorito : plan.favorito,
      }, { transaction: t });

      // 3) Si se proporcionaron ejercicios, actualizar la lista completa
      if (ejercicios && Array.isArray(ejercicios)) {
        // Eliminar los ejercicios anteriores
        await PlanEjercicio.destroy({
          where: { planId: id },
          transaction: t,
        });

        // Agregar los nuevos ejercicios
        for (let i = 0; i < ejercicios.length; i++) {
          const ej = ejercicios[i];
          await PlanEjercicio.create({
            planId: id,
            ejercicioId: ej.ejercicioId,
            orden: i + 1,
            dia: ej.dia || 1,
            series: ej.series,
            repeticiones: ej.repeticiones,
            porcentajePeso: ej.porcentajePeso ?? 0,
            tiempoRepeticiones: ej.tiempoRepeticiones ?? ej.tiempoRepeticion ?? 0,
            observaciones: ej.observaciones || '',
          }, { transaction: t });
        }
      }

      // 4) Retornar el plan actualizado con sus relaciones
      return await Plan.findByPk(id, {
        include: [
          {
            model: PlanEjercicio,
            as: 'items',
            include: [{
              model: Ejercicio,
              as: 'ejercicio',
              include: [
                { model: Zona, as: 'zona' },
                { model: TipoEjercicio, as: 'tipo' },
              ],
            }],
          },
          {
            model: Paciente,
            as: 'paciente',
            include: [{ model: Usuario, as: 'usuario' }],
          },
        ],
        order: [[{ model: PlanEjercicio, as: 'items' }, 'orden', 'ASC']],
        transaction: t,
      });
    });
  }

  async obtenerPlanificacionesPorPaciente(pacienteId, profesionalId = null) {
    const where = { pacienteId };
    if (profesionalId) where.profesionalId = profesionalId;

    const planes = await Plan.findAll({
      where,
      include: [
        {
          model: PlanEjercicio,
          as: 'items',
          include: [{
            model: Ejercicio,
            as: 'ejercicio',
            include: [
              { model: Zona, as: 'zona' },
              { model: TipoEjercicio, as: 'tipo' },
            ],
          }],
        },
      ],
      order: [
        ['fechaCreacion', 'DESC'],
        [{ model: PlanEjercicio, as: 'items' }, 'orden', 'ASC']
      ],
    });
    return planes.map(plan => {
      const ejercicios = (plan.items || []).map(item => {
        const ejercicio = item.ejercicio;
        if (!ejercicio) return null;
        return limpiarCamposEjercicio(item, ejercicio);
      }).filter(Boolean);
      return {
        id: plan.id,
        pacienteId: plan.pacienteId,
        profesionalId: plan.profesionalId,
        nombre: plan.nombre,
        fechaCreacion: plan.fechaCreacion,
        descripcion: plan.descripcion,
        dias: plan.dias || 1,
        activo: plan.activo,
        favorito: plan.favorito || false,
        ejercicios,
      };
    });
  }

  async obtenerPlanificacionPorId(id, profesionalId = null) {
    const where = { id };
    if (profesionalId) where.profesionalId = profesionalId;

    const plan = await Plan.findOne({
      where,
      include: [
        {
          model: PlanEjercicio,
          as: 'items',
          include: [{
            model: Ejercicio,
            as: 'ejercicio',
            include: [
              { model: Zona, as: 'zona' },
              { model: TipoEjercicio, as: 'tipo' },
            ],
          }],
        },
        {
          model: Paciente,
          as: 'paciente',
          include: [{ model: Usuario, as: 'usuario' }],
        },
      ],
      order: [[{ model: PlanEjercicio, as: 'items' }, 'orden', 'ASC']],
    });
    if (!plan) return null;
    const ejercicios = (plan.items || []).map(item => {
      const ejercicio = item.ejercicio;
      if (!ejercicio) return null;
      return limpiarCamposEjercicio(item, ejercicio);
    }).filter(Boolean);
    let pacientes = [];
    if (plan.paciente && plan.paciente.usuario) {
      pacientes = [{
        id: plan.paciente.id,
        nombre: plan.paciente.usuario.nombre,
        apellido: plan.paciente.usuario.apellido,
      }];
    } else if (plan.pacienteId) {
      pacientes = [{ id: plan.pacienteId }];
    }
    return {
      id: plan.id,
      pacienteId: plan.pacienteId,
      profesionalId: plan.profesionalId,
      nombre: plan.nombre,
      fechaCreacion: plan.fechaCreacion,
      descripcion: plan.descripcion,
      dias: plan.dias || 1,
      activo: plan.activo,
      favorito: plan.favorito || false,
      ejercicios,
      pacientes,
    };
  }

  async obtenerPlanActualPorPaciente(pacienteId, profesionalId = null) {
    const where = { pacienteId, activo: 1 };
    if (profesionalId) where.profesionalId = profesionalId;

    const planActual = await Plan.findOne({
      where,
      include: [
        {
          model: PlanEjercicio,
          as: 'items',
          include: [{
            model: Ejercicio,
            as: 'ejercicio',
            include: [
              { model: Zona, as: 'zona' },
              { model: TipoEjercicio, as: 'tipo' },
            ],
          }],
        },
        {
          model: Profesional,
          as: 'profesional',
          include: [{
            model: Usuario,
            as: 'usuario',
            attributes: ['id', 'nombre', 'apellido', 'email', 'telefono']
          }]
        },
      ],
      order: [
        ['fechaCreacion', 'DESC'],
        [{ model: PlanEjercicio, as: 'items' }, 'orden', 'ASC']
      ],
    });

    if (!planActual) return null;

    const ejercicios = (planActual.items || []).map(item => {
      const ejercicio = item.ejercicio;
      if (!ejercicio) return null;
      return limpiarCamposEjercicio(item, ejercicio);
    }).filter(Boolean);

    return {
      id: planActual.id,
      pacienteId: planActual.pacienteId,
      profesionalId: planActual.profesionalId,
      nombre: planActual.nombre,
      fechaCreacion: planActual.fechaCreacion,
      descripcion: planActual.descripcion,
      dias: planActual.dias || 1,
      activo: planActual.activo,
      ejercicios,
      profesional: planActual.profesional ? {
        id: planActual.profesional.id,
        especialidad: planActual.profesional.especialidad,
        usuario: planActual.profesional.usuario ? {
          id: planActual.profesional.usuario.id,
          nombre: planActual.profesional.usuario.nombre,
          apellido: planActual.profesional.usuario.apellido,
          email: planActual.profesional.usuario.email,
          telefono: planActual.profesional.usuario.telefono
        } : null
      } : null
    };
  }

  async obtenerHistorialPlanesPorPaciente(pacienteId, profesionalId = null) {
    const where = { pacienteId };
    if (profesionalId) where.profesionalId = profesionalId;

    const historial = await Plan.findAll({
      where,
      include: [
        {
          model: PlanEjercicio,
          as: 'items',
          include: [{
            model: Ejercicio,
            as: 'ejercicio',
            include: [
              { model: Zona, as: 'zona' },
              { model: TipoEjercicio, as: 'tipo' },
            ],
          }],
        },
      ],
      order: [
        ['fechaCreacion', 'DESC'],
        [{ model: PlanEjercicio, as: 'items' }, 'orden', 'ASC']
      ],
    });

    return historial.map(plan => {
      const ejercicios = (plan.items || []).map(item => {
        const ejercicio = item.ejercicio;
        if (!ejercicio) return null;
        return limpiarCamposEjercicio(item, ejercicio);
      }).filter(Boolean);

      return {
        id: plan.id,
        pacienteId: plan.pacienteId,
        profesionalId: plan.profesionalId,
        nombre: plan.nombre,
        fechaCreacion: plan.fechaCreacion,
        descripcion: plan.descripcion,
        dias: plan.dias || 1,
        activo: plan.activo,
        ejercicios,
        esActual: plan.activo === 1,
      };
    });
  }

  async activarPlan(id) {
    return await sequelize.transaction(async (t) => {
      // 1) Buscar el plan que se quiere activar
      const plan = await Plan.findByPk(id, { transaction: t });
      if (!plan) {
        throw new Error('Plan no encontrado');
      }

      // 2) Si el plan tiene un paciente asignado, desactivar todos los demás planes de ese paciente
      if (plan.pacienteId) {
        await Plan.update(
          { activo: 0 },
          { 
            where: { 
              pacienteId: plan.pacienteId,
              id: { [sequelize.Sequelize.Op.ne]: id } // Excluir el plan actual
            },
            transaction: t 
          }
        );
      }

      // 3) Activar el plan seleccionado
      await plan.update({ activo: 1 }, { transaction: t });

      return plan;
    });
  }
}

export default new PlanificacionRepository();
