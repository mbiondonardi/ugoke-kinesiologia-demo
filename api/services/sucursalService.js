import { ProfesionalSucursal, Sucursal, Profesional } from "../models/index.js";
import { regenerarTurnosProfesional } from "./turnoAutomaticoService.js";

class SucursalService {
  /**
   * Verifica si hay superposición de horarios en los mismos días
   * Ahora soporta horarios por día individuales
   */
  verificarSuperposicionHorarios(horaInicio1, horaFin1, horaInicio2, horaFin2) {
    const [h1i, m1i] = horaInicio1.split(':').map(Number);
    const [h1f, m1f] = horaFin1.split(':').map(Number);
    const [h2i, m2i] = horaInicio2.split(':').map(Number);
    const [h2f, m2f] = horaFin2.split(':').map(Number);
    
    const inicio1 = h1i * 60 + m1i;
    const fin1 = h1f * 60 + m1f;
    const inicio2 = h2i * 60 + m2i;
    const fin2 = h2f * 60 + m2f;
    
    return (
      (inicio1 >= inicio2 && inicio1 < fin2) ||
      (fin1 > inicio2 && fin1 <= fin2) ||
      (inicio2 >= inicio1 && inicio2 < fin1) ||
      (fin2 > inicio1 && fin2 <= fin1)
    );
  }

  /**
   * Obtiene las franjas horarias para un día específico
   * Retorna un array de franjas. Soporta múltiples franjas por día.
   * Si hay horarios por día, usa el específico, sino usa el general
   */
  obtenerHorarioDia(sucursal, dia) {
    if (sucursal.horariosPorDia && sucursal.horariosPorDia[dia]) {
      const horario = sucursal.horariosPorDia[dia];
      // Si es un array, es múltiples franjas
      if (Array.isArray(horario)) {
        return horario;
      }
      // Si es un objeto simple, convertir a array de una franja
      if (horario.inicio && horario.fin) {
        return [{ inicio: horario.inicio, fin: horario.fin }];
      }
    }
    // Retornar horario general como array de una franja
    return [{
      inicio: sucursal.horaInicio,
      fin: sucursal.horaFin
    }];
  }

  /**
   * Valida que no haya superposición de horarios con otras sucursales
   * Ahora soporta validación con horarios individuales por día
   */
  async validarNoSuperposicion(profesionalId, diasAtencion, horaInicio, horaFin, horariosPorDia = null, sucursalIdExcluir = null) {
    const sucursalesExistentes = await ProfesionalSucursal.findAll({
      where: { 
        profesionalId, 
        activo: 1
      },
      include: [{
        model: Sucursal,
        as: "sucursal",
        attributes: ["nombre"]
      }]
    });

    for (const sucExistente of sucursalesExistentes) {
      if (sucursalIdExcluir && sucExistente.id === sucursalIdExcluir) {
        continue;
      }

      const diasComunes = diasAtencion.filter(dia => 
        sucExistente.diasAtencion.includes(dia)
      );

      if (diasComunes.length > 0) {
        // Verificar cada día común
        for (const dia of diasComunes) {
          // Obtener franjas de la nueva configuración para este día
          let nuevasFranjas = [];
          if (horariosPorDia && horariosPorDia[dia]) {
            const horario = horariosPorDia[dia];
            // Soportar tanto array de franjas como objeto simple
            if (Array.isArray(horario)) {
              nuevasFranjas = horario;
            } else if (horario.inicio && horario.fin) {
              nuevasFranjas = [{ inicio: horario.inicio, fin: horario.fin }];
            }
          } else {
            nuevasFranjas = [{ inicio: horaInicio, fin: horaFin }];
          }

          // Obtener franjas existentes para este día
          const franjasExistentes = this.obtenerHorarioDia(sucExistente, dia);

          // Verificar cada nueva franja contra cada franja existente
          for (const nuevaFranja of nuevasFranjas) {
            for (const franjaExistente of franjasExistentes) {
              const haySuperposicion = this.verificarSuperposicionHorarios(
                nuevaFranja.inicio,
                nuevaFranja.fin,
                franjaExistente.inicio,
                franjaExistente.fin
              );

              if (haySuperposicion) {
                const diasNombres = {
                  0: 'Domingo', 1: 'Lunes', 2: 'Martes', 3: 'Miércoles',
                  4: 'Jueves', 5: 'Viernes', 6: 'Sábado'
                };
                const nombreSucursal = sucExistente.sucursal?.nombre || 'otra sucursal';
                
                throw new Error(
                  `Los horarios se superponen con "${nombreSucursal}" el ${diasNombres[dia]}. ` +
                  `Horario existente: ${franjaExistente.inicio} - ${franjaExistente.fin}, ` +
                  `Nuevo horario: ${nuevaFranja.inicio} - ${nuevaFranja.fin}`
                );
              }
            }
          }
        }
      }
    }
  }

