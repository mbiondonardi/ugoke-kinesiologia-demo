import React, { useEffect } from 'react';
import ReactDOM from 'react-dom';
import './ConfirmRegistroDialog.css';

const ConfirmRegistroDialog = ({
  show,
  message = '¿Confirmar registro del paciente?',
  confirmText = 'Confirmar',
  cancelText = 'Cancelar',
  onConfirm,
  onCancel,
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
      <div className="confirm-registro-overlay" onClick={onCancel}>
        <div 
          className="confirm-registro-card" 
          onClick={(e) => e.stopPropagation()}
          role="dialog"
          aria-modal="true"
        >
          {/* Logo centrado */}
          <div className="confirm-registro-logo">
            <img src={logo} alt="Ugoke Logo" />
          </div>

          {/* Icono de confirmación y mensaje */}
          <div className="confirm-registro-content">
            <div className="confirm-registro-icon">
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
            <h2 className="confirm-registro-message">{message}</h2>
          </div>

          {/* Botones de acción */}
          <div className="confirm-registro-buttons">
            <button 
              type="button" 
              className="confirm-registro-btn confirm-registro-btn-cancel"
              onClick={onCancel}
            >
              {cancelText}
            </button>
            <button 
              type="button" 
              className="confirm-registro-btn confirm-registro-btn-confirm"
              onClick={onConfirm}
            >
              {confirmText}
            </button>
          </div>
        </div>
      </div>
    </>,
    document.body
  );
};

export default ConfirmRegistroDialog;
