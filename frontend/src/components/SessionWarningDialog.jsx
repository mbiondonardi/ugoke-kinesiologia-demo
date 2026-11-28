import React from 'react';
import './SessionWarningDialog.css';

export default function SessionWarningDialog({ isOpen, minutesRemaining, onContinue }) {
  if (!isOpen) return null;

  return (
    <div className="session-warning-overlay">
      <div className="session-warning-dialog">
        <div className="session-warning-icon">
          <svg 
            width="64" 
            height="64" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="M12 6v6l4 2" />
          </svg>
        </div>
        
        <h2 className="session-warning-title">Sesión por expirar</h2>
        
        <p className="session-warning-message">
          Tu sesión expirará en aproximadamente <strong>{minutesRemaining} minuto{minutesRemaining !== 1 ? 's' : ''}</strong> por inactividad.
        </p>
        
        <p className="session-warning-submessage">
          ¿Deseas continuar con tu sesión?
        </p>
        
        <div className="session-warning-actions">
          <button 
            className="session-warning-button primary"
            onClick={onContinue}
          >
            Sí, continuar sesión
          </button>
        </div>
      </div>
    </div>
  );
}
