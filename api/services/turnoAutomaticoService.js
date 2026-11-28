/**
 * Servicio para generar turnos libres automáticamente basado en las sucursales del profesional
 */
import { Op } from 'sequelize';
import { Turno, ProfesionalSucursal, Profesional, EstadoTurno } from '../models/index.js';

// Configuración
const DURACION_TURNO = 60; // minutos
const MESES_ADELANTE = 2; // Generar turnos para 2 meses adelante

async function resolverEstadoTurnoLibreId() {
  const [estado] = await EstadoTurno.findOrCreate({
    where: { nombre: 'PROGRAMADO' },
    defaults: { nombre: 'PROGRAMADO' },
  });
  return estado.id;
}

/**
 * Genera turnos libres automáticamente para todos los profesionales activos
 * basándose en sus sucursales y horarios configurados
 */
export async function generarTurnosAutomaticamente() {
  try {
    const estadoTurnoLibreId = await resolverEstadoTurnoLibreId();

    // Obtener todos los profesionales activos con sus sucursales
    const profesionales = await Profesional.findAll({
      include: [{
        model: ProfesionalSucursal,
        as: 'profesionalSucursales',
        where: { activo: 1 },
        required: false
      }]
    });

    if (profesionales.length === 0) {
      console.log('⚠️  No hay profesionales con sucursales activas');
      return;
    }

    const fechaInicio = new Date();
    fechaInicio.setHours(0, 0, 0, 0);
    
    const fechaFin = new Date();
    fechaFin.setMonth(fechaFin.getMonth() + MESES_ADELANTE);
    fechaFin.setHours(23, 59, 59, 999);
    
    let turnosCreados = 0;
    let profesionalesConTurnos = 0;

    // Para cada profesional, generar turnos según sus sucursales
    for (const profesional of profesionales) {
      const sucursales = profesional.profesionalSucursales || [];
      
      if (sucursales.length === 0) {
        console.log(`⚠️  Profesional ID ${profesional.id} no tiene sucursales activas`);
        continue;
      }

      let turnosProfesional = 0;

      // Para cada sucursal del profesional
      for (const profSucursal of sucursales) {
        const diasAtencion = profSucursal.diasAtencion;

        let fechaActual = new Date(fechaInicio);
        
        while (fechaActual <= fechaFin) {
          const diaSemana = fechaActual.getDay();
          
          // Verificar si el profesional atiende este día en esta sucursal
          if (diasAtencion.includes(diaSemana)) {
            // Obtener franjas horarias para este día específico
            let franjas = [];
            if (profSucursal.horariosPorDia && profSucursal.horariosPorDia[diaSemana]) {
              const horario = profSucursal.horariosPorDia[diaSemana];
              // Soportar array de franjas o objeto simple
              if (Array.isArray(horario)) {
                franjas = horario;
              } else if (horario.inicio && horario.fin) {
                franjas = [{ inicio: horario.inicio, fin: horario.fin }];
              }
            } else {
              // Usar horario general como una franja
              franjas = [{ inicio: profSucursal.horaInicio, fin: profSucursal.horaFin }];
            }

            // Generar turnos para cada franja horaria del día
            for (const franja of franjas) {
              const [horaInicio, minInicio] = franja.inicio.split(':').map(Number);
              const [horaFin, minFin] = franja.fin.split(':').map(Number);
              
              // Generar turnos para cada hora del rango
              let horaActual = horaInicio;
              let minActual = minInicio;
              
              while (horaActual < horaFin || (horaActual === horaFin && minActual < minFin)) {
                const fechaHoraTurno = new Date(fechaActual);
                fechaHoraTurno.setHours(horaActual, minActual, 0, 0);
                
                // Verificar que no haya pasado el límite de hora fin
                if (fechaHoraTurno.getHours() < horaFin || 
                    (fechaHoraTurno.getHours() === horaFin && fechaHoraTurno.getMinutes() < minFin)) {
                  
                  // Verificar si ya existe un turno para esta fecha/hora/sucursal
                  const turnoExistente = await Turno.findOne({
                    where: {
                      profesionalId: profesional.id,
                      sucursalId: profSucursal.sucursalId,
                      fechaHora: fechaHoraTurno,
                    }
                  });
                  
                  // Solo crear si no existe
                  if (!turnoExistente) {
                    await Turno.create({
                      profesionalId: profesional.id,
                      sucursalId: profSucursal.sucursalId,
                      fechaHora: fechaHoraTurno,
                      duracionMinutos: DURACION_TURNO,
                      pacienteId: null,
                      motivo: null,
                      estadoTurnoId: estadoTurnoLibreId
                    });
                    turnosCreados++;
                    turnosProfesional++;
                  }
                }
                
                // Avanzar al siguiente turno
                minActual += DURACION_TURNO;
                if (minActual >= 60) {
                  horaActual += Math.floor(minActual / 60);
                  minActual = minActual % 60;
                }
              }
            }
          }
          
          fechaActual.setDate(fechaActual.getDate() + 1);
        }
      }

      if (turnosProfesional > 0) {
        profesionalesConTurnos++;
        console.log(`✅ Profesional ID ${profesional.id}: ${turnosProfesional} turnos generados`);
      }
    }
    
    console.log(`\n✅ Generación automática completada`);
    console.log(`📊 Total: ${turnosCreados} turnos libres generados`);
    console.log(`👥 Profesionales con turnos: ${profesionalesConTurnos}/${profesionales.length}`);
    console.log(`📅 Rango: ${fechaInicio.toLocaleDateString()} - ${fechaFin.toLocaleDateString()}`);
  } catch (error) {
    console.error('❌ Error al generar turnos automáticamente:', error);
    throw error;
  }
}

