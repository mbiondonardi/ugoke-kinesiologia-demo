import { useState, useEffect } from 'react';
import { Card, Button, Alert, Badge, Spinner, Row, Col } from 'react-bootstrap';
import sucursalService from '../../services/sucursalService';
import SucursalFormModal from '../../components/SucursalFormModal';
import ConfirmDeleteDialog from '../../components/ConfirmDeleteDialog';

const DIAS_NOMBRES = {
  0: 'Dom',
  1: 'Lun',
  2: 'Mar',
  3: 'Mié',
  4: 'Jue',
  5: 'Vie',
  6: 'Sáb'
};

export default function SucursalesSection({ profesionalId }) {
  const [sucursalesProfesional, setSucursalesProfesional] = useState([]);
  const [todasLasSucursales, setTodasLasSucursales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [sucursalEditando, setSucursalEditando] = useState(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [sucursalAEliminar, setSucursalAEliminar] = useState(null);

  useEffect(() => {
    cargarDatos();
  }, [profesionalId]);

  const cargarDatos = async () => {
    setLoading(true);
    setError('');
    
    try {
      const [sucursalesProf, sucursales] = await Promise.all([
        sucursalService.getSucursalesPorProfesional(profesionalId),
        sucursalService.getAllSucursales()
      ]);
      
      setSucursalesProfesional(sucursalesProf);
      setTodasLasSucursales(sucursales);
    } catch (err) {
      console.error('Error al cargar sucursales:', err);
      setError('Error al cargar las sucursales');
    } finally {
      setLoading(false);
    }
  };

  const handleAgregarSucursal = () => {
    setSucursalEditando(null);
    setShowModal(true);
  };

  const handleEditarSucursal = (sucursal) => {
    setSucursalEditando(sucursal);
    setShowModal(true);
  };

  const handleGuardarSucursal = async (data, id) => {
    try {
      if (id) {
        // Actualizar horarios de sucursal existente
        await sucursalService.actualizarSucursalProfesional(id, {
          diasAtencion: data.diasAtencion,
          horaInicio: data.horaInicio,
          horaFin: data.horaFin,
          horariosPorDia: data.horariosPorDia
        });
      } else {
        // Crear nueva o asignar existente
        if (data.crearNueva) {
          // Primero crear la sucursal en el sistema
          const nuevaSucursal = await sucursalService.crearSucursal({
            nombre: data.nombreNueva,
            direccion: data.direccionNueva
          });
          
          // Luego asignarla al profesional
          await sucursalService.crearSucursalProfesional({
            profesionalId: data.profesionalId,
            sucursalId: nuevaSucursal.id,
            diasAtencion: data.diasAtencion,
            horaInicio: data.horaInicio,
            horaFin: data.horaFin,
            horariosPorDia: data.horariosPorDia
          });
        } else {
          // Asignar sucursal existente
          await sucursalService.crearSucursalProfesional(data);
        }
      }
      
      await cargarDatos();
      setShowModal(false);
    } catch (err) {
      throw err;
    }
  };

  const handleEliminarClick = (sucursal) => {
    setSucursalAEliminar(sucursal);
    setShowDeleteDialog(true);
  };

  const handleConfirmarEliminar = async () => {
    if (!sucursalAEliminar) return;

    try {
      await sucursalService.eliminarSucursalProfesional(sucursalAEliminar.id);
      await cargarDatos();
      setShowDeleteDialog(false);
      setSucursalAEliminar(null);
    } catch (err) {
      console.error('Error al eliminar sucursal:', err);
      setError('Error al eliminar la sucursal');
    }
  };

  const formatearDias = (dias) => {
    if (!dias || dias.length === 0) return 'Sin días configurados';
    return dias.map(d => DIAS_NOMBRES[d]).join(', ');
  };

  if (loading) {
    return (
      <Card className="shadow-sm">
        <Card.Header className="perfil-titulo">
          <h5 className="mb-0">
            <i className="bi bi-building me-2"></i>
            Sucursales de Atención
          </h5>
        </Card.Header>
        <Card.Body className="text-center py-5">
          <Spinner animation="border" variant="primary" />
          <p className="mt-3 text-muted">Cargando sucursales...</p>
        </Card.Body>
      </Card>
    );
  }

  return (
    <>
      <Card className="shadow-sm">
        <Card.Header className="perfil-titulo d-flex justify-content-between align-items-center">
          <h5 className="mb-0">
            <i className="bi bi-building me-2"></i>
            Sucursales de Atención
          </h5>
          <button 
            className="perfil-edit-btn"
            onClick={handleAgregarSucursal}
            aria-label="Agregar sucursal"
          >
            <i className="bi bi-plus-circle"></i>
            <span>Agregar</span>
          </button>
        </Card.Header>
        
        <Card.Body>
          {error && (
            <Alert variant="danger" dismissible onClose={() => setError('')}>
              <i className="bi bi-exclamation-triangle me-2"></i>
              {error}
            </Alert>
          )}

          {sucursalesProfesional.length === 0 ? (
            <div className="text-center py-4">
              <i className="bi bi-building" style={{ fontSize: '3rem', color: '#6c757d' }}></i>
              <p className="text-muted mt-3 mb-0">
                No tienes sucursales configuradas aún
              </p>
            </div>
          ) : (
            <Row>
              {sucursalesProfesional.map((sucProf) => (
                <Col key={sucProf.id} lg={6} md={12} className="mb-3">
                  <Card className="h-100 border">
                    <Card.Body>
                      <div className="d-flex justify-content-between align-items-start mb-3">
                        <div>
                          <h6 className="mb-1">
                            <i className="bi bi-building-fill text-primary me-2"></i>
                            {sucProf.sucursal?.nombre}
                          </h6>
                          {sucProf.sucursal?.direccion && (
                            <small className="text-muted">
                              <i className="bi bi-geo-alt me-1"></i>
                              {sucProf.sucursal.direccion}
                            </small>
                          )}
                        </div>
                        <div>
                          {sucProf.activo ? (
                            <Badge bg="success">Activa</Badge>
                          ) : (
                            <Badge bg="secondary">Inactiva</Badge>
                          )}
                        </div>
                      </div>

                      <hr className="my-2" />

                      <div className="mb-2">
                        <small className="text-muted d-block mb-1">
                          <i className="bi bi-calendar-week me-1"></i>
                          <strong>Días de atención:</strong>
                        </small>
                        <div className="d-flex flex-wrap gap-1">
                          {sucProf.diasAtencion?.map(dia => (
                            <Badge key={dia} bg="info" text="dark">
                              {DIAS_NOMBRES[dia]}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      <div className="mb-3">
                        <small className="text-muted d-block mb-1">
                          <i className="bi bi-clock me-1"></i>
                          <strong>Horario:</strong>
                        </small>
                        {sucProf.horariosPorDia ? (
                          // Mostrar horarios personalizados por día (soporta múltiples franjas)
                          <div className="d-flex flex-column gap-1">
                            {sucProf.diasAtencion?.sort((a, b) => a - b).map(dia => {
                              const horarios = sucProf.horariosPorDia[dia];
                              // Normalizar: puede ser un objeto o un array
                              const franjas = Array.isArray(horarios) ? horarios : [horarios];
                              
                              return (
                                <div key={dia}>
                                  <Badge bg="light" text="dark" className="me-1">
                                    {DIAS_NOMBRES[dia]}:
                                  </Badge>
                                  {franjas.map((franja, idx) => (
                                    <Badge key={idx} bg="secondary" className="font-monospace me-1">
                                      {franja?.inicio || sucProf.horaInicio} 
                                      {' - '}
                                      {franja?.fin || sucProf.horaFin}
                                    </Badge>
                                  ))}
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          // Horario único para todos los días
                          <Badge bg="light" text="dark">
                            {sucProf.horaInicio} - {sucProf.horaFin}
                          </Badge>
                        )}
                      </div>

                      <div className="d-flex gap-2">
                        <Button
                          variant="outline-primary"
                          size="sm"
                          onClick={() => handleEditarSucursal(sucProf)}
                          className="flex-grow-1"
                        >
                          <i className="bi bi-pencil me-1"></i>
                          Editar
                        </Button>
                        <Button
                          variant="outline-danger"
                          size="sm"
                          onClick={() => handleEliminarClick(sucProf)}
                        >
                          <i className="bi bi-trash"></i>
                        </Button>
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>
          )}
        </Card.Body>
      </Card>

      {/* Modal para agregar/editar */}
      <SucursalFormModal
        show={showModal}
        onHide={() => setShowModal(false)}
        onSave={handleGuardarSucursal}
        sucursales={todasLasSucursales}
        sucursalEditando={sucursalEditando}
        profesionalId={profesionalId}
      />

      {/* Dialog de confirmación de eliminación */}
      <ConfirmDeleteDialog
        show={showDeleteDialog}
        onHide={() => {
          setShowDeleteDialog(false);
          setSucursalAEliminar(null);
        }}
        onConfirm={handleConfirmarEliminar}
        title="Eliminar Sucursal"
        message={`¿Está seguro que desea eliminar la sucursal "${sucursalAEliminar?.sucursal?.nombre}"? Esta acción desactivará la sucursal y no se podrán crear nuevos turnos para ella.`}
      />
    </>
  );
}
