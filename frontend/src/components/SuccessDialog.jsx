import React, { useEffect } from 'react';
import ReactDOM from 'react-dom';
import './SuccessDialog.css';

const SuccessDialog = ({
  show,
  title = 'Operación exitosa',
  message = 'La operación se completó correctamente',
  buttonText = 'Aceptar',
  onClose,
  logo = '/UgokeSinFondo.png' // Logo por defecto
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

  return ReactDOM.createPortal(
    <>
      <div className="success-dialog-overlay" onClick={onClose}>
        <div 
          className="success-dialog-card" 
          onClick={(e) => e.stopPropagation()}
          role="dialog"
          aria-modal="true"
        >
          {/* Logo centrado */}
          <div className="success-dialog-logo">
            <img src={logo} alt="Ugoke Logo" />
          </div>

          {/* Icono de éxito y mensaje */}
          <div className="success-dialog-content">
            <div className="success-dialog-icon">
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path 
                  d="M9 12L11 14L15 10M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" 
                  stroke="currentColor" 
                  strokeWidth="2" 
                  strokeLinecap="round" 
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <h2 className="success-dialog-title">{title}</h2>
            {message && <p className="success-dialog-message">{message}</p>}
          </div>

          {/* Botón de acción */}
          <div className="success-dialog-buttons">
            <button 
              type="button" 
              className="success-dialog-btn success-dialog-btn-close"
              onClick={onClose}
            >
              {buttonText}
            </button>
          </div>
        </div>
      </div>
    </>,
    document.body
  );
};

export default SuccessDialog;
