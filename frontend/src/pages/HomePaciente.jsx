import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../store/authStore';
import Button from '../components/Button';
import { getPlanesPorPaciente } from '../services/planificacionesService';
import { getTurnosPorPaciente, confirmarTurno } from '../services/turnoService';
import './Home.css';
import modalService from '../services/modalDialog.service';

export default function HomePaciente() {
  const navigate = useNavigate();
  const user = useAuth((s) => s.user);
  const [planActivo, setPlanActivo] = useState(null);
  const [proximoTurno, setProximoTurno] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    cargarDatos();
  }, [user?.pacienteId]); // Recargar cuando cambie el pacienteId

  const cargarDatos = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Verificar que tengamos el pacienteId
      if (!user?.pacienteId) {
        console.error('No se encontró pacienteId en el usuario:', user);
        setError('No se pudo identificar tu información de paciente');
        setLoading(false);
        return;
      }
      
      console.log('Cargando datos para paciente ID:', user.pacienteId);
      
      // Obtener planes del paciente
      try {
        const planes = await getPlanesPorPaciente(user.pacienteId);
        const activo = planes.find(p => p.activo);
        setPlanActivo(activo || null);
      } catch (err) {
        console.error('Error al cargar planes:', err);
      }

      // Obtener turnos del paciente
      try {
        console.log('Obteniendo turnos para paciente:', user.pacienteId);
        const turnos = await getTurnosPorPaciente(user.pacienteId);
        console.log('Turnos obtenidos:', turnos);
        
        // Filtrar solo turnos futuros y obtener el más próximo
        const ahora = new Date();
        const turnosFuturos = turnos
          .filter(t => {
            const fechaTurno = new Date(t.fechaHora);
            const esFuturo = fechaTurno > ahora;
            console.log(`Turno ${t.id}: ${t.fechaHora} - ¿Es futuro? ${esFuturo}`);
            return esFuturo;
          })
          .sort((a, b) => new Date(a.fechaHora) - new Date(b.fechaHora));
        
        console.log('Turnos futuros encontrados:', turnosFuturos);
        const proximo = turnosFuturos[0] || null;
        console.log('Próximo turno:', proximo);
        console.log('Teléfono del profesional del turno:', proximo?.profesionalTelefono);
        setProximoTurno(proximo);
      } catch (err) {
        console.error('Error al cargar turnos:', err);
      }
      
    } catch (error) {
      console.error('Error al cargar datos del paciente:', error);
      setError('Error al cargar la información');
    } finally {
      setLoading(false);
    }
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

  // Mostrar error si no se puede cargar
  if (error) {
    return (
      <div className="home-container">
        <div className="alert alert-danger" role="alert">
          <i className="bi bi-exclamation-triangle-fill me-2"></i>
          {error}
          <div className="mt-2 small">
            <strong>Información de debugging:</strong>
            <br />
            Usuario ID: {user?.id || 'No disponible'}
            <br />
            Paciente ID: {user?.pacienteId || 'No disponible'}
            <br />
            Rol: {user?.rol || 'No disponible'}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="home-container">
      {/* Encabezado de bienvenida */}
      <div className="welcome-header mb-4">
        <h1 className="display-5 fw-bold text-gradient">
          ¡Hola, {user?.nombre || 'Paciente'}! 👋
        </h1>
        <p className="text-muted lead">
          Bienvenido a tu espacio personal de rehabilitación
        </p>
      </div>

      {/* Próximo Turno - Destacado */}
      {proximoTurno && (
        <div className="card shadow-lg mb-4" style={{ 
          background: 'linear-gradient(135deg, #00B3D8 0%, #0077B6 100%)',
          color: 'white',
          border: 'none',
          position: 'relative',
          overflow: 'hidden'
        }}>
          {/* Decoración */}
          <div style={{
            position: 'absolute',
            bottom: '-30px',
            left: '-30px',
            width: '150px',
            height: '150px',
            background: 'rgba(255, 255, 255, 0.1)',
            borderRadius: '50%',
            pointerEvents: 'none'
          }}></div>
          
          <div className="card-body p-4">
            <div className="d-flex align-items-center mb-3">
              <div 
                className="rounded-circle d-flex align-items-center justify-content-center me-3"
                style={{ 
                  width: '60px', 
                  height: '60px', 
                  background: 'rgba(255, 255, 255, 0.25)'
                }}
              >
                <i className="bi bi-calendar-check-fill fs-2"></i>
              </div>
              <div className="flex-grow-1">
                <div className="d-flex align-items-center gap-2">
                  <h3 className="mb-0">
                    <i className="bi bi-clock-fill me-2"></i>
                    Tu Próximo Turno
                  </h3>
                  {proximoTurno.estado === 'confirmado' ? (
                    <span className="badge" style={{ backgroundColor: '#28a745', fontSize: '0.8rem' }}>
                      <i className="bi bi-check-circle-fill me-1"></i>
                      Confirmado
                    </span>
                  ) : (
                    <span className="badge" style={{ backgroundColor: '#ffc107', color: '#000', fontSize: '0.8rem' }}>
                      <i className="bi bi-clock-fill me-1"></i>
                      Asignado
                    </span>
                  )}
                </div>
                <p className="mb-0 opacity-75">No olvides asistir a tu cita</p>
              </div>
            </div>
            
            <div className="row g-3 mt-2">
              <div className="col-md-4">
                <div className="d-flex align-items-start p-3 rounded" style={{ backgroundColor: 'rgba(255,255,255,0.2)' }}>
                  <i className="bi bi-calendar-event-fill fs-3 me-3 mt-1"></i>
                  <div>
                    <div className="small opacity-75 mb-1">Fecha</div>
                    <div className="fs-5 fw-bold" style={{ textTransform: 'capitalize' }}>
                      {new Date(proximoTurno.fechaHora).toLocaleDateString('es-AR', {
                        weekday: 'long',
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric'
                      })}
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="col-md-4">
                <div className="d-flex align-items-start p-3 rounded" style={{ backgroundColor: 'rgba(255,255,255,0.2)' }}>
                  <i className="bi bi-clock-history fs-3 me-3 mt-1"></i>
                  <div>
                    <div className="small opacity-75 mb-1">Horario</div>
                    <div className="fs-5 fw-bold">
                      {new Date(proximoTurno.fechaHora).toLocaleTimeString('es-AR', {
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: false
                      })} hs
                    </div>
                    <div className="small opacity-75">
                      Duración: {proximoTurno.duracionMinutos} minutos
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="col-md-4">
                <div className="d-flex align-items-start p-3 rounded" style={{ backgroundColor: 'rgba(255,255,255,0.2)' }}>
                  <i className="bi bi-geo-alt-fill fs-3 me-3 mt-1"></i>
                  <div>
                    <div className="small opacity-75 mb-1">Dirección</div>
                    <div className="fw-bold">
                      {proximoTurno.sucursalNombre || 'Consultorio'}
                    </div>
                    {proximoTurno.sucursal?.direccion && (
                      <div className="small opacity-90 mt-1">
                        {proximoTurno.sucursal.direccion}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {proximoTurno.motivo && (
              <div className="mt-3 p-3 rounded" style={{ backgroundColor: 'rgba(255,255,255,0.15)' }}>
                <div className="small opacity-75 mb-1">
                  <i className="bi bi-card-text me-1"></i>
                  Motivo de la consulta
                </div>
                <div>{proximoTurno.motivo}</div>
              </div>
            )}

            {/* Botón de confirmación directa */}
            {proximoTurno.estado !== 'confirmado' && (
              <div className="mt-3">
                <button
                  className="btn w-100 d-flex align-items-center justify-content-center gap-2"
                  onClick={async () => {
                    modalService.Confirm(
                      '¿Confirmar este turno?',
                      'Confirmar turno',
                      'Aceptar',
                      'Cancelar',
                      async () => {
                        try {
                          await confirmarTurno(proximoTurno.id);
                          modalService.Alert('¡Turno confirmado exitosamente!', 'Éxito', 'Aceptar', '', null, null, 'info');
                          cargarDatos(); // Recargar datos para actualizar el estado
                        } catch (error) {
                          console.error('Error al confirmar turno:', error);
                          modalService.Alert('Error al confirmar el turno. Por favor, intenta nuevamente.', 'Error');
                        }
                      },
                      null
                    );
                  }}
                  style={{
                    backgroundColor: '#28a745',
                    color: 'white',
                    border: 'none',
                    padding: '12px',
                    fontWeight: '600',
                    fontSize: '1.1rem',
                    boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                  }}
                >
                  <i className="bi bi-check-circle-fill fs-5"></i>
                  <span>Confirmar Turno</span>
                </button>
              </div>
            )}

            {/* Botones de WhatsApp para confirmar o cancelar turno */}
            {proximoTurno.profesionalTelefono && (
              <div className="mt-3 d-flex gap-2">
                {/* Botón Confirmar Turno */}
                <button 
                  className="btn btn-light flex-fill d-flex align-items-center justify-content-center gap-2"
                  onClick={() => {
                    const cleanPhone = proximoTurno.profesionalTelefono.replace(/\D/g, '');
                    const fullPhoneNumber = `549${cleanPhone}`;
                    const fecha = new Date(proximoTurno.fechaHora).toLocaleDateString('es-AR', {
                      weekday: 'long',
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric'
                    });
                    const hora = new Date(proximoTurno.fechaHora).toLocaleTimeString('es-AR', {
                      hour: '2-digit',
                      minute: '2-digit',
                      hour12: false
                    });
                    
                    // Construir mensaje completo con toda la información del turno
                    let message = `Hola! Soy ${user?.nombre || ''} ${user?.apellido || ''}.%0A%0A`;
                    message += `✅ *CONFIRMO MI ASISTENCIA* al turno con los siguientes datos:%0A%0A`;
                    message += `*Información del turno:*%0A`;
                    message += `📅 Fecha: ${fecha}%0A`;
                    message += `⏰ Horario: ${hora} hs%0A`;
                    message += `⌛ Duración: ${proximoTurno.duracionMinutos} minutos%0A`;
                    message += `📍 Lugar: ${proximoTurno.sucursalNombre || 'Consultorio'}`;
                    if (proximoTurno.sucursal?.direccion) {
                      message += ` - ${proximoTurno.sucursal.direccion}`;
                    }
                    if (proximoTurno.motivo) {
                      message += `%0A📝 Motivo: ${proximoTurno.motivo}`;
                    }
                    message += `%0A%0ANos vemos ahí! 👍`;
                    
                    const url = `https://wa.me/${fullPhoneNumber}?text=${message}`;
                    window.open(url, '_blank', 'noopener,noreferrer');
                  }}
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.9)',
                    border: 'none',
                    padding: '12px',
                    fontWeight: '600',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#25D366';
                    e.currentTarget.style.color = 'white';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.9)';
                    e.currentTarget.style.color = '#212529';
                  }}
                >
                  <svg 
                    width="24" 
                    height="24" 
                    viewBox="0 0 24 24" 
                    fill="currentColor"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                  </svg>
                  <span>Confirmar turno</span>
                </button>

                {/* Botón Cancelar Turno */}
                <button 
                  className="btn btn-light flex-fill d-flex align-items-center justify-content-center gap-2"
                  onClick={() => {
                    const cleanPhone = proximoTurno.profesionalTelefono.replace(/\D/g, '');
                    const fullPhoneNumber = `549${cleanPhone}`;
                    const fecha = new Date(proximoTurno.fechaHora).toLocaleDateString('es-AR', {
                      weekday: 'long',
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric'
                    });
                    const hora = new Date(proximoTurno.fechaHora).toLocaleTimeString('es-AR', {
                      hour: '2-digit',
                      minute: '2-digit',
                      hour12: false
                    });
                    
                    // Construir mensaje de cancelación con toda la información del turno
                    let message = `Hola! Soy ${user?.nombre || ''} ${user?.apellido || ''}.%0A%0A`;
                    message += `❌ *NECESITO CANCELAR* mi turno con los siguientes datos:%0A%0A`;
                    message += `*Información del turno:*%0A`;
                    message += `📅 Fecha: ${fecha}%0A`;
                    message += `⏰ Horario: ${hora} hs%0A`;
                    message += `⌛ Duración: ${proximoTurno.duracionMinutos} minutos%0A`;
                    message += `📍 Lugar: ${proximoTurno.sucursalNombre || 'Consultorio'}`;
                    if (proximoTurno.sucursal?.direccion) {
                      message += ` - ${proximoTurno.sucursal.direccion}`;
                    }
                    if (proximoTurno.motivo) {
                      message += `%0A📝 Motivo: ${proximoTurno.motivo}`;
                    }
                    message += `%0A%0ALamento el inconveniente. ¿Podríamos reagendar para otro día?`;
                    
                    const url = `https://wa.me/${fullPhoneNumber}?text=${message}`;
                    window.open(url, '_blank', 'noopener,noreferrer');
                  }}
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.9)',
                    border: 'none',
                    padding: '12px',
                    fontWeight: '600',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#dc3545';
                    e.currentTarget.style.color = 'white';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.9)';
                    e.currentTarget.style.color = '#212529';
                  }}
                >
                  <svg 
                    width="24" 
                    height="24" 
                    viewBox="0 0 24 24" 
                    fill="currentColor"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                  </svg>
                  <span>Cancelar turno</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Plan Actual - Destacado */}
      {planActivo ? (
        <div className="card shadow-lg mb-4 plan-card-destacado" style={{ 
          background: 'linear-gradient(135deg, #0077B6 0%, #00B3D8 100%)',
          color: 'white',
          border: 'none',
          position: 'relative',
          overflow: 'hidden'
        }}>
          {/* Ondas decorativas */}
          <div style={{
            position: 'absolute',
            top: '-50px',
            right: '-50px',
            width: '200px',
            height: '200px',
            background: 'rgba(255, 255, 255, 0.1)',
            borderRadius: '50%',
            pointerEvents: 'none'
          }}></div>
          <div style={{
            position: 'absolute',
            top: '-20px',
            right: '-20px',
            width: '150px',
            height: '150px',
            background: 'rgba(255, 255, 255, 0.08)',
            borderRadius: '50%',
            pointerEvents: 'none'
          }}></div>
          
          <div className="card-body p-4">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h3 className="mb-0">
                <i className="bi bi-clipboard2-pulse-fill me-2"></i>
                Tu Plan de Rehabilitación Actual
              </h3>
              <span className="badge bg-success fs-6 px-3 py-2">
                <i className="bi bi-check-circle-fill me-1"></i>
                Activo
              </span>
            </div>
            
            <h4 className="mb-3">{planActivo.nombre}</h4>
            
            {planActivo.descripcion && (
              <p className="mb-4 opacity-90">
                <i className="bi bi-info-circle me-2"></i>
                {planActivo.descripcion}
              </p>
            )}

            <div className="row g-3 mb-4">
              <div className="col-md-4">
                <div className="d-flex align-items-center p-3 rounded" style={{ backgroundColor: 'rgba(255,255,255,0.2)' }}>
                  <i className="bi bi-heart-pulse-fill fs-3 me-3"></i>
                  <div>
                    <div className="small opacity-75">Ejercicios</div>
                    <div className="fs-4 fw-bold">{planActivo.ejercicios?.length || 0}</div>
                  </div>
                </div>
              </div>
              <div className="col-md-4">
                <div className="d-flex align-items-center p-3 rounded" style={{ backgroundColor: 'rgba(255,255,255,0.2)' }}>
                  <i className="bi bi-calendar-week-fill fs-3 me-3"></i>
                  <div>
                    <div className="small opacity-75">Duración</div>
                    <div className="fs-4 fw-bold">{planActivo.dias || 1} {planActivo.dias === 1 ? 'día' : 'días'}</div>
                  </div>
                </div>
              </div>
              <div className="col-md-4">
                <div className="d-flex align-items-center p-3 rounded" style={{ backgroundColor: 'rgba(255,255,255,0.2)' }}>
                  <i className="bi bi-calendar-check-fill fs-3 me-3"></i>
                  <div>
                    <div className="small opacity-75">Fecha de inicio</div>
                    <div className="fs-6 fw-bold">
                      {planActivo.fechaCreacion ? new Date(planActivo.fechaCreacion).toLocaleDateString('es-ES') : '-'}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <button 
              className="btn btn-light btn-lg w-100"
              onClick={() => navigate('/mis-planes')}
            >
              <i className="bi bi-arrow-right-circle-fill me-2"></i>
              Ver detalles del plan
            </button>
          </div>
        </div>
      ) : (
        <div className="card shadow-sm mb-4 text-center py-5">
          <div className="card-body">
            <i className="bi bi-clipboard-x display-1 text-muted mb-3"></i>
            <h4>No tienes un plan activo asignado</h4>
            <p className="text-muted mb-4">
              Consulta con tu profesional de rehabilitación para que te asigne un plan personalizado.
            </p>
            <Button 
              variant="primary"
              size="lg"
              onClick={() => navigate('/perfil')}
            >
              <i className="bi bi-person-circle me-2"></i>
              Ver mi perfil
            </Button>
          </div>
        </div>
      )}

      {/* Información y Accesos Rápidos */}
      <div className="row g-4">
        {/* Tarjeta de Mis Planes */}
        <div className="col-md-4">
          <div 
            className="card h-100 shadow-sm hover-shadow cursor-pointer"
            onClick={() => navigate('/mis-planes')}
            style={{ cursor: 'pointer', transition: 'transform 0.2s' }}
            onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
          >
            <div className="card-body text-center p-4">
              <div 
                className="rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                style={{ width: '76px', height: '76px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}
              >
                <i className="bi bi-clipboard2-pulse-fill text-white fs-1"></i>
              </div>
              <h4 className="mb-3">Mis Planes</h4>
              <p className="text-muted mb-0">
                Revisa tu plan de rehabilitación actual y el historial de planes anteriores
              </p>
            </div>
          </div>
        </div>

        {/* Tarjeta de Plan de Capacitación */}
        <div className="col-md-4">
          <div 
            className="card h-100 shadow-sm hover-shadow cursor-pointer"
            onClick={() => navigate('/capacitacion')}
            style={{ cursor: 'pointer', transition: 'transform 0.2s' }}
            onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
          >
            <div className="card-body text-center p-4">
              <div 
                className="rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                style={{ width: '76px', height: '76px', background: 'linear-gradient(135deg, #0077B6 0%, #00B3D8 100%)' }}
              >
                <i className="bi bi-mortarboard-fill text-white fs-1"></i>
              </div>
              <h4 className="mb-3">Capacitación</h4>
              <p className="text-muted mb-0">
                Aprendé paso a paso a usar Ugoke con audio-guías, simulador y tarjeta imprimible
              </p>
            </div>
          </div>
        </div>

        {/* Tarjeta de Mi Perfil */}
        <div className="col-md-4">
          <div 
            className="card h-100 shadow-sm hover-shadow cursor-pointer"
            onClick={() => navigate('/perfil')}
            style={{ cursor: 'pointer', transition: 'transform 0.2s' }}
            onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
          >
            <div className="card-body text-center p-4">
              <div 
                className="rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                style={{ width: '76px', height: '76px', background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' }}
              >
                <i className="bi bi-person-circle text-white fs-1"></i>
              </div>
              <h4 className="mb-3">Mi Perfil</h4>
              <p className="text-muted mb-0">
                Consulta tu información personal y cambia tu contraseña
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Consejos y Motivación */}
      <div className="card shadow-sm mt-4" style={{ borderLeft: '4px solid #667eea' }}>
        <div className="card-body">
          <h5 className="card-title mb-3">
            <i className="bi bi-lightbulb-fill text-warning me-2"></i>
            Consejos para tu rehabilitación
          </h5>
          <ul className="mb-0">
            <li className="mb-2">
              <strong>Constancia:</strong> Realiza tus ejercicios regularmente para mejores resultados
            </li>
            <li className="mb-2">
              <strong>Técnica correcta:</strong> Asegúrate de seguir las indicaciones de tu profesional
            </li>
            <li className="mb-2">
              <strong>Escucha tu cuerpo:</strong> Si sientes dolor intenso, consulta con tu fisioterapeuta
            </li>
            <li className="mb-0">
              <strong>Paciencia:</strong> La recuperación es un proceso que requiere tiempo y dedicación
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
