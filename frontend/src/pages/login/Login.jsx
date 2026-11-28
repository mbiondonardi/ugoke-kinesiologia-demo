import { login } from "../../services/authService";
import { useAuth } from "../../store/authStore";
import { useNavigate } from "react-router-dom";
import "./Login.css";
import React, { useRef, useState } from "react";
import ErrorDialog from "../../components/ErrorDialog";
import { getErrorMessage } from "../../utils/errorMessages";
import RecuperarContrasenaModal from "../../components/RecuperarContrasenaModal";
import { useThemeStore } from "../../store/themeStore";
import { sincronizarConGoogleCalendar, verificarEstadoGoogleCalendar } from "../../services/googleCalendarService";
import logoUgoke from "../../assets/images/ugokeSinFondo.png";

export default function Login() {
  const [dni, setDni] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errorState, setErrorState] = useState({ show: false, title: "", message: "" });
  const [showRecuperarModal, setShowRecuperarModal] = useState(false);
  const navigate = useNavigate();
  const setUser = useAuth((s) => s.setUser);
  const user = useAuth((s) => s.user);
  const { isDarkMode, toggleTheme } = useThemeStore();
  const syncInProgressRef = useRef(false);

  // Cargar credenciales guardadas al montar el componente
  React.useEffect(() => {
    const savedDni = localStorage.getItem('rememberedDni');
    const savedRememberMe = localStorage.getItem('rememberMe') === 'true';
    
    if (savedDni && savedRememberMe) {
      setDni(savedDni);
      setRememberMe(true);
    }
  }, []);

  // Si el usuario ya está autenticado, redirigir al home
  React.useEffect(() => {
    if (user) {
      navigate("/home", { replace: true });
    }
  }, [user, navigate]);

  const handleIngresar = async () => {
    try {
      const user = await login({ dni, password });
      
      // Guardar o eliminar las credenciales según "Recordarme"
      if (rememberMe) {
        localStorage.setItem('rememberedDni', dni);
        localStorage.setItem('rememberMe', 'true');
      } else {
        localStorage.removeItem('rememberedDni');
        localStorage.removeItem('rememberMe');
      }
      
      setUser(user);
      
      // Sincronizar con Google Calendar si es profesional (en segundo plano)
      if (user.rol === 'profesional' && user.profesionalId && !syncInProgressRef.current) {
        syncInProgressRef.current = true;
        verificarEstadoGoogleCalendar({ silent: true })
          .then((estado) => {
            if (!estado?.connected) return null;
            return sincronizarConGoogleCalendar({ silent: true });
          })
          .finally(() => {
            syncInProgressRef.current = false;
          });
      }
      
      // Navegar al dashboard - el Dashboard detectará primerLogin y mostrará el modal
      navigate("/");
    } catch (error) {
      // Usar el sistema de mensajes de error centralizado
      const { title, message } = getErrorMessage(error, 'AUTH.LOGIN');
      setErrorState({ show: true, title, message });
    }
  };

  return (
    <div className="auth-center">
      {/* Botón de cambio de tema */}
      <button 
        className="login-theme-toggle"
        onClick={toggleTheme}
        aria-label={isDarkMode ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
        title={isDarkMode ? 'Modo claro' : 'Modo oscuro'}
      >
        {isDarkMode ? (
          <i className="bi bi-sun-fill"></i>
        ) : (
          <i className="bi bi-moon-stars-fill"></i>
        )}
      </button>

      {/* Decoración de fondo animada - Capas mejoradas */}
      <div className="auth-decoration auth-decoration-1"></div>
      <div className="auth-decoration auth-decoration-2"></div>
      <div className="auth-decoration auth-decoration-3"></div>
      
      {/* Partículas flotantes adicionales */}
      <div className="floating-particles">
        <div className="particle particle-1"></div>
        <div className="particle particle-2"></div>
        <div className="particle particle-3"></div>
        <div className="particle particle-4"></div>
        <div className="particle particle-5"></div>
        <div className="particle particle-6"></div>
      </div>

      <main className="form-signin">
        {/* Sección del Logo - Mejorada */}
        <div className="login-header">
          <div className="logo-container">
            <div className="logo-wrapper">
              <img
                className="logo-login"
                src={logoUgoke}
                alt="Ugoke Logo"
              />
            </div>
            <div className="logo-glow"></div>
          </div>
          
          <div className="login-welcome">
            <span className="demo-badge-pill">
              <i className="bi bi-stars me-1"></i>
              Versión Demostrativa · Datos ficticios
            </span>
            <h1 className="login-title">¡Bienvenido!</h1>
            <p className="login-subtitle">Ingresá a tu cuenta para continuar</p>
          </div>
        </div>

        {/* Formulario Mejorado */}
        <form
          className="login-form"
          onSubmit={(e) => {
            e.preventDefault();
            handleIngresar();
          }}
        >
          <div className="form-group-modern">
            <label htmlFor="dni" className="form-label-modern">
              <i className="bi bi-person-badge me-2"></i>
              DNI
            </label>
            <div className="input-wrapper">
              <input
                type="text"
                autoComplete="off"
                placeholder="Ingrese su DNI"
                onChange={(e) => setDni(e.target.value)}
                value={dni}
                autoFocus
                className="form-input-modern"
                id="dni"
                required
              />
              <div className="input-icon">
                <i className="bi bi-person-vcard"></i>
              </div>
            </div>
          </div>

          <div className="form-group-modern">
            <label htmlFor="password" className="form-label-modern">
              <i className="bi bi-shield-lock me-2"></i>
              Contraseña
            </label>
            <div className="input-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                autoComplete="off"
                placeholder="Ingrese su contraseña"
                onChange={(e) => setPassword(e.target.value)}
                value={password}
                className="form-input-modern password-input"
                id="password"
                required
              />
              <button
                type="button"
                className="toggle-password-btn"
                onClick={() => setShowPassword(!showPassword)}
                tabIndex={-1}
                aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
              >
                <i className={`bi ${showPassword ? 'bi-eye-slash-fill' : 'bi-eye-fill'}`}></i>
              </button>
            </div>
          </div>

          <div className="form-extras">
            <div className="form-check-modern">
              <input 
                className="form-check-input-modern" 
                type="checkbox" 
                id="rememberMe"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              <label className="form-check-label-modern" htmlFor="rememberMe">
                Recordarme
              </label>
            </div>
            <button
              type="button"
              className="forgot-password-link"
              onClick={() => setShowRecuperarModal(true)}
            >
              ¿Olvidaste tu contraseña?
            </button>
          </div>

          <button 
            className="btn-login-modern" 
            type="submit" 
            disabled={!dni || !password}
          >
            <span className="btn-text">Ingresar</span>
            <span className="btn-icon">
              <i className="bi bi-arrow-right-circle-fill"></i>
            </span>
          </button>

          {/* Accesos rápidos de demostración */}
          <div className="demo-quick-access">
            <div className="demo-quick-header">
              <i className="bi bi-key-fill me-1"></i>
              Credenciales de prueba (clic para completar)
            </div>
            <div className="demo-quick-buttons">
              <button
                type="button"
                className="demo-quick-btn"
                onClick={() => {
                  setDni("30000001");
                  setPassword("Demo1234!");
                }}
              >
                <i className="bi bi-person-badge-fill me-1"></i>
                Kinesiólogo
              </button>
              <button
                type="button"
                className="demo-quick-btn"
                onClick={() => {
                  setDni("40000001");
                  setPassword("Demo1234!");
                }}
              >
                <i className="bi bi-person-heart me-1"></i>
                Paciente
              </button>
            </div>
            <button
              type="button"
              className="demo-capacitacion-btn"
              onClick={() => navigate("/capacitacion-publica")}
            >
              <i className="bi bi-mortarboard-fill me-2"></i>
              Explorar Plan de Capacitación Web (sin login)
              <i className="bi bi-arrow-right ms-1"></i>
            </button>
          </div>

          <div className="login-footer">
            <p className="copyright-text">
              <i className="bi bi-c-circle me-1"></i>
              2025–2026 Ugoke Demo · Sistema de Rehabilitación Kinesiológica
            </p>
          </div>
        </form>
      </main>

      {/* ErrorDialog para mostrar errores de inicio de sesión */}
      <ErrorDialog
        show={errorState.show}
        title={errorState.title}
        message={errorState.message}
        buttonText="Entendido"
        onClose={() => setErrorState({ show: false, title: "", message: "" })}
      />

      {/* Modal de recuperación de contraseña */}
      <RecuperarContrasenaModal
        show={showRecuperarModal}
        onHide={() => setShowRecuperarModal(false)}
      />
    </div>
  );
}