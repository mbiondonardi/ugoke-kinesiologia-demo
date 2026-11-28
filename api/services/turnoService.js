import turnoRepository from "../repositories/turnoRepository.js";
import googleCalendarService from "./googleCalendarService.js";
import {
  EstadoTurno,
  Paciente,
  Profesional,
  ProfesionalSucursal,
  Sucursal,
} from "../models/index.js";

class TurnoService {
  async resolverSucursalId(profesionalId, sucursalId) {
    if (sucursalId) {
      const sucursal = await Sucursal.findByPk(sucursalId);
      if (!sucursal) {
        throw new Error("La sucursal seleccionada no existe");
      }

      const relacionActiva = await ProfesionalSucursal.findOne({
        where: {
          profesionalId,
          sucursalId,
          activo: 1,
        },
      });

      if (!relacionActiva) {
        throw new Error("La sucursal seleccionada no está asignada al profesional");
      }

      return sucursalId;
    }

    const sucursalActiva = await ProfesionalSucursal.findOne({
      where: {
        profesionalId,
        activo: 1,
      },
      order: [["createdAt", "DESC"]],
    });

    if (!sucursalActiva) {
      throw new Error(
        "El profesional no tiene una sucursal configurada. Configurala en Perfil > Sucursales antes de crear turnos."
      );
    }

    return sucursalActiva.sucursalId;
  }

  // Mapea el modelo a la forma expuesta por el API
  mapTurno(t) {
    if (!t) return null;

    return {
      id: t.id,
      pacienteId: t.pacienteId,
      pacienteNombre: t.paciente?.usuario
        ? `${t.paciente.usuario.nombre} ${t.paciente.usuario.apellido}`
        : null,
      pacienteEmail: t.paciente?.usuario?.email,
      pacienteTelefono: t.paciente?.usuario?.telefono,
      profesionalId: t.profesionalId,
      profesionalNombre: t.profesional?.usuario
        ? `${t.profesional.usuario.nombre} ${t.profesional.usuario.apellido}`
        : null,
      profesionalTelefono: t.profesional?.usuario?.telefono,
      sucursalId: t.sucursalId,
      sucursalNombre: t.sucursal?.nombre,
      sucursal: t.sucursal ? {
        id: t.sucursal.id,
        nombre: t.sucursal.nombre,
        direccion: t.sucursal.direccion
      } : null,
      fechaHora: t.fechaHora,
      duracionMinutos: t.duracionMinutos || 60,
      estadoTurnoId: t.estadoTurnoId,
      estado: t.estado?.nombre?.toLowerCase(),
      motivo: t.motivo,
      googleEventId: t.googleEventId,
      esLibre: !t.pacienteId,
    };
  }

  async obtenerTodos() {
    try {
      const turnos = await turnoRepository.obtenerTodos();
      return turnos.map((t) => this.mapTurno(t));
    } catch (err) {
      console.error("Error en obtenerTodos:", err);
      throw err;
    }
  }

  async obtenerPorId(id) {
    try {
      const turno = await turnoRepository.obtenerPorId(id);
      return this.mapTurno(turno);
    } catch (err) {
      console.error("Error en obtenerPorId:", err);
      throw err;
    }
  }

  async obtenerPorProfesional(profesionalId, fechaInicio, fechaFin) {
    try {
      const turnos = await turnoRepository.obtenerPorProfesional(
        profesionalId,
        fechaInicio,
        fechaFin
      );
      return turnos.map((t) => this.mapTurno(t));
    } catch (err) {
      console.error("Error en obtenerPorProfesional:", err);
      throw err;
    }
  }

  async obtenerPorPaciente(pacienteId, fechaInicio, fechaFin) {
    try {
      const turnos = await turnoRepository.obtenerPorPaciente(
        pacienteId,
        fechaInicio,
        fechaFin
      );
      return turnos.map((t) => this.mapTurno(t));
    } catch (err) {
      console.error("Error en obtenerPorPaciente:", err);
      throw err;
    }
  }

