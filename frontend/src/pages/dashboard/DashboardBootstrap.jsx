// src/pages/dashboard/DashboardBootstrap.jsx
import { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../store/authStore";
import ChangePasswordModal from "../../components/ChangePasswordModal";
import SessionWarningDialog from "../../components/SessionWarningDialog";
import UserStatusDialog from "../../components/UserStatusDialog";
import { useSessionTimeout } from "../../utils/useSessionTimeout";
import NavBar from "../../components/NavBar";
import Footer from "../../components/Footer";
import WhatsAppButton from "../../components/WhatsAppButton";
import FloatingHelpButton from "../../components/FloatingHelpButton";
import { getPlanActualPorPaciente } from "../../services/planificacionesService";
import "./Dashboard.css"

export default function DashboardBootstrap() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isDesktop, setIsDesktop] = useState(() => window.innerWidth >= 768);
  const [showFirstLoginModal, setShowFirstLoginModal] = useState(false);
  const [userStatusDialog, setUserStatusDialog] = useState({ show: false, estado: null });
  const [profesionalTelefono, setProfesionalTelefono] = useState(null);
  const setUser = useAuth((s) => s.setUser);
  const user = useAuth((s) => s.user); // Obtener el usuario logueado
  const navigate = useNavigate();

  // Hook para manejar la expiración de sesión por inactividad
  const { showWarning, minutesRemaining, continueSession } = useSessionTimeout();

  // Detecta desktop y actualiza al redimensionar
  useEffect(() => {
    const onResize = () => setIsDesktop(window.innerWidth >= 768);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Cerrar drawer tocando fuera SOLO en mobile
  useEffect(() => {
    if (!sidebarOpen || isDesktop) return;
    const handler = (e) => {
      if (e.target.closest("#sidebar")) return;
      setSidebarOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [sidebarOpen, isDesktop]);

  // Detectar primer login y mostrar modal (solo para pacientes)
  // PERO solo si el usuario NO está suspendido o inactivo
  useEffect(() => {
    if (user?.primerLogin && user?.rol === 'paciente') {
      // No mostrar el modal de cambio de contraseña si el usuario está suspendido o inactivo
      if (user?.estado !== 'SUSPENDIDO' && user?.estado !== 'INACTIVO') {
        setShowFirstLoginModal(true);
      }
    }
  }, [user]);

  // Verificar estado del usuario (SUSPENDIDO o INACTIVO) al cargar el dashboard
  // Este modal tiene PRIORIDAD sobre el modal de cambio de contraseña
  useEffect(() => {
    if (user?.rol === 'paciente' && (user?.estado === 'SUSPENDIDO' || user?.estado === 'INACTIVO')) {
      // Mostrar el diálogo de estado y asegurarse de que el modal de cambio de contraseña esté cerrado
      setShowFirstLoginModal(false);
      setUserStatusDialog({ show: true, estado: user.estado });
    }
  }, [user]);

  // Obtener teléfono del profesional del plan activo (solo para pacientes)
  useEffect(() => {
    async function fetchProfesionalTelefono() {
      if (user?.rol === 'paciente' && user?.pacienteId) {
        try {
          const planActual = await getPlanActualPorPaciente(user.pacienteId);
          
          // El plan incluye información del profesional (alias en minúscula)
          if (planActual?.profesional?.usuario?.telefono) {
            setProfesionalTelefono(planActual.profesional.usuario.telefono);
          }
        } catch (error) {
          console.error('Error al obtener teléfono del profesional:', error);
        }
      }
    }
    
    fetchProfesionalTelefono();
  }, [user]);

  const handleFirstLoginModalClose = () => {
    setShowFirstLoginModal(false);
  };

  // Manejar el cierre del diálogo de estado
  const handleUserStatusDialogClose = () => {
    // Cerrar sesión y redirigir al login
    sessionStorage.removeItem("accessToken");
    setUser(null);
    navigate("/login", { replace: true });
  };

  // Estado para controlar la animación de explosión
  const [showExplosion, setShowExplosion] = useState(true);
  const [circlePosition, setCirclePosition] = useState({ top: '50%', left: '50%' });

  useEffect(() => {
    // Intentar obtener la posición del logo del login si existe
    const logoWrapper = document.querySelector('.logo-wrapper');
    if (logoWrapper) {
      const rect = logoWrapper.getBoundingClientRect();
      setCirclePosition({
        top: `${rect.top + rect.height / 2}px`,
        left: `${rect.left + rect.width / 2}px`
      });
    }

    // Ocultar la explosión después de la animación
    const timer = setTimeout(() => {
      setShowExplosion(false);
    }, 800); // Duración de la animación
    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      {/* Efecto de círculo explosivo al iniciar sesión */}
      {showExplosion && (
        <div 
          className="login-explosion-circle" 
          style={{
            top: circlePosition.top,
            left: circlePosition.left
          }}
        />
      )}
      
      <div
      className="d-flex bg-light dashboard-container login-explosion-wrapper"
      style={{
        width: "100vw",
        height: "100vh",
        margin: 0,
        padding: 0,
        overflow: "hidden"
      }}
    >
      {/* Sidebar: fijo en desktop, drawer en mobile */}
      <aside
        id="sidebar"
        className={`bg-white border-end ${
          sidebarOpen ? "d-block d-md-none" : "d-none d-md-flex"
        } flex-column flex-shrink-0 ${sidebarCollapsed ? "collapsed" : ""}`}
        style={{
          width: isDesktop && sidebarCollapsed ? 72 : 260,
          height: "100vh",
          position: "fixed",
          top: 0,
          left: isDesktop ? 0 : sidebarOpen ? 0 : "-260px",
          zIndex: 1040,
          transition: "left .3s, width .3s ease",
          overflowY: "auto",
          overflowX: "visible"
        }}
      >
        <div className="d-flex align-items-center px-3 border-bottom position-relative justify-content-center" style={{ height: 64, overflow: 'visible', flexShrink: 0 }}>
          {/* Marca lateral: logo centrado y clickeable a /home */}
          <NavLink to="/home" className="d-flex align-items-center text-decoration-none">
            <img
              src="/Ugoke.png"
              alt="Ugoke"
              className="rounded-3"
              style={{ 
                width: 36, 
                height: 36, 
                objectFit: "contain",
                transition: "opacity .3s ease"
              }}
            />
          </NavLink>
          
          {/* Botón pestaña para colapsar/expandir (solo desktop) */}
          {isDesktop && (
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              aria-label={sidebarCollapsed ? "Expandir menú" : "Colapsar menú"}
              title={sidebarCollapsed ? "Expandir menú" : "Colapsar menú"}
              className="btn d-flex align-items-center justify-content-center sidebar-collapse-btn"
              style={{
                position: 'fixed',
                left: sidebarCollapsed ? 72 : 260,
                top: '16px',
                width: '28px',
                height: '48px',
                padding: 0,
                background: 'linear-gradient(135deg, #00B3D8 0%, #00C5E8 100%)',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                borderLeft: 'none',
                borderRadius: '0 10px 10px 0',
                boxShadow: '2px 2px 8px rgba(0, 179, 216, 0.3)',
                transition: 'left .3s ease, width 0.2s ease, background 0.2s ease',
                cursor: 'pointer',
                color: 'white',
                zIndex: 1041
              }}
              onMouseEnter={(e) => {
                const isDark = document.body.classList.contains('dark-mode');
                e.currentTarget.style.background = isDark 
                  ? 'linear-gradient(135deg, #1A2533 0%, #22303F 100%)'
                  : 'linear-gradient(135deg, #00C5E8 0%, #00D4F5 100%)';
                e.currentTarget.style.width = '32px';
                e.currentTarget.style.boxShadow = isDark
                  ? '3px 3px 12px rgba(0, 0, 0, 0.5), 0 0 16px rgba(77, 177, 230, 0.5), inset 0 1px 2px rgba(77, 177, 230, 0.2)'
                  : '3px 3px 12px rgba(0, 179, 216, 0.5)';
              }}
              onMouseLeave={(e) => {
                const isDark = document.body.classList.contains('dark-mode');
                e.currentTarget.style.background = isDark
                  ? 'linear-gradient(135deg, #141B24 0%, #1A2533 100%)'
                  : 'linear-gradient(135deg, #00B3D8 0%, #00C5E8 100%)';
                e.currentTarget.style.width = '28px';
                e.currentTarget.style.boxShadow = isDark
                  ? '2px 2px 8px rgba(0, 0, 0, 0.4), 0 0 12px rgba(77, 177, 230, 0.3), inset 0 1px 2px rgba(77, 177, 230, 0.1)'
                  : '2px 2px 8px rgba(0, 179, 216, 0.3)';
              }}
            >
              <i 
                className={`bi ${sidebarCollapsed ? 'bi-chevron-right' : 'bi-chevron-left'}`} 
                style={{ 
                  fontSize: '16px', 
                  fontWeight: 'bold',
                  filter: 'drop-shadow(0 1px 2px rgba(0, 0, 0, 0.3))',
                  transition: 'transform 0.3s ease'
                }}
              />
            </button>
          )}
          
          {/* Botón cerrar para mobile */}
          <button
            className="btn btn-link d-md-none"
            style={{ position: "absolute", right: 8, color: 'white' }}
            onClick={() => setSidebarOpen(false)}
            aria-label="Cerrar menú"
          >
            <i className="bi bi-x-lg"></i>
          </button>
        </div>

        <div className="p-3 overflow-auto flex-grow-1" style={{ minHeight: 0 }}>
          {!sidebarCollapsed && (
            <p 
              className="text-uppercase text-secondary small mb-2"
              style={{
                opacity: sidebarCollapsed ? 0 : 1,
                transition: "opacity .2s ease"
              }}
            >
              General
            </p>
          )}
          <ul className="nav nav-pills flex-column gap-1">
            <NavItem label="Inicio" icon="house-door-fill" to="/home" end collapsed={sidebarCollapsed} />
            
            {/* Opciones solo para profesionales */}
            {user?.rol === 'profesional' && (
              <>
                <NavItem label="Pacientes" icon="people-fill" to="/pacientes" collapsed={sidebarCollapsed} />
                <NavItem label="Agenda" icon="calendar-check-fill" to="/agenda" collapsed={sidebarCollapsed} />
                <NavItem label="Planes" icon="clipboard2-pulse-fill" to="/planes" collapsed={sidebarCollapsed} />
                <NavItem label="Ejercicios" icon="heart-pulse-fill" to="/ejercicios" collapsed={sidebarCollapsed} />
              </>
            )}
            
            {/* Opciones solo para pacientes */}
            {user?.rol === 'paciente' && (
              <>
                <NavItem label="Mis Planes" icon="clipboard2-pulse-fill" to="/mis-planes" collapsed={sidebarCollapsed} />
                {/* <NavItem label="Mis Sesiones" icon="calendar-check-fill" to="/mis-sesiones" collapsed={sidebarCollapsed} /> */}
              </>
            )}

            {/* Portal de Capacitación integrado (accesible para pacientes y profesionales) */}
            <NavItem label="Capacitación" icon="mortarboard-fill" to="/capacitacion" collapsed={sidebarCollapsed} />
          </ul>

          {!sidebarCollapsed && (
            <p 
              className="text-uppercase text-secondary small mt-4 mb-2"
              style={{
                opacity: sidebarCollapsed ? 0 : 1,
                transition: "opacity .2s ease"
              }}
            >
              Configuración
            </p>
          )}
          <ul className="nav nav-pills flex-column gap-1">
            <NavItem label="Perfil" icon="person-circle" to="/perfil" collapsed={sidebarCollapsed} />
          </ul>
        </div>

        <div className="mt-auto p-3 border-top">
          <button
            className={`btn btn-outline-secondary ${sidebarCollapsed ? 'btn-sm rounded-circle p-2' : 'w-100'}`}
            style={{
              width: sidebarCollapsed ? '48px' : '100%',
              height: sidebarCollapsed ? '48px' : 'auto',
              margin: sidebarCollapsed ? '0 auto' : '0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              transition: 'all .3s ease'
            }}
            onClick={() => {
              sessionStorage.removeItem("accessToken"); // Limpiar el token
              setUser(null); // Limpia el usuario del store y localStorage
              // NO eliminar las credenciales guardadas si el usuario tenía "recordarme" activado
              // localStorage.getItem('rememberMe') se mantiene intacto
              navigate("/login", { replace: true });
            }}
            title={sidebarCollapsed ? "Cerrar sesión" : ""}
          >
            <i className="bi bi-box-arrow-right" style={{fontSize: sidebarCollapsed ? '18px' : '14px'}} />
            {!sidebarCollapsed && (
              <span style={{
                opacity: sidebarCollapsed ? 0 : 1,
                transition: "opacity .2s ease"
              }}>
                Cerrar sesión
              </span>
            )}
          </button>
        </div>
      </aside>

      {/* Overlay solo para mobile cuando el drawer está abierto */}
      {sidebarOpen && !isDesktop && (
        <div
          className="d-md-none"
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.3)",
            zIndex: 1039,
          }}
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Contenido principal */}
      <main
        className="flex-grow-1 d-flex flex-column"
        style={{
          marginLeft: isDesktop ? (sidebarCollapsed ? 72 : 260) : 0,
          height: "100vh",
          width: "100%",
          transition: "margin-left .3s ease",
          overflowY: "auto"
        }}
      >
        {/* Topbar usando componente NavBar */}
        <NavBar 
          user={user}
          onMenuClick={() => setSidebarOpen(true)}
          showMenuButton={true}
        />

        {/* Área donde se mostrarán tus páginas/rutas hijas */}
        <div className="p-4">
          <Outlet />
        </div>

        {/* Footer al final del contenido */}
        <Footer 
          companyName="Ugoke Demo"
          contactEmail="demo@ugoke.local"
          contactPhone="+54 9 351 555-0199"
        />
      </main>
    </div>

    {/* Modal de cambio de contraseña para primer login */}
    <ChangePasswordModal
      show={showFirstLoginModal}
      onHide={handleFirstLoginModalClose}
      isFirstLogin={true}
    />

    {/* Dialog de advertencia de sesión por inactividad */}
    <SessionWarningDialog
      isOpen={showWarning}
      minutesRemaining={minutesRemaining}
      onContinue={continueSession}
    />

    {/* Diálogo de estado de usuario (SUSPENDIDO/INACTIVO) */}
    <UserStatusDialog
      show={userStatusDialog.show}
      estado={userStatusDialog.estado}
      onClose={handleUserStatusDialogClose}
    />

    {/* Botón flotante de WhatsApp solo para pacientes */}
    {user?.rol === 'paciente' && <WhatsAppButton phoneNumber={profesionalTelefono} />}

    {/* Botón flotante de ayuda (manual de usuario) para todos los usuarios */}
    <FloatingHelpButton hasWhatsApp={user?.rol === 'paciente' && !!profesionalTelefono} />
    </>
  );
}

/* ================ Subcomponentes ================ */

function NavItem({ label, to, icon, end = false, collapsed = false }) {
  return (
    <li className="nav-item" title={collapsed ? label : ""}>
      <NavLink
        to={to}
        end={end}
        className={({ isActive }) =>
          `nav-link d-flex align-items-center ${collapsed ? 'justify-content-center' : 'gap-2'} ${isActive ? "active" : ""}`
        }
        style={{
          padding: collapsed ? "0.75rem 0.5rem" : "0.62rem 0.8rem",
          minHeight: collapsed ? "48px" : "auto",
          width: collapsed ? "48px" : "auto",
          margin: collapsed ? "0 auto" : "0",
          borderRadius: collapsed ? "12px" : "14px"
        }}
      >
        {icon && <i className={`bi bi-${icon}`} style={{ fontSize: collapsed ? "18px" : "16px" }}></i>} 
        {!collapsed && <span style={{
          opacity: collapsed ? 0 : 1,
          transform: collapsed ? 'translateX(-10px)' : 'translateX(0)',
          transition: "opacity .2s ease, transform .2s ease"
        }}>{label}</span>}
      </NavLink>
    </li>
  );
}