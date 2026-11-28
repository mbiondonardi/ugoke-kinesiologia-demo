import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../../../store/authStore";
import {
  getTurnosPorPaciente,
  getTurnosLibresPorProfesional,
  actualizarTurno,
  liberarTurno,
  confirmarTurno,
  marcarAsistencia,
} from "../../../../services/turnoService";
import { getAdherenciaPaciente } from "../../../../services/pacientesService";
import "./TurnosAdherenciaTab.css";
import modalService from "../../../../services/modalDialog.service";

export default function TurnosAdherenciaTab({ paciente }) {
  const user = useAuth((s) => s.user);
  const [turnos, setTurnos] = useState([]);
  const [turnosLibres, setTurnosLibres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingHorarios, setLoadingHorarios] = useState(false); // Estado para carga de horarios
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState("crear"); // 'crear', 'ver', 'editar'
  const [turnoSeleccionado, setTurnoSeleccionado] = useState(null);
  const [adherencia, setAdherencia] = useState(null);
  const [formData, setFormData] = useState({
    fecha: "",
    horaSeleccionada: null,
    duracionMinutos: 60,
    motivo: "",
  });

  const cargarTurnos = useCallback(async () => {
    try {
      setLoading(true);
      const turnosData = await getTurnosPorPaciente(paciente.id);
      setTurnos(turnosData);
    } catch (error) {
      console.error("Error al cargar turnos:", error);
    } finally {
      setLoading(false);
    }
  }, [paciente.id]);

  const cargarAdherencia = useCallback(async () => {
    try {
      const data = await getAdherenciaPaciente(paciente.id);
      setAdherencia(data);
    } catch (error) {
      console.error("Error al cargar adherencia:", error);
      // Establecer adherencia vacía en caso de error para no romper el UI
      setAdherencia(null);
    }
  }, [paciente.id]);

  useEffect(() => {
    cargarTurnos();
    cargarAdherencia();
  }, [cargarTurnos, cargarAdherencia]);

  // Función para verificar si se puede marcar asistencia
  const puedeMarcarAsistencia = (turno) => {
    const ahora = new Date();
    const fechaTurno = new Date(turno.fechaHora);
    const diferenciaHoras = (ahora - fechaTurno) / (1000 * 60 * 60);
    
    // Puede marcar si: turno pasó, hace menos de 24hs, y no está marcado como REALIZADO o AUSENTE
    return (
      fechaTurno <= ahora &&
      diferenciaHoras <= 24 &&
      turno.estado !== 'realizado' &&
      turno.estado !== 'ausente'
    );
  };

  const marcarAsistenciaDirecto = async (turnoId, asistio) => {
    const mensaje = asistio ? '¿Confirmar que el paciente asistió?' : '¿Marcar que el paciente NO asistió?';
    
    modalService.Confirm(
      mensaje,
      'Confirmar asistencia',
      'Aceptar',
      'Cancelar',
      async () => {
        try {
          await marcarAsistencia(turnoId, asistio);
          await cargarTurnos();
          await cargarAdherencia();
          modalService.Alert('Asistencia registrada correctamente', 'Éxito', 'Aceptar', '', null, null, 'info');
        } catch (error) {
          console.error('Error al marcar asistencia:', error);
          modalService.Alert('Error al marcar asistencia', 'Error');
        }
      },
      null
    );
  };

  const cargarTurnosLibres = async (fecha) => {
    setLoadingHorarios(true);
    try {
      if (!fecha) {
        setTurnosLibres([]);
        return;
      }

      const fechaSeleccionada = new Date(fecha + 'T00:00:00');
      const fechaInicio = new Date(fechaSeleccionada);
      fechaInicio.setHours(0, 0, 0, 0);
      
      const fechaFin = new Date(fechaSeleccionada);
      fechaFin.setHours(23, 59, 59, 999);

      // Los turnos libres ya respetan sucursal, días y horarios configurados.
      const turnosLibresData = await getTurnosLibresPorProfesional(
        user.profesionalId,
        fechaInicio.toISOString(),
        fechaFin.toISOString()
      );

      const ahora = new Date();
      const turnosFuturos = turnosLibresData
        .filter((turno) => new Date(turno.fechaHora) > ahora)
        .sort((a, b) => new Date(a.fechaHora) - new Date(b.fechaHora));

      setTurnosLibres(turnosFuturos);
    } catch (error) {
      console.error("Error al cargar turnos libres:", error);
      setTurnosLibres([]);
    } finally {
      setLoadingHorarios(false);
    }
  };

  const handleCrearTurno = () => {
    setModalMode("crear");
    setTurnoSeleccionado(null);
    setFormData({
      fecha: "",
      horaSeleccionada: null,
      duracionMinutos: 60,
      motivo: "",
    });
    setTurnosLibres([]);
    setShowModal(true);
  };

  const handleVerTurno = (turno) => {
    setModalMode("ver");
    setTurnoSeleccionado(turno);
    
    const fecha = new Date(turno.fechaHora);
    const fechaFormateada = fecha.toISOString().split('T')[0];
    
    setFormData({
      fecha: fechaFormateada,
      horaSeleccionada: null,
      duracionMinutos: turno.duracionMinutos,
      motivo: turno.motivo || "",
    });
    setShowModal(true);
  };

  const esTurnoPasado = (turno) => {
    const fechaTurno = new Date(turno.fechaHora);
    return fechaTurno < new Date();
  };

  const handleEditarTurno = () => {
    setModalMode("editar");
  };

  const handleCambioFecha = async (fecha) => {
    // Limpiar la hora seleccionada cuando se cambia la fecha
    setFormData({ ...formData, fecha, horaSeleccionada: null });
    
    if (fecha) {
      await cargarTurnosLibres(fecha);
    } else {
      setTurnosLibres([]);
    }
  };

  const handleGuardarTurno = async () => {
    try {
      if (modalMode === "crear") {
        // Validaciones
        if (!formData.fecha) {
          modalService.Alert("Por favor selecciona una fecha", "Atención");
          return;
        }
        
        if (!formData.horaSeleccionada) {
          modalService.Alert("Por favor selecciona un horario disponible", "Atención");
          return;
        }

        // El turno libre ya tiene toda la información, solo necesitamos asignarle el paciente
        const datosActualizar = {
          pacienteId: paciente.id,
          motivo: formData.motivo || null,
        };
        
        await actualizarTurno(formData.horaSeleccionada.id, datosActualizar);
      } else if (modalMode === "editar") {
        const datosActualizar = {
          duracionMinutos: parseInt(formData.duracionMinutos),
          motivo: formData.motivo || null,
        };
        await actualizarTurno(turnoSeleccionado.id, datosActualizar);
      }
      
      setShowModal(false);
      cargarTurnos();
    } catch (error) {
      console.error("Error al guardar turno:", error);
      modalService.Alert(`Error al guardar el turno: ${error.response?.data?.error || error.message}`, 'Error');
    }
  };

  const handleLiberarTurno = async () => {
    modalService.Confirm(
      "¿Estás seguro de liberar este turno?",
      "Confirmar liberación",
      "Aceptar",
      "Cancelar",
      async () => {
        try {
          await liberarTurno(turnoSeleccionado.id);
          setShowModal(false);
          cargarTurnos();
        } catch (error) {
          console.error("Error al liberar turno:", error);
          modalService.Alert("Error al liberar el turno", "Error");
        }
      },
      null
    );
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Cargando...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="turnos-adherencia-tab">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4>
          <i className="bi bi-calendar-heart me-2"></i>
          Turnos y Adherencia
        </h4>
        <button className="btn btn-primary" onClick={handleCrearTurno}>
          <i className="bi bi-plus-circle me-2"></i>
          Asignar Turno
        </button>
      </div>

      {/* Tarjeta de Adherencia */}
      {adherencia && adherencia.totalTurnos > 0 && typeof adherencia.porcentajeAdherencia === 'number' && (
        <div className="card mb-4 border-0 shadow-sm">
          <div className="card-body">
            <div className="row align-items-center">
              <div className="col-md-8">
                <h6 className="mb-2">
                  <i className="bi bi-graph-up me-2"></i>
                  Adherencia del Paciente
                </h6>
                <div className="progress" style={{ height: '25px' }}>
                  <div 
                    className={`progress-bar ${
                      adherencia.porcentajeAdherencia >= 80 ? 'bg-success' : 
                      adherencia.porcentajeAdherencia >= 50 ? 'bg-warning' : 
                      'bg-danger'
                    }`}
                    role="progressbar" 
                    style={{ width: `${adherencia.porcentajeAdherencia}%` }}
                    aria-valuenow={adherencia.porcentajeAdherencia} 
                    aria-valuemin="0" 
                    aria-valuemax="100"
                  >
                    <strong>{adherencia.porcentajeAdherencia}%</strong>
                  </div>
                </div>
                <div className="small text-muted mt-2">
                  {adherencia.turnosAsistidos || 0} asistencias de {adherencia.totalTurnos} turnos pasados
                </div>
              </div>
              <div className="col-md-4 text-center">
                <div className={`display-4 fw-bold ${
                  adherencia.porcentajeAdherencia >= 80 ? 'text-success' : 
                  adherencia.porcentajeAdherencia >= 50 ? 'text-warning' : 
                  'text-danger'
                }`}>
                  {adherencia.porcentajeAdherencia}%
                </div>
                <div className="small text-muted">Adherencia</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Próximo Turno - Destacado */}
      {(() => {
        const ahora = new Date();
        const turnosFuturos = turnos
          .filter(t => new Date(t.fechaHora) > ahora)
          .sort((a, b) => new Date(a.fechaHora) - new Date(b.fechaHora));
        const proximoTurno = turnosFuturos[0];

        if (proximoTurno) {
          return (
            <div className="card mb-4" style={{ 
              background: 'linear-gradient(135deg, #00B3D8 0%, #0077B6 100%)',
              color: 'white',
              border: 'none'
            }}>
              <div className="card-body p-4">
                <div className="d-flex align-items-center justify-content-between mb-3">
                  <h5 className="mb-0">
                    <i className="bi bi-calendar-check-fill me-2"></i>
                    Próximo Turno
                  </h5>
                  <button 
                    className="btn btn-light btn-sm"
                    onClick={() => handleVerTurno(proximoTurno)}
                  >
                    <i className="bi bi-eye me-1"></i>
                    Ver detalles
                  </button>
                </div>
                
                <div className="row g-3">
                  <div className="col-md-4">
                    <div className="d-flex align-items-start">
                      <i className="bi bi-calendar-event-fill fs-4 me-3 mt-1"></i>
                      <div>
                        <div className="small opacity-75 mb-1">Fecha</div>
                        <div className="fw-bold" style={{ textTransform: 'capitalize' }}>
                          {new Date(proximoTurno.fechaHora).toLocaleDateString('es-AR', {
                            weekday: 'long',
                            day: 'numeric',
                            month: 'long'
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="col-md-4">
                    <div className="d-flex align-items-start">
                      <i className="bi bi-clock-history fs-4 me-3 mt-1"></i>
                      <div>
                        <div className="small opacity-75 mb-1">Horario</div>
                        <div className="fw-bold">
                          {new Date(proximoTurno.fechaHora).toLocaleTimeString('es-AR', {
                            hour: '2-digit',
                            minute: '2-digit',
                            hour12: false
                          })} hs
                        </div>
                        <div className="small opacity-75">
                          Duración: {proximoTurno.duracionMinutos} min
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="col-md-4">
                    <div className="d-flex align-items-start">
                      <i className="bi bi-geo-alt-fill fs-4 me-3 mt-1"></i>
                      <div>
                        <div className="small opacity-75 mb-1">Dirección</div>
                        <div className="fw-bold">
                          {proximoTurno.sucursalNombre || 'Consultorio'}
                        </div>
                        {proximoTurno.sucursal?.direccion && (
                          <div className="small opacity-90">
                            {proximoTurno.sucursal.direccion}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {proximoTurno.motivo && (
                  <div className="mt-3 p-2 rounded" style={{ backgroundColor: 'rgba(255,255,255,0.15)' }}>
                    <div className="small opacity-75">
                      <i className="bi bi-card-text me-1"></i>
                      Motivo: {proximoTurno.motivo}
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        }
        return null;
      })()}

      {/* Lista de turnos */}
      <div className="card">
        <div className="card-header">
          <h6 className="mb-0">
            <i className="bi bi-calendar2-week me-2"></i>
            Turnos Programados
          </h6>
        </div>
        <div className="card-body">
          {turnos.length === 0 ? (
            <div className="text-center py-4 text-muted">
              <i className="bi bi-calendar-x" style={{ fontSize: "3rem" }}></i>
              <p className="mt-3">No hay turnos asignados para este paciente</p>
            </div>
          ) : (
            <div className="list-group">
              {turnos
                .sort((a, b) => new Date(a.fechaHora) - new Date(b.fechaHora))
                .map((turno) => {
                  const turnoPasado = esTurnoPasado(turno);
                  
                  return (
                    <div
                      key={turno.id}
                      className={`list-group-item ${turnoPasado ? 'turno-pasado-item' : ''}`}
                      style={{ 
                        opacity: turnoPasado ? 0.6 : 1,
                        backgroundColor: turnoPasado ? '#f8f9fa' : 'white'
                      }}
                    >
                  <div className="d-flex justify-content-between align-items-start">
                    <div 
                      className="flex-grow-1"
                      onClick={() => handleVerTurno(turno)}
                      style={{ cursor: "pointer" }}
                    >
                      <h6 className="mb-1">
                        <i className="bi bi-calendar-event me-2"></i>
                        {new Date(turno.fechaHora).toLocaleDateString("es-AR", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </h6>
                      <p className="mb-1">
                        <i className="bi bi-clock me-2"></i>
                        <strong>Hora:</strong>{" "}
                        {new Date(turno.fechaHora).toLocaleTimeString("es-AR", {
                          hour: "2-digit",
                          minute: "2-digit",
                          hour12: false,
                        })}{" "}
                        - {turno.duracionMinutos} minutos
                      </p>
                      {turno.motivo && (
                        <p className="mb-0 text-muted">
                          <i className="bi bi-card-text me-2"></i>
                          {turno.motivo}
                        </p>
                      )}
                    </div>
                    <div className="d-flex flex-column align-items-end gap-2">
                      <span className={`badge ${
                        turno.estado === 'realizado' ? 'bg-success' :
                        turno.estado === 'ausente' ? 'bg-danger' :
                        turnoPasado ? 'bg-secondary' : 
                        turno.estado === 'confirmado' ? 'bg-success' : 
                        'bg-primary'
                      }`}>
                        {turno.estado === 'realizado' ? 'Asistió' :
                         turno.estado === 'ausente' ? 'No asistió' :
                         turnoPasado ? 'Pasado' : 
                         turno.estado === 'confirmado' ? 'Confirmado' : 
                         'Asignado'}
                      </span>
                      
                      {/* Botones de asistencia */}
                      {puedeMarcarAsistencia(turno) && (
                        <div className="d-flex gap-1">
                          <button
                            className="btn btn-sm btn-success"
                            onClick={async (e) => {
                              e.stopPropagation();
                              await marcarAsistenciaDirecto(turno.id, true);
                            }}
                            title="Marcar como asistió"
                          >
                            <i className="bi bi-check-circle"></i>
                          </button>
                          <button
                            className="btn btn-sm btn-danger"
                            onClick={async (e) => {
                              e.stopPropagation();
                              await marcarAsistenciaDirecto(turno.id, false);
                            }}
                            title="Marcar como no asistió"
                          >
                            <i className="bi bi-x-circle"></i>
                          </button>
                        </div>
                      )}
                      
                      {/* Botón de confirmar */}
                      {!turnoPasado && turno.estado !== 'confirmado' && turno.estado !== 'realizado' && turno.estado !== 'ausente' && (
                        <button
                          className="btn btn-sm btn-success"
                          onClick={async (e) => {
                            e.stopPropagation();
                            modalService.Confirm(
                              '¿Confirmar este turno?',
                              'Confirmar turno',
                              'Aceptar',
                              'Cancelar',
                              async () => {
                                try {
                                  await confirmarTurno(turno.id);
                                  cargarTurnos();
                                } catch (error) {
                                  console.error('Error al confirmar turno:', error);
                                  modalService.Alert('Error al confirmar el turno', 'Error');
                                }
                              },
                              null
                            );
                          }}
                          title="Confirmar turno"
                        >
                          <i className="bi bi-check-circle me-1"></i>
                          Confirmar
                        </button>
                      )}
                    </div>
                  </div>
                </div>
                  );
                })}
            </div>
          )}
        </div>
      </div>

      {/* Modal de turno */}
      {showModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  <i className="bi bi-calendar-plus me-2"></i>
                  {modalMode === "crear" && "Asignar Turno al Paciente"}
                  {modalMode === "ver" && "Detalles del Turno"}
                  {modalMode === "editar" && "Editar Turno"}
                </h5>
                <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
              </div>
              <div className="modal-body">
                {modalMode === "ver" ? (
                  <div>
                    <p>
                      <strong>
                        <i className="bi bi-person me-2"></i>
                        Paciente:
                      </strong>{" "}
                      {turnoSeleccionado.pacienteNombre}
                    </p>
                    <p>
                      <strong>
                        <i className="bi bi-calendar-event me-2"></i>
                        Fecha y Hora:
                      </strong>{" "}
                      {new Date(turnoSeleccionado.fechaHora).toLocaleString("es-AR", {
                        hour12: false,
                      })}
                    </p>
                    <p>
                      <strong>
                        <i className="bi bi-hourglass-split me-2"></i>
                        Duración:
                      </strong>{" "}
                      {turnoSeleccionado.duracionMinutos} minutos
                    </p>
                    {turnoSeleccionado.motivo && (
                      <p>
                        <strong>
                          <i className="bi bi-card-text me-2"></i>
                          Motivo:
                        </strong>{" "}
                        {turnoSeleccionado.motivo}
                      </p>
                    )}
                  </div>
                ) : (
                  <form>
                    <div className="alert alert-info">
                      <i className="bi bi-info-circle me-2"></i>
                      <strong>Paciente:</strong> {paciente.nombre} {paciente.apellido}
                    </div>

                    {modalMode === "crear" && (
                      <>
                        <div className="mb-3">
                          <label className="form-label">
                            <i className="bi bi-calendar-event me-2"></i>
                            Fecha <span className="text-danger">*</span>
                          </label>
                          <input
                            type="date"
                            className="form-control"
                            value={formData.fecha}
                            onChange={(e) => handleCambioFecha(e.target.value)}
                            min={new Date().toISOString().split('T')[0]}
                            required
                          />
                          <div className="form-text">
                            Selecciona una fecha para ver los horarios disponibles
                          </div>
                        </div>

                        {formData.fecha && (
                          <div className="mb-3">
                            <label className="form-label">
                              <i className="bi bi-clock me-2"></i>
                              Horario Disponible <span className="text-danger">*</span>
                            </label>
                            
                            {/* Información sobre horarios del día */}
                            <div className="alert alert-info mb-3">
                              <i className="bi bi-info-circle me-2"></i>
                              <strong>Horarios disponibles reales:</strong>
                              <div className="mt-2">
                                Se muestran los turnos libres configurados para las sucursales del profesional en la fecha elegida.
                              </div>
                            </div>

                            {loadingHorarios ? (
                              <div className="d-flex justify-content-center align-items-center py-4">
                                <div className="spinner-border text-primary me-2" role="status">
                                  <span className="visually-hidden">Cargando...</span>
                                </div>
                                <span>Buscando horarios disponibles...</span>
                              </div>
                            ) : turnosLibres.length === 0 ? (
                              <div className="alert alert-warning">
                                <i className="bi bi-exclamation-triangle me-2"></i>
                                No hay turnos disponibles para esta fecha.
                              </div>
                            ) : (
                              <div className="list-group" style={{ maxHeight: "300px", overflowY: "auto" }}>
                                {turnosLibres
                                  .sort((a, b) => new Date(a.fechaHora) - new Date(b.fechaHora))
                                  .map((turno) => (
                                  <button
                                    key={turno.id}
                                    type="button"
                                    className={`list-group-item list-group-item-action ${
                                      formData.horaSeleccionada?.id === turno.id ? "active" : ""
                                    }`}
                                    onClick={() => {
                                      setFormData({ ...formData, horaSeleccionada: turno });
                                    }}
                                    style={{ cursor: 'pointer' }}
                                  >
                                    <div className="d-flex justify-content-between align-items-center">
                                      <span>
                                        <i className="bi bi-clock-fill me-2"></i>
                                        {new Date(turno.fechaHora).toLocaleTimeString("es-AR", {
                                          hour: "2-digit",
                                          minute: "2-digit",
                                          hour12: false,
                                        })}
                                      </span>
                                      <span className="badge bg-success">
                                        Disponible
                                      </span>
                                    </div>
                                    <div className="small text-muted mt-1">
                                      <i className="bi bi-geo-alt me-1"></i>
                                      {turno.sucursalNombre || "Sucursal no especificada"}
                                    </div>
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        )}
                      </>
                    )}

                    {modalMode === "editar" && (
                      <div className="mb-3">
                        <label className="form-label">
                          <i className="bi bi-hourglass-split me-2"></i>
                          Duración (minutos) <span className="text-danger">*</span>
                        </label>
                        <input
                          type="number"
                          className="form-control"
                          value={formData.duracionMinutos}
                          onChange={(e) =>
                            setFormData({ ...formData, duracionMinutos: parseInt(e.target.value) })
                          }
                          min="15"
                          step="15"
                          required
                        />
                        <div className="form-text">Duración del turno en minutos</div>
                      </div>
                    )}

                    <div className="mb-3">
                      <label className="form-label">
                        <i className="bi bi-card-text me-2"></i>
                        Motivo de consulta
                      </label>
                      <textarea
                        className="form-control"
                        rows="3"
                        value={formData.motivo}
                        onChange={(e) => setFormData({ ...formData, motivo: e.target.value })}
                        placeholder="Describe el motivo de la consulta (opcional)"
                      ></textarea>
                      <div className="form-text">Información adicional sobre el turno</div>
                    </div>
                  </form>
                )}
              </div>
              <div className="modal-footer">
                {modalMode === "ver" && (() => {
                  const turnoPasado = esTurnoPasado(turnoSeleccionado);
                  
                  if (turnoPasado) {
                    return (
                      <div className="alert alert-warning w-100 mb-0">
                        <i className="bi bi-exclamation-triangle me-2"></i>
                        Este turno ya ha pasado y no puede ser editado ni liberado.
                      </div>
                    );
                  }
                  
                  return (
                    <>
                      {turnoSeleccionado.estado !== 'confirmado' && (
                        <button 
                          className="btn btn-success" 
                          onClick={async () => {
                            modalService.Confirm(
                              '¿Confirmar este turno?',
                              'Confirmar turno',
                              'Aceptar',
                              'Cancelar',
                              async () => {
                                try {
                                  await confirmarTurno(turnoSeleccionado.id);
                                  setShowModal(false);
                                  cargarTurnos();
                                } catch (error) {
                                  console.error('Error al confirmar turno:', error);
                                  modalService.Alert('Error al confirmar el turno', 'Error');
                                }
                              },
                              null
                            );
                          }}
                        >
                          <i className="bi bi-check-circle me-2"></i>
                          Confirmar
                        </button>
                      )}
                      <button className="btn btn-warning" onClick={handleLiberarTurno}>
                        <i className="bi bi-unlock me-2"></i>
                        Liberar
                      </button>
                      <button className="btn btn-primary" onClick={handleEditarTurno}>
                        <i className="bi bi-pencil me-2"></i>
                        Editar
                      </button>
                    </>
                  );
                })()}
                {(modalMode === "crear" || modalMode === "editar") && (
                  <>
                    <button className="btn btn-secondary" onClick={() => setShowModal(false)}>
                      Cancelar
                    </button>
                    <button className="btn btn-primary" onClick={handleGuardarTurno}>
                      <i className="bi bi-save me-2"></i>
                      Guardar
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
