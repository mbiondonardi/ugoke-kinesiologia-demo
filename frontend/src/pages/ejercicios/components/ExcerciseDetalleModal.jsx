import { useEffect } from "react";
import ReactDOM from "react-dom";
import Button from "../../../components/Button";

// Modal de detalles del ejercicio
export default function ExerciseDetailModal({ exercise, zonas, onClose, onEdit, onDelete }) {
  // Bloquear scroll del body cuando el modal está abierto
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  const handleEdit = () => {
    onEdit?.(exercise);
    onClose();
  };

  const handleDelete = () => {
    onDelete?.(exercise);
    onClose();
  };

  return ReactDOM.createPortal(
    <>
      <div className="modal fade show d-block" tabIndex="-1" role="dialog" aria-modal="true">
        <div className="modal-dialog modal-dialog-centered modal-lg">
          <div 
            className="modal-content"
            style={{
              borderRadius: '20px',
              border: 'none',
              boxShadow: '0 25px 70px rgba(0, 179, 216, 0.25)',
              overflow: 'hidden'
            }}
          >
            {/* Header */}
            <div 
              className="modal-header"
              style={{
                background: '#00B3D8',
                color: 'white',
                border: 'none',
                padding: '2rem 2.5rem'
              }}
            >
              <div className="d-flex align-items-center gap-3">
                <div 
                  className="rounded-circle bg-white d-flex align-items-center justify-content-center"
                  style={{
                    width: '60px',
                    height: '60px',
                    color: '#00B3D8'
                  }}
                >
                  <i className="bi bi-heart-pulse-fill" style={{fontSize: '28px'}}></i>
                </div>
                <div>
                  <h5 className="modal-title mb-1" style={{fontWeight: 700, fontSize: '1.5rem'}}>
                    Detalles del Ejercicio
                  </h5>
                </div>
              </div>
              <button 
                type="button" 
                className="btn-close btn-close-white"
                onClick={onClose}
                style={{
                  fontSize: '1.2rem',
                  opacity: 0.9
                }}
              />
            </div>

            {/* Body */}
            <div className="modal-body" style={{padding: '2.5rem', background: '#f0f9fb'}}>
              <div className="row g-4">
                {/* Columna izquierda - Imagen */}
                <div className="col-md-5">
                  <div className="text-center mb-4">
                    <div style={{
                      position: 'relative',
                      display: 'inline-block',
                      borderRadius: '16px',
                      overflow: 'hidden',
                      boxShadow: '0 10px 30px rgba(0, 179, 216, 0.2)',
                      border: '3px solid rgba(0, 179, 216, 0.1)'
                    }}>
                      <img 
                        src={exercise.imagenUrl} 
                        alt={exercise.nombre}
                        className="img-fluid"
                        style={{
                          maxHeight: '320px',
                          objectFit: 'cover',
                          display: 'block'
                        }}
                      />
                      <div style={{
                        position: 'absolute',
                        bottom: 0,
                        left: 0,
                        right: 0,
                        background: 'linear-gradient(to top, rgba(0,0,0,0.5), transparent)',
                        padding: '2rem 1rem 0.5rem',
                        color: 'white'
                      }}>
                      </div>
                    </div>
                  </div>
                  
                  {/* Video si existe */}
                  {exercise.videoUrl && (
                    <div className="text-center">
                      <a 
                        href={exercise.videoUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="btn w-100"
                        style={{
                          background: 'linear-gradient(135deg, #00B3D8 0%, #00A6CA 100%)',
                          color: 'white',
                          borderRadius: '12px',
                          fontWeight: 600,
                          padding: '0.75rem 1.5rem',
                          border: 'none',
                          boxShadow: '0 4px 15px rgba(0, 179, 216, 0.3)',
                          transition: 'all 0.3s ease'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = 'translateY(-2px)';
                          e.currentTarget.style.boxShadow = '0 6px 20px rgba(0, 179, 216, 0.4)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = 'translateY(0)';
                          e.currentTarget.style.boxShadow = '0 4px 15px rgba(0, 179, 216, 0.3)';
                        }}
                      >
                        <i className="bi bi-play-circle-fill me-2" style={{fontSize: '1.1rem'}}></i>
                        Ver Video Demostrativo
                      </a>
                    </div>
                  )}
                </div>

                {/* Columna derecha - Información */}
                <div className="col-md-7">
                  <div className="mb-4">
                    <div className="d-flex align-items-center mb-4">
                      <div 
                        style={{
                          width: '4px',
                          height: '40px',
                          background: 'linear-gradient(135deg, #00B3D8, #00A6CA)',
                          borderRadius: '4px',
                          marginRight: '1rem'
                        }}
                      />
                      <h3 className="fw-bold mb-0" style={{
                        color: '#2c3e50',
                        fontSize: '1.75rem',
                        letterSpacing: '-0.5px'
                      }}>
                        {exercise.nombre}
                      </h3>
                    </div>
                    
                    <div className="row g-3">
                      <div className="col-12">
                        <div 
                          className="card border-0 h-100"
                          style={{
                            background: 'linear-gradient(135deg, rgba(0, 179, 216, 0.05) 0%, rgba(0, 179, 216, 0.1) 100%)',
                            borderRadius: '12px',
                            border: '1px solid rgba(0, 179, 216, 0.15)',
                            transition: 'all 0.3s ease'
                          }}
                        >
                          <div className="card-body" style={{padding: '1.25rem'}}>
                            <div className="d-flex align-items-center mb-2">
                              <div 
                                style={{
                                  width: '32px',
                                  height: '32px',
                                  borderRadius: '8px',
                                  background: 'linear-gradient(135deg, #00B3D8, #00A6CA)',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  marginRight: '0.75rem',
                                  boxShadow: '0 2px 8px rgba(0, 179, 216, 0.3)'
                                }}
                              >
                                <i className="bi bi-person-arms-up" style={{color: 'white', fontSize: '1rem'}}></i>
                              </div>
                              <strong style={{color: '#2c3e50', fontSize: '1rem'}}>Zona Muscular</strong>
                            </div>
                            <p className="mb-0 ms-5" style={{color: '#5a6c7d', fontSize: '0.95rem', fontWeight: 500}}>
                              {exercise.zona?.nombre || zonas?.find(z => z.value === exercise.zonaId)?.label || 'Sin zona'}
                            </p>
                          </div>
                        </div>
                      </div>

                      {exercise.descripcion && (
                        <div className="col-12">
                          <div 
                            className="card border-0 h-100"
                            style={{
                              background: 'white',
                              borderRadius: '12px',
                              border: '1px solid rgba(0, 0, 0, 0.08)',
                              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)'
                            }}
                          >
                            <div className="card-body" style={{padding: '1.25rem'}}>
                              <div className="d-flex align-items-center mb-2">
                                <div 
                                  style={{
                                    width: '32px',
                                    height: '32px',
                                    borderRadius: '8px',
                                    background: 'linear-gradient(135deg, #6c757d, #5a6268)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    marginRight: '0.75rem',
                                    boxShadow: '0 2px 8px rgba(108, 117, 125, 0.3)'
                                  }}
                                >
                                  <i className="bi bi-journal-text" style={{color: 'white', fontSize: '1rem'}}></i>
                                </div>
                                <strong style={{color: '#2c3e50', fontSize: '1rem'}}>Descripción</strong>
                              </div>
                              <p className="mb-0 ms-5" style={{color: '#5a6c7d', fontSize: '0.95rem', lineHeight: '1.6'}}>
                                {exercise.descripcion}
                              </p>
                            </div>
                          </div>
                        </div>
                      )}

                      {exercise.observaciones && (
                        <div className="col-12">
                          <div 
                            className="card border-0 h-100"
                            style={{
                              background: 'white',
                              borderRadius: '12px',
                              border: '1px solid rgba(0, 0, 0, 0.08)',
                              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)'
                            }}
                          >
                            <div className="card-body" style={{padding: '1.25rem'}}>
                              <div className="d-flex align-items-center mb-2">
                                <div 
                                  style={{
                                    width: '32px',
                                    height: '32px',
                                    borderRadius: '8px',
                                    background: 'linear-gradient(135deg, #ffc107, #ff9800)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    marginRight: '0.75rem',
                                    boxShadow: '0 2px 8px rgba(255, 193, 7, 0.3)'
                                  }}
                                >
                                  <i className="bi bi-lightbulb-fill" style={{color: 'white', fontSize: '1rem'}}></i>
                                </div>
                                <strong style={{color: '#2c3e50', fontSize: '1rem'}}>Observaciones</strong>
                              </div>
                              <p className="mb-0 ms-5" style={{color: '#5a6c7d', fontSize: '0.95rem', lineHeight: '1.6'}}>
                                {exercise.observaciones}
                              </p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer con acciones */}
            <div 
              className="modal-footer"
              style={{
                backgroundColor: '#f8f9fa',
                border: 'none',
                padding: '1.75rem 2.5rem',
                borderTop: '1px solid rgba(0, 0, 0, 0.06)'
              }}
            >
              <div className="w-100 d-flex justify-content-between align-items-center">
                <Button 
                  variant="secondary"
                  onClick={onClose}
                >
                  <i className="bi bi-x-circle me-2"></i>
                  Cerrar
                </Button>
                <div className="d-flex gap-2">
                  <Button 
                    variant="primary"
                    onClick={handleEdit}
                  >
                    <i className="bi bi-pencil-square me-2"></i>
                    Modificar
                  </Button>
                  <Button 
                    variant="danger"
                    onClick={handleDelete}
                  >
                    <i className="bi bi-trash3-fill me-2"></i>
                    Eliminar
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="modal-backdrop fade show" onClick={onClose} />
    </>,
    document.body
  );
}
