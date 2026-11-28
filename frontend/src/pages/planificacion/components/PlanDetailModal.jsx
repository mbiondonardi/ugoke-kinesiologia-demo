import ReactDOM from 'react-dom';
import Button from '../../../components/Button';
import FavoriteButton from '../../../components/FavoriteButton';
import './PlanDetailModal.css';

export default function PlanDetailModal({ plan, show, onClose, onToggleFavorito }) {
  if (!show || !plan) return null;

  // Agrupar ejercicios por día
  const ejerciciosPorDia = {};
  const dias = plan.dias || 1;
  
  for (let d = 1; d <= dias; d++) {
    ejerciciosPorDia[d] = (plan.ejercicios || []).filter(e => (e.dia || 1) === d);
  }

  const modalClass = `modal fade ${show ? "show d-block" : ""}`;
  const backdrop = show ? <div className="modal-backdrop fade show" /> : null;

  return ReactDOM.createPortal(
    <>
      <div className={modalClass} tabIndex="-1" role="dialog" aria-hidden={!show}>
        <div className="modal-dialog modal-xl modal-dialog-scrollable" role="document">
          <div className="modal-content">
            <div className="modal-header bg-gradient-primary text-white">
              <div className="d-flex align-items-center gap-2 flex-grow-1">
                <h5 className="modal-title mb-0">
                  <i className="bi bi-clipboard2-check me-2"></i>
                  {plan.nombre}
                </h5>
                
                {/* Botón para alternar favorito */}
                {onToggleFavorito && (
                  <FavoriteButton
                    isFavorite={plan.favorito}
                    onChange={() => onToggleFavorito(plan.id, plan.favorito)}
                    size="small"
                    showLabel={true}
                  />
                )}
              </div>
              
              <div className="ms-auto">
                <small className="opacity-75 d-block text-end">
                  <i className="bi bi-calendar3 me-1"></i>
                  Creado: {plan.fechaCreacion ? new Date(plan.fechaCreacion).toLocaleDateString('es-ES', { 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  }) : "-"}
                </small>
              </div>
              
              <button 
                type="button" 
                className="btn-close btn-close-white ms-3" 
                onClick={onClose} 
                aria-label="Close"
              />
            </div>

            <div className="modal-body">
              {/* Descripción del plan */}
              {plan.descripcion && (
                <div className="alert alert-info mb-4">
                  <h6 className="alert-heading mb-2">
                    <i className="bi bi-info-circle me-2"></i>
                    Descripción
                  </h6>
                  <p className="mb-0">{plan.descripcion}</p>
                </div>
              )}

              {/* Información general */}
              <div className="row g-3 mb-4">
                <div className="col-md-6">
                  <div className="card border-primary h-100">
                    <div className="card-body text-center">
                      <i className="bi bi-calendar-week text-primary fs-2 mb-2"></i>
                      <h6 className="card-title mb-1">Duración</h6>
                      <p className="card-text fs-4 mb-0 text-primary fw-bold">
                        {dias} {dias === 1 ? 'día' : 'días'}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="card border-success h-100">
                    <div className="card-body text-center">
                      <i className="bi bi-list-check text-success fs-2 mb-2"></i>
                      <h6 className="card-title mb-1">Total Ejercicios</h6>
                      <p className="card-text fs-4 mb-0 text-success fw-bold">
                        {plan.ejercicios?.length || 0}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Ejercicios por día */}
              <div className="mb-3">
                <h6 className="mb-3">
                  <i className="bi bi-journal-text me-2 text-primary"></i>
                  Rutina de Ejercicios
                </h6>

                {plan.ejercicios && plan.ejercicios.length > 0 ? (
                  <div className="accordion" id="accordionEjercicios">
                    {Array.from({ length: dias }, (_, index) => index + 1).map((dia) => (
                      <div key={dia} className="accordion-item mb-3 border rounded shadow-sm">
                        <h2 className="accordion-header">
                          <button
                            className={`accordion-button ${dia !== 1 ? 'collapsed' : ''}`}
                            type="button"
                            data-bs-toggle="collapse"
                            data-bs-target={`#collapse-dia-${dia}`}
                            aria-expanded={dia === 1}
                            aria-controls={`collapse-dia-${dia}`}
                          >
                            <div className="d-flex align-items-center w-100">
                              <i className="bi bi-calendar-day me-2"></i>
                              <span className="fw-bold">Día {dia}</span>
                              <span className="badge bg-primary ms-auto me-2">
                                {ejerciciosPorDia[dia]?.length || 0} ejercicio{ejerciciosPorDia[dia]?.length !== 1 ? 's' : ''}
                              </span>
                            </div>
                          </button>
                        </h2>
                        <div
                          id={`collapse-dia-${dia}`}
                          className={`accordion-collapse collapse ${dia === 1 ? 'show' : ''}`}
                          data-bs-parent="#accordionEjercicios"
                        >
                          <div className="accordion-body p-3">
                            {ejerciciosPorDia[dia]?.length > 0 ? (
                              <div className="d-flex flex-column gap-3">
                                {ejerciciosPorDia[dia].map((ej, index) => (
                                  <div key={`${ej.id}-${index}`} className="card border-0 shadow-sm">
                                    <div className="card-body">
                                      <div className="d-flex gap-3">
                                        {/* Número de orden */}
                                        <div className="d-flex align-items-start justify-content-center pt-2" style={{ minWidth: '40px' }}>
                                          <div className="badge bg-primary rounded-circle" style={{ width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', fontWeight: 'bold' }}>
                                            {index + 1}
                                          </div>
                                        </div>

                                        {/* Imagen del ejercicio */}
                                        <div className="flex-shrink-0">
                                          <img 
                                            src={ej.imagenUrl || ej.imagen || '/UgokeSinFondo.png'} 
                                            alt={ej.nombre}
                                            className="rounded border"
                                            style={{ width: '100px', height: '100px', objectFit: 'cover' }}
                                            onError={(e) => {
                                              e.target.onerror = null;
                                              e.target.src = '/UgokeSinFondo.png';
                                            }}
                                          />
                                        </div>

                                        {/* Información del ejercicio */}
                                        <div className="flex-grow-1">
                                          <h5 className="mb-2 fw-bold text-primary">{ej.nombre}</h5>
                                          {ej.descripcion && (
                                            <p className="text-muted mb-3">{ej.descripcion}</p>
                                          )}
                                          
                                          {/* Etiquetas de zona y tipo */}
                                          <div className="mb-3">
                                            {ej.zona?.nombre && (
                                              <span className="badge bg-info-subtle text-info me-2">
                                                <i className="bi bi-geo-alt-fill me-1"></i>
                                                {ej.zona.nombre}
                                              </span>
                                            )}
                                            {ej.tipo?.nombre && (
                                              <span className="badge bg-warning-subtle text-warning">
                                                <i className="bi bi-tag-fill me-1"></i>
                                                {ej.tipo.nombre}
                                              </span>
                                            )}
                                          </div>

                                          {/* Observaciones */}
                                          {ej.observaciones && (
                                            <div className="alert alert-light border mb-0 py-2">
                                              <small>
                                                <i className="bi bi-chat-left-text me-2"></i>
                                                <strong>Observaciones:</strong> {ej.observaciones}
                                              </small>
                                            </div>
                                          )}
                                        </div>

                                        {/* Parámetros del ejercicio - En fila horizontal a la derecha */}
                                        <div className="d-flex gap-2 align-items-center" style={{ minWidth: '480px' }}>
                                          {ej.series > 0 && (
                                            <div className="card bg-primary bg-opacity-10 border-0 flex-fill">
                                              <div className="card-body p-2 text-center">
                                                <i className="bi bi-layers text-primary mb-1"></i>
                                                <div className="fw-bold text-primary fs-6">{ej.series}</div>
                                                <small className="text-muted d-block" style={{ fontSize: '0.7rem' }}>Series</small>
                                              </div>
                                            </div>
                                          )}
                                          {ej.repeticiones > 0 && (
                                            <div className="card bg-success bg-opacity-10 border-0 flex-fill">
                                              <div className="card-body p-2 text-center">
                                                <i className="bi bi-arrow-repeat text-success mb-1"></i>
                                                <div className="fw-bold text-success fs-6">{ej.repeticiones}</div>
                                                <small className="text-muted d-block" style={{ fontSize: '0.7rem' }}>Repeticiones</small>
                                              </div>
                                            </div>
                                          )}
                                          {ej.tiempoRepeticiones > 0 && (
                                            <div className="card bg-warning bg-opacity-10 border-0 flex-fill">
                                              <div className="card-body p-2 text-center">
                                                <i className="bi bi-clock text-warning mb-1"></i>
                                                <div className="fw-bold text-warning fs-6">{ej.tiempoRepeticiones} seg</div>
                                                <small className="text-muted d-block" style={{ fontSize: '0.7rem' }}>Tiempo/Rep</small>
                                              </div>
                                            </div>
                                          )}
                                          {ej.porcentajePeso > 0 && (
                                            <div className="card bg-danger bg-opacity-10 border-0 flex-fill">
                                              <div className="card-body p-2 text-center">
                                                <i className="bi bi-speedometer2 text-danger mb-1"></i>
                                                <div className="fw-bold text-danger fs-6">{ej.porcentajePeso}%</div>
                                                <small className="text-muted d-block" style={{ fontSize: '0.7rem' }}>% Peso</small>
                                              </div>
                                            </div>
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <div className="text-center text-muted py-4">
                                <i className="bi bi-inbox fs-1 d-block mb-2"></i>
                                <p className="mb-0">No hay ejercicios asignados para este día</p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="alert alert-warning text-center">
                    <i className="bi bi-exclamation-triangle me-2"></i>
                    Este plan no tiene ejercicios asignados
                  </div>
                )}
              </div>
            </div>

            <div className="modal-footer bg-light">
              <Button variant="secondary" onClick={onClose}>
                <i className="bi bi-x-circle me-1"></i>
                Cerrar
              </Button>
            </div>
          </div>
        </div>
      </div>
      {backdrop}
    </>,
    document.body
  );
}
