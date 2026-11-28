import React, { useEffect } from 'react';
import ReactDOM from 'react-dom';
import './UserStatusDialog.css';
import logoUgoke from '../assets/images/ugokeSinFondo.png';

const UserStatusDialog = ({
  show,
  estado, // 'SUSPENDIDO' o 'INACTIVO'
  onClose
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

  if (!show || !estado) return null;

  const isSuspendido = estado === 'SUSPENDIDO';
  const isInactivo = estado === 'INACTIVO';

  // Solo mostrar para estados suspendido e inactivo
  if (!isSuspendido && !isInactivo) return null;

  return ReactDOM.createPortal(
    <>
      <div 
        className={`user-status-overlay ${isSuspendido ? 'overlay-suspendido' : 'overlay-inactivo'}`}
        onClick={onClose}
      >
        <div 
          className="user-status-card" 
          onClick={(e) => e.stopPropagation()}
          role="alert"
          aria-modal="true"
        >
          {/* Logo centrado */}
          <div className="user-status-logo">
            <img src={logoUgoke} alt="Ugoke Logo" />
          </div>

          {/* Icono y mensaje */}
          <div className="user-status-content">
            <div className={`user-status-icon ${isSuspendido ? 'icon-suspendido' : 'icon-inactivo'}`}>
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path 
                  d="M12 9V13M12 17H12.01M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" 
                  stroke="currentColor" 
                  strokeWidth="2" 
                  strokeLinecap="round" 
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            
            <h2 className="user-status-title">
              {isSuspendido ? 'Cuenta Suspendida' : 'Cuenta Inactiva'}
            </h2>
            
            <p className="user-status-message">
              {isSuspendido 
                ? 'Su cuenta se encuentra en estado suspendido. Para poder acceder a la plataforma, debe comunicarse con el profesional que lo atendió.'
                : 'Su cuenta se encuentra en estado inactivo. Para poder acceder a la plataforma, debe comunicarse con el profesional que lo atendió.'
              }
            </p>
          </div>

          {/* Botón de acción */}
          <div className="user-status-buttons">
            <button 
              type="button" 
              className={`user-status-btn ${isSuspendido ? 'btn-suspendido' : 'btn-inactivo'}`}
              onClick={onClose}
            >
              Entendido
            </button>
          </div>
        </div>
      </div>
    </>,
    document.body
  );
};

export default UserStatusDialog;