  async obtenerLibres(profesionalId, fechaInicio, fechaFin) {
    try {
      const turnos = await turnoRepository.obtenerLibres(
        profesionalId,
        fechaInicio,
        fechaFin
      );
      return turnos.map((t) => this.mapTurno(t));
    } catch (err) {
      console.error("Error en obtenerLibres:", err);
      throw err;
    }
  }

  async crear(datos) {
    try {
      console.log("[DEBUG SERVICE] Creando turno con datos:", datos);

      // Validar que el profesional existe
      if (!datos.profesionalId) {
        throw new Error("El profesional es obligatorio");
      }

      const profesional = await Profesional.findByPk(datos.profesionalId);
      if (!profesional) {
        throw new Error("El profesional indicado no existe");
      }

      if (datos.pacienteId) {
        const paciente = await Paciente.findByPk(datos.pacienteId);
        if (!paciente) {
          throw new Error("El paciente indicado no existe");
        }
      }

      // Validar fecha
      if (!datos.fechaHora) {
        throw new Error("La fecha y hora son obligatorias");
      }

      const sucursalId = await this.resolverSucursalId(
        datos.profesionalId,
        datos.sucursalId
      );

      // Obtener o crear el estado "programado"
      let estadoTurnoId = datos.estadoTurnoId;
      if (!estadoTurnoId) {
        const [estadoProgramado] = await EstadoTurno.findOrCreate({
          where: { nombre: "PROGRAMADO" },
          defaults: { nombre: "PROGRAMADO" },
        });
        estadoTurnoId = estadoProgramado.id;
      }

      // Preparar datos del turno
      const turnoData = {
        profesionalId: datos.profesionalId,
        sucursalId,
        fechaHora: datos.fechaHora,
        estadoTurnoId,
        duracionMinutos: datos.duracionMinutos || 60,
        pacienteId: datos.pacienteId || null,
        motivo: datos.motivo || null,
      };

      // Intentar crear evento en Google Calendar
      let googleEventId = null;
      try {
        console.log(`[GOOGLE CALENDAR] Intentando crear evento para turno profesional ${datos.profesionalId}`);
        // Configurar credenciales del profesional
        const configured = await googleCalendarService.setCredentialsFromProfesional(datos.profesionalId);
        
        if (configured) {
          console.log('[GOOGLE CALENDAR] Credenciales configuradas correctamente');
          const fechaInicio = new Date(datos.fechaHora);
          const fechaFin = new Date(
            fechaInicio.getTime() + (datos.duracionMinutos || 60) * 60000
          );

          // Obtener nombre y DNI del paciente si está asignado
          let eventSummary = "Turno libre";
          if (datos.pacienteId) {
            const Paciente = (await import('../models/index.js')).Paciente;
            const Usuario = (await import('../models/index.js')).Usuario;
            const paciente = await Paciente.findByPk(datos.pacienteId, {
              include: [{ model: Usuario, as: 'usuario' }]
            });
            
            if (paciente?.usuario) {
              eventSummary = `${paciente.usuario.nombre} ${paciente.usuario.apellido} - DNI: ${paciente.usuario.dni}`;
            } else {
              eventSummary = `Turno asignado - Paciente ${datos.pacienteId}`;
            }
          }

          const eventData = {
            summary: eventSummary,
            description: datos.motivo || "",
            start: {
              dateTime: fechaInicio.toISOString(),
              timeZone: "America/Argentina/Buenos_Aires",
            },
            end: {
              dateTime: fechaFin.toISOString(),
              timeZone: "America/Argentina/Buenos_Aires",
            },
            colorId: datos.pacienteId ? "9" : "2", // azul para asignado, verde para libre
          };

          const googleEvent = await googleCalendarService.createEvent(eventData);
          googleEventId = googleEvent?.id || null;
          
          if (googleEventId) {
            console.log(`[GOOGLE CALENDAR] Evento creado exitosamente: ${googleEventId}`);
          } else {
            console.warn('[GOOGLE CALENDAR] No se obtuvo ID del evento creado');
          }
        } else {
          console.warn('[GOOGLE CALENDAR] No se pudieron configurar las credenciales');
        }
      } catch (googleErr) {
        console.error(
          "[GOOGLE CALENDAR ERROR] No se pudo crear evento:",
          googleErr.message,
          googleErr.stack
        );
      }

      turnoData.googleEventId = googleEventId;

      // Crear turno en BD
      const turnoCreado = await turnoRepository.crear(turnoData);
      return this.mapTurno(await turnoRepository.obtenerPorId(turnoCreado.id));
    } catch (err) {
      console.error("[ERROR SERVICE] Error al crear turno:", err);
      throw err;
    }
  }

  async asignarPaciente(id, pacienteId, motivo) {
    try {
      const turno = await turnoRepository.obtenerPorId(id);
      if (!turno) {
        throw new Error("Turno no encontrado");
      }

      if (turno.pacienteId) {
        throw new Error("El turno ya está asignado a un paciente");
      }

      // Actualizar en BD
      await turnoRepository.actualizar(id, {
        pacienteId,
        motivo: motivo || turno.motivo,
      });

      // Actualizar en Google Calendar
      if (turno.googleEventId) {
        try {
          console.log(`[GOOGLE CALENDAR] Actualizando evento ${turno.googleEventId} con paciente`);
          // Configurar credenciales del profesional
          await googleCalendarService.setCredentialsFromProfesional(turno.profesionalId);
          
          const fechaInicio = new Date(turno.fechaHora);
          const fechaFin = new Date(
            fechaInicio.getTime() + turno.duracionMinutos * 60000
          );

          // Obtener datos del paciente
          const turnoActualizado = await turnoRepository.obtenerPorId(id);
          let eventSummary = `Turno asignado - Paciente ${pacienteId}`;
          if (turnoActualizado?.paciente?.usuario) {
            const paciente = turnoActualizado.paciente.usuario;
            eventSummary = `${paciente.nombre} ${paciente.apellido} - DNI: ${paciente.dni}`;
          }

          await googleCalendarService.updateEvent(turno.googleEventId, {
            summary: eventSummary,
            description: motivo || "",
            start: {
              dateTime: fechaInicio.toISOString(),
              timeZone: "America/Argentina/Buenos_Aires",
            },
            end: {
              dateTime: fechaFin.toISOString(),
              timeZone: "America/Argentina/Buenos_Aires",
            },
            colorId: "9", // azul para asignado
          });
          console.log(`[GOOGLE CALENDAR] Evento actualizado exitosamente`);
        } catch (googleErr) {
          console.error(
            "[GOOGLE CALENDAR ERROR] No se pudo actualizar evento:",
            googleErr.message,
            googleErr.stack
          );
          // Si falla la actualización, intentar crear el evento
          try {
            console.log('[GOOGLE CALENDAR] Intentando crear evento nuevo...');
            const fechaInicio = new Date(turno.fechaHora);
            const fechaFin = new Date(
              fechaInicio.getTime() + turno.duracionMinutos * 60000
            );

            const turnoActualizado = await turnoRepository.obtenerPorId(id);
            let eventSummary = `Turno asignado - Paciente ${pacienteId}`;
            if (turnoActualizado?.paciente?.usuario) {
              const paciente = turnoActualizado.paciente.usuario;
              eventSummary = `${paciente.nombre} ${paciente.apellido} - DNI: ${paciente.dni}`;
            }

            const eventData = {
              summary: eventSummary,
              description: motivo || "",
              start: {
                dateTime: fechaInicio.toISOString(),
                timeZone: "America/Argentina/Buenos_Aires",
              },
              end: {
                dateTime: fechaFin.toISOString(),
                timeZone: "America/Argentina/Buenos_Aires",
              },
              colorId: "9", // azul para asignado
            };

            const googleEvent = await googleCalendarService.createEvent(eventData);
            if (googleEvent?.id) {
              await turnoRepository.actualizar(id, { googleEventId: googleEvent.id });
              console.log(`[GOOGLE CALENDAR] Evento creado como fallback: ${googleEvent.id}`);
            }
          } catch (createErr) {
            console.error('[GOOGLE CALENDAR ERROR] Tampoco se pudo crear evento nuevo:', createErr.message);
          }
        }
      } else {
        // Si no hay googleEventId, crear uno nuevo
        try {
          console.log('[GOOGLE CALENDAR] Turno sin evento, creando uno nuevo...');
          await googleCalendarService.setCredentialsFromProfesional(turno.profesionalId);
          
          const fechaInicio = new Date(turno.fechaHora);
          const fechaFin = new Date(
            fechaInicio.getTime() + turno.duracionMinutos * 60000
          );

          const turnoActualizado = await turnoRepository.obtenerPorId(id);
          let eventSummary = `Turno asignado - Paciente ${pacienteId}`;
          if (turnoActualizado?.paciente?.usuario) {
            const paciente = turnoActualizado.paciente.usuario;
            eventSummary = `${paciente.nombre} ${paciente.apellido} - DNI: ${paciente.dni}`;
          }

          const eventData = {
            summary: eventSummary,
            description: motivo || "",
            start: {
              dateTime: fechaInicio.toISOString(),
              timeZone: "America/Argentina/Buenos_Aires",
            },
            end: {
              dateTime: fechaFin.toISOString(),
              timeZone: "America/Argentina/Buenos_Aires",
            },
            colorId: "9", // azul para asignado
          };

          const googleEvent = await googleCalendarService.createEvent(eventData);
          if (googleEvent?.id) {
            await turnoRepository.actualizar(id, { googleEventId: googleEvent.id });
            console.log(`[GOOGLE CALENDAR] Evento creado: ${googleEvent.id}`);
          }
        } catch (createErr) {
          console.error('[GOOGLE CALENDAR ERROR] No se pudo crear evento:', createErr.message);
        }
      }

      return this.mapTurno(await turnoRepository.obtenerPorId(id));
    } catch (err) {
      console.error("Error en asignarPaciente:", err);
      throw err;
    }
  }

