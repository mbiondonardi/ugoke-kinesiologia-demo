import React, { useEffect, useState } from 'react';
import ReactDOM from 'react-dom';
import modalService from '../services/modalDialog.service';
import './ModalDialog.css';

const ModalDialog = () => {
  const [modalData, setModalData] = useState({
    show: false,
    mensaje: '',
    titulo: '',
    boton1: '',
    boton2: '',
    accionBoton1: null,
    accionBoton2: null,
    tipo: 'info', // 'info', 'warning', 'error'
    isLoading: false
  });

  useEffect(() => {
    // Suscribirse al servicio de modales
    const showModal = (mensaje, titulo, boton1, boton2, accionBoton1, accionBoton2, tipo) => {
      // Caso especial para bloquear pantalla
      if (mensaje === 'BloquearPantalla') {
        setModalData({
          show: true,
          mensaje: titulo,
          titulo: '',
          boton1: '',
          boton2: '',
          accionBoton1: null,
          accionBoton2: null,
          tipo: 'info',
          isLoading: true
        });
        return;
      }

      // Caso especial para desbloquear pantalla
      if (!mensaje && !titulo && !boton1 && !boton2) {
        setModalData(prev => ({ ...prev, show: false, isLoading: false }));
        return;
      }

      // Modal normal
      setModalData({
        show: true,
        mensaje,
        titulo,
        boton1: boton1 || 'Aceptar',
        boton2: boton2 || '',
        accionBoton1,
        accionBoton2,
        tipo: tipo || 'info',
        isLoading: false
      });
    };

    modalService.subscribeShow(showModal);
  }, []);

  // Bloquear scroll cuando el modal está visible
  useEffect(() => {
    if (modalData.show) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [modalData.show]);

  if (!modalData.show) return null;

  const handleBoton1 = () => {
    if (modalData.accionBoton1) {
      modalData.accionBoton1();
    }
    setModalData(prev => ({ ...prev, show: false }));
  };

  const handleBoton2 = () => {
    if (modalData.accionBoton2) {
      modalData.accionBoton2();
    }
    setModalData(prev => ({ ...prev, show: false }));
  };

  const handleClose = () => {
    if (!modalData.isLoading && !modalData.boton2) {
      setModalData(prev => ({ ...prev, show: false }));
    }
  };

  // Obtener el color del borde según el tipo
  const getBorderColor = () => {
    switch (modalData.tipo) {
      case 'info':
        return '#00B3D8'; // Color Ugoke
      case 'warning':
        return '#00B3D8'; // Color Ugoke
      case 'error':
        return '#FA8072';
      default:
        return '#00B3D8';
    }
  };

  // Obtener el gradiente del header según el tipo
  const getHeaderGradient = () => {
    switch (modalData.tipo) {
      case 'info':
        return 'linear-gradient(135deg, #00B3D8 0%, #00A6CA 100%)';
      case 'warning':
        return 'linear-gradient(135deg, #00B3D8 0%, #00A6CA 100%)';
      case 'error':
        return 'linear-gradient(135deg, #FA8072 0%, #E87461 100%)';
      default:
        return 'linear-gradient(135deg, #00B3D8 0%, #00A6CA 100%)';
    }
  };

  // Obtener el icono según el tipo
  const getIcon = () => {
    if (modalData.isLoading) {
      return (
        <div className="modal-dialog-spinner">
          <div className="spinner"></div>
        </div>
      );
    }

    switch (modalData.tipo) {
      case 'info':
        return (
          <svg className="modal-dialog-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path 
              d="M9 12L11 14L15 10M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" 
              stroke="currentColor" 
              strokeWidth="2" 
              strokeLinecap="round" 
              strokeLinejoin="round"
            />
          </svg>
        );
      case 'warning':
        return (
          <svg className="modal-dialog-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path 
              d="M12 9V13M12 17H12.01M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" 
              stroke="currentColor" 
              strokeWidth="2" 
              strokeLinecap="round" 
              strokeLinejoin="round"
            />
          </svg>
        );
      case 'error':
        return (
          <svg className="modal-dialog-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path 
              d="M6 18L18 6M6 6L18 18" 
              stroke="currentColor" 
              strokeWidth="2" 
              strokeLinecap="round" 
              strokeLinejoin="round"
            />
          </svg>
        );
      default:
        return null;
    }
  };

  return ReactDOM.createPortal(
    <div className="modal-dialog-overlay" onClick={handleClose}>
      <div 
        className="modal-dialog-card"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        style={{ borderColor: getBorderColor() }}
      >
        {/* Header con logo */}
        {!modalData.isLoading && (
          <div 
            className="modal-dialog-logo"
            style={{ background: getHeaderGradient() }}
          >
            <img src="/UgokeSinFondo.png" alt="Ugoke Logo" />
          </div>
        )}

        {/* Contenido */}
        <div className="modal-dialog-content">
          {getIcon()}
          
          {modalData.titulo && !modalData.isLoading && (
            <h2 className="modal-dialog-title">{modalData.titulo}</h2>
          )}
          
          <p className="modal-dialog-message">{modalData.mensaje}</p>
        </div>

        {/* Botones */}
        {!modalData.isLoading && (
          <div className="modal-dialog-buttons">
            {modalData.boton2 && (
              <button
                className="modal-dialog-btn modal-dialog-btn-cancel"
                onClick={handleBoton2}
              >
                {modalData.boton2}
              </button>
            )}
            {modalData.boton1 && (
              <button
                className="modal-dialog-btn modal-dialog-btn-confirm"
                onClick={handleBoton1}
              >
                {modalData.boton1}
              </button>
            )}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};

export default ModalDialog;
