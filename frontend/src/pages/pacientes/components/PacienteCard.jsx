import React from 'react';
import PacienteTabs from './PacienteTabs';
import './PacienteCard.css';
import { updatePacienteEstado } from '../../../services/pacientesService';
import { ESTADOS_OPCIONES } from '../constants/estadosPaciente';

const PacienteCard = ({ paciente, onEdit, onBack, onDelete, onRegisterSession, activeTab, setActiveTab, sesionesKey, onEstadoChanged }) => {
  const [showEstadoDropdown, setShowEstadoDropdown] = React.useState(false);
  const dropdownRef = React.useRef(null);
  const buttonRef = React.useRef(null);

  const telefono = paciente.telefono || paciente?.usuario?.telefono || paciente.contacto || '-';
  const sexo = paciente.sexo === 'M' ? 'Masculino' : paciente.sexo === 'F' ? 'Femenino' : '-';
  const peso = paciente.peso ? `${paciente.peso} kg` : '-';
  const altura = paciente.altura ? `${paciente.altura} cm` : '-';
  const fechaNacimiento = paciente.fechaNacimiento
    ? (() => {
        const [anio, mes, dia] = String(paciente.fechaNacimiento).slice(0, 10).split('-');
        const fecha = new Date(`${anio}-${mes}-${dia}T00:00:00`);
        const esFechaValida = fecha.getFullYear() === Number(anio)
          && fecha.getMonth() + 1 === Number(mes)
          && fecha.getDate() === Number(dia);
        return esFechaValida ? `${dia}/${mes}/${anio}` : '-';
      })()
    : '-';
  
  // Manejar estado que puede ser objeto o string
  let estadoLower = '';
  const estado = paciente.estado || paciente.estadoPaciente;
  if (typeof estado === 'string') {
    estadoLower = estado.toLowerCase();
  } else if (estado && typeof estado === 'object' && estado.nombre) {
    estadoLower = estado.nombre.toLowerCase();
  }
  
  const extraClass = estadoLower === 'suspendido' ? ' is-suspendido' : (estadoLower === 'inactivo' ? ' is-inactivo' : '');

  // Obtener el nombre del estado con formato
  const estadoDisplay = estadoLower === 'activo' ? 'Activo' : 
                        estadoLower === 'inactivo' ? 'Inactivo' : 
                        estadoLower === 'suspendido' ? 'Suspendido' : 'Desconocido';

  // Cerrar dropdown al hacer clic fuera
  React.useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target) &&
          buttonRef.current && !buttonRef.current.contains(event.target)) {
        setShowEstadoDropdown(false);
      }
    };
    if (showEstadoDropdown) {
      // Usar un ligero delay para evitar que el click de apertura cierre inmediatamente
      const timeoutId = setTimeout(() => {
        document.addEventListener('mousedown', handleClickOutside);
      }, 100);
      
      return () => {
        clearTimeout(timeoutId);
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }
  }, [showEstadoDropdown]);

  // Manejar cambio de estado
  const handleEstadoChange = async (nuevoEstado) => {
    setShowEstadoDropdown(false);
    try {
      await updatePacienteEstado(paciente.id, nuevoEstado);
      onEstadoChanged?.(nuevoEstado);
    } catch (e) {
      console.error('Error al cambiar estado', e);
    }
  };

  const toggleEstadoDropdown = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setShowEstadoDropdown(prev => !prev);
  };

  const handleOptionClick = (e, nuevoEstado) => {
    e.preventDefault();
    e.stopPropagation();
    handleEstadoChange(nuevoEstado);
  };

  return (
    <div className={`paciente-detail-container${extraClass}`}>
      {/* Hero Section - Información Principal del Paciente */}
      <div className="paciente-hero">
        <div className="paciente-hero-background"></div>
        
        <div className="paciente-hero-content">
          <div className="paciente-avatar">
            <i className="bi bi-person-fill"></i>
          </div>
          
          <div className="paciente-main-info">
            <div className="d-flex align-items-center gap-3 mb-2">
              <h1 className="paciente-nombre-completo">
                {paciente.apellido} {paciente.nombre}
              </h1>
            </div>
            
            <div className="paciente-info-grid">
              <div className="info-item">
                <i className="bi bi-calendar3"></i>
                <span className="info-label">Edad</span>
                <span className="info-value">{paciente.edad} años</span>
              </div>

              <div className="info-item">
                <i className="bi bi-calendar-event"></i>
                <span className="info-label">Fecha de nacimiento</span>
                <span className="info-value">{fechaNacimiento}</span>
              </div>

              <div className="info-item">
                <i className="bi bi-card-text"></i>
                <span className="info-label">DNI</span>
                <span className="info-value">{paciente.dni}</span>
              </div>
              
              <div className="info-item">
                <i className="bi bi-envelope"></i>
                <span className="info-label">Email</span>
                <span className="info-value">{paciente.email}</span>
              </div>
              
              <div className="info-item">
                <i className="bi bi-telephone"></i>
                <span className="info-label">Contacto</span>
                <span className="info-value">{telefono}</span>
              </div>
              
              <div className="info-item">
                <i className="bi bi-gender-ambiguous"></i>
                <span className="info-label">Sexo</span>
                <span className="info-value">{sexo}</span>
              </div>
              
              <div className="info-item">
                <i className="bi bi-rulers"></i>
                <span className="info-label">Altura</span>
                <span className="info-value">{altura}</span>
              </div>
              
              <div className="info-item">
                <i className="bi bi-speedometer2"></i>
                <span className="info-label">Peso</span>
                <span className="info-value">{peso}</span>
              </div>
              
              {/* Item de Estado con funcionalidad de cambio */}
              <div className="info-item info-item-estado">
                <i className="bi bi-activity"></i>
                <span className="info-label">Estado</span>
                <div className="estado-selector-wrapper">
                  <button
                    ref={buttonRef}
                    type="button"
                    className={`info-value estado-valor estado-${estadoLower} estado-clickable`}
                    onClick={toggleEstadoDropdown}
                    title="Haz clic para cambiar el estado"
                  >
                    {estadoDisplay}
                    <i className="bi bi-chevron-down ms-1"></i>
                  </button>
                  
                  {showEstadoDropdown && (
                    <ul
                      ref={dropdownRef}
                      className="dropdown-menu estado-dropdown-menu show estado-dropdown-custom"
                      style={{
                        position: 'absolute',
                        top: 'calc(100% + 8px)',
                        left: '0',
                        right: '0',
                        zIndex: 9999,
                        minWidth: 160,
                        boxShadow: '0 4px 16px rgba(0,0,0,0.15)',
                        borderRadius: '12px',
                        border: '1px solid rgba(0, 179, 216, 0.2)',
                        pointerEvents: 'auto',
                      }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      {ESTADOS_OPCIONES.map(opt => (
                        <li key={opt.key}>
                          <button
                            type="button"
                            className={`dropdown-item estado-option estado-option-${opt.key}`}
                            onClick={(e) => handleOptionClick(e, opt.key)}
                            onMouseDown={(e) => e.stopPropagation()}
                          >
                            {opt.label}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Botones de Acción Principales */}
        <div className="paciente-hero-actions">
          <button 
            className="btn-hero-action btn-back" 
            onClick={onBack}
            title="Volver al listado"
          >
            <i className="bi bi-arrow-left-circle"></i>
            Volver
          </button>
          
          <button 
            className="btn-hero-action btn-edit" 
            onClick={() => onEdit(-1)}
            title="Editar información del paciente"
          >
            <i className="bi bi-pencil-square"></i>
            Editar datos
          </button>
          
          {onDelete && (
            <button 
              className="btn-hero-action btn-delete" 
              onClick={() => onDelete(paciente)}
              title="Eliminar paciente"
            >
              <i className="bi bi-trash"></i>
              Eliminar
            </button>
          )}
        </div>
      </div>

      {/* Contenido con Tabs */}
      <div className="paciente-tabs-container">
        <PacienteTabs 
          paciente={paciente} 
          activeTab={activeTab} 
          setActiveTab={setActiveTab} 
          sesionesKey={sesionesKey}
          onRegisterSession={onRegisterSession}
          onEdit={onEdit}
        />
      </div>
    </div>
  );
};

export default PacienteCard;