  async liberarTurno(id) {
    try {
      const turno = await turnoRepository.obtenerPorId(id);
      if (!turno) {
        throw new Error("Turno no encontrado");
      }

      // Actualizar en BD
      await turnoRepository.actualizar(id, {
        pacienteId: null,
        motivo: null,
      });

      // Eliminar evento de Google Calendar cuando se libera un turno
      // SOLO si el turno es futuro (turnos pasados deben mantenerse registrados)
      if (turno.googleEventId) {
        const fechaTurno = new Date(turno.fechaHora);
        const ahora = new Date();
        const esTurnoFuturo = fechaTurno > ahora;
        
        if (esTurnoFuturo) {
          try {
            // Configurar credenciales del profesional
            await googleCalendarService.setCredentialsFromProfesional(turno.profesionalId);
            
            // Eliminar el evento de Google Calendar
            await googleCalendarService.deleteEvent(turno.googleEventId);
            
            // Limpiar el googleEventId del turno
            await turnoRepository.actualizar(id, {
              googleEventId: null,
            });
          } catch (googleErr) {
            console.warn(
              "No se pudo eliminar evento en Google Calendar:",
              googleErr.message
            );
          }
        } else {
          console.log(
            `Turno ${id} es pasado (${turno.fechaHora}), se mantiene registrado pero se libera en BD`
          );
          // Para turnos pasados, solo limpiamos el googleEventId sin borrar del calendar
          await turnoRepository.actualizar(id, {
            googleEventId: null,
          });
        }
      }

      return this.mapTurno(await turnoRepository.obtenerPorId(id));
    } catch (err) {
      console.error("Error en liberarTurno:", err);
      throw err;
    }
  }

