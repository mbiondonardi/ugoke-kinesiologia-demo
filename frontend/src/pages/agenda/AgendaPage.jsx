import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../store/authStore";
import {
  getTurnosPorProfesional,
  crearTurno,
  asignarPacienteTurno,
  liberarTurno,
  actualizarTurno,
  confirmarTurno,
  marcarAsistencia,
} from "../../services/turnoService";
import { getPacientes } from "../../services/pacientesService";
import {
  sincronizarConGoogleCalendar,
  verificarEstadoGoogleCalendar,
  obtenerAuthUrlGoogleCalendar,
} from "../../services/googleCalendarService";
import sucursalService from "../../services/sucursalService";
import "./AgendaPage.css";
import modalService from "../../services/modalDialog.service";

const GOOGLE_AUTO_CONNECT_KEY = "googleCalendarAutoConnectTriggered";

const convertirHoraATurno = (horaTexto) => {
  if (!horaTexto || typeof horaTexto !== "string") {
    return null;
  }

  const [hora, minutos] = horaTexto.split(":").map(Number);
  if (Number.isNaN(hora) || Number.isNaN(minutos)) {
    return null;
  }

  return { hora, minutos };
};

const obtenerFranjasHorarias = (fecha, sucursalesProfesional = []) => {
  const diaSemana = fecha.getDay();

  return (Array.isArray(sucursalesProfesional) ? sucursalesProfesional : [])
    .filter((sucursal) => !!sucursal?.activo)
    .flatMap((sucursal) => {
      const diasAtencion = Array.isArray(sucursal?.diasAtencion)
        ? sucursal.diasAtencion
        : [];

      if (!diasAtencion.includes(diaSemana)) {
        return [];
      }

      const horarioDia = sucursal?.horariosPorDia?.[diaSemana];
      if (Array.isArray(horarioDia)) {
        return horarioDia;
      }

      if (horarioDia?.inicio && horarioDia?.fin) {
        return [horarioDia];
      }

      if (sucursal?.horaInicio && sucursal?.horaFin) {
        return [{ inicio: sucursal.horaInicio, fin: sucursal.horaFin }];
      }

      return [];
    });
};

// Función para obtener horas disponibles según el día
const obtenerHorasDisponibles = (fecha, sucursalesProfesional = []) => {
  const rangosHorarios = obtenerFranjasHorarias(fecha, sucursalesProfesional);
  if (!rangosHorarios.length) return [];

  const horas = new Set();
  rangosHorarios.forEach((rango) => {
    const inicio = convertirHoraATurno(rango?.inicio);
    const fin = convertirHoraATurno(rango?.fin);

    if (!inicio || !fin) return;

    let horaActual = inicio.hora;
    if (inicio.minutos > 0) {
      horaActual += 1;
    }

    while (horaActual < fin.hora || (horaActual === fin.hora && fin.minutos > 0)) {
      horas.add(horaActual);
      horaActual += 1;
    }
  });

  return Array.from(horas).sort((a, b) => a - b);
};

// Función para verificar si una hora está disponible para un día
const esHoraDisponible = (fecha, hora, sucursalesProfesional = []) => {
  const horasDisponibles = obtenerHorasDisponibles(fecha, sucursalesProfesional);
  return horasDisponibles.includes(hora);
};

// Función para obtener todas las horas a mostrar (disponibles y no disponibles)
const obtenerTodasLasHoras = (fecha, sucursalesProfesional = []) => {
  const rangosHorarios = obtenerFranjasHorarias(fecha, sucursalesProfesional);
  if (!rangosHorarios.length) return [];

  // Obtener la hora más temprana y más tardía de todos los rangos
  let horaMin = 24;
  let horaMax = 0;

  rangosHorarios.forEach((rango) => {
    const inicio = convertirHoraATurno(rango?.inicio);
    const fin = convertirHoraATurno(rango?.fin);

    if (!inicio || !fin) return;

    horaMin = Math.min(horaMin, inicio.hora);
    horaMax = Math.max(horaMax, fin.minutos > 0 ? fin.hora + 1 : fin.hora);
  });

  if (horaMin === 24 || horaMax === 0) return [];

  // Generar todas las horas del rango continuo
  const todasLasHoras = [];
  for (let hora = horaMin; hora < horaMax; hora++) {
    todasLasHoras.push(hora);
  }
  
  return todasLasHoras;
};