  /**
   * Obtiene todas las sucursales de un profesional
   */
  async obtenerSucursalesPorProfesional(profesionalId) {
    try {
      const sucursales = await ProfesionalSucursal.findAll({
        where: { profesionalId, activo: 1 },
        include: [
          {
            model: Sucursal,
            as: "sucursal",
            attributes: ["id", "nombre", "direccion"],
            required: false
          },
        ],
        order: [["created_at", "DESC"]],
      });

      return sucursales.map((ps) => ({
        id: ps.id,
        profesionalId: ps.profesionalId,
        sucursalId: ps.sucursalId,
        sucursal: ps.sucursal ? {
          id: ps.sucursal.id,
          nombre: ps.sucursal.nombre,
          direccion: ps.sucursal.direccion
        } : null,
        diasAtencion: ps.diasAtencion,
        horaInicio: ps.horaInicio,
        horaFin: ps.horaFin,
        horariosPorDia: ps.horariosPorDia,
        activo: ps.activo,
        createdAt: ps.createdAt,
        updatedAt: ps.updatedAt,
      }));
    } catch (error) {
      console.error("Error al obtener sucursales del profesional:", error);
      console.error("Stack:", error.stack);
      // Retornar array vacío en lugar de lanzar error
      return [];
    }
  }

  /**
   * Obtiene una sucursal específica de un profesional
   */
  async obtenerSucursalPorId(id) {
    try {
      const sucursal = await ProfesionalSucursal.findByPk(id, {
        include: [
          {
            model: Sucursal,
            as: "sucursal",
            attributes: ["id", "nombre", "direccion"],
          },
        ],
      });

      if (!sucursal) {
        throw new Error("Sucursal no encontrada");
      }

      return {
        id: sucursal.id,
        profesionalId: sucursal.profesionalId,
        sucursalId: sucursal.sucursalId,
        sucursal: sucursal.sucursal,
        diasAtencion: sucursal.diasAtencion,
        horaInicio: sucursal.horaInicio,
        horaFin: sucursal.horaFin,
        horariosPorDia: sucursal.horariosPorDia,
        activo: sucursal.activo,
        createdAt: sucursal.createdAt,
        updatedAt: sucursal.updatedAt,
      };
    } catch (error) {
      console.error("Error al obtener sucursal:", error);
      throw error;
    }
  }

  /**
   * Crea una nueva asignación de sucursal para un profesional
   */
  async crearSucursalProfesional(data) {
    try {
      const { profesionalId, sucursalId, diasAtencion, horaInicio, horaFin, horariosPorDia } = data;

      // Validaciones
      if (!profesionalId || !sucursalId) {
        throw new Error("profesionalId y sucursalId son requeridos");
      }

      if (!diasAtencion || !Array.isArray(diasAtencion) || diasAtencion.length === 0) {
        throw new Error("Debe especificar al menos un día de atención");
      }

      // Si hay horarios por día, validar cada uno
      if (horariosPorDia) {
        const timeRegex = /^([0-1][0-9]|2[0-3]):[0-5][0-9]$/;
        for (const dia of diasAtencion) {
          if (horariosPorDia[dia]) {
            const horarios = horariosPorDia[dia];
            // Soportar array de franjas o objeto simple
            const franjas = Array.isArray(horarios) ? horarios : [horarios];
            
            for (let i = 0; i < franjas.length; i++) {
              const { inicio, fin } = franjas[i];
              if (!inicio || !fin) {
                throw new Error(`Debe especificar inicio y fin para todas las franjas del día ${dia}`);
              }
              if (!timeRegex.test(inicio) || !timeRegex.test(fin)) {
                throw new Error(`El formato de hora del día ${dia} debe ser HH:MM`);
              }
              const [horaI, minI] = inicio.split(":").map(Number);
              const [horaF, minF] = fin.split(":").map(Number);
              if (horaF < horaI || (horaF === horaI && minF <= minI)) {
                throw new Error(`La hora de fin debe ser posterior a la de inicio para el día ${dia}`);
              }
              
              // Validar que las franjas del mismo día no se superpongan entre sí
              for (let j = i + 1; j < franjas.length; j++) {
                const otraFranja = franjas[j];
                if (this.verificarSuperposicionHorarios(inicio, fin, otraFranja.inicio, otraFranja.fin)) {
                  throw new Error(`Las franjas horarias del día ${dia} se superponen entre sí`);
                }
              }
            }
          }
        }
      } else {
        // Validar horarios generales
        if (!horaInicio || !horaFin) {
          throw new Error("Debe especificar hora de inicio y fin");
        }

        const timeRegex = /^([0-1][0-9]|2[0-3]):[0-5][0-9]$/;
        if (!timeRegex.test(horaInicio) || !timeRegex.test(horaFin)) {
          throw new Error("El formato de hora debe ser HH:MM");
        }

        const [horaI, minI] = horaInicio.split(":").map(Number);
        const [horaF, minF] = horaFin.split(":").map(Number);
        if (horaF < horaI || (horaF === horaI && minF <= minI)) {
          throw new Error("La hora de fin debe ser posterior a la hora de inicio");
        }
      }

      // Verificar que el profesional existe
      const profesional = await Profesional.findByPk(profesionalId);
      if (!profesional) {
        throw new Error("Profesional no encontrado");
      }

      // Verificar que la sucursal existe
      const sucursal = await Sucursal.findByPk(sucursalId);
      if (!sucursal) {
        throw new Error("Sucursal no encontrada");
      }

      // Verificar si ya existe la relación
      const existente = await ProfesionalSucursal.findOne({
        where: { profesionalId, sucursalId },
      });

      if (existente) {
        throw new Error("El profesional ya tiene asignada esta sucursal");
      }

      // Validar que no haya superposición de horarios
      await this.validarNoSuperposicion(profesionalId, diasAtencion, horaInicio, horaFin, horariosPorDia);

      // Crear la relación
      const nuevaSucursal = await ProfesionalSucursal.create({
        profesionalId,
        sucursalId,
        diasAtencion,
        horaInicio,
        horaFin,
        horariosPorDia,
        activo: 1,
      });

      // Regenerar turnos del profesional desde hoy
      try {
        await regenerarTurnosProfesional(profesionalId);
        console.log(`✅ Turnos regenerados para profesional ${profesionalId}`);
      } catch (err) {
        console.error('⚠️  Error al regenerar turnos:', err);
        // No lanzar error, la sucursal ya fue creada
      }

      return this.obtenerSucursalPorId(nuevaSucursal.id);
    } catch (error) {
      console.error("Error al crear sucursal del profesional:", error);
      throw error;
    }
  }

