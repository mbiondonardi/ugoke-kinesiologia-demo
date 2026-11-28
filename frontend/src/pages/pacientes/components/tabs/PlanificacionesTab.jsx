import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import Button from '../../../../components/Button';
import { getPlanesPorPaciente, crearPlan, getPlanDetalle, actualizarPlan, activarPlan, descargarPlanPDF } from '../../../../services/planificacionesService';
import PlanDetailModal from '../../../planificacion/components/PlanDetailModal';
import PlanFormModal from '../../../planificacion/components/PlanFormModal';
import { useAuth } from '../../../../store/authStore';
import modalService from '../../../../services/modalDialog.service';

const PlanificacionesTab = ({ paciente }) => {
  const [planes, setPlanes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [planToEdit, setPlanToEdit] = useState(null);
  const { user } = useAuth();

  const cargarPlanes = async () => {
    if (!paciente?.id) {
      setError('ID de paciente no válido');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    
    try {
      const data = await getPlanesPorPaciente(paciente.id);
      // Ordenar: primero el plan activo, luego el resto por fecha de creación (más reciente primero)
      const planesOrdenados = data.sort((a, b) => {
        // Si uno está activo y el otro no, el activo va primero
        if (a.activo && !b.activo) return -1;
        if (!a.activo && b.activo) return 1;
        // Si ambos tienen el mismo estado activo, ordenar por fecha de creación
        return new Date(b.fechaCreacion) - new Date(a.fechaCreacion);
      });
      setPlanes(planesOrdenados);
    } catch (err) {
      console.error('Error al cargar planes del paciente:', err);
      setError('Error al cargar los planes del paciente');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarPlanes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paciente?.id]);

  const handleCrearPlanificacion = () => {
    setShowCreateModal(true);
  };

  const handleSubmitNewPlan = async (planData) => {
    try {
      await crearPlan({
        ...planData,
        pacienteId: paciente.id,
        profesionalId: user?.id || null, // Agregar el ID del profesional logueado
        // El favorito ya viene en planData desde el modal
      });
      setShowCreateModal(false);
      await cargarPlanes(); // Recargar planes
    } catch (err) {
      console.error('Error al crear plan:', err);
      modalService.Alert('Error al crear la planificación', 'Error');
    }
  };

  const handleEditarPlan = async (plan) => {
    try {
      const detalle = await getPlanDetalle(plan.id);
      setPlanToEdit(detalle);
      setShowEditModal(true);
    } catch (err) {
      console.error('Error al cargar plan para editar:', err);
      modalService.Alert('Error al cargar el plan para edición', 'Error');
    }
  };

  const handleSubmitEditPlan = async (planData) => {
    try {
      await actualizarPlan(planToEdit.id, {
        ...planData,
        pacienteId: paciente.id,
        profesionalId: user?.id || null
        // El favorito ya viene en planData desde el modal
      });
      setShowEditModal(false);
      setPlanToEdit(null);
      await cargarPlanes(); // Recargar planes
    } catch (err) {
      console.error('Error al actualizar plan:', err);
      modalService.Alert('Error al actualizar la planificación', 'Error');
    }
  };

  const handleCloseEditModal = () => {
    setShowEditModal(false);
    setPlanToEdit(null);
  };

  const handleActivarPlan = async (planId) => {
    try {
      await activarPlan(planId);
      await cargarPlanes(); // Recargar planes para reflejar el cambio
    } catch (err) {
      console.error('Error al activar plan:', err);
      modalService.Alert('Error al activar la planificación', 'Error');
    }
  };

  const planActual = planes.find((plan) => Boolean(plan.activo)) || null;
  const historialPlanes = planes.filter((plan) => !Boolean(plan.activo));

  const handlePlanClick = (plan) => {
    setSelectedPlan(plan);
    setShowDetailModal(true);
  };

  const handleCloseModal = () => {
    setShowDetailModal(false);
    setSelectedPlan(null);
  };

  if (loading) {
    return (
      <div className="text-center py-4">
        <div className="spinner-border spinner-border-sm me-2" role="status"></div>
        Cargando planificaciones...
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-danger">
        <i className="bi bi-exclamation-triangle me-2"></i>
        {error}
      </div>
    );
  }

  return (
    <>
      {planes.length === 0 ? (
        <div className="text-center py-4 text-muted">
          <i className="bi bi-file-earmark-text fs-1 d-block mb-2"></i>
          <h5>Sin planificaciones</h5>
          <p>Este paciente no tiene planificaciones asignadas.</p>
          <Button 
            variant="primary"
            onClick={handleCrearPlanificacion}
          >
            <i className="bi bi-plus-lg me-2"></i>
            Crear Nueva Planificación
          </Button>
        </div>
      ) : (
        <div>
          {/* Botón para crear nueva planificación */}
          <div className="d-flex justify-content-end mb-3">
            <Button 
              variant="primary"
              onClick={handleCrearPlanificacion}
            >
              <i className="bi bi-plus-lg me-2"></i>
              Nueva Planificación
            </Button>
          </div>

          {/* Plan Actual */}
          {planActual && (
            <div className="mb-4">
              <h5 className="text-primary mb-3">
                <i className="bi bi-star-fill me-2"></i>
                Planificación Actual
              </h5>
              <PlanCard 
                plan={planActual} 
                isActive={true} 
                onClick={() => handlePlanClick(planActual)}
                onEdit={handleEditarPlan}
                onDescargarPDF={descargarPlanPDF}
              />
            </div>
          )}

          {/* Historial */}
          {historialPlanes.length > 0 && (
            <div>
              <h5 className="text-secondary mb-3">
                <i className="bi bi-clock-history me-2"></i>
                Historial de Planificaciones
              </h5>
              <div className="row g-3">
                {historialPlanes.map((plan, index) => (
                  <div key={plan.id} className="col-12">
                    <PlanCard 
                      plan={plan} 
                      isActive={false} 
                      historyIndex={index + 1} 
                      onClick={() => handlePlanClick(plan)}
                      onEdit={handleEditarPlan}
                      onActivar={handleActivarPlan}
                      onDescargarPDF={descargarPlanPDF}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Modal de detalles del plan usando Portal */}
      {showDetailModal && createPortal(
        <PlanDetailModal
          plan={selectedPlan}
          show={showDetailModal}
          onClose={handleCloseModal}
        />,
        document.body
      )}

      {/* Modal para crear nueva planificación usando Portal */}
      {showCreateModal && createPortal(
        <PlanFormModal
          show={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          onSubmit={handleSubmitNewPlan}
          defaultValues={{ favorito: false }} // Crear como no favorito por defecto desde paciente
          showFavoritoToggle={true} // Mostrar botón de favorito
          isForPatient={true} // Indicar que es para un paciente específico
        />,
        document.body
      )}

      {/* Modal para editar planificación usando Portal */}
      {showEditModal && createPortal(
        <PlanFormModal
          show={showEditModal}
          onClose={handleCloseEditModal}
          onSubmit={handleSubmitEditPlan}
          planToEdit={planToEdit}
          showFavoritoToggle={true} // Mostrar botón de favorito
          isForPatient={true} // Indicar que es para un paciente específico
        />,
        document.body
      )}
    </>
  );
};

// Componente para mostrar cada plan
const PlanCard = ({ plan, isActive, historyIndex, onClick, onEdit, onActivar, onDescargarPDF }) => {
  const [descargando, setDescargando] = useState(false);
  
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const handleEditClick = (e) => {
    e.stopPropagation(); // Evitar que se active el onClick del card
    if (onEdit) {
      onEdit(plan);
    }
  };

  const handleActivarClick = (e) => {
    e.stopPropagation(); // Evitar que se active el onClick del card
    if (onActivar) {
      onActivar(plan.id);
    }
  };

  const handleDescargarPDF = async (e) => {
    e.stopPropagation(); // Evitar que se active el onClick del card
    if (onDescargarPDF && !descargando) {
      setDescargando(true);
      try {
        await onDescargarPDF(plan.id, plan.nombre);
      } catch (error) {
        console.error('Error al descargar PDF:', error);
        modalService.Alert(error?.message || 'Error al descargar el PDF de la planificación', 'Error');
      } finally {
        setDescargando(false);
      }
    }
  };

  return (
    <div className={`card shadow-sm ${isActive ? 'border-primary' : 'border-secondary'}`}>
      <div className="card-header d-flex justify-content-between align-items-center">
        <div className="d-flex align-items-center gap-2">
          <div>
            <h6 className="mb-1 d-flex align-items-center">
              {isActive && <span className="badge bg-success me-2">ACTUAL</span>}
              {!isActive && historyIndex && <span className="badge bg-secondary me-2">#{historyIndex}</span>}
              {plan.nombre}
            </h6>
            <small className="text-muted">
              <i className="bi bi-calendar-event me-1"></i>
              Creado: {formatDate(plan.fechaCreacion)}
            </small>
          </div>
        </div>
        <div className="d-flex gap-2">
          {/* Botón de activar - solo mostrar si NO es el plan activo */}
          {!isActive && onActivar && (
            <Button
              variant="success"
              size="sm"
              onClick={handleActivarClick}
              title="Activar como plan actual"
            >
              <i className="bi bi-check-circle me-1"></i>
              Activar
            </Button>
          )}
          {/* Botón de descargar PDF */}
          {onDescargarPDF && (
            <Button
              variant="outline-primary"
              size="sm"
              onClick={handleDescargarPDF}
              disabled={descargando}
              title="Descargar PDF de la planificación"
            >
              {descargando ? (
                <>
                  <span className="spinner-border spinner-border-sm me-1" role="status" aria-hidden="true"></span>
                  Descargando...
                </>
              ) : (
                <>
                  <i className="bi bi-file-pdf me-1"></i>
                  PDF
                </>
              )}
            </Button>
          )}
          {/* Botón de editar */}
          {onEdit && (
            <Button
              variant="outline-secondary"
              size="sm"
              onClick={handleEditClick}
              title="Editar planificación"
            >
              <i className="bi bi-pencil me-1"></i>
              Editar
            </Button>
          )}
          {/* Botón de consultar */}
          <Button
            variant="primary"
            size="sm"
            onClick={onClick}
          >
            <i className="bi bi-search me-1"></i>
            Consultar
          </Button>
        </div>
      </div>
      
      <div className="card-body">
        <div className="row">
          <div className="col-md-4">
            <div className="text-center p-2">
              <i className="bi bi-lightning-charge-fill text-primary" style={{ fontSize: '1.5rem' }}></i>
              <div className="fw-bold mt-1">{plan.ejercicios?.length || 0}</div>
              <small className="text-muted">Ejercicios</small>
            </div>
          </div>
          <div className="col-md-4">
            <div className="text-center p-2">
              <i className="bi bi-calendar-week-fill text-success" style={{ fontSize: '1.5rem' }}></i>
              <div className="fw-bold mt-1">{plan.dias || 1}</div>
              <small className="text-muted">{(plan.dias || 1) === 1 ? 'Día' : 'Días'}</small>
            </div>
          </div>
          <div className="col-md-4">
            <div className="text-center p-2">
              <i className={`bi bi-${plan.activo ? 'check-circle-fill' : 'x-circle-fill'} ${plan.activo ? 'text-success' : 'text-secondary'}`} style={{ fontSize: '1.5rem' }}></i>
              <div className="fw-bold mt-1">{plan.activo ? 'Activo' : 'Inactivo'}</div>
              <small className="text-muted">Estado</small>
            </div>
          </div>
        </div>
        {plan.descripcion && (
          <div className="mt-3 pt-3 border-top">
            <small className="text-muted d-block mb-1"><strong>Descripción:</strong></small>
            <small className="text-muted">{plan.descripcion}</small>
          </div>
        )}
      </div>
    </div>
  );
};

export default PlanificacionesTab;
