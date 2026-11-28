import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getPacientes } from '../services/pacientesService';
import { getEjercicios } from '../services/ejerciciosService';
import { getPlanes } from '../services/planificacionesService';
import { getTurnosPorProfesional } from '../services/turnoService';
import { useAuth } from '../store/authStore';
import { ESTADOS_PACIENTE } from './pacientes/constants/estadosPaciente';
import HomePaciente from './HomePaciente';
import './Home.css';

export default function Home() {
  const user = useAuth((s) => s.user);

  // Si es paciente, mostrar vista de paciente
  if (user?.rol === 'paciente') {
    return <HomePaciente />;
  }

  // Si es profesional, mostrar vista de profesional
  return <HomeProfesional />;
}

// Componente para la vista del profesional
function HomeProfesional() {
  const navigate = useNavigate();
  const user = useAuth((s) => s.user);
  const [stats, setStats] = useState({
    totalPacientes: 0,
    pacientesActivos: 0,
    totalEjercicios: 0,
    totalPlanes: 0,
    turnosRestantesHoy: 0,
    estadisticasEstados: {
      activo: 0,
      inactivo: 0,
      suspendido: 0,
    },
  });
  const [pacientesRecientes, setPacientesRecientes] = useState([]);
  const [planesRecientes, setPlanesRecientes] = useState([]);
  const [turnosHoy, setTurnosHoy] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      setLoading(true);
      
      // Obtener inicio y fin del día de hoy
      const hoy = new Date();
      hoy.setHours(0, 0, 0, 0);
      const finHoy = new Date();
      finHoy.setHours(23, 59, 59, 999);
      
      const [pacientes, ejercicios, planes, turnosDelDia] = await Promise.all([
        getPacientes(),
        getEjercicios(),
        getPlanes(),
        getTurnosPorProfesional(user.profesionalId, hoy.toISOString(), finHoy.toISOString()),
      ]);

      // Calcular estadísticas de estados
      const estadisticasEstados = pacientes.reduce(
        (acc, p) => {
          const estado = (p.estado || '').toLowerCase().trim();
          if (estado in acc) acc[estado]++;
          return acc;
        },
        { activo: 0, inactivo: 0, suspendido: 0 }
      );

      // Filtrar solo planes favoritos (plantillas)
      const planesFavoritos = planes.filter(p => p.favorito === true);

      // Filtrar turnos que aún no han pasado (restantes del día)
      const ahora = new Date();
      const turnosRestantes = turnosDelDia.filter(t => new Date(t.fechaHora) > ahora);
      
      // Filtrar solo turnos con paciente asignado (no mostrar turnos libres)
      const turnosConPaciente = turnosDelDia.filter(t => t.pacienteId);
      
      // Ordenar turnos por hora
      const turnosOrdenados = [...turnosConPaciente].sort((a, b) => 
        new Date(a.fechaHora) - new Date(b.fechaHora)
      );

      setStats({
        totalPacientes: pacientes.length,
        pacientesActivos: estadisticasEstados.activo,
        totalEjercicios: ejercicios.length,
        totalPlanes: planesFavoritos.length,
        turnosRestantesHoy: turnosRestantes.filter(t => t.pacienteId).length,
        estadisticasEstados,
      });

      setTurnosHoy(turnosOrdenados);

      // Obtener los 5 pacientes más recientes por ID (últimos registrados)
      const recientes = [...pacientes]
        .sort((a, b) => b.id - a.id)
        .slice(0, 5);
      setPacientesRecientes(recientes);

      // Obtener los 4 planes favoritos más recientes por ID
      const planesOrdenados = [...planesFavoritos]
        .sort((a, b) => b.id - a.id)
        .slice(0, 4);
      setPlanesRecientes(planesOrdenados);
    } catch (error) {
      console.error('Error al cargar datos del dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const porcentajeEstado = (cantidad) => {
    if (stats.totalPacientes === 0) return 0;
    return ((cantidad / stats.totalPacientes) * 100).toFixed(1);
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Cargando...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="home-container">
      {/* Encabezado de bienvenida */}
      <div className="welcome-header mb-4">
        <h1 className="display-5 fw-bold text-gradient">
          ¡Bienvenido, {user?.nombre || 'Profesional'}! 👋
        </h1>
        <p className="text-muted lead">
          Este es tu panel de control. Aquí tienes un resumen de tu actividad.
        </p>
      </div>

      {/* Tarjetas de estadísticas */}
      <div className="row g-4 mb-4">
        <div className="col-12 col-sm-6 col-lg-3">
          <StatCard
            icon="people-fill"
            title="Total Pacientes"
            value={stats.totalPacientes}
            color="primary"
            onClick={() => navigate('/pacientes')}
          />
        </div>
        <div className="col-12 col-sm-6 col-lg-3">
          <StatCard
            icon="person-check-fill"
            title="Pacientes Activos"
            value={stats.pacientesActivos}
            color="success"
            onClick={() => navigate('/pacientes?estado=activo')}
          />
        </div>
        <div className="col-12 col-sm-6 col-lg-3">
          <StatCard
            icon="heart-pulse-fill"
            title="Ejercicios"
            value={stats.totalEjercicios}
            color="warning"
            onClick={() => navigate('/ejercicios')}
          />
        </div>
        <div className="col-12 col-sm-6 col-lg-3">
          <StatCard
            icon="clipboard-check-fill"
            title="Planes Favoritos"
            value={stats.totalPlanes}
            color="info"
            onClick={() => navigate('/planes')}
          />
        </div>
      </div>

      {/* Sección principal con 2 columnas */}
      <div className="row g-4 mb-4">
        {/* Gráfico de estado de pacientes */}
        <div className="col-12 col-lg-6">
          <div className="card h-100 shadow-sm hover-shadow">
            <div className="card-body">
              <h5 className="card-title mb-4 d-flex align-items-center gap-2">
                <i className="bi bi-pie-chart-fill text-primary"></i>
                Estado de Pacientes
              </h5>
              <div className="estado-stats">
                <EstadoBar
                  label="Activos"
                  cantidad={stats.estadisticasEstados.activo}
                  porcentaje={porcentajeEstado(stats.estadisticasEstados.activo)}
                  color={ESTADOS_PACIENTE.activo.color}
                />
                <EstadoBar
                  label="Suspendidos"
                  cantidad={stats.estadisticasEstados.suspendido}
                  porcentaje={porcentajeEstado(stats.estadisticasEstados.suspendido)}
                  color={ESTADOS_PACIENTE.suspendido.color}
                />
                <EstadoBar
                  label="Inactivos"
                  cantidad={stats.estadisticasEstados.inactivo}
                  porcentaje={porcentajeEstado(stats.estadisticasEstados.inactivo)}
                  color={ESTADOS_PACIENTE.inactivo.color}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Turnos del día */}
        <div className="col-12 col-lg-6">
          <div className="card h-100 shadow-sm hover-shadow">
            <div className="card-body">
              <h5 className="card-title mb-4 d-flex align-items-center justify-content-between">
                <span className="d-flex align-items-center gap-2">
                  <i className="bi bi-calendar-event-fill text-danger"></i>
                  Turnos de Hoy
                  <span className="badge bg-danger">{stats.turnosRestantesHoy} restantes</span>
                </span>
                <button
                  className="btn btn-sm btn-outline-danger"
                  onClick={() => navigate('/agenda')}
                >
                  Ver agenda
                </button>
              </h5>
              {turnosHoy.length === 0 ? (
                <div className="text-center py-5">
                  <i className="bi bi-calendar-x fs-1 text-muted d-block mb-3"></i>
                  <p className="text-muted">No hay turnos programados para hoy</p>
                </div>
              ) : (
                <div className="turnos-list" style={{ maxHeight: '400px', overflowY: 'auto' }}>
                  {turnosHoy.map((turno) => (
                    <TurnoDelDiaItem
                      key={turno.id}
                      turno={turno}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Sección de listas */}
      <div className="row g-4">
        {/* Pacientes recientes */}
        <div className="col-12 col-lg-6">
          <div className="card shadow-sm hover-shadow">
            <div className="card-body">
              <h5 className="card-title mb-3 d-flex align-items-center justify-content-between">
                <span className="d-flex align-items-center gap-2">
                  <i className="bi bi-clock-history text-primary"></i>
                  Pacientes Recientes
                </span>
                <button
                  className="btn btn-sm btn-outline-primary"
                  onClick={() => navigate('/pacientes')}
                >
                  Ver todos
                </button>
              </h5>
              {pacientesRecientes.length === 0 ? (
                <p className="text-muted text-center py-4">
                  <i className="bi bi-inbox fs-1 d-block mb-2"></i>
                  No hay pacientes registrados
                </p>
              ) : (
                <div className="list-group list-group-flush">
                  {pacientesRecientes.map((paciente) => (
                    <PacienteRecenteItem
                      key={paciente.id}
                      paciente={paciente}
                      onClick={() => navigate(`/pacientes?pacienteId=${paciente.id}&action=view`)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Planes recientes */}
        <div className="col-12 col-lg-6">
          <div className="card shadow-sm hover-shadow">
            <div className="card-body">
              <h5 className="card-title mb-3 d-flex align-items-center justify-content-between">
                <span className="d-flex align-items-center gap-2">
                  <i className="bi bi-collection-fill text-info"></i>
                  Plantillas Recientes
                  <small className="text-muted fw-normal" style={{ fontSize: '0.75rem' }}>
                    (Planes favoritos)
                  </small>
                </span>
                <button
                  className="btn btn-sm btn-outline-info"
                  onClick={() => navigate('/planes')}
                >
                  Ver todos
                </button>
              </h5>
              {planesRecientes.length === 0 ? (
                <p className="text-muted text-center py-4">
                  <i className="bi bi-inbox fs-1 d-block mb-2"></i>
                  No hay planes favoritos
                </p>
              ) : (
                <div className="list-group list-group-flush">
                  {planesRecientes.map((plan) => (
                    <PlanRecenteItem
                      key={plan.id}
                      plan={plan}
                      onClick={() => navigate(`/planes?planId=${plan.id}&action=view`)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Componentes auxiliares
function StatCard({ icon, title, value, color, onClick }) {
  return (
    <div className={`stat-card stat-card-${color}`} onClick={onClick}>
      <div className="stat-icon">
        <i className={`bi bi-${icon}`}></i>
      </div>
      <div className="stat-content">
        <div className="stat-value">{value}</div>
        <div className="stat-title">{title}</div>
      </div>
    </div>
  );
}

function EstadoBar({ label, cantidad, porcentaje, color }) {
  return (
    <div className="estado-bar-container mb-3">
      <div className="d-flex justify-content-between align-items-center mb-1">
        <span className="fw-medium">{label}</span>
        <span className="badge" style={{ backgroundColor: color }}>
          {cantidad} ({porcentaje}%)
        </span>
      </div>
      <div className="progress" style={{ height: '10px' }}>
        <div
          className="progress-bar"
          role="progressbar"
          style={{ width: `${porcentaje}%`, backgroundColor: color }}
          aria-valuenow={porcentaje}
          aria-valuemin="0"
          aria-valuemax="100"
        ></div>
      </div>
    </div>
  );
}

function QuickActionButton({ icon, label, description, color, onClick }) {
  return (
    <button className={`quick-action-btn quick-action-${color}`} onClick={onClick}>
      <div className="quick-action-icon">
        <i className={`bi bi-${icon}`}></i>
      </div>
      <div className="quick-action-content">
        <div className="quick-action-label">{label}</div>
        <div className="quick-action-description">{description}</div>
      </div>
      <i className="bi bi-chevron-right ms-auto"></i>
    </button>
  );
}

function PacienteRecenteItem({ paciente, onClick }) {
  const estado = (paciente.estado || '').toLowerCase().trim();
  const estadoConfig = ESTADOS_PACIENTE[estado] || {
    color: '#94a3b8',
    label: 'Desconocido',
  };

  return (
    <div className="list-group-item list-group-item-action paciente-item" onClick={onClick}>
      <div className="d-flex align-items-center gap-3">
        <div className="avatar-circle">
          {paciente.nombre?.charAt(0)}{paciente.apellido?.charAt(0)}
        </div>
        <div className="flex-grow-1">
          <div className="fw-medium">
            {paciente.nombre} {paciente.apellido}
          </div>
          <small className="text-muted">DNI: {paciente.dni}</small>
        </div>
        <span
          className="badge rounded-pill"
          style={{ backgroundColor: estadoConfig.color }}
        >
          {estadoConfig.label}
        </span>
      </div>
    </div>
  );
}

function PlanRecenteItem({ plan, onClick }) {
  return (
    <div className="list-group-item list-group-item-action plan-item" onClick={onClick}>
      <div className="d-flex align-items-start gap-2">
        <i className="bi bi-clipboard2-check-fill text-info mt-1"></i>
        <div className="flex-grow-1">
          <div className="fw-medium">{plan.nombre}</div>
          <small className="text-muted">
            {plan.descripcion?.substring(0, 50)}
            {plan.descripcion?.length > 50 ? '...' : ''}
          </small>
        </div>
        {plan.favorito && (
          <i className="bi bi-star-fill text-warning"></i>
        )}
      </div>
    </div>
  );
}

function TurnoDelDiaItem({ turno, onClick }) {
  const navigate = useNavigate();
  const ahora = new Date();
  const fechaTurno = new Date(turno.fechaHora);
  const yaPaso = fechaTurno < ahora;
  
  // Determinar color según estado
  let badgeColor = 'bg-primary';
  let estadoTexto = 'Programado';
  
  if (turno.estado === 'confirmado') {
    badgeColor = 'bg-success';
    estadoTexto = 'Confirmado';
  } else if (turno.estado === 'realizado') {
    badgeColor = 'bg-success';
    estadoTexto = 'Asistió';
  } else if (turno.estado === 'ausente') {
    badgeColor = 'bg-danger';
    estadoTexto = 'No asistió';
  } else if (turno.estado === 'cancelado') {
    badgeColor = 'bg-secondary';
    estadoTexto = 'Cancelado';
  }
  
  if (yaPaso && turno.estado !== 'realizado' && turno.estado !== 'ausente') {
    badgeColor = 'bg-secondary';
  }

  const handleClick = () => {
    if (turno.pacienteId) {
      navigate(`/pacientes?pacienteId=${turno.pacienteId}&action=view&tab=turnos`);
    }
  };

  return (
    <div 
      className={`list-group-item list-group-item-action turno-item ${yaPaso ? 'opacity-75' : ''}`}
      onClick={handleClick}
      style={{ cursor: 'pointer' }}
    >
      <div className="d-flex align-items-center gap-3">
        <div className="turno-hora text-center" style={{ minWidth: '60px' }}>
          <div className="fw-bold" style={{ fontSize: '1.1rem' }}>
            {fechaTurno.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', hour12: false })}
          </div>
          <small className="text-muted">{turno.duracionMinutos} min</small>
        </div>
        <div className="flex-grow-1">
          <div className="fw-medium">
            {turno.pacienteNombre || 'Turno Libre'}
          </div>
          {turno.motivo && (
            <small className="text-muted d-block text-truncate" style={{ maxWidth: '300px' }}>
              {turno.motivo}
            </small>
          )}
        </div>
        <span className={`badge ${badgeColor}`}>
          {estadoTexto}
        </span>
      </div>
    </div>
  );
}
