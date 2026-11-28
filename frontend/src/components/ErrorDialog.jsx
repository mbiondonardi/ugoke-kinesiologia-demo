import React, { useEffect } from 'react';
import ReactDOM from 'react-dom';
import './ErrorDialog.css';

const ErrorDialog = ({
  show,
  title = 'Error al guardar',
  message = 'Ha ocurrido un error',
  buttonText = 'Ver detalles',
  onClose,
  onViewDetails,
  logo = '/UgokeSinFondo.png', // Logo por defecto
  showDetailsButton = true
}) => {
  // Bloquear scroll cuando el diálogo está visible
  useEffect(() => {
    if (show) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [show]);

  if (!show) return null;

  const handleViewDetails = () => {
    if (onViewDetails) {
      onViewDetails();
    } else {
      onClose();
    }
  };

  return ReactDOM.createPortal(
    <>
      <div className="error-dialog-overlay" onClick={onClose}>
        <div 
          className="error-dialog-card" 
          onClick={(e) => e.stopPropagation()}
          role="alert"
          aria-modal="true"
        >
          {/* Logo centrado en gris */}
          <div className="error-dialog-logo">
            <img src={logo} alt="Ugoke Logo" />
          </div>

          {/* Icono de error y mensaje */}
          <div className="error-dialog-content">
            <div className="error-dialog-icon">
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path 
                  d="M6 18L18 6M6 6L18 18" 
                  stroke="currentColor" 
                  strokeWidth="2" 
                  strokeLinecap="round" 
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <h2 className="error-dialog-title">{title}</h2>
            {message && <p className="error-dialog-message">{message}</p>}
          </div>

          {/* Botón de acción */}
          <div className="error-dialog-buttons">
            {showDetailsButton && (
              <button 
                type="button" 
                className="error-dialog-btn error-dialog-btn-details"
                onClick={handleViewDetails}
              >
                {buttonText}
              </button>
            )}
            {!showDetailsButton && (
              <button 
                type="button" 
                className="error-dialog-btn error-dialog-btn-close"
                onClick={onClose}
              >
                Cerrar
              </button>
            )}
          </div>
        </div>
      </div>
    </>,
    document.body
  );
};

export default ErrorDialog;
