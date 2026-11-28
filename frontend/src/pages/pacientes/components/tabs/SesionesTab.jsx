import React, { useEffect, useState } from 'react';
import Button from '../../../../components/Button';
import { getSesionesByPaciente } from '../../../../services/sesionesService';

const SesionesTab = ({ paciente, onRegisterSession }) => {
  const [sesiones, setSesiones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const cargarSesiones = async () => {
      if (!paciente?.id && !paciente?.pacienteId) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError('');
        const pacienteId = paciente.id || paciente.pacienteId;
        const data = await getSesionesByPaciente(pacienteId);
        setSesiones(data || []);
      } catch (err) {
        console.error('Error al cargar sesiones:', err);
        setError('Error al cargar las sesiones');
      } finally {
        setLoading(false);
      }
    };

    cargarSesiones();
  }, [paciente?.id, paciente?.pacienteId]);

  const formatearFecha = (fecha) => {
    if (!fecha) return '-';
    const date = new Date(fecha);
    return date.toLocaleDateString('es-AR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const parseJSON = (jsonString) => {
    try {
      return JSON.parse(jsonString);
    } catch {
      return null;
    }
  };

  const renderCheckboxList = (data) => {
    if (!data) return '-';
    const parsed = typeof data === 'string' ? parseJSON(data) : data;
    if (!parsed || typeof parsed !== 'object') return '-';
    
    const activeItems = Object.entries(parsed)
      .filter(([, value]) => value === true)
      .map(([key]) => key);
    
    return activeItems.length > 0 ? activeItems.join(', ') : '-';
  };

  if (loading) {
    return (
      <div className="text-center py-4">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Cargando...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-danger" role="alert">
        {error}
      </div>
    );
  }

  if (sesiones.length === 0) {
    return (
      <div>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h4 className="mb-0">
            <i className="bi bi-clipboard-check me-2"></i>
            Historial de Sesiones
          </h4>
          {onRegisterSession && (
            <Button variant="success" onClick={onRegisterSession}>
              <i className="bi bi-plus-circle me-1"></i>
              Registrar sesión
            </Button>
          )}
        </div>
        <div className="alert alert-info" role="alert">
          <i className="bi bi-info-circle me-2"></i>
          No hay sesiones registradas para este paciente.
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4 className="mb-0">
          <i className="bi bi-clipboard-check me-2"></i>
          Historial de Sesiones
        </h4>
        {onRegisterSession && (
          <Button variant="success" onClick={onRegisterSession}>
            <i className="bi bi-plus-circle me-1"></i>
            Registrar sesión
          </Button>
        )}
      </div>
      
      <div className="accordion" id="accordionSesiones">
        {sesiones.map((sesion, index) => (
          <div className="accordion-item" key={sesion.id}>
            <h2 className="accordion-header" id={`heading${sesion.id}`}>
              <button
                className="accordion-button collapsed"
                type="button"
                data-bs-toggle="collapse"
                data-bs-target={`#collapse${sesion.id}`}
                aria-expanded="false"
                aria-controls={`collapse${sesion.id}`}
              >
                <div className="d-flex justify-content-between w-100 pe-3">
                  <span>
                    <i className="bi bi-calendar-event me-2"></i>
                    Sesión #{sesiones.length - index}
                  </span>
                  <span className="text-muted">
                    {formatearFecha(sesion.fechaConsulta)}
                  </span>
                </div>
              </button>
            </h2>
            <div
              id={`collapse${sesion.id}`}
              className="accordion-collapse collapse"
              aria-labelledby={`heading${sesion.id}`}
              data-bs-parent="#accordionSesiones"
            >
              <div className="accordion-body">
                <div className="row">
                  {/* Motivo de consulta */}
                  {sesion.motivoConsulta && (
                    <div className="col-12 mb-3">
                      <h6 className="text-primary">
                        <i className="bi bi-chat-left-text me-2"></i>
                        Motivo de Consulta
                      </h6>
                      <p className="mb-0">{sesion.motivoConsulta}</p>
                    </div>
                  )}

                  {/* Evaluación Postural */}
                  <div className="col-md-6 mb-3">
                    <h6 className="text-primary">
                      <i className="bi bi-person-standing me-2"></i>
                      Evaluación Postural
                    </h6>
                    <p className="mb-1">
                      <strong>Opciones:</strong> {renderCheckboxList(sesion.evaluacionPostural)}
                    </p>
                    {sesion.evaluacionPosturalObs && (
                      <p className="mb-0 text-muted">
                        <strong>Observaciones:</strong> {sesion.evaluacionPosturalObs}
                      </p>
                    )}
                  </div>

                  {/* Evaluación Funcional del Dolor */}
                  <div className="col-md-6 mb-3">
                    <h6 className="text-primary">
                      <i className="bi bi-heart-pulse me-2"></i>
                      Evaluación Funcional del Dolor
                    </h6>
                    <p className="mb-1">
                      <strong>Opciones:</strong> {renderCheckboxList(sesion.evaluacionFuncionalDolor)}
                    </p>
                    {sesion.evaluacionFuncionalDolorObs && (
                      <p className="mb-0 text-muted">
                        <strong>Observaciones:</strong> {sesion.evaluacionFuncionalDolorObs}
                      </p>
                    )}
                  </div>

                  {/* Test de Movilidad */}
                  <div className="col-md-6 mb-3">
                    <h6 className="text-primary">
                      <i className="bi bi-arrows-move me-2"></i>
                      Test de Movilidad
                    </h6>
                    <p className="mb-1">
                      <strong>Opciones:</strong> {renderCheckboxList(sesion.testMovilidad)}
                    </p>
                    {sesion.testMovilidadObs && (
                      <p className="mb-0 text-muted">
                        <strong>Observaciones:</strong> {sesion.testMovilidadObs}
                      </p>
                    )}
                  </div>

                  {/* Trabajo de Fuerza */}
                  <div className="col-md-6 mb-3">
                    <h6 className="text-primary">
                      <i className="bi bi-lightning me-2"></i>
                      Trabajo de Fuerza
                    </h6>
                    <p className="mb-1">
                      <strong>Intensidad:</strong> {renderCheckboxList(sesion.trabajoFuerza)}
                    </p>
                    {sesion.trabajoFuerzaObs && (
                      <p className="mb-0 text-muted">
                        <strong>Observaciones:</strong> {sesion.trabajoFuerzaObs}
                      </p>
                    )}
                  </div>

                  {/* Tratamientos Realizados */}
                  {sesion.tratamientosRealizados && (
                    <div className="col-md-6 mb-3">
                      <h6 className="text-primary">
                        <i className="bi bi-bandaid me-2"></i>
                        Tratamientos Realizados
                      </h6>
                      <p className="mb-0">{sesion.tratamientosRealizados}</p>
                    </div>
                  )}

                  {/* Terapia Manual */}
                  {sesion.terapiaManual && (
                    <div className="col-md-6 mb-3">
                      <h6 className="text-primary">
                        <i className="bi bi-hand-index me-2"></i>
                        Terapia Manual
                      </h6>
                      <p className="mb-0">{sesion.terapiaManual}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SesionesTab;
