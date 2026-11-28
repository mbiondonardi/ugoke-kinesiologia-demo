import { useEffect, useState } from 'react';
import { useAuth } from '../../store/authStore';
import { getPlanesPorPaciente, descargarPlanPDF } from '../../services/planificacionesService';
import { Container, Card, Row, Col, Badge, Accordion, Form, InputGroup, Button, Spinner } from 'react-bootstrap';
import EjercicioDetalleModal from './components/EjercicioDetalleModal';
import FilterBar from '../../components/FilterBar';
import './MisPlanesPage.css';
import modalService from '../../services/modalDialog.service';

export default function MisPlanesPage() {
  const user = useAuth((s) => s.user);
  const [planes, setPlanes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    cargarPlanes();
  }, []);

  const cargarPlanes = async () => {
    try {
      setLoading(true);
      setError('');
      
      // Verificar que tengamos el pacienteId
      if (!user?.pacienteId) {
        setError('No se pudo identificar tu información de paciente');
        return;
      }
      
      const data = await getPlanesPorPaciente(user.pacienteId);
      setPlanes(data);
    } catch (err) {
      console.error('Error al cargar planes:', err);
      setError('No se pudieron cargar tus planes de rehabilitación');
    } finally {
      setLoading(false);
    }
  };

  const planesActivos = planes.filter(p => p.activo);
  const planesInactivos = planes.filter(planeItem => !planeItem.activo);

  // Función para normalizar texto (quitar acentos y convertir a minúsculas)
  const normalizeText = (text) => {
    return text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  };

  // Filtrar planes inactivos por búsqueda
  const filteredPlanesInactivos = planesInactivos.filter(plan => {
    if (!searchTerm) return true;
    const normalizedSearch = normalizeText(searchTerm);
    const normalizedName = normalizeText(plan.nombre || '');
    return normalizedName.includes(normalizedSearch);
  });

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  if (loading) {
    return (
      <Container className="mt-4">
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Cargando...</span>
          </div>
        </div>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="mt-4">
        <div className="alert alert-danger">
          <i className="bi bi-exclamation-triangle-fill me-2"></i>
          {error}
        </div>
      </Container>
    );
  }

  return (
    <Container className="mt-4 mis-planes-page">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="display-5 mb-1 fw-bold" style={{ color: '#333333' }}>
            <i className="bi bi-clipboard2-pulse-fill me-3" style={{ color: '#0077B6' }}></i>
            Mis Planes de Rehabilitación
          </h2>
          <p className="text-muted ms-5 ps-2">Revisa tu plan actual y el historial de tus planes completados</p>
        </div>
      </div>

      {planes.length === 0 ? (
        <Card 
          className="shadow-sm text-center py-5" 
          style={{ 
            borderRadius: '16px', 
            border: '2px dashed #dee2e6',
            background: 'linear-gradient(135deg, #ffffff 0%, #F8F9FA 100%)'
          }}
        >
          <Card.Body>
            <div 
              className="mb-4"
              style={{
                width: '100px',
                height: '100px',
                margin: '0 auto',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #90E0EF 0%, #00B3D8 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <i className="bi bi-clipboard-x display-1 text-white"></i>
            </div>
            <h4 className="fw-bold mb-3" style={{ color: '#333333' }}>
              No tienes planes asignados
            </h4>
            <p className="text-muted mb-0" style={{ fontSize: '1.05rem' }}>
              Consulta con tu profesional de rehabilitación para que te asigne un plan personalizado.
            </p>
          </Card.Body>
        </Card>
      ) : (
        <Row className="g-4">
          {/* Columna Izquierda - Plan Activo (Estático) */}
          <Col xs={12} lg={6}>
            {planesActivos.length > 0 && (
              <div>
                <h4 className="mb-3 d-flex align-items-center" style={{ color: '#333333' }}>
                  <Badge 
                    bg="success" 
                    className="me-2 px-3 py-2" 
                    style={{ fontSize: '0.9rem', fontWeight: '600' }}
                  >
                    <i className="bi bi-check-circle-fill me-1"></i>
                    Activo
                  </Badge>
                  <span style={{ fontWeight: '700' }}>Plan en Progreso</span>
                </h4>
                {planesActivos.map((plan) => (
                  <PlanCard key={plan.id} plan={plan} />
                ))}
              </div>
            )}
          </Col>

          {/* Columna Derecha - Planes Completados */}
          <Col xs={12} lg={6}>
            {planesInactivos.length > 0 && (
              <div>
                <h4 className="mb-3 d-flex justify-content-between align-items-center" style={{ color: '#333333' }}>
                  <div className="d-flex align-items-center">
                    <Badge 
                      bg="secondary" 
                      className="me-2 px-3 py-2" 
                      style={{ fontSize: '0.9rem', fontWeight: '600' }}
                    >
                      <i className="bi bi-archive-fill me-1"></i>
                      Completados
                    </Badge>
                    <span style={{ fontWeight: '700' }}>Planes Anteriores</span>
                  </div>
                  <small className="text-muted fw-normal" style={{ fontSize: '0.9rem' }}>
                    {filteredPlanesInactivos.length} {filteredPlanesInactivos.length === 1 ? 'plan' : 'planes'}
                  </small>
                </h4>
                
                {/* Filtro con FilterBar */}
                <FilterBar
                  filters={[
                    {
                      type: 'text',
                      label: 'Buscar planes',
                      value: searchTerm,
                      onChange: handleSearchChange,
                      placeholder: 'Buscar por nombre del plan...',
                      flex: '1 1 100%'
                    }
                  ]}
                  onRefresh={() => setSearchTerm('')}
                  refreshLabel="Limpiar"
                  showRefresh={!!searchTerm}
                />

                {/* Lista de planes completados */}
                {filteredPlanesInactivos.length === 0 ? (
                  <div className="text-center py-4 text-muted">
                    <i className="bi bi-search fs-1 d-block mb-2"></i>
                    <p>No se encontraron planes con "{searchTerm}"</p>
                  </div>
                ) : (
                  <div 
                    className="planes-completados-container"
                  >
                    {filteredPlanesInactivos.map((plan) => (
                      <PlanCompletadoCard key={plan.id} plan={plan} />
                    ))}
                  </div>
                )}
              </div>
            )}
          </Col>
        </Row>
      )}
    </Container>
  );
}

function PlanCard({ plan }) {
  const ejercicios = plan.ejercicios || [];
  const cantidadEjercicios = ejercicios.length;
  const [ejercicioSeleccionado, setEjercicioSeleccionado] = useState(null);
  const [generandoPDF, setGenerandoPDF] = useState(false);

  // Agrupar ejercicios por día
  const ejerciciosPorDia = ejercicios.reduce((acc, ej) => {
    const dia = ej.dia || 1;
    if (!acc[dia]) {
      acc[dia] = [];
    }
    acc[dia].push(ej);
    return acc;
  }, {});

  // Ordenar días
  const diasOrdenados = Object.keys(ejerciciosPorDia).sort((a, b) => Number(a) - Number(b));

  const handleExportarPDF = async () => {
    try {
      setGenerandoPDF(true);
      await descargarPlanPDF(plan.id, plan.nombre);
    } catch (error) {
      console.error('Error al exportar PDF:', error);
      modalService.Alert(error?.message || 'No se pudo generar el PDF. Por favor, intenta nuevamente.', 'Error');
    } finally {
      setGenerandoPDF(false);
    }
  };

  return (
    <>
      <Card className={`shadow-sm h-100 plan-card ${plan.activo ? 'plan-activo' : 'plan-inactivo'}`}>
        <Card.Header className={plan.activo ? 'bg-primary text-white' : 'bg-secondary text-white'}>
          <div className="d-flex justify-content-between align-items-center">
            <h5 className="mb-0">
              <i className="bi bi-clipboard2-check-fill me-2"></i>
              {plan.nombre}
            </h5>
            <div className="d-flex gap-2 align-items-center">
              {plan.activo ? (
                <Badge bg="success">Activo</Badge>
              ) : (
                <Badge bg="secondary">Completado</Badge>
              )}
              <Button 
                variant="light" 
                size="sm"
                onClick={handleExportarPDF}
                disabled={generandoPDF}
                className="d-flex align-items-center gap-1"
                title="Descargar plan en PDF"
              >
                {generandoPDF ? (
                  <>
                    <Spinner animation="border" size="sm" />
                    <span className="d-none d-md-inline ms-1">Generando...</span>
                  </>
                ) : (
                  <>
                    <i className="bi bi-file-pdf-fill"></i>
                    <span className="d-none d-md-inline">PDF</span>
                  </>
                )}
              </Button>
            </div>
          </div>
        </Card.Header>
        <Card.Body>
          {plan.descripcion && (
            <p className="text-muted mb-3">
              <i className="bi bi-info-circle me-2"></i>
              {plan.descripcion}
            </p>
          )}

          <div className="mb-3">
            <div className="d-flex align-items-center gap-3 flex-wrap">
              <div className="d-flex align-items-center gap-2">
                <i className="bi bi-heart-pulse-fill text-warning"></i>
                <strong>Ejercicios:</strong>
                <span>{cantidadEjercicios} ejercicio{cantidadEjercicios !== 1 ? 's' : ''}</span>
              </div>
              {plan.dias && (
                <div className="d-flex align-items-center gap-2">
                  <i className="bi bi-calendar3 text-info"></i>
                  <strong>Duración:</strong>
                  <span>{plan.dias} día{plan.dias !== 1 ? 's' : ''}</span>
                </div>
              )}
            </div>
          </div>

          {cantidadEjercicios > 0 && (
            <Accordion defaultActiveKey={plan.activo ? "0" : null}>
              <Accordion.Item eventKey="0">
                <Accordion.Header>
                  <i className="bi bi-list-check me-2"></i>
                  Ver ejercicios del plan
                </Accordion.Header>
                <Accordion.Body>
                  {diasOrdenados.map((dia) => (
                    <div key={dia} className="mb-4">
                      <div className="d-flex align-items-center mb-3">
                        <div 
                          className="d-flex align-items-center justify-content-center"
                          style={{
                            width: '48px',
                            height: '48px',
                            borderRadius: '14px',
                            background: 'linear-gradient(135deg, #0077B6, #00B3D8)',
                            color: 'white',
                            fontWeight: 'bold',
                            fontSize: '1.3rem',
                            marginRight: '1rem',
                            boxShadow: '0 4px 12px rgba(0, 119, 182, 0.35)',
                            border: '3px solid rgba(255, 255, 255, 0.3)'
                          }}
                        >
                          {dia}
                        </div>
                        <div className="flex-grow-1">
                          <h6 className="mb-0 fw-bold" style={{ fontSize: '1.1rem', color: '#333333' }}>
                            Día {dia}
                          </h6>
                          <Badge 
                            bg="info" 
                            className="mt-1"
                            style={{ 
                              fontWeight: '600',
                              background: 'linear-gradient(135deg, #90E0EF, #00B3D8)',
                              border: 'none'
                            }}
                          >
                            {ejerciciosPorDia[dia].length} {ejerciciosPorDia[dia].length === 1 ? 'ejercicio' : 'ejercicios'}
                          </Badge>
                        </div>
                      </div>
                      <div className="ejercicios-list">
                        {ejerciciosPorDia[dia].map((ej, idx) => (
                          <EjercicioItem 
                            key={idx} 
                            ejercicio={ej} 
                            numero={idx + 1}
                            onVerDetalle={() => setEjercicioSeleccionado(ej)}
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </Accordion.Body>
              </Accordion.Item>
            </Accordion>
          )}
        </Card.Body>
      </Card>

      {/* Modal de detalle del ejercicio */}
      {ejercicioSeleccionado && (
        <EjercicioDetalleModal
          ejercicio={ejercicioSeleccionado}
          onClose={() => setEjercicioSeleccionado(null)}
        />
      )}
    </>
  );
}

function EjercicioItem({ ejercicio, numero, onVerDetalle }) {
  return (
    <div 
      className="ejercicio-item"
      style={{ cursor: 'pointer' }}
      onClick={onVerDetalle}
      onMouseEnter={(e) => {
        e.currentTarget.style.backgroundColor = 'rgba(0, 179, 216, 0.05)';
        e.currentTarget.style.transform = 'translateX(5px)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = '';
        e.currentTarget.style.transform = 'translateX(0)';
      }}
    >
      <div className="ejercicio-numero">{numero}</div>
      
      {/* Imagen del ejercicio */}
      {ejercicio.imagenUrl && (
        <div className="ejercicio-imagen me-3">
          <img 
            src={ejercicio.imagenUrl} 
            alt={ejercicio.nombre}
            style={{
              width: '60px',
              height: '60px',
              objectFit: 'cover',
              borderRadius: '8px',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)'
            }}
            onError={(e) => {
              e.target.style.display = 'none';
            }}
          />
        </div>
      )}

      <div className="ejercicio-content flex-grow-1">
        <div className="d-flex align-items-center justify-content-between">
          <div className="ejercicio-nombre d-flex align-items-center gap-2">
            {ejercicio.nombre}
            {ejercicio.videoUrl && (
              <i className="bi bi-play-circle-fill text-primary" title="Tiene video"></i>
            )}
          </div>
          <i className="bi bi-chevron-right text-muted"></i>
        </div>
        {ejercicio.descripcion && (
          <div className="ejercicio-descripcion">{ejercicio.descripcion}</div>
        )}
        <div className="ejercicio-detalles">
          {ejercicio.repeticiones > 0 && (
            <span className="detalle-badge">
              <i className="bi bi-arrow-repeat me-1"></i>
              {ejercicio.repeticiones} repeticiones
            </span>
          )}
          {ejercicio.series > 0 && (
            <span className="detalle-badge">
              <i className="bi bi-collection me-1"></i>
              {ejercicio.series} series
            </span>
          )}
          {ejercicio.tiempoRepeticiones > 0 && (
            <span className="detalle-badge">
              <i className="bi bi-clock me-1"></i>
              {ejercicio.tiempoRepeticiones} seg
            </span>
          )}
          {ejercicio.porcentajePeso > 0 && (
            <span className="detalle-badge">
              <i className="bi bi-circle-half me-1"></i>
              {ejercicio.porcentajePeso}% peso
            </span>
          )}
        </div>
        {ejercicio.zona && (
          <div className="ejercicio-zona">
            <i className="bi bi-geo-alt-fill me-1"></i>
            Zona: {ejercicio.zona.nombre || ejercicio.zona}
          </div>
        )}
      </div>
    </div>
  );
}

// Componente específico para planes completados
function PlanCompletadoCard({ plan }) {
  const ejercicios = plan.ejercicios || [];
  const cantidadEjercicios = ejercicios.length;
  const [expanded, setExpanded] = useState(false);
  const [ejercicioSeleccionado, setEjercicioSeleccionado] = useState(null);
  const [generandoPDF, setGenerandoPDF] = useState(false);

  // Agrupar ejercicios por día
  const ejerciciosPorDia = ejercicios.reduce((acc, ej) => {
    const dia = ej.dia || 1;
    if (!acc[dia]) {
      acc[dia] = [];
    }
    acc[dia].push(ej);
    return acc;
  }, {});

  // Ordenar días
  const diasOrdenados = Object.keys(ejerciciosPorDia).sort((a, b) => Number(a) - Number(b));

  const handleExportarPDF = async (e) => {
    e.stopPropagation(); // Evitar que se expanda/colapse el card
    try {
      setGenerandoPDF(true);
      await descargarPlanPDF(plan.id, plan.nombre);
    } catch (error) {
      console.error('Error al exportar PDF:', error);
      modalService.Alert(error?.message || 'No se pudo generar el PDF. Por favor, intenta nuevamente.', 'Error');
    } finally {
      setGenerandoPDF(false);
    }
  };

  return (
    <>
      <Card className="mb-3 plan-completado-card">
        <Card.Body className="p-3">
          {/* Header clickable para expandir/colapsar */}
          <div 
            className="plan-completado-header"
            onClick={() => setExpanded(!expanded)}
            style={{ cursor: 'pointer' }}
          >
            <div className="d-flex justify-content-between align-items-start">
              <div className="flex-grow-1">
                <div className="d-flex align-items-center gap-2 mb-2 flex-wrap">
                  <i className="bi bi-clipboard-check text-secondary"></i>
                  <h6 className="mb-0 fw-bold">{plan.nombre}</h6>
                  <Badge bg="secondary" pill>Completado</Badge>
                  <Button 
                    variant="outline-secondary" 
                    size="sm"
                    onClick={handleExportarPDF}
                    disabled={generandoPDF}
                    className="d-flex align-items-center gap-1"
                    title="Descargar plan en PDF"
                    style={{ marginLeft: 'auto' }}
                  >
                    {generandoPDF ? (
                      <>
                        <Spinner animation="border" size="sm" />
                        <span className="d-none d-sm-inline ms-1">Generando...</span>
                      </>
                    ) : (
                      <>
                        <i className="bi bi-file-pdf-fill"></i>
                        <span className="d-none d-sm-inline">PDF</span>
                      </>
                    )}
                  </Button>
                </div>
                
                {/* Información resumida siempre visible */}
                <div className="d-flex gap-3 text-muted small">
                  <span>
                    <i className="bi bi-heart-pulse-fill text-warning me-1"></i>
                    {cantidadEjercicios} {cantidadEjercicios === 1 ? 'ejercicio' : 'ejercicios'}
                  </span>
                  <span>
                    <i className="bi bi-calendar3 text-info me-1"></i>
                    {plan.dias || 1} {(plan.dias || 1) === 1 ? 'día' : 'días'}
                  </span>
                  {plan.fechaCreacion && (
                    <span>
                      <i className="bi bi-calendar-event text-secondary me-1"></i>
                      {new Date(plan.fechaCreacion).toLocaleDateString('es-ES', { 
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric'
                      })}
                    </span>
                  )}
                </div>
              </div>
              
              {/* Icono para expandir/colapsar */}
              <div>
                <i className={`bi bi-chevron-${expanded ? 'up' : 'down'} text-secondary`}></i>
              </div>
            </div>
          </div>

          {/* Contenido expandible */}
          {expanded && (
            <div className="plan-completado-detalles mt-3 pt-3 border-top">
              {plan.descripcion && (
                <div className="mb-3">
                  <p className="text-muted mb-0">
                    <i className="bi bi-info-circle me-2"></i>
                    {plan.descripcion}
                  </p>
                </div>
              )}

              {cantidadEjercicios > 0 && (
                <div>
                  <h6 className="mb-3">
                    <i className="bi bi-list-check me-2"></i>
                    Ejercicios del plan
                  </h6>
                  {diasOrdenados.map((dia) => (
                    <div key={dia} className="mb-4">
                      <div className="d-flex align-items-center mb-3">
                        <div 
                          className="d-flex align-items-center justify-content-center"
                          style={{
                            width: '48px',
                            height: '48px',
                            borderRadius: '14px',
                            background: 'linear-gradient(135deg, #6c757d, #5a6268)',
                            color: 'white',
                            fontWeight: 'bold',
                            fontSize: '1.3rem',
                            marginRight: '1rem',
                            boxShadow: '0 4px 12px rgba(108, 117, 125, 0.35)',
                            border: '3px solid rgba(255, 255, 255, 0.3)'
                          }}
                        >
                          {dia}
                        </div>
                        <div className="flex-grow-1">
                          <h6 className="mb-0 fw-bold" style={{ fontSize: '1.1rem', color: '#333333' }}>
                            Día {dia}
                          </h6>
                          <Badge 
                            bg="secondary" 
                            className="mt-1"
                            style={{ 
                              fontWeight: '600'
                            }}
                          >
                            {ejerciciosPorDia[dia].length} {ejerciciosPorDia[dia].length === 1 ? 'ejercicio' : 'ejercicios'}
                          </Badge>
                        </div>
                      </div>
                      <div className="ejercicios-list">
                        {ejerciciosPorDia[dia].map((ej, idx) => (
                          <EjercicioItem 
                            key={idx} 
                            ejercicio={ej} 
                            numero={idx + 1}
                            onVerDetalle={() => setEjercicioSeleccionado(ej)}
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </Card.Body>
      </Card>

      {/* Modal de detalle del ejercicio */}
      {ejercicioSeleccionado && (
        <EjercicioDetalleModal
          ejercicio={ejercicioSeleccionado}
          onClose={() => setEjercicioSeleccionado(null)}
        />
      )}
    </>
  );
}