  async actualizar(id, datos) {
    try {
      const turno = await turnoRepository.obtenerPorId(id);
      if (!turno) {
        throw new Error("Turno no encontrado");
      }

      // Actualizar en BD
      await turnoRepository.actualizar(id, datos);

      // Sincronizar con Google Calendar
      try {
        // Configurar credenciales del profesional
        await googleCalendarService.setCredentialsFromProfesional(turno.profesionalId);
        
        const fechaInicio = new Date(datos.fechaHora || turno.fechaHora);
        const duracion = datos.duracionMinutos || turno.duracionMinutos;
        const fechaFin = new Date(fechaInicio.getTime() + duracion * 60000);

        // Obtener datos del paciente si está asignado
        const turnoActualizado = await turnoRepository.obtenerPorId(id);
        let eventSummary = "Turno libre";
        let colorId = "2"; // verde para libre
        
        if (turnoActualizado?.pacienteId) {
          colorId = "9"; // azul para asignado
          if (turnoActualizado.paciente?.usuario) {
            const paciente = turnoActualizado.paciente.usuario;
            eventSummary = `${paciente.nombre} ${paciente.apellido} - DNI: ${paciente.dni}`;
          } else {
            eventSummary = `Turno asignado - Paciente ${turnoActualizado.pacienteId}`;
          }
        }

        const eventData = {
          summary: eventSummary,
          description: datos.motivo || turno.motivo || "",
          start: {
            dateTime: fechaInicio.toISOString(),
            timeZone: "America/Argentina/Buenos_Aires",
          },
          end: {
            dateTime: fechaFin.toISOString(),
            timeZone: "America/Argentina/Buenos_Aires",
          },
          colorId: colorId,
        };

        // Si existe googleEventId, actualizar; si no, crear
        if (turno.googleEventId) {
          await googleCalendarService.updateEvent(turno.googleEventId, eventData);
        } else if (turnoActualizado?.pacienteId) {
          // Solo crear evento en Google Calendar si se está asignando un paciente
          const googleEvent = await googleCalendarService.createEvent(eventData);
          if (googleEvent?.id) {
            await turnoRepository.actualizar(id, { googleEventId: googleEvent.id });
          }
        }
      } catch (googleErr) {
        console.warn(
          "No se pudo sincronizar con Google Calendar:",
          googleErr.message
        );
      }

      return this.mapTurno(await turnoRepository.obtenerPorId(id));
    } catch (err) {
      console.error("Error en actualizar:", err);
      throw err;
    }
  }

