import { useState, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { changePassword, getPasswordStrength, validatePasswordRequirements, isPasswordValid } from '../services/authService';
import { useAuth } from '../store/authStore';
import SuccessDialog from './SuccessDialog';
import { getErrorMessage } from '../utils/errorMessages';
import './ChangePasswordModal.css';

export default function ChangePasswordModal({ show, onHide, isFirstLogin = false }) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  });

  const updateUser = useAuth(state => state.updateUser);
  const passwordStrength = getPasswordStrength(newPassword);
  const passwordRequirements = validatePasswordRequirements(newPassword);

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

  const resetForm = () => {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setError('');
  };

  const handleClose = () => {
    if (!isFirstLogin) {
      resetForm();
      onHide();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validaciones básicas - campos obligatorios
    if (!currentPassword || !newPassword || !confirmPassword) {
      setError('Todos los campos son obligatorios');
      return;
    }

    // Validar requisitos de la contraseña
    if (!isPasswordValid(newPassword)) {
      setError('La contraseña no cumple con los requisitos mínimos de seguridad');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Las contraseñas nuevas no coinciden');
      return;
    }

    if (currentPassword === newPassword) {
      setError('La nueva contraseña debe ser diferente a la actual');
      return;
    }

    setLoading(true);

    try {
      await changePassword({
        currentPassword,
        newPassword,
        confirmPassword
      });

      // Actualizar usuario en el store (marcar primerLogin como false)
      updateUser({ primerLogin: false });

      resetForm();
      setLoading(false);
      
      // Cerrar el modal PRIMERO
      onHide();
      
      // Mostrar diálogo de éxito DESPUÉS (con un pequeño delay para que el modal se cierre)
      setTimeout(() => {
        setShowSuccessDialog(true);
      }, 100);
    } catch (err) {
      const { title, message } = getErrorMessage(err, 'AUTH.CAMBIAR_PASSWORD');
      setError(`${title}: ${message}`);
      setLoading(false);
    }
  };

  const handleSuccessClose = () => {
    setShowSuccessDialog(false);
  };

  const togglePasswordVisibility = (field) => {
    setShowPasswords(prev => ({
      ...prev,
      [field]: !prev[field]
    }));
  };

  const getStrengthBarVariant = () => {
    if (passwordStrength.strength === 'weak') return 'weak';
    if (passwordStrength.strength === 'medium') return 'medium';
    return 'strong';
  };

  const getStrengthProgress = () => {
    if (passwordStrength.strength === 'weak') return 33;
    if (passwordStrength.strength === 'medium') return 66;
    return 100;
  };

  const handleBackdropClick = () => {
    if (!isFirstLogin) {
      handleClose();
    }
  };

  if (!show) return null;

  return ReactDOM.createPortal(
    <>
      <div className="change-password-overlay" onClick={handleBackdropClick}>
        <div 
          className="change-password-card" 
          onClick={(e) => e.stopPropagation()}
          role="dialog"
          aria-modal="true"
        >
          {/* Header con título */}
          <div className="change-password-logo">
            {/* Icono de candado SVG en blanco */}
            <svg 
              className="change-password-header-icon"
              viewBox="0 0 24 24" 
              fill="none" 
              xmlns="http://www.w3.org/2000/svg"
            >
              <path 
                d="M16 8V7C16 5.93913 15.5786 4.92172 14.8284 4.17157C14.0783 3.42143 13.0609 3 12 3C10.9391 3 9.92172 3.42143 9.17157 4.17157C8.42143 4.92172 8 5.93913 8 7V8M5 12C5 10.9 5.9 10 7 10H17C18.1 10 19 10.9 19 12V19C19 20.1 18.1 21 17 21H7C5.9 21 5 20.1 5 19V12Z" 
                stroke="currentColor" 
                strokeWidth="2" 
                strokeLinecap="round" 
                strokeLinejoin="round"
              />
            </svg>
            
            <h2 className="change-password-title">
              {isFirstLogin ? 'Cambio de Contraseña Obligatorio' : 'Cambiar Contraseña'}
            </h2>
            
            {!isFirstLogin && (
              <button 
                className="change-password-close-btn"
                onClick={handleClose}
                aria-label="Cerrar"
              >
                ✕
              </button>
            )}
          </div>

          <div className="change-password-content">
            {/* Alerta de primer login */}
            {isFirstLogin && (
              <div className="change-password-alert">
                <i className="bi bi-info-circle-fill"></i>
                <p className="change-password-alert-text">
                  Es tu primer inicio de sesión. Por seguridad, debes cambiar tu contraseña.
                </p>
              </div>
            )}

            {/* Alerta de error */}
            {error && (
              <div className="change-password-error">
                <i className="bi bi-exclamation-triangle-fill"></i>
                <p className="change-password-error-text">{error}</p>
              </div>
            )}

            {/* Formulario */}
            <form className="change-password-form" onSubmit={handleSubmit}>
              {/* Contraseña Actual */}
              <div className="change-password-field">
                <label className="change-password-label">
                  <i className="bi bi-key-fill"></i>
                  Contraseña Actual <span className="text-danger">*</span>
                </label>
                <div className="password-input-wrapper">
                  <input
                    type={showPasswords.current ? 'text' : 'password'}
                    className="change-password-input"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    required
                    disabled={loading}
                    placeholder="Ingresa tu contraseña actual"
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => togglePasswordVisibility('current')}
                    tabIndex={-1}
                  >
                    <i className={`bi bi-eye${showPasswords.current ? '-slash' : ''}`}></i>
                  </button>
                </div>
              </div>

              {/* Nueva Contraseña */}
              <div className="change-password-field">
                <label className="change-password-label">
                  <i className="bi bi-shield-lock-fill"></i>
                  Nueva Contraseña <span className="text-danger">*</span>
                </label>
                <div className="password-input-wrapper">
                  <input
                    type={showPasswords.new ? 'text' : 'password'}
                    className="change-password-input"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    disabled={loading}
                    placeholder="Ingresa tu nueva contraseña"
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => togglePasswordVisibility('new')}
                    tabIndex={-1}
                  >
                    <i className={`bi bi-eye${showPasswords.new ? '-slash' : ''}`}></i>
                  </button>
                </div>
                
                {/* Barra de fortaleza */}
                {newPassword && (
                  <div className="password-strength">
                    <div className="password-strength-bar">
                      <div 
                        className={`password-strength-fill ${getStrengthBarVariant()}`}
                        style={{ width: `${getStrengthProgress()}%` }}
                      ></div>
                    </div>
                    <small className="password-strength-label" style={{ color: passwordStrength.color }}>
                      Fortaleza: {passwordStrength.label}
                    </small>
                    
                    {/* Indicadores de requisitos */}
                    <div className="password-requirements">
                      <div className={`password-requirement-item ${passwordRequirements.hasMinLength ? 'valid' : 'invalid'}`}>
                        <i className={`bi bi-${passwordRequirements.hasMinLength ? 'check-circle-fill' : 'x-circle-fill'}`}></i>
                        <span>Mínimo 8 caracteres</span>
                      </div>
                      <div className={`password-requirement-item ${passwordRequirements.hasUppercase ? 'valid' : 'invalid'}`}>
                        <i className={`bi bi-${passwordRequirements.hasUppercase ? 'check-circle-fill' : 'x-circle-fill'}`}></i>
                        <span>Al menos una mayúscula</span>
                      </div>
                      <div className={`password-requirement-item ${passwordRequirements.hasLowercase ? 'valid' : 'invalid'}`}>
                        <i className={`bi bi-${passwordRequirements.hasLowercase ? 'check-circle-fill' : 'x-circle-fill'}`}></i>
                        <span>Al menos una minúscula</span>
                      </div>
                      <div className={`password-requirement-item ${passwordRequirements.hasNumber ? 'valid' : 'invalid'}`}>
                        <i className={`bi bi-${passwordRequirements.hasNumber ? 'check-circle-fill' : 'x-circle-fill'}`}></i>
                        <span>Al menos un número</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Confirmar Nueva Contraseña */}
              <div className="change-password-field">
                <label className="change-password-label">
                  <i className="bi bi-shield-check"></i>
                  Confirmar Nueva Contraseña <span className="text-danger">*</span>
                </label>
                <div className="password-input-wrapper">
                  <input
                    type={showPasswords.confirm ? 'text' : 'password'}
                    className="change-password-input"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    disabled={loading}
                    placeholder="Confirma tu nueva contraseña"
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => togglePasswordVisibility('confirm')}
                    tabIndex={-1}
                  >
                    <i className={`bi bi-eye${showPasswords.confirm ? '-slash' : ''}`}></i>
                  </button>
                </div>
              </div>

              {/* Recomendaciones */}
              <div className="password-recommendations">
                <strong>
                  💡 Recomendaciones para la nueva contraseña:
                </strong>
                <ul>
                  <li>Usa una combinación de palabras que solo tú conozcas</li>
                  <li>Incluye caracteres especiales (@$!%*?&) para mayor seguridad</li>
                  <li>Evita usar información personal (fechas, nombres)</li>
                  <li>No uses la misma contraseña en otros sitios</li>
                </ul>
              </div>

              {/* Botones */}
              <div className="change-password-buttons">
                {!isFirstLogin && (
                  <button 
                    type="button"
                    className="change-password-btn change-password-btn-cancel" 
                    onClick={handleClose} 
                    disabled={loading}
                  >
                    Cancelar
                  </button>
                )}
                <button 
                  type="submit"
                  className="change-password-btn change-password-btn-submit" 
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="spinner-border-sm" role="status" aria-hidden="true"></span>
                      Cambiando...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-check-lg"></i>
                      Cambiar Contraseña
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Diálogo de éxito */}
      <SuccessDialog
        show={showSuccessDialog}
        title="¡Contraseña actualizada!"
        message="Tu contraseña ha sido cambiada exitosamente"
        buttonText="Aceptar"
        onClose={handleSuccessClose}
      />
    </>,
    document.body
  );
}