export default function AgendaPage() {
  const user = useAuth((s) => s.user);
  const navigate = useNavigate();
  const [turnos, setTurnos] = useState([]);
  const [pacientes, setPacientes] = useState([]);
  const [sucursalesProfesional, setSucursalesProfesional] = useState([]);
  const [vistaActual, setVistaActual] = useState("mes"); // 'mes', 'semana', 'dia'
  const [fechaActual, setFechaActual] = useState(new Date());
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState("crear"); // 'crear', 'ver', 'editar'
  const [turnoSeleccionado, setTurnoSeleccionado] = useState(null);
  const [showHorasDia, setShowHorasDia] = useState(false);
  const [diaSeleccionado, setDiaSeleccionado] = useState(null);
  const [sincronizando, setSincronizando] = useState(false);
  const [busquedaPaciente, setBusquedaPaciente] = useState("");
  const [googleCalendarConnected, setGoogleCalendarConnected] = useState(false);
  const [googleCalendarMockMode, setGoogleCalendarMockMode] = useState(false);
  const autoSyncDoneRef = useRef(false);
  const autoGoogleConnectRef = useRef(false);
  const [formData, setFormData] = useState({
    fecha: "",
    hora: "",
    duracionMinutos: 60,
    pacienteId: null,
    motivo: "",
  });

  const iniciarConexionGoogleAutomatica = async ({ force = false } = {}) => {
    if (autoGoogleConnectRef.current) return false;

    const yaIntentoAutoConectar = sessionStorage.getItem(GOOGLE_AUTO_CONNECT_KEY) === "1";
    if (!force && yaIntentoAutoConectar) return false;

    autoGoogleConnectRef.current = true;
    sessionStorage.setItem(GOOGLE_AUTO_CONNECT_KEY, "1");

    try {
      const { authUrl } = await obtenerAuthUrlGoogleCalendar();
      if (authUrl) {
        window.location.href = authUrl;
        return true;
      }
    } catch (error) {
      // Sin log: intento silencioso de autoconexión
    }

    sessionStorage.removeItem(GOOGLE_AUTO_CONNECT_KEY);
    autoGoogleConnectRef.current = false;
    return false;
  };

  // Sincronización automática al cargar la página (solo una vez)
  useEffect(() => {
    const sincronizarAlCargar = async () => {
      try {
        const estado = await verificarEstadoGoogleCalendar({ silent: true });
        setGoogleCalendarConnected(!!estado?.connected);
        setGoogleCalendarMockMode(!!estado?.mockMode);
        if (!estado?.connected) {
          if (estado?.reason === "not_connected" && !estado?.mockMode) {
            await iniciarConexionGoogleAutomatica();
          }
          return;
        }

        sessionStorage.removeItem(GOOGLE_AUTO_CONNECT_KEY);

        await sincronizarConGoogleCalendar({ silent: true });
      } catch (error) {
        // Sincronización silenciosa - no mostrar errores al usuario
        setGoogleCalendarConnected(false);
      }
    };

    if (user?.profesionalId && !autoSyncDoneRef.current) {
      autoSyncDoneRef.current = true;
      sincronizarAlCargar();
    }
  }, [user?.profesionalId]);

  useEffect(() => {
    cargarDatos();
  }, [fechaActual, user]);

  useEffect(() => {
    if (!user?.profesionalId) {
      setGoogleCalendarConnected(false);
    }
  }, [user?.profesionalId]);

  const cargarDatos = async () => {
    try {
      setLoading(true);

      if (!user?.profesionalId) {
        setTurnos([]);
        setPacientes([]);
        setSucursalesProfesional([]);
        return;
      }
      
      // Obtener rango de fechas según la vista
      const { fechaInicio, fechaFin } = obtenerRangoFechas();

      const [turnosData, pacientesData, sucursalesData] = await Promise.all([
        getTurnosPorProfesional(
          user.profesionalId,
          fechaInicio.toISOString(),
          fechaFin.toISOString()
        ),
        getPacientes(),
        sucursalService.getSucursalesPorProfesional(user.profesionalId),
      ]);

      // Mostrar todos los turnos (libres y asignados)
      setTurnos(turnosData);
      setPacientes(pacientesData);
      setSucursalesProfesional(sucursalesData);
    } catch (error) {
      console.error("Error al cargar datos:", error);
    } finally {
      setLoading(false);
    }
  };

  const obtenerSucursalPredeterminada = () => {
    if (!Array.isArray(sucursalesProfesional)) {
      return null;
    }

    return (
      sucursalesProfesional.find((sucursal) => sucursal?.activo && sucursal?.sucursalId) ||
      sucursalesProfesional.find((sucursal) => sucursal?.sucursal?.id)
    );
  };

  const tieneSucursalesActivas = sucursalesProfesional.some((sucursal) => !!sucursal?.activo);

  const obtenerRangoFechas = () => {
    const inicio = new Date(fechaActual);
    const fin = new Date(fechaActual);

    if (vistaActual === "mes") {
      inicio.setDate(1);
      fin.setMonth(fin.getMonth() + 1);
      fin.setDate(0);
    } else if (vistaActual === "semana") {
      const diaSemana = inicio.getDay();
      inicio.setDate(inicio.getDate() - diaSemana);
      fin.setDate(fin.getDate() + (6 - diaSemana));
    } else {
      // día
      fin.setDate(fin.getDate());
    }

    inicio.setHours(0, 0, 0, 0);
    fin.setHours(23, 59, 59, 999);

    return { fechaInicio: inicio, fechaFin: fin };
  };

  // Función para normalizar texto (quitar tildes y pasar a minúsculas)
  const normalizarTexto = (texto) => {
    if (!texto) return "";
    return texto
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  };

  // Filtrar pacientes por búsqueda (DNI, nombre o apellido)
  const pacientesFiltrados = pacientes.filter((p) => {
    if (!busquedaPaciente) return true;
    
    const termino = normalizarTexto(busquedaPaciente);
    const nombre = normalizarTexto(p.nombre || "");
    const apellido = normalizarTexto(p.apellido || "");
    const dni = (p.dni || "").toString();
    
    return (
      nombre.startsWith(termino) ||
      apellido.startsWith(termino) ||
      dni.startsWith(termino)
    );
  });

  const handleCrearTurno = (fechaHora = null) => {
    setModalMode("crear");
    setTurnoSeleccionado(null);
    setBusquedaPaciente(""); // Limpiar búsqueda al abrir modal
    
    // Si se proporciona una fecha/hora, separar en fecha y hora
    let fechaFormateada = "";
    let horaFormateada = "";
    if (fechaHora) {
      const fecha = new Date(fechaHora);
      fechaFormateada = fecha.toISOString().split('T')[0]; // YYYY-MM-DD
      horaFormateada = fecha.toTimeString().slice(0, 5); // HH:mm
    }
    
    setFormData({
      fecha: fechaFormateada,
      hora: horaFormateada,
      duracionMinutos: 60,
      pacienteId: null,
      motivo: "",
    });
    setShowModal(true);
  };

  const handleClickDia = (fecha) => {
    if (!tieneSucursalesActivas) return;

    setDiaSeleccionado(fecha);
    setShowHorasDia(true);
  };

  const handleSeleccionarHora = (hora) => {
    if (!tieneSucursalesActivas) return;

    const fechaHora = new Date(diaSeleccionado);
    fechaHora.setHours(hora, 0, 0, 0);
    setShowHorasDia(false);
    handleCrearTurno(fechaHora);
  };

  const handleVerTurno = (turno) => {
    // Si el turno tiene paciente asignado, navegar a la página del paciente
    if (turno.pacienteId) {
      navigate(`/pacientes?pacienteId=${turno.pacienteId}&action=view&tab=turnos`);
      return;
    }
    
    // Si es turno libre, abrir modal
    setModalMode("ver");
    setTurnoSeleccionado(turno);
    
    // Separar fecha y hora
    const fecha = new Date(turno.fechaHora);
    const fechaFormateada = fecha.toISOString().split('T')[0]; // YYYY-MM-DD
    const horaFormateada = fecha.toTimeString().slice(0, 5); // HH:mm
    
    setFormData({
      fecha: fechaFormateada,
      hora: horaFormateada,
      duracionMinutos: turno.duracionMinutos,
      pacienteId: turno.pacienteId,
      motivo: turno.motivo || "",
    });
    setShowModal(true);
  };

  const handleEditarTurno = () => {
    setModalMode("editar");
  };

  const handleGuardarTurno = async () => {
    try {
      // Validar que haya paciente seleccionado
      if (!formData.pacienteId) {
        modalService.Alert("Por favor selecciona un paciente para el turno", "Atención");
        return;
      }
      
      // Construir fechaHora desde campos separados
      const fechaHoraString = `${formData.fecha}T${formData.hora}:00`;
      const fechaISO = new Date(fechaHoraString).toISOString();
      
      if (modalMode === "crear") {
        // Verificar si ya existe un turno en ese horario
        const fechaHoraBuscada = new Date(fechaISO);
        const turnoExistente = turnos.find(t => {
          const fechaTurno = new Date(t.fechaHora);
          return fechaTurno.getTime() === fechaHoraBuscada.getTime();
        });

        if (turnoExistente) {
          // Ya existe un turno en ese horario
          if (turnoExistente.pacienteId) {
            // El turno ya está ocupado
            modalService.Alert(`Ya existe un turno asignado a ${turnoExistente.pacienteNombre} en este horario. Por favor selecciona otro horario.`, "Atención");
            return;
          } else {
            // El turno está libre, asignarlo al paciente
            await asignarPacienteTurno(turnoExistente.id, {
              pacienteId: parseInt(formData.pacienteId),
              motivo: formData.motivo || null,
            });
          }
        } else {
          // No existe turno en ese horario, crear uno nuevo
          const sucursalPredeterminada = obtenerSucursalPredeterminada();

          if (!sucursalPredeterminada?.sucursalId) {
            modalService.Alert(
              "No tenés una sucursal configurada para este profesional. Configurala en Perfil > Sucursales antes de crear turnos.",
              "Atención"
            );
            return;
          }

          const datosCrear = {
            profesionalId: user.profesionalId,
            sucursalId: sucursalPredeterminada.sucursalId,
            fechaHora: fechaISO,
            duracionMinutos: parseInt(formData.duracionMinutos) || 60,
            pacienteId: formData.pacienteId ? parseInt(formData.pacienteId) : null,
            motivo: formData.motivo || null,
          };
          
          await crearTurno(datosCrear);
        }
      } else if (modalMode === "editar") {
        if (formData.pacienteId && !turnoSeleccionado.pacienteId) {
          // Asignar paciente
          await asignarPacienteTurno(turnoSeleccionado.id, {
            pacienteId: parseInt(formData.pacienteId),
            motivo: formData.motivo,
          });
        } else if (!formData.pacienteId && turnoSeleccionado.pacienteId) {
          // Liberar turno
          await liberarTurno(turnoSeleccionado.id);
        } else {
          // Actualizar turno
          const datosActualizar = {
            fechaHora: fechaISO,
            duracionMinutos: parseInt(formData.duracionMinutos) || undefined,
            pacienteId: formData.pacienteId ? parseInt(formData.pacienteId) : null,
            motivo: formData.motivo || null,
          };
          await actualizarTurno(turnoSeleccionado.id, datosActualizar);
        }
      }
      
      setShowModal(false);
      cargarDatos();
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
          cargarDatos();
        } catch (error) {
          console.error("Error al liberar turno:", error);
          modalService.Alert("Error al liberar el turno", "Error");
        }
      },
      null
    );
  };

  const handleConfirmarTurno = async () => {
    modalService.Confirm(
      "¿Confirmar este turno? El turno cambiará a estado confirmado.",
      "Confirmar turno",
      "Aceptar",
      "Cancelar",
      async () => {
        try {
          await confirmarTurno(turnoSeleccionado.id);
          setShowModal(false);
          cargarDatos();
        } catch (error) {
          console.error("Error al confirmar turno:", error);
          modalService.Alert("Error al confirmar el turno", "Error");
        }
      },
      null
    );
  };

  const confirmarTurnoDirecto = async (turno) => {
    modalService.Confirm(
      "¿Confirmar este turno? El turno cambiará a estado confirmado.",
      "Confirmar turno",
      "Aceptar",
      "Cancelar",
      async () => {
        try {
          await confirmarTurno(turno.id);
          cargarDatos();
        } catch (error) {
          console.error("Error al confirmar turno:", error);
          modalService.Alert("Error al confirmar el turno", "Error");
        }
      },
      null
    );
  };

  const marcarAsistenciaDirecto = async (turno, asistio) => {
    const mensaje = asistio 
      ? "¿Confirmar que el paciente asistió a este turno?"
      : "¿Confirmar que el paciente NO asistió a este turno?";
      
    modalService.Confirm(
      mensaje,
      "Confirmar asistencia",
      "Aceptar",
      "Cancelar",
      async () => {
        try {
          await marcarAsistencia(turno.id, asistio);
          cargarDatos();
        } catch (error) {
          console.error("Error al marcar asistencia:", error);
          modalService.Alert(error.response?.data?.error || "Error al marcar la asistencia", "Error");
        }
      },
      null
    );
  };

  const puedeMarcarAsistencia = (turno) => {
    // Verificar que tenga paciente asignado
    if (!turno.pacienteId) return false;
    
    // Verificar que no esté ya marcado (REALIZADO o AUSENTE)
    if (turno.estado === 'realizado' || turno.estado === 'ausente') return false;
    
    // Verificar que el turno ya haya pasado
    const fechaTurno = new Date(turno.fechaHora);
    const ahora = new Date();
    if (fechaTurno > ahora) return false;
    
    // Verificar que no hayan pasado más de 24 horas
    const diferenciaHoras = (ahora - fechaTurno) / (1000 * 60 * 60);
    if (diferenciaHoras > 24) return false;
    
    return true;
  };

  const handleSincronizarCalendar = async () => {
    try {
      setSincronizando(true);
      const resultado = await sincronizarConGoogleCalendar();

      if (resultado?.mockMode) {
        modalService.Alert(
          resultado.message || "Modo Demo: los turnos se gestionan localmente en SQLite sin conexión externa a Google Calendar.",
          "Modo Demo · Google Calendar",
          "Entendido",
          "",
          null,
          null,
          "info"
        );
        return;
      }

      if (resultado?.success === false) {
        if (resultado.reason === "not_connected") {
          setGoogleCalendarConnected(false);
          const redirigio = await iniciarConexionGoogleAutomatica({ force: true });
          if (redirigio) {
            return;
          }
        }

        if (resultado.message) {
          modalService.Alert(resultado.message, "Sincronización");
        }
        return;
      }
      
      if (resultado.turnosEliminados > 0) {
        modalService.Alert(`Sincronización completada. Se eliminaron ${resultado.turnosEliminados} turno(s) que ya no existen en Google Calendar.`, 'Sincronización', 'Aceptar', '', null, null, 'info');
      } else if (resultado.turnosCreadosEnGoogle > 0) {
        modalService.Alert(`Sincronización completada. Se crearon ${resultado.turnosCreadosEnGoogle} turno(s) en Google Calendar.`, 'Sincronización', 'Aceptar', '', null, null, 'info');
      } else {
        modalService.Alert("Sincronización completada. Todos los turnos están actualizados.", 'Sincronización', 'Aceptar', '', null, null, 'info');
      }
      
      // Recargar la agenda para mostrar los cambios
      cargarDatos();
    } catch (error) {
      console.error("Error al sincronizar:", error);
      if (error.response?.data?.needsReconnect) {
        setGoogleCalendarConnected(false);
        modalService.Alert("Google Calendar no está conectado.", "Error");
      } else {
        modalService.Alert("Error al sincronizar con Google Calendar. Por favor, intenta nuevamente.", "Error");
      }
    } finally {
      setSincronizando(false);
    }
  };

  const cambiarFecha = (direccion) => {
    const nuevaFecha = new Date(fechaActual);
    
    if (vistaActual === "mes") {
      nuevaFecha.setMonth(nuevaFecha.getMonth() + direccion);
    } else if (vistaActual === "semana") {
      nuevaFecha.setDate(nuevaFecha.getDate() + direccion * 7);
    } else {
      nuevaFecha.setDate(nuevaFecha.getDate() + direccion);
    }
    
    setFechaActual(nuevaFecha);
  };

  const formatearFechaHeader = () => {
    const opciones = { year: "numeric", month: "long" };
    if (vistaActual === "dia") {
      opciones.day = "numeric";
    }
    return fechaActual.toLocaleDateString("es-AR", opciones);
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: "100%" }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Cargando...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="agenda-page p-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Agenda de Turnos</h2>
      </div>

      {!tieneSucursalesActivas && (
        <div className="alert alert-warning" role="alert">
          <i className="bi bi-exclamation-triangle-fill me-2"></i>
          No tenés sucursales activas configuradas. La agenda queda deshabilitada hasta que asignes al menos una sucursal en tu perfil.
        </div>
      )}

      {/* Controles del calendario */}
      <div className="card mb-4">
        <div className="card-body">
          <div className="row align-items-center">
            <div className="col-md-4">
              <div className="btn-group" role="group">
                <button
                  className={`btn ${vistaActual === "mes" ? "btn-primary" : "btn-outline-primary"}`}
                  onClick={() => setVistaActual("mes")}
                >
                  Mes
                </button>
                <button
                  className={`btn ${vistaActual === "semana" ? "btn-primary" : "btn-outline-primary"}`}
                  onClick={() => setVistaActual("semana")}
                >
                  Semana
                </button>
                <button
                  className={`btn ${vistaActual === "dia" ? "btn-primary" : "btn-outline-primary"}`}
                  onClick={() => setVistaActual("dia")}
                >
                  Día
                </button>
              </div>
            </div>
            <div className="col-md-4 text-center">
              <div className="d-flex align-items-center justify-content-center gap-3">
                <button className="btn btn-outline-secondary" onClick={() => cambiarFecha(-1)}>
                  <i className="bi bi-chevron-left"></i>
                </button>
                <h5 className="mb-0">{formatearFechaHeader()}</h5>
                <button className="btn btn-outline-secondary" onClick={() => cambiarFecha(1)}>
                  <i className="bi bi-chevron-right"></i>
                </button>
              </div>
            </div>
            <div className="col-md-4 text-end">
              <button className="btn btn-outline-secondary me-2" onClick={() => setFechaActual(new Date())}>
                Hoy
              </button>
              <button 
                className={`btn ${googleCalendarMockMode ? "btn-outline-info" : "btn-outline-success"}`}
                onClick={handleSincronizarCalendar}
                disabled={sincronizando}
                title={
                  googleCalendarMockMode
                    ? "Google Calendar en modo demo local (SQLite)"
                    : googleCalendarConnected
                      ? "Sincronizar con Google Calendar"
                      : "Conectar Google Calendar"
                }
              >
                {sincronizando ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-1" role="status" aria-hidden="true"></span>
                    Sincronizando...
                  </>
                ) : googleCalendarMockMode ? (
                  <>
                    <i className="bi bi-calendar2-check me-1"></i>
                    Calendar (Demo)
                  </>
                ) : !googleCalendarConnected ? (
                  <>
                    <i className="bi bi-link-45deg me-1"></i>
                    Conectar Google
                  </>
                ) : (
                  <>
                    <i className="bi bi-arrow-repeat me-1"></i>
                    Sincronizar
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Vista del calendario */}
      <div className="card">
        <div className="card-body">
          {vistaActual === "mes" && (
            <VistaMensual
              turnos={turnos}
              fechaActual={fechaActual}
              onClickTurno={handleVerTurno}
              onClickDia={handleClickDia}
              puedeCrearTurnos={tieneSucursalesActivas}
            />
          )}
          {vistaActual === "semana" && (
            <VistaSemanal
              turnos={turnos}
              fechaActual={fechaActual}
              onClickTurno={handleVerTurno}
              onClickCelda={handleCrearTurno}
              onConfirmarTurno={confirmarTurnoDirecto}
              sucursalesProfesional={sucursalesProfesional}
              puedeCrearTurnos={tieneSucursalesActivas}
            />
          )}
          {vistaActual === "dia" && (
            <VistaDiaria 
              turnos={turnos} 
              fechaActual={fechaActual} 
              onClickTurno={handleVerTurno} 
              onClickHora={handleCrearTurno} 
              onConfirmarTurno={confirmarTurnoDirecto}
              puedeMarcarAsistencia={puedeMarcarAsistencia}
              marcarAsistenciaDirecto={marcarAsistenciaDirecto}
              sucursalesProfesional={sucursalesProfesional}
              puedeCrearTurnos={tieneSucursalesActivas}
            />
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
                  {modalMode === "crear" && "Nuevo Turno"}
                  {modalMode === "ver" && (() => {
                    const fechaTurno = new Date(turnoSeleccionado.fechaHora);
                    const turnoPasado = fechaTurno < new Date();
                    return turnoPasado ? "Turno Pasado" : "Detalles del Turno";
                  })()}
                  {modalMode === "editar" && "Editar Turno"}
                </h5>
                <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
              </div>
              <div className="modal-body">
                {modalMode === "ver" ? (
                  <div>
                    {/* Mostrar badge del estado del turno */}
                    {turnoSeleccionado.estado && (
                      <div className="mb-3">
                        <span className={`badge ${turnoSeleccionado.estado === 'confirmado' ? 'bg-success' : 'bg-info'} fs-6`}>
                          {turnoSeleccionado.estado === 'confirmado' ? (
                            <><i className="bi bi-check-circle-fill me-1"></i>Confirmado</>
                          ) : (
                            <><i className="bi bi-clock-fill me-1"></i>{turnoSeleccionado.estado}</>
                          )}
                        </span>
                      </div>
                    )}
                    <p>
                      <strong>Fecha y Hora:</strong>{" "}
                      {new Date(turnoSeleccionado.fechaHora).toLocaleString("es-AR", {
                        hour12: false,
                        year: "numeric",
                        month: "2-digit",
                        day: "2-digit",
                        hour: "2-digit",
                        minute: "2-digit"
                      })}
                    </p>
                    <p>
                      <strong>Duración:</strong> {turnoSeleccionado.duracionMinutos} minutos
                    </p>
                    <p>
                      <strong>Estado:</strong>{" "}
                      {(() => {
                        const fechaTurno = new Date(turnoSeleccionado.fechaHora);
                        const turnoPasado = fechaTurno < new Date();
                        if (turnoPasado) {
                          return <span className="badge bg-secondary">Pasado</span>;
                        }
                        return (
                          <span className={`badge ${turnoSeleccionado.esLibre ? "bg-success" : "bg-primary"}`}>
                            {turnoSeleccionado.esLibre ? "Libre" : "Asignado"}
                          </span>
                        );
                      })()}
                    </p>
                    {turnoSeleccionado.pacienteNombre && (
                      <>
                        <p>
                          <strong>Paciente:</strong> {turnoSeleccionado.pacienteNombre}
                        </p>
                        <p>
                          <strong>Email:</strong> {turnoSeleccionado.pacienteEmail}
                        </p>
                        <p>
                          <strong>Teléfono:</strong> {turnoSeleccionado.pacienteTelefono}
                        </p>
                      </>
                    )}
                    {turnoSeleccionado.motivo && (
                      <p>
                        <strong>Motivo:</strong> {turnoSeleccionado.motivo}
                      </p>
                    )}
                  </div>
                ) : (
                  <form>
                    <div className="row g-3">
                      <div className="col-md-6">
                        <label className="form-label"><i className="bi bi-calendar-event"></i> Fecha <span className="text-danger">*</span></label>
                        <input
                          type="date"
                          className="form-control"
                          value={formData.fecha}
                          onChange={(e) => setFormData({ ...formData, fecha: e.target.value })}
                          required
                        />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label"><i className="bi bi-clock"></i> Hora <span className="text-danger">*</span></label>
                        <select
                          className="form-select"
                          value={formData.hora}
                          onChange={(e) => setFormData({ ...formData, hora: e.target.value })}
                          required
                        >
                          <option value="">Seleccionar hora</option>
                          {formData.fecha && (() => {
                            const fechaSeleccionada = new Date(formData.fecha + 'T00:00:00');
                            const horasDelDia = obtenerHorasDisponibles(fechaSeleccionada, sucursalesProfesional);
                            
                            return horasDelDia.map(hora => {
                              // Verificar si ya existe un turno asignado en esta hora
                              const horaFormateada = hora.toString().padStart(2, '0') + ':00';
                              const fechaHoraCompleta = new Date(formData.fecha + 'T' + horaFormateada + ':00');
                              const turnoEnEstaHora = turnos.find(t => {
                                const fechaTurno = new Date(t.fechaHora);
                                return fechaTurno.getTime() === fechaHoraCompleta.getTime() && t.pacienteId;
                              });
                              
                              const estaOcupado = !!turnoEnEstaHora;
                              
                              return (
                                <option 
                                  key={hora} 
                                  value={horaFormateada}
                                  disabled={estaOcupado}
                                >
                                  {horaFormateada} {estaOcupado ? '(Ocupado)' : '(Disponible)'}
                                </option>
                              );
                            });
                          })()}
                        </select>
                        {formData.fecha && obtenerHorasDisponibles(new Date(formData.fecha + 'T00:00:00'), sucursalesProfesional).length === 0 && (
                          <div className="form-text text-warning">
                            <i className="bi bi-exclamation-triangle me-1"></i>
                            {!tieneSucursalesActivas
                              ? "No hay sucursales activas configuradas para este profesional."
                              : "Este día no tiene horarios de atención disponibles."}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="mb-3">
                      <label className="form-label"><i className="bi bi-hourglass-split"></i> Duración (minutos) <span className="text-danger">*</span></label>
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
                        placeholder="Ej: 60"
                      />
                      <div className="form-text">Duración del turno en minutos</div>
                    </div>
                    <div className="mb-3">
                      <label className="form-label"><i className="bi bi-person-fill"></i> Paciente <span className="text-danger">*</span></label>
                      
                      {/* Campo de búsqueda */}
                      <div className="mb-2">
                        <input
                          type="text"
                          className="form-control"
                          placeholder="🔍 Buscar por DNI, nombre o apellido..."
                          value={busquedaPaciente}
                          onChange={(e) => setBusquedaPaciente(e.target.value)}
                        />
                      </div>
                      
                      <select
                        className="form-select"
                        value={formData.pacienteId || ""}
                        onChange={(e) => {
                          const valor = e.target.value ? parseInt(e.target.value) : null;
                          console.log("Paciente seleccionado:", valor);
                          setFormData({
                            ...formData,
                            pacienteId: valor,
                          });
                        }}
                        required
                      >
                        <option value="">Seleccionar paciente</option>
                        {pacientesFiltrados.length === 0 ? (
                          <option disabled>No se encontraron pacientes</option>
                        ) : (
                          pacientesFiltrados.map((p) => {
                            const estado = (p.estado || '').toLowerCase().trim();
                            let estiloOpcion = {};
                            
                            if (estado === 'suspendido') {
                              estiloOpcion = { 
                                backgroundColor: '#fef3c7', 
                                color: '#92400e',
                                fontWeight: '500'
                              };
                            } else if (estado === 'inactivo') {
                              estiloOpcion = { 
                                backgroundColor: '#fee2e2', 
                                color: '#991b1b',
                                fontWeight: '500'
                              };
                            }
                            
                            return (
                              <option 
                                key={p.id} 
                                value={p.id}
                                style={estiloOpcion}
                              >
                                {p.nombre} {p.apellido} - DNI: {p.dni}
                                {estado === 'suspendido' ? ' ⚠️ (Suspendido)' : ''}
                                {estado === 'inactivo' ? ' ❌ (Inactivo)' : ''}
                              </option>
                            );
                          })
                        )}
                      </select>
                      <div className="form-text">
                        {pacientesFiltrados.length !== pacientes.length && busquedaPaciente ? (
                          <span className="text-info">
                            Mostrando {pacientesFiltrados.length} de {pacientes.length} pacientes
                          </span>
                        ) : (
                          "Selecciona el paciente para el turno"
                        )}
                      </div>
                    </div>
                    <div className="mb-3">
                      <label className="form-label"><i className="bi bi-card-text"></i> Motivo de consulta</label>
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
                  const fechaTurno = new Date(turnoSeleccionado.fechaHora);
                  const turnoPasado = fechaTurno < new Date();
                  const puedeAsistencia = puedeMarcarAsistencia(turnoSeleccionado);
                  
                  // Si puede marcar asistencia, mostrar botones de asistencia
                  if (puedeAsistencia) {
                    return (
                      <div className="w-100">
                        <div className="alert alert-info mb-3">
                          <i className="bi bi-info-circle me-2"></i>
                          Por favor, marca la asistencia del paciente a este turno
                        </div>
                        <div className="d-flex gap-2">
                          <button 
                            className="btn btn-success flex-fill" 
                            onClick={() => marcarAsistenciaDirecto(turnoSeleccionado, true)}
                          >
                            <i className="bi bi-check-circle-fill me-2"></i>
                            Asistió
                          </button>
                          <button 
                            className="btn btn-danger flex-fill" 
                            onClick={() => marcarAsistenciaDirecto(turnoSeleccionado, false)}
                          >
                            <i className="bi bi-x-circle-fill me-2"></i>
                            No Asistió
                          </button>
                        </div>
                      </div>
                    );
                  }
                  
                  if (turnoPasado) {
                    return (
                      <div className="alert alert-warning w-100 mb-0">
                        <i className="bi bi-exclamation-triangle me-2"></i>
                        Este turno ya ha pasado y no puede ser editado ni eliminado.
                      </div>
                    );
                  }
                  
                  return (
                    <>
                      {!turnoSeleccionado.esLibre && turnoSeleccionado.estado !== 'confirmado' && (
                        <button className="btn btn-success" onClick={handleConfirmarTurno}>
                          <i className="bi bi-check-circle-fill me-2"></i>
                          Confirmar
                        </button>
                      )}
                      {!turnoSeleccionado.esLibre && (
                        <button className="btn btn-warning" onClick={handleLiberarTurno}>
                          <i className="bi bi-unlock me-2"></i>
                          Liberar
                        </button>
                      )}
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

      {/* Modal de selección de hora del día */}
      {showHorasDia && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  <i className="bi bi-calendar-check me-2"></i>
                  Selecciona la hora del turno - {diaSeleccionado?.toLocaleDateString("es-AR", { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                </h5>
                <button type="button" className="btn-close" onClick={() => setShowHorasDia(false)}></button>
              </div>
              <div className="modal-body">
                {!tieneSucursalesActivas ? (
                  <div className="alert alert-warning mb-0">
                    <i className="bi bi-exclamation-triangle-fill me-2"></i>
                    No tenés sucursales activas configuradas para habilitar horarios en la agenda.
                  </div>
                ) : (
                <div className="row g-3">
                  {obtenerHorasDisponibles(diaSeleccionado, sucursalesProfesional).map((hora) => {
                    // Verificar si hay turnos en esta hora
                    const turnosHora = turnos.filter((t) => {
                      const fechaTurno = new Date(t.fechaHora);
                      return (
                        fechaTurno.getDate() === diaSeleccionado.getDate() &&
                        fechaTurno.getMonth() === diaSeleccionado.getMonth() &&
                        fechaTurno.getFullYear() === diaSeleccionado.getFullYear() &&
                        fechaTurno.getHours() === hora
                      );
                    });

                    // Verificar si esta hora ya pasó
                    const fechaHora = new Date(diaSeleccionado);
                    fechaHora.setHours(hora, 0, 0, 0);
                    const horaPasada = fechaHora < new Date();
                    
                    // Verificar disponibilidad - si hay algún turno asignado, está ocupado
                    const hayTurnoAsignado = turnosHora.some(t => t.pacienteId);
                    const estaOcupado = hayTurnoAsignado;
                    const estaDisponible = !hayTurnoAsignado;

                    return (
                      <div key={hora} className="col-md-4 col-sm-6">
                        <button
                          className={`btn w-100 ${
                            horaPasada
                              ? "btn-secondary"
                              : estaOcupado
                                ? "btn-primary"
                                : estaDisponible
                                  ? "btn-outline-success"
                                  : "btn-outline-secondary"
                          }`}
                          onClick={() => !horaPasada && !estaOcupado && handleSeleccionarHora(hora)}
                          disabled={horaPasada || estaOcupado}
                          style={{ 
                            opacity: horaPasada ? 0.5 : 1, 
                            cursor: horaPasada || estaOcupado ? 'not-allowed' : 'pointer' 
                          }}
                        >
                          <i className="bi bi-clock me-2"></i>
                          {hora}:00
                          {estaOcupado && (
                            <span className="ms-2">
                              <i className="bi bi-lock-fill" style={{ fontSize: '0.75rem' }}></i>
                            </span>
                          )}
                          {estaDisponible && !horaPasada && (
                            <span className="ms-2">
                              <i className="bi bi-check-circle-fill" style={{ fontSize: '0.75rem' }}></i>
                            </span>
                          )}
                        </button>
                        {estaOcupado && !horaPasada && (
                          <small className="text-primary d-block text-center mt-1 fw-bold">
                            Turno asignado
                          </small>
                        )}
                        {estaDisponible && !horaPasada && (
                          <small className="text-success d-block text-center mt-1">
                            Disponible
                          </small>
                        )}
                        {horaPasada && (
                          <small className="text-muted d-block text-center mt-1">
                            Pasado
                          </small>
                        )}
                      </div>
                    );
                  })}
                </div>
                )}
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setShowHorasDia(false)}>
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Componentes auxiliares para las vistas
function VistaMensual({ turnos, fechaActual, onClickTurno, onClickDia, puedeCrearTurnos }) {
  const primerDia = new Date(fechaActual.getFullYear(), fechaActual.getMonth(), 1);
  const ultimoDia = new Date(fechaActual.getFullYear(), fechaActual.getMonth() + 1, 0);
  const diasMes = [];
  
  // Días del mes anterior para completar la primera semana
  const primerDiaSemana = primerDia.getDay();
  for (let i = primerDiaSemana - 1; i >= 0; i--) {
    const fecha = new Date(primerDia);
    fecha.setDate(fecha.getDate() - i - 1);
    diasMes.push({ fecha, esMesActual: false });
  }
  
  // Días del mes actual
  for (let dia = 1; dia <= ultimoDia.getDate(); dia++) {
    diasMes.push({
      fecha: new Date(fechaActual.getFullYear(), fechaActual.getMonth(), dia),
      esMesActual: true,
    });
  }
  
  // Días del mes siguiente para completar la última semana
  const diasRestantes = 42 - diasMes.length;
  for (let i = 1; i <= diasRestantes; i++) {
    const fecha = new Date(ultimoDia);
    fecha.setDate(fecha.getDate() + i);
    diasMes.push({ fecha, esMesActual: false });
  }
  

  
  return (
    <div className="vista-mensual">
      <div className="dias-semana">
        {["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"].map((dia) => (
          <div key={dia} className="dia-semana-header">
            {dia}
          </div>
        ))}
      </div>
      <div className="dias-grid">
        {diasMes.map((dia, idx) => {
          const turnosDia = turnos.filter((t) => {
            const fechaTurno = new Date(t.fechaHora);
            return (
              !t.esLibre &&
              fechaTurno.getDate() === dia.fecha.getDate() &&
              fechaTurno.getMonth() === dia.fecha.getMonth() &&
              fechaTurno.getFullYear() === dia.fecha.getFullYear()
            );
          });
          
          // Verificar si es el día de hoy
          const hoy = new Date();
          const esHoy = dia.fecha.getDate() === hoy.getDate() &&
                        dia.fecha.getMonth() === hoy.getMonth() &&
                        dia.fecha.getFullYear() === hoy.getFullYear();
          
          // Verificar si el día ya pasó
          const diaPasado = dia.fecha < new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
          
          return (
            <div
              key={idx}
              className={`dia-celda ${!dia.esMesActual ? "otro-mes" : ""} ${
                turnosDia.length > 0 ? "con-turnos" : ""
              } ${esHoy ? "dia-hoy" : ""} ${diaPasado ? "dia-pasado" : ""}`}
              onClick={(e) => {
                // Si se hace clic en el espacio vacío del día (no en un turno)
                if (e.target.classList.contains('dia-celda') || e.target.classList.contains('dia-numero') || e.target.classList.contains('turnos-dia') || e.target.classList.contains('nuevo-turno-label')) {
                  if (!diaPasado && puedeCrearTurnos) {
                    onClickDia(dia.fecha);
                  }
                }
              }}
            >
              <div className="dia-numero">
                {dia.fecha.getDate()}
                {!diaPasado && puedeCrearTurnos && <span className="nuevo-turno-label">+ Nuevo turno</span>}
              </div>
              <div className="turnos-dia">
                {turnosDia.slice(0, 3).map((turno) => {
                  const fechaTurno = new Date(turno.fechaHora);
                  const turnoPasado = fechaTurno < new Date();
                  const esConfirmado = turno.estado === 'confirmado';
                  
                  return (
                    <div
                      key={turno.id}
                      className={`turno-item ${esConfirmado ? 'confirmado' : 'asignado'} ${turnoPasado ? "turno-pasado" : ""}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onClickTurno(turno);
                      }}
                      style={{ cursor: 'pointer', opacity: turnoPasado ? 0.5 : 1 }}
                    >
                      <small>
                        {new Date(turno.fechaHora).toLocaleTimeString("es-AR", {
                          hour: "2-digit",
                          minute: "2-digit",
                          hour12: false
                        })}
                      </small>
                    </div>
                  );
                })}
                {turnosDia.length > 3 && <small className="text-muted">+{turnosDia.length - 3} más</small>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function VistaSemanal({ turnos, fechaActual, onClickTurno, onClickCelda, onConfirmarTurno, sucursalesProfesional, puedeCrearTurnos }) {
  const inicioSemana = new Date(fechaActual);
  inicioSemana.setDate(inicioSemana.getDate() - inicioSemana.getDay());
  
  const diasSemana = [];
  for (let i = 0; i < 7; i++) {
    const fecha = new Date(inicioSemana);
    fecha.setDate(fecha.getDate() + i);
    diasSemana.push(fecha);
  }
  
  // Obtener todas las horas posibles de todos los días (incluyendo no disponibles)
  const todasLasHoras = new Set();
  diasSemana.forEach(dia => {
    const horasDelDia = obtenerTodasLasHoras(dia, sucursalesProfesional);
    horasDelDia.forEach(h => todasLasHoras.add(h));
  });
  const horas = Array.from(todasLasHoras).sort((a, b) => a - b);
  
  const handleClickCelda = (dia, hora) => {
    const fechaHora = new Date(dia);
    fechaHora.setHours(hora, 0, 0, 0);
    onClickCelda(fechaHora);
  };
  
  return (
    <div className="vista-semanal">
      <div className="semana-header">
        <div className="hora-columna"></div>
        {diasSemana.map((dia, idx) => {
          const hoy = new Date();
          const esHoy = dia.getDate() === hoy.getDate() &&
                        dia.getMonth() === hoy.getMonth() &&
                        dia.getFullYear() === hoy.getFullYear();
          
          return (
            <div key={idx} className={`dia-header ${esHoy ? "dia-hoy" : ""}`}>
              <div>{["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"][idx]}</div>
              <div className="dia-numero">{dia.getDate()}</div>
            </div>
          );
        })}
      </div>
      <div className="semana-grid">
        {horas.map((hora) => (
          <div key={hora} className="hora-fila">
            <div className="hora-label">{hora}:00</div>
            {diasSemana.map((dia, idx) => {
              // Verificar si esta hora está disponible para este día
              const horaDisponible = puedeCrearTurnos && esHoraDisponible(dia, hora, sucursalesProfesional);
              
              const turnosHora = turnos.filter((t) => {
                const fechaTurno = new Date(t.fechaHora);
                return (
                  !t.esLibre &&
                  fechaTurno.getDate() === dia.getDate() &&
                  fechaTurno.getMonth() === dia.getMonth() &&
                  fechaTurno.getFullYear() === dia.getFullYear() &&
                  fechaTurno.getHours() === hora
                );
              });
              
              // Verificar si esta hora ya pasó
              const fechaHora = new Date(dia);
              fechaHora.setHours(hora, 0, 0, 0);
              const horaPasada = fechaHora < new Date();
              
              return (
                <div 
                  key={idx} 
                  className={`hora-celda ${!horaDisponible ? 'no-disponible' : ''} ${horaPasada ? 'hora-pasada' : ''}`}
                  onClick={() => horaDisponible && !horaPasada && handleClickCelda(dia, hora)}
                  style={{ 
                    opacity: horaDisponible && !horaPasada ? 1 : 0.4, 
                    cursor: horaDisponible && !horaPasada ? 'pointer' : 'not-allowed',
                    backgroundColor: !horaDisponible ? '#2a2a2a' : horaPasada ? '#1a1a1a' : 'transparent'
                  }}
                >
                  {turnosHora.map((turno) => {
                    const fechaTurno = new Date(turno.fechaHora);
                    const turnoPasado = fechaTurno < new Date();
                    const esConfirmado = turno.estado === 'confirmado';
                    
                    return (
                      <div
                        key={turno.id}
                        className={`turno-bloque ${esConfirmado ? 'confirmado' : 'asignado'} ${turnoPasado ? 'turno-pasado' : ''}`}
                        style={{ opacity: turnoPasado ? 0.5 : 1, position: 'relative' }}
                      >
                        <div 
                          onClick={(e) => {
                            e.stopPropagation();
                            onClickTurno(turno);
                          }}
                          title={turno.pacienteNombre}
                          style={{ cursor: 'pointer', paddingBottom: !turnoPasado && !esConfirmado ? '28px' : '0' }}
                        >
                          <small>
                            {new Date(turno.fechaHora).toLocaleTimeString("es-AR", {
                              hour: "2-digit",
                              minute: "2-digit",
                              hour12: false
                            })}
                          </small>
                          {turno.pacienteNombre && (
                            <small className="d-block text-truncate">{turno.pacienteNombre}</small>
                          )}
                        </div>
                        {!turnoPasado && !esConfirmado && (
                          <button
                            className="btn btn-sm btn-success w-100 mt-1"
                            onClick={(e) => {
                              e.stopPropagation();
                              onConfirmarTurno(turno);
                            }}
                            style={{ fontSize: '0.65rem', padding: '2px 4px', position: 'absolute', bottom: '2px', left: '2px', right: '2px' }}
                            title="Confirmar turno"
                          >
                            <i className="bi bi-check-circle-fill me-1"></i>
                            Confirmar
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

function VistaDiaria({ turnos, fechaActual, onClickTurno, onClickHora, onConfirmarTurno, puedeMarcarAsistencia, marcarAsistenciaDirecto, sucursalesProfesional, puedeCrearTurnos }) {
  const horas = obtenerTodasLasHoras(fechaActual, sucursalesProfesional);
  
  const turnosDia = turnos.filter((t) => {
    const fechaTurno = new Date(t.fechaHora);
    return (
      !t.esLibre &&
      fechaTurno.getDate() === fechaActual.getDate() &&
      fechaTurno.getMonth() === fechaActual.getMonth() &&
      fechaTurno.getFullYear() === fechaActual.getFullYear()
    );
  });
  
  const handleClickHora = (hora) => {
    const fechaHora = new Date(fechaActual);
    fechaHora.setHours(hora, 0, 0, 0);
    onClickHora(fechaHora);
  };
  
  return (
    <div className="vista-diaria">
      {horas.map((hora) => {
        const horaDisponible = puedeCrearTurnos && esHoraDisponible(fechaActual, hora, sucursalesProfesional);
        const turnosHora = turnosDia.filter((t) => {
          const fechaTurno = new Date(t.fechaHora);
          return fechaTurno.getHours() === hora;
        });
        
        return (
          <div key={hora} className={`hora-bloque ${!horaDisponible ? 'no-disponible' : ''}`}>
            <div className="hora-label">{hora}:00</div>
            <div 
              className="hora-contenido"
              onClick={() => horaDisponible && turnosHora.length === 0 && handleClickHora(hora)}
              style={{ 
                opacity: horaDisponible ? 1 : 0.4,
                cursor: horaDisponible && turnosHora.length === 0 ? 'pointer' : 'not-allowed',
                backgroundColor: !horaDisponible ? '#2a2a2a' : 'transparent'
              }}
            >
              {!horaDisponible ? (
                <div className="sin-turnos text-muted" style={{ fontSize: '0.85rem' }}>
                  Horario no disponible
                </div>
              ) : turnosHora.length > 0 ? (
                turnosHora.map((turno) => {
                  const fechaTurno = new Date(turno.fechaHora);
                  const turnoPasado = fechaTurno < new Date();
                  const esConfirmado = turno.estado === 'confirmado';
                  
                  return (
                    <div
                      key={turno.id}
                      className={`turno-card ${esConfirmado ? 'confirmado' : 'asignado'} ${turnoPasado ? 'turno-pasado' : ''}`}
                      style={{ opacity: turnoPasado ? 0.6 : 1 }}
                    >
                      <div className="d-flex justify-content-between align-items-start mb-2">
                        <div 
                          onClick={(e) => {
                            e.stopPropagation();
                            onClickTurno(turno);
                          }}
                          style={{ cursor: 'pointer', flexGrow: 1 }}
                        >
                          <strong>
                            {new Date(turno.fechaHora).toLocaleTimeString("es-AR", {
                              hour: "2-digit",
                              minute: "2-digit",
                              hour12: false
                            })}
                          </strong>
                          <span className="mx-2">-</span>
                          <small>{turno.duracionMinutos} min</small>
                        </div>
                        <span className={`badge ${turnoPasado ? 'bg-secondary' : esConfirmado ? 'bg-success' : 'bg-primary'}`}>
                          {turnoPasado ? 'Pasado' : esConfirmado ? '✓ Confirmado' : 'Asignado'}
                        </span>
                      </div>
                      {turno.pacienteNombre && (
                        <div className="mt-2" onClick={(e) => {
                          e.stopPropagation();
                          onClickTurno(turno);
                        }}
                        style={{ cursor: 'pointer' }}>
                          <i className="bi bi-person-fill me-2"></i>
                          {turno.pacienteNombre}
                        </div>
                      )}
                      {turno.motivo && (
                        <div className="mt-1 text-muted" onClick={(e) => {
                          e.stopPropagation();
                          onClickTurno(turno);
                        }}
                        style={{ cursor: 'pointer' }}>
                          <small>{turno.motivo}</small>
                        </div>
                      )}
                      {onConfirmarTurno && puedeMarcarAsistencia(turno) && (
                        <div className="mt-2 d-flex gap-2">
                          <button
                            className="btn btn-sm btn-success flex-fill"
                            onClick={(e) => {
                              e.stopPropagation();
                              marcarAsistenciaDirecto(turno, true);
                            }}
                            title="Marcar como asistido"
                          >
                            <i className="bi bi-check-circle-fill me-1"></i>
                            Asistió
                          </button>
                          <button
                            className="btn btn-sm btn-danger flex-fill"
                            onClick={(e) => {
                              e.stopPropagation();
                              marcarAsistenciaDirecto(turno, false);
                            }}
                            title="Marcar como no asistido"
                          >
                            <i className="bi bi-x-circle-fill me-1"></i>
                            No Asistió
                          </button>
                        </div>
                      )}
                      {!turnoPasado && !esConfirmado && !puedeMarcarAsistencia(turno) && (
                        <div className="mt-2">
                          <button
                            className="btn btn-sm btn-success w-100"
                            onClick={(e) => {
                              e.stopPropagation();
                              onConfirmarTurno(turno);
                            }}
                            title="Confirmar turno"
                          >
                            <i className="bi bi-check-circle-fill me-1"></i>
                            Confirmar
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })
              ) : (
                <div className="sin-turnos">Sin turnos - Haz clic para crear uno</div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