  async confirmarTurno(id) {
    try {
      const turno = await turnoRepository.obtenerPorId(id);
      if (!turno) {
        throw new Error("Turno no encontrado");
      }

      // Obtener el estado "Confirmado"
      const [estadoConfirmado] = await EstadoTurno.findOrCreate({
        where: { nombre: "Confirmado" },
        defaults: { nombre: "Confirmado" },
      });

      // Actualizar el estado del turno en BD
      await turnoRepository.actualizar(id, {
        estadoTurnoId: estadoConfirmado.id,
      });

      // Actualizar color en Google Calendar a verde
      if (turno.googleEventId) {
        try {
          // Configurar credenciales del profesional
          await googleCalendarService.setCredentialsFromProfesional(turno.profesionalId);
          
          const fechaInicio = new Date(turno.fechaHora);
          const fechaFin = new Date(fechaInicio.getTime() + turno.duracionMinutos * 60000);

          // Usar los datos del turno original que ya tiene las relaciones cargadas
          let eventSummary = "Turno confirmado";
          
          if (turno.paciente?.usuario) {
            const paciente = turno.paciente.usuario;
            eventSummary = `✓ ${paciente.nombre} ${paciente.apellido} - DNI: ${paciente.dni}`;
          } else if (turno.pacienteId) {
            eventSummary = `✓ Turno confirmado - Paciente ${turno.pacienteId}`;
          }

          await googleCalendarService.updateEvent(turno.googleEventId, {
            summary: eventSummary,
            description: turno.motivo || "",
            start: {
              dateTime: fechaInicio.toISOString(),
              timeZone: "America/Argentina/Buenos_Aires",
            },
            end: {
              dateTime: fechaFin.toISOString(),
              timeZone: "America/Argentina/Buenos_Aires",
            },
            colorId: "10", // Verde para confirmado
          });
        } catch (googleErr) {
          console.warn(
            "No se pudo actualizar evento en Google Calendar:",
            googleErr.message
          );
        }
      }

      return this.mapTurno(await turnoRepository.obtenerPorId(id));
    } catch (err) {
      console.error("Error en confirmarTurno:", err);
      throw err;
    }
  }

  async eliminar(id) {
    try {
      const turno = await turnoRepository.obtenerPorId(id);
      if (!turno) {
        throw new Error("Turno no encontrado");
      }

      // Validar que solo se puedan eliminar turnos futuros
      const fechaTurno = new Date(turno.fechaHora);
      const ahora = new Date();
      const esTurnoFuturo = fechaTurno > ahora;

      if (!esTurnoFuturo) {
        throw new Error(
          "No se pueden eliminar turnos pasados. Los turnos pasados deben mantenerse registrados."
        );
      }

      // Eliminar de Google Calendar (solo para turnos futuros)
      if (turno.googleEventId) {
        try {
          // Configurar credenciales del profesional
          await googleCalendarService.setCredentialsFromProfesional(turno.profesionalId);
          
          await googleCalendarService.deleteEvent(turno.googleEventId);
        } catch (googleErr) {
          console.warn(
            "No se pudo eliminar evento en Google Calendar:",
            googleErr.message
          );
        }
      }

      // Eliminar de BD
      await turnoRepository.eliminar(id);
    } catch (err) {
      console.error("Error en eliminar:", err);
      throw err;
    }
  }

  async marcarAsistencia(id, asistio) {
    try {
      const turno = await turnoRepository.obtenerPorId(id);
      if (!turno) {
        throw new Error("Turno no encontrado");
      }

      // Validar que el turno tenga paciente asignado
      if (!turno.pacienteId) {
        throw new Error("No se puede marcar asistencia en un turno sin paciente");
      }

      // Validar que el turno ya haya pasado
      const fechaTurno = new Date(turno.fechaHora);
      const ahora = new Date();
      if (fechaTurno > ahora) {
        throw new Error("No se puede marcar asistencia de un turno que aún no ocurrió");
      }

      // Validar que no hayan pasado más de 24 horas
      const diferenciaHoras = (ahora - fechaTurno) / (1000 * 60 * 60);
      if (diferenciaHoras > 24) {
        throw new Error("Han pasado más de 24 horas desde el turno");
      }

      // Obtener el estado correspondiente
      const nombreEstado = asistio ? "REALIZADO" : "AUSENTE";
      const [estado] = await EstadoTurno.findOrCreate({
        where: { nombre: nombreEstado },
        defaults: { nombre: nombreEstado },
      });

      // Actualizar el estado del turno
      await turnoRepository.actualizar(id, {
        estadoTurnoId: estado.id,
      });

      // No sincronizar con Google Calendar al marcar asistencia
      // El evento se mantiene con su estado confirmado o asignado

      return this.mapTurno(await turnoRepository.obtenerPorId(id));
    } catch (err) {
      console.error("Error en marcarAsistencia:", err);
      throw err;
    }
  }
}

export default new TurnoService();