  /**
   * Actualiza una sucursal de un profesional
   */
  async actualizarSucursalProfesional(id, data) {
    try {
      const sucursal = await ProfesionalSucursal.findByPk(id);

      if (!sucursal) {
        throw new Error("Sucursal no encontrada");
      }

      const { diasAtencion, horaInicio, horaFin, horariosPorDia, activo } = data;

      // Validaciones si se proporcionan nuevos valores
      if (diasAtencion !== undefined) {
        if (!Array.isArray(diasAtencion) || diasAtencion.length === 0) {
          throw new Error("Debe especificar al menos un día de atención");
        }
      }

      // Validar horarios por día si se proporcionan
      if (horariosPorDia !== undefined) {
        const diasFinales = diasAtencion !== undefined ? diasAtencion : sucursal.diasAtencion;
        const timeRegex = /^([0-1][0-9]|2[0-3]):[0-5][0-9]$/;
        
        if (horariosPorDia) {
          for (const dia of diasFinales) {
            if (horariosPorDia[dia]) {
              const horarios = horariosPorDia[dia];
              // Soportar array de franjas o objeto simple
              const franjas = Array.isArray(horarios) ? horarios : [horarios];
              
              for (let i = 0; i < franjas.length; i++) {
                const { inicio, fin } = franjas[i];
                if (!inicio || !fin) {
                  throw new Error(`Debe especificar inicio y fin para todas las franjas del día ${dia}`);
                }
                if (!timeRegex.test(inicio) || !timeRegex.test(fin)) {
                  throw new Error(`El formato de hora del día ${dia} debe ser HH:MM`);
                }
                const [horaI, minI] = inicio.split(":").map(Number);
                const [horaF, minF] = fin.split(":").map(Number);
                if (horaF < horaI || (horaF === horaI && minF <= minI)) {
                  throw new Error(`La hora de fin debe ser posterior a la de inicio para el día ${dia}`);
                }
                
                // Validar que las franjas del mismo día no se superpongan entre sí
                for (let j = i + 1; j < franjas.length; j++) {
                  const otraFranja = franjas[j];
                  if (this.verificarSuperposicionHorarios(inicio, fin, otraFranja.inicio, otraFranja.fin)) {
                    throw new Error(`Las franjas horarias del día ${dia} se superponen entre sí`);
                  }
                }
              }
            }
          }
        }
      } else if (horaInicio || horaFin) {
        // Validar horarios generales
        const inicioFinal = horaInicio || sucursal.horaInicio;
        const finFinal = horaFin || sucursal.horaFin;

        const timeRegex = /^([0-1][0-9]|2[0-3]):[0-5][0-9]$/;
        if (!timeRegex.test(inicioFinal) || !timeRegex.test(finFinal)) {
          throw new Error("El formato de hora debe ser HH:MM");
        }

        const [horaI, minI] = inicioFinal.split(":").map(Number);
        const [horaF, minF] = finFinal.split(":").map(Number);
        if (horaF < horaI || (horaF === horaI && minF <= minI)) {
          throw new Error("La hora de fin debe ser posterior a la hora de inicio");
        }
      }

      // Validar que no haya superposición de horarios si se modifican días u horarios
      if (diasAtencion !== undefined || horaInicio !== undefined || horaFin !== undefined || horariosPorDia !== undefined) {
        const diasFinales = diasAtencion !== undefined ? diasAtencion : sucursal.diasAtencion;
        const horaInicioFinal = horaInicio !== undefined ? horaInicio : sucursal.horaInicio;
        const horaFinFinal = horaFin !== undefined ? horaFin : sucursal.horaFin;
        const horariosPorDiaFinal = horariosPorDia !== undefined ? horariosPorDia : sucursal.horariosPorDia;
        
        await this.validarNoSuperposicion(
          sucursal.profesionalId, 
          diasFinales, 
          horaInicioFinal, 
          horaFinFinal,
          horariosPorDiaFinal,
          id // Excluir la sucursal actual de la validación
        );
      }

      // Actualizar campos
      if (diasAtencion !== undefined) sucursal.diasAtencion = diasAtencion;
      if (horaInicio !== undefined) sucursal.horaInicio = horaInicio;
      if (horaFin !== undefined) sucursal.horaFin = horaFin;
      if (horariosPorDia !== undefined) sucursal.horariosPorDia = horariosPorDia;
      if (activo !== undefined) sucursal.activo = activo;

      await sucursal.save();

      // Regenerar turnos del profesional desde hoy si se modificaron horarios o días
      if (diasAtencion !== undefined || horaInicio !== undefined || horaFin !== undefined || horariosPorDia !== undefined) {
        try {
          await regenerarTurnosProfesional(sucursal.profesionalId);
          console.log(`✅ Turnos regenerados para profesional ${sucursal.profesionalId}`);
        } catch (err) {
          console.error('⚠️  Error al regenerar turnos:', err);
          // No lanzar error, la actualización ya fue realizada
        }
      }

      return this.obtenerSucursalPorId(id);
    } catch (error) {
      console.error("Error al actualizar sucursal:", error);
      throw error;
    }
  }

