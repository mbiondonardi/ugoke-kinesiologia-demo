import React from 'react';
import { updatePacienteEstado } from '../../../services/pacientesService';
import { ESTADOS_OPCIONES, estadoToColor } from '../constants/estadosPaciente';

// Reusable estado dot with Bootstrap dropdown and optimistic update
// Props:
// - id: number (paciente id)
// - initialEstado: string ("activo" | "inactivo" | "suspendido" | undefined)
// - onSync?: (nuevo: string) => void  // notify parent after successful change
export default function EstadoDot({ id, initialEstado, onSync }) {
  const [open, setOpen] = React.useState(false);
  const [estadoLocal, setEstadoLocal] = React.useState((initialEstado || '').toLowerCase());
  const [dropdownPosition, setDropdownPosition] = React.useState({ top: 0, left: 0 });
  const dropdownRef = React.useRef(null);
  const buttonRef = React.useRef(null);

  React.useEffect(() => {
    setEstadoLocal((initialEstado || '').toLowerCase());
  }, [initialEstado]);

  // Calcular la posición del dropdown cuando se abre
  React.useEffect(() => {
    if (open && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setDropdownPosition({
        top: rect.bottom + 8,
        left: rect.left - 70, // Centrar el dropdown respecto al botón
      });
    }
  }, [open]);

  // Close dropdown on outside click
  React.useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [open]);

  const handleChange = async (nuevo) => {
    const prev = estadoLocal;
    setEstadoLocal(nuevo); // optimistic UI
    setOpen(false);
    try {
      const actualizado = await updatePacienteEstado(id, nuevo);
      // Manejar estado que puede ser objeto o string
      let next = nuevo;
      if (actualizado?.estado) {
        if (typeof actualizado.estado === 'string') {
          next = actualizado.estado.toLowerCase();
        } else if (typeof actualizado.estado === 'object' && actualizado.estado.nombre) {
          next = actualizado.estado.nombre.toLowerCase();
        }
      }
      setEstadoLocal(next);
      onSync?.(next);
    } catch (e) {
      console.error('Error al cambiar estado', e);
      setEstadoLocal(prev); // rollback
    }
  };

  const toggleDropdown = (e) => {
    e.stopPropagation();
    setOpen(o => !o);
  };

  const colorActual = estadoToColor(estadoLocal || initialEstado);

  return (
  <div ref={dropdownRef} className="dropdown estado-dot-dropdown" style={{ position: 'relative', display: 'inline-block' }}>
      <button
        ref={buttonRef}
        type="button"
        className="estado-dot"
        title={`Estado: ${estadoLocal || initialEstado || 'desconocido'}`}
        onClick={toggleDropdown}
        aria-haspopup="true"
        aria-expanded={open}
        style={{ backgroundColor: colorActual }}
      >
        <span
          aria-hidden
          style={{
            display: 'block',
            width: '100%',
            height: '100%',
            borderRadius: '50%',
            backgroundColor: colorActual,
          }}
        />
      </button>
      <ul
        className={`dropdown-menu estado-dropdown-menu ${open ? 'show' : ''}`}
        style={{
          minWidth: 160,
          position: 'fixed',
          top: `${dropdownPosition.top}px`,
          left: `${dropdownPosition.left}px`,
          zIndex: 9999,
          boxShadow: '0 4px 16px rgba(0,0,0,0.15)',
          borderRadius: '12px',
          border: '1px solid rgba(0, 179, 216, 0.2)',
        }}
      >
        {ESTADOS_OPCIONES.map(opt => (
          <li key={opt.key}>
            <button type="button" className="dropdown-item d-flex align-items-center gap-2" onClick={() => handleChange(opt.key)}>
              <span className="rounded-circle" style={{ width: 10, height: 10, backgroundColor: opt.color }}></span>
              {opt.label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
