import React, { useEffect } from 'react';
import ReactDOM from 'react-dom';
import './ConfirmDeleteDialog.css';

const ConfirmDeleteDialog = ({
  show,
  message = '¿Confirmar eliminación?',
  confirmText = 'Eliminar',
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
      <div className="confirm-delete-overlay" onClick={onCancel}>
        <div 
          className="confirm-delete-card" 
          onClick={(e) => e.stopPropagation()}
          role="dialog"
          aria-modal="true"
        >
          {/* Logo centrado */}
          <div className="confirm-delete-logo">
            <img src={logo} alt="Ugoke Logo" />
          </div>

          {/* Icono de tacho de basura y mensaje */}
          <div className="confirm-delete-content">
            <div className="confirm-delete-icon">
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path 
                  d="M3 6H5H21" 
                  stroke="currentColor" 
                  strokeWidth="2" 
                  strokeLinecap="round" 
                  strokeLinejoin="round"
                />
                <path 
                  d="M19 6V20C19 20.5304 18.7893 21.0391 18.4142 21.4142C18.0391 21.7893 17.5304 22 17 22H7C6.46957 22 5.96086 21.7893 5.58579 21.4142C5.21071 21.0391 5 20.5304 5 20V6M8 6V4C8 3.46957 8.21071 2.96086 8.58579 2.58579C8.96086 2.21071 9.46957 2 10 2H14C14.5304 2 15.0391 2.21071 15.4142 2.58579C15.7893 2.96086 16 3.46957 16 4V6" 
                  stroke="currentColor" 
                  strokeWidth="2" 
                  strokeLinecap="round" 
                  strokeLinejoin="round"
                />
                <path 
                  d="M10 11V17" 
                  stroke="currentColor" 
                  strokeWidth="2" 
                  strokeLinecap="round" 
                  strokeLinejoin="round"
                />
                <path 
                  d="M14 11V17" 
                  stroke="currentColor" 
                  strokeWidth="2" 
                  strokeLinecap="round" 
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <h2 className="confirm-delete-message">{message}</h2>
          </div>

          {/* Botones de acción */}
          <div className="confirm-delete-buttons">
            <button 
              type="button" 
              className="confirm-delete-btn confirm-delete-btn-cancel"
              onClick={onCancel}
            >
              {cancelText}
            </button>
            <button 
              type="button" 
              className="confirm-delete-btn confirm-delete-btn-confirm"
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

export default ConfirmDeleteDialog;