  /**
   * Elimina (desactiva) una sucursal de un profesional
   */
  async eliminarSucursalProfesional(id) {
    try {
      const sucursal = await ProfesionalSucursal.findByPk(id);

      if (!sucursal) {
        throw new Error("Sucursal no encontrada");
      }

      // Desactivar en lugar de eliminar físicamente
      sucursal.activo = 0;
      await sucursal.save();

      // Regenerar turnos del profesional desde hoy
      try {
        await regenerarTurnosProfesional(sucursal.profesionalId);
        console.log(`✅ Turnos regenerados para profesional ${sucursal.profesionalId}`);
      } catch (err) {
        console.error('⚠️  Error al regenerar turnos:', err);
        // No lanzar error, la desactivación ya fue realizada
      }

      return { mensaje: "Sucursal desactivada exitosamente" };
    } catch (error) {
      console.error("Error al eliminar sucursal:", error);
      throw error;
    }
  }

  /**
   * Obtiene todas las sucursales disponibles en el sistema
   */
  async obtenerTodasLasSucursales() {
    try {
      const sucursales = await Sucursal.findAll({
        order: [["nombre", "ASC"]],
      });

      return sucursales;
    } catch (error) {
      console.error("Error al obtener sucursales:", error);
      throw new Error("No se pudieron obtener las sucursales");
    }
  }

  /**
   * Crea una nueva sucursal en el sistema
   */
  async crearSucursal(data) {
    try {
      const { nombre, direccion } = data;

      if (!nombre) {
        throw new Error("El nombre de la sucursal es requerido");
      }

      // Verificar si ya existe una sucursal con ese nombre
      const existente = await Sucursal.findOne({ where: { nombre } });
      if (existente) {
        throw new Error("Ya existe una sucursal con ese nombre");
      }

      const nuevaSucursal = await Sucursal.create({
        nombre,
        direccion: direccion || null
      });

      return nuevaSucursal;
    } catch (error) {
      console.error("Error al crear sucursal:", error);
      throw error;
    }
  }

  /**
   * Actualiza una sucursal existente
   */
  async actualizarSucursal(id, data) {
    try {
      const sucursal = await Sucursal.findByPk(id);

      if (!sucursal) {
        throw new Error("Sucursal no encontrada");
      }

      const { nombre, direccion } = data;

      // Si se cambia el nombre, verificar que no exista otra con ese nombre
      if (nombre && nombre !== sucursal.nombre) {
        const existente = await Sucursal.findOne({ where: { nombre } });
        if (existente && existente.id !== id) {
          throw new Error("Ya existe otra sucursal con ese nombre");
        }
      }

      if (nombre !== undefined) sucursal.nombre = nombre;
      if (direccion !== undefined) sucursal.direccion = direccion;

      await sucursal.save();

      return sucursal;
    } catch (error) {
      console.error("Error al actualizar sucursal:", error);
      throw error;
    }
  }
}

export default new SucursalService();