/**
 * Regenera turnos libres para un profesional específico desde una fecha
 * Útil cuando se actualizan horarios o sucursales
 */
export async function regenerarTurnosProfesional(profesionalId, fechaDesde = null) {
  try {
    const estadoTurnoLibreId = await resolverEstadoTurnoLibreId();
    const fechaInicio = fechaDesde ? new Date(fechaDesde) : new Date();
    fechaInicio.setHours(0, 0, 0, 0);
    
    const fechaFin = new Date(fechaInicio);
    fechaFin.setMonth(fechaFin.getMonth() + MESES_ADELANTE);
    fechaFin.setHours(23, 59, 59, 999);

    // Eliminar turnos libres futuros del profesional
    await Turno.destroy({
      where: {
        profesionalId,
        pacienteId: null,
        fechaHora: {
          [Op.gte]: fechaInicio,
          [Op.lte]: fechaFin
        }
      }
    });

    console.log(`🗑️  Turnos libres antiguos eliminados para profesional ID ${profesionalId}`);

    // Obtener profesional con sus sucursales activas
    const profesional = await Profesional.findByPk(profesionalId, {
      include: [{
        model: ProfesionalSucursal,
        as: 'profesionalSucursales',
        where: { activo: 1 },
        required: false
      }]
    });

    if (!profesional) {
      throw new Error('Profesional no encontrado');
    }

    const sucursales = profesional.profesionalSucursales || [];
    
    if (sucursales.length === 0) {
      console.log(`⚠️  Profesional ID ${profesionalId} no tiene sucursales activas`);
      return { turnosCreados: 0 };
    }

    let turnosCreados = 0;

    // Para cada sucursal del profesional
    for (const profSucursal of sucursales) {
      const diasAtencion = profSucursal.diasAtencion;

      let fechaActual = new Date(fechaInicio);
      
      while (fechaActual <= fechaFin) {
        const diaSemana = fechaActual.getDay();
        
        // Verificar si el profesional atiende este día en esta sucursal
        if (diasAtencion.includes(diaSemana)) {
          // Obtener franjas horarias para este día específico
          let franjas = [];
          if (profSucursal.horariosPorDia && profSucursal.horariosPorDia[diaSemana]) {
            const horario = profSucursal.horariosPorDia[diaSemana];
            // Soportar array de franjas o objeto simple
            if (Array.isArray(horario)) {
              franjas = horario;
            } else if (horario.inicio && horario.fin) {
              franjas = [{ inicio: horario.inicio, fin: horario.fin }];
            }
          } else {
            // Usar horario general como una franja
            franjas = [{ inicio: profSucursal.horaInicio, fin: profSucursal.horaFin }];
          }

          // Generar turnos para cada franja horaria del día
          for (const franja of franjas) {
            const [horaInicio, minInicio] = franja.inicio.split(':').map(Number);
            const [horaFin, minFin] = franja.fin.split(':').map(Number);
            
            let horaActual = horaInicio;
            let minActual = minInicio;
            
            while (horaActual < horaFin || (horaActual === horaFin && minActual < minFin)) {
              const fechaHoraTurno = new Date(fechaActual);
              fechaHoraTurno.setHours(horaActual, minActual, 0, 0);
              
              if (fechaHoraTurno.getHours() < horaFin || 
                  (fechaHoraTurno.getHours() === horaFin && fechaHoraTurno.getMinutes() < minFin)) {
                
                await Turno.create({
                  profesionalId: profesional.id,
                  sucursalId: profSucursal.sucursalId,
                  fechaHora: fechaHoraTurno,
                  duracionMinutos: DURACION_TURNO,
                  pacienteId: null,
                  motivo: null,
                  estadoTurnoId: estadoTurnoLibreId
                });
                turnosCreados++;
              }
              
              minActual += DURACION_TURNO;
              if (minActual >= 60) {
                horaActual += Math.floor(minActual / 60);
                minActual = minActual % 60;
              }
            }
          }
        }
        
        fechaActual.setDate(fechaActual.getDate() + 1);
      }
    }

    console.log(`✅ ${turnosCreados} turnos regenerados para profesional ID ${profesionalId}`);
    console.log(`📅 Rango: ${fechaInicio.toLocaleDateString()} - ${fechaFin.toLocaleDateString()}`);
    
    return { turnosCreados };
  } catch (error) {
    console.error('❌ Error al regenerar turnos:', error);
    throw error;
  }
}
