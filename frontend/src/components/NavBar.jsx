import { NavLink, useNavigate } from 'react-router-dom';
import ThemeToggle from './ThemeToggle';
import './NavBar.css';

/**
 * Componente Navbar con fecha y usuario
 * @param {Object} props
 * @param {Object} props.user - Objeto del usuario logueado (con nombre, apellido, rol, dni, id)
 * @param {Function} props.onMenuClick - Callback para abrir el menú hamburguesa en mobile
 * @param {boolean} props.showMenuButton - Mostrar botón de menú hamburguesa (default: true)
 */
export default function NavBar({ 
  user,
  onMenuClick,
  showMenuButton = true
}) {
  const navigate = useNavigate();

  // Construir el nombre completo
  const nombreCompleto = user?.nombre && user?.apellido 
    ? `${user.nombre} ${user.apellido}`
    : user?.nombre || user?.apellido || `Usuario ${user?.dni || user?.id || ''}`;

  // Capitalizar el rol para mostrarlo
  const rolCapitalizado = user?.rol 
    ? user.rol.charAt(0).toUpperCase() + user.rol.slice(1).toLowerCase()
    : 'Usuario';

  // Color del avatar según el estado del usuario
  const getAvatarColor = () => {
    // Los profesionales siempre mantienen el color celeste (bg-primary)
    if (user?.rol === 'profesional') {
      return 'bg-primary';
    }
    
    // Para pacientes, mostrar color según su estado
    if (user?.rol === 'paciente' && user?.estado) {
      // Normalizar el estado a minúsculas para comparación
      const estado = user.estado.toLowerCase();
      
      // Colores según el estado:
      // - Verde (bg-success) para activo
      // - Amarillo (bg-warning) para suspendido
      // - Rojo (bg-danger) para inactivo
      if (estado === 'activo') return 'bg-success';
      if (estado === 'suspendido') return 'bg-warning';
      if (estado === 'inactivo') return 'bg-danger';
    }
    
    // Valor por defecto para pacientes sin estado o usuarios desconocidos
    return 'bg-secondary';
  };

  const avatarColor = getAvatarColor();

  return (
    <nav className="navbar bg-white border-bottom sticky-top" style={{ height: 64 }}>
      <div className="container-fluid">
        {/* Botón menú hamburguesa solo en mobile */}
        {showMenuButton && (
          <button   
            className="btn btn-link d-md-none me-2"
            onClick={onMenuClick}
            aria-label="Abrir menú"
          >
            <i className="bi bi-list" style={{ fontSize: 24 }}></i>
          </button>
        )}

        {/* Logo en mobile */}
        <div className="d-flex align-items-center gap-2 d-md-none">
          <NavLink to="/home" className="d-flex align-items-center gap-2 text-decoration-none">
            <img
              src="/Ugoke.png"
              alt="Ugoke"
              className="rounded-3"
              style={{ width: 32, height: 32, objectFit: "contain" }}
            />
          </NavLink>
        </div>

        {/* Fecha con día de la semana - desktop */}
        <div className="d-none d-md-flex align-items-center gap-2 mx-auto">
          <div 
            className="d-flex align-items-center gap-2 px-3 py-2" 
            style={{
              background: 'linear-gradient(135deg, #00B3D8 0%, #00A6CA 100%)',
              borderRadius: '12px',
              boxShadow: '0 2px 8px rgba(0, 179, 216, 0.15)'
            }}
          >
            <i className="bi bi-calendar3" style={{ color: 'white', fontSize: '16px' }}></i>
            <div className="d-flex flex-column" style={{ lineHeight: '1.2' }}>
              <span style={{ color: 'white', fontSize: '11px', fontWeight: '600', opacity: 0.9 }}>
                {new Date().toLocaleDateString('es-ES', { weekday: 'long' }).charAt(0).toUpperCase() + 
                 new Date().toLocaleDateString('es-ES', { weekday: 'long' }).slice(1)}
              </span>
              <span style={{ color: 'white', fontSize: '13px', fontWeight: '700' }}>
                {new Date().toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' })}
              </span>
            </div>
          </div>
        </div>

        {/* Badge de usuario */}
        <div className="d-flex align-items-center gap-2">
          <ThemeToggle />
          {user ? (
            <div 
              className="d-none d-sm-flex align-items-center gap-2 border rounded-pill px-3 py-1 bg-white ms-auto user-badge-clickable"
              onClick={() => navigate('/perfil')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  navigate('/perfil');
                }
              }}
            >
              <div className={`rounded-circle ${avatarColor}`} style={{ width: 28, height: 28 }} />
              <div className="lh-sm">
                <div className="fw-medium">{nombreCompleto}</div>
                <div className="text-secondary small">{rolCapitalizado}</div>
              </div>
            </div>
          ) : (
            <div className="d-none d-sm-flex align-items-center gap-2 border rounded-pill px-3 py-1 bg-white ms-auto">
              <div className="rounded-circle bg-secondary" style={{ width: 28, height: 28 }} />
              <div className="lh-sm">
                <div className="fw-medium">Usuario</div>
                <div className="text-secondary small">-</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}