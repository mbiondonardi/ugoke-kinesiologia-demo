import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Modal, Form, ProgressBar } from 'react-bootstrap';
import { useThemeStore } from '../store/themeStore';
import { getErrorMessage } from '../utils/errorMessages';
import { getPasswordStrength, validatePasswordRequirements, isPasswordValid } from '../services/authService';
import './RecuperarContrasena.css';

export default function RecuperarContrasenaModal({ show, onHide }) {
  const [step, setStep] = useState(1); // 1: DNI+confirmación email, 2: código, 3: nueva contraseña
  const [dni, setDni] = useState('');
  const [email, setEmail] = useState('');
  const [emailConfirmado, setEmailConfirmado] = useState(false);
  const [codigo, setCodigo] = useState('');
  const [demoCodeHint, setDemoCodeHint] = useState('');
  const [nuevaContrasena, setNuevaContrasena] = useState('');
  const [confirmarContrasena, setConfirmarContrasena] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isTransitioning, setIsTransitioning] = useState(false);
  const navigate = useNavigate();
  const { isDarkMode } = useThemeStore();

  // Excepciones explícitas para DNIs muy cortos. Hoy solo se usa para el admin (DNI "1").
  // Para quitar la excepción, eliminar "1" de esta lista; para agregar más excepciones,
  // sumar sus valores como string aquí y la validación del formulario los aceptará.
  const DNI_EXCEPCIONES_RECUPERACION = new Set(['1']);

  const esDniValidoParaRecuperacion = (valorDni) => {
    const dniNormalizado = String(valorDni || '').trim();
    if (!dniNormalizado) return false;

    if (DNI_EXCEPCIONES_RECUPERACION.has(dniNormalizado)) {
      return true;
    }

    return /^\d{7,10}$/.test(dniNormalizado);
  };

  const API_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

  const passwordStrength = getPasswordStrength(nuevaContrasena);
  const passwordRequirements = validatePasswordRequirements(nuevaContrasena);
  const canConfirmEmail = Boolean(email) && !emailConfirmado;

  const handleClose = () => {
    setStep(1);
    setDni('');
    setEmail('');
    setEmailConfirmado(false);
    setCodigo('');
    setDemoCodeHint('');
    setNuevaContrasena('');
    setConfirmarContrasena('');
    setToken(null);
    setError('');
    setSuccess('');
    onHide();
  };

  const handleBuscarEmailPorDni = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!esDniValidoParaRecuperacion(dni)) {
      setError('El DNI debe tener entre 7 y 10 dígitos, salvo la excepción del admin (DNI 1).');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/recuperar-contrasena/buscar-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dni })
      });

      const data = await response.json();

      if (response.ok) {
        setEmail(data.email || '');
        setEmailConfirmado(false);
        setSuccess('Encontramos una cuenta para ese DNI. Confirmá el correo para enviar el código.');
      } else {
        const errorObj = { response: { data, status: response.status } };
        const { title, message } = getErrorMessage(errorObj, 'AUTH.RECUPERAR_PASSWORD');
        setError(`${title}: ${message}`);
      }
    } catch (err) {
      const { title, message } = getErrorMessage(err, 'AUTH.RECUPERAR_PASSWORD');
      setError(`${title}: ${message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmarEmailYEnviarCodigo = async () => {
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/recuperar-contrasena/solicitar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dni, email })
      });

      const data = await response.json();

      if (response.ok) {
        setEmailConfirmado(true);
        if (data.mocked && data.demoCode) {
          setDemoCodeHint(String(data.demoCode));
          setSuccess(`Modo Demo (sin SMTP): tu código de prueba es ${data.demoCode}.`);
        } else {
          setDemoCodeHint('');
          setSuccess('Código enviado. Revisa tu email (también la carpeta de spam).');
        }
        setTimeout(() => {
          setIsTransitioning(true);
          setTimeout(() => {
            setStep(2);
            setSuccess('');
            setIsTransitioning(false);
          }, 300);
        }, 1200);
      } else {
        const errorObj = { response: { data, status: response.status } };
        const { title, message } = getErrorMessage(errorObj, 'AUTH.RECUPERAR_PASSWORD');
        setError(`${title}: ${message}`);
      }
    } catch (err) {
      const { title, message } = getErrorMessage(err, 'AUTH.RECUPERAR_PASSWORD');
      setError(`${title}: ${message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleVerificarCodigo = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/recuperar-contrasena/verificar-codigo`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, codigo })
      });

      const data = await response.json();

      if (response.ok) {
        setToken(data.token);
        setSuccess('Código verificado correctamente');
        setTimeout(() => {
          setIsTransitioning(true);
          setTimeout(() => {
            setStep(3);
            setSuccess('');
            setIsTransitioning(false);
          }, 300);
        }, 1500);
      } else {
        // Usar mensaje específico del backend o el sistema de mensajes de error
        const errorObj = { response: { data, status: response.status } };
        const { title, message } = getErrorMessage(errorObj, 'AUTH.RECUPERAR_PASSWORD');
        setError(`${title}: ${message}`);
      }
    } catch (err) {
      const { title, message } = getErrorMessage(err, 'AUTH.RECUPERAR_PASSWORD');
      setError(`${title}: ${message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleResetearContrasena = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Validar requisitos de la contraseña
    if (!isPasswordValid(nuevaContrasena)) {
      setError('La contraseña no cumple con los requisitos mínimos de seguridad');
      return;
    }

    if (nuevaContrasena !== confirmarContrasena) {
      setError('Las contraseñas no coinciden');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/recuperar-contrasena/resetear`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, nuevaContrasena })
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess('¡Contraseña actualizada exitosamente!');
        setTimeout(() => {
          handleClose();
          navigate('/login');
        }, 2000);
      } else {
        // Usar mensaje específico del backend o el sistema de mensajes de error
        const errorObj = { response: { data, status: response.status } };
        const { title, message } = getErrorMessage(errorObj, 'AUTH.RECUPERAR_PASSWORD');
        setError(`${title}: ${message}`);
      }
    } catch (err) {
      const { title, message } = getErrorMessage(err, 'AUTH.RECUPERAR_PASSWORD');
      setError(`${title}: ${message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal 
      show={show} 
      onHide={handleClose} 
      centered 
      backdrop="static"
      className={`recuperar-modal ${isDarkMode ? 'dark-mode' : ''} ${isTransitioning ? 'transitioning' : ''}`}
    >
      <Modal.Header closeButton className="border-0 pb-0">
        <div className="w-100">
          <div className="recuperar-header-content">
            <div className="recuperar-icon-main">
              <i className="bi bi-shield-lock-fill"></i>
            </div>
            <Modal.Title className="recuperar-title">
              Recuperar Contraseña
            </Modal.Title>
            <p className="recuperar-subtitle">
              {step === 1 && 'Ingresa tu DNI y confirma tu correo'}
              {step === 2 && 'Verifica tu identidad'}
              {step === 3 && 'Crea una nueva contraseña'}
            </p>
          </div>
        </div>
      </Modal.Header>

      <Modal.Body className="px-4 pb-4">
        {/* Step 1: Solicitar código */}
        {step === 1 && (
          <Form onSubmit={handleBuscarEmailPorDni} className="recuperar-form">
            <div className="step-icon-container">
              <i className="bi bi-person-vcard-fill"></i>
            </div>

            {error && (
              <div className="alert-custom alert-danger">
                <i className="bi bi-exclamation-circle-fill me-2"></i>
                {error}
              </div>
            )}
            {success && (
              <div className="alert-custom alert-success">
                <i className="bi bi-check-circle-fill me-2"></i>
                {success}
              </div>
            )}

            <Form.Group className="form-group-custom">
              <Form.Label>
                <i className="bi bi-card-text me-2"></i>
                DNI
              </Form.Label>
              <div className="input-wrapper-custom">
                <Form.Control
                  type="text"
                  placeholder="Ej: 30123456"
                  value={dni}
                  onChange={(e) => {
                    setDni(e.target.value.replace(/\D/g, '').slice(0, 10));
                    if (email) {
                      setEmail('');
                      setEmailConfirmado(false);
                    }
                  }}
                  required
                  disabled={loading}
                  autoFocus
                  className="input-custom"
                />
                <div className="input-icon-custom">
                  <i className="bi bi-person-badge"></i>
                </div>
              </div>
              <Form.Text className="help-text">
                Buscaremos el correo asociado para que puedas confirmarlo
              </Form.Text>
            </Form.Group>

            {email && (
              <Form.Group className="form-group-custom">
                <Form.Label>
                  <i className="bi bi-envelope-check me-2"></i>
                  Correo asociado al DNI
                </Form.Label>
                <div className="input-wrapper-custom">
                  <Form.Control
                    type="email"
                    value={email}
                    readOnly
                    disabled
                    className="input-custom"
                  />
                  <div className="input-icon-custom">
                    <i className="bi bi-at"></i>
                  </div>
                </div>
                <Form.Text className="help-text">
                  ¿Es correcto este correo?
                </Form.Text>
              </Form.Group>
            )}

            <button 
              type="submit" 
              className={`btn-custom btn-primary ${loading ? 'loading' : ''}`}
              disabled={loading || !esDniValidoParaRecuperacion(dni)}
            >
              {loading ? (
                <>
                  <span className="spinner-custom"></span>
                  Buscando...
                </>
              ) : (
                <>
                  <i className="bi bi-search"></i>
                  Buscar correo
                </>
              )}
            </button>

            {canConfirmEmail && (
              <>
                <button
                  type="button"
                  className={`btn-custom btn-success ${loading ? 'loading' : ''}`}
                  onClick={handleConfirmarEmailYEnviarCodigo}
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="spinner-custom"></span>
                      Enviando...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-send-fill"></i>
                      Sí, enviar código a este correo
                    </>
                  )}
                </button>

                <button
                  type="button"
                  className="btn-custom btn-link"
                  onClick={() => {
                    setEmail('');
                    setEmailConfirmado(false);
                    setSuccess('');
                    setError('');
                  }}
                  disabled={loading}
                >
                  <i className="bi bi-x-circle"></i>
                  No es correcto
                </button>
              </>
            )}
          </Form>
        )}


        {/* Step 2: Verificar código */}
        {step === 2 && (
          <Form onSubmit={handleVerificarCodigo} className="recuperar-form">
            <div className="step-icon-container">
              <i className="bi bi-shield-check"></i>
            </div>
            
            <div className="text-center mb-4">
              <p className="email-sent-to">
                Código enviado a: <strong>{email}</strong>
              </p>
              {demoCodeHint && (
                <div className="alert alert-info py-2 px-3 mt-2 mb-0 small">
                  <i className="bi bi-info-circle-fill me-1"></i>
                  <strong>Modo Demo (SMTP simulado):</strong> código generado <code>{demoCodeHint}</code>
                </div>
              )}
            </div>

            {error && (
              <div className="alert-custom alert-danger">
                <i className="bi bi-exclamation-circle-fill me-2"></i>
                {error}
              </div>
            )}
            {success && (
              <div className="alert-custom alert-success">
                <i className="bi bi-check-circle-fill me-2"></i>
                {success}
              </div>
            )}

            <Form.Group className="form-group-custom">
              <Form.Label>
                <i className="bi bi-hash me-2"></i>
                Código de Verificación
              </Form.Label>
              <Form.Control
                type="text"
                placeholder="000000"
                value={codigo}
                onChange={(e) => setCodigo(e.target.value.replace(/\D/g, '').slice(0, 6))}
                required
                disabled={loading}
                autoFocus
                className="input-custom code-input"
                maxLength={6}
              />
              <Form.Text className="help-text">
                <i className="bi bi-clock-history me-1"></i>
                El código expira en 15 minutos
              </Form.Text>
            </Form.Group>

            <button 
              type="submit" 
              className={`btn-custom btn-primary ${loading ? 'loading' : ''}`}
              disabled={loading || codigo.length !== 6}
            >
              {loading ? (
                <>
                  <span className="spinner-custom"></span>
                  Verificando...
                </>
              ) : (
                <>
                  <i className="bi bi-check-circle-fill"></i>
                  Verificar Código
                </>
              )}
            </button>

            <button 
              type="button"
              className="btn-custom btn-link"
              onClick={() => {
                setStep(1);
                setEmailConfirmado(false);
              }}
              disabled={loading}
            >
              <i className="bi bi-arrow-left"></i>
              Volver a solicitar código
            </button>
          </Form>
        )}


        {/* Step 3: Nueva contraseña */}
        {step === 3 && (
          <Form onSubmit={handleResetearContrasena} className="recuperar-form">
            <div className="step-icon-container">
              <i className="bi bi-lock-fill"></i>
            </div>

            {error && (
              <div className="alert-custom alert-danger">
                <i className="bi bi-exclamation-circle-fill me-2"></i>
                {error}
              </div>
            )}
            {success && (
              <div className="alert-custom alert-success">
                <i className="bi bi-check-circle-fill me-2"></i>
                {success}
              </div>
            )}

            <Form.Group className="form-group-custom">
              <Form.Label>
                <i className="bi bi-key me-2"></i>
                Nueva Contraseña
              </Form.Label>
              <div className="input-wrapper-custom password-wrapper">
                <Form.Control
                  type={showPassword ? "text" : "password"}
                  placeholder="Mínimo 8 caracteres"
                  value={nuevaContrasena}
                  onChange={(e) => setNuevaContrasena(e.target.value)}
                  required
                  disabled={loading}
                  autoFocus
                  minLength={8}
                  className="input-custom"
                />
                <button
                  type="button"
                  className="password-toggle-custom"
                  onClick={() => setShowPassword(!showPassword)}
                  tabIndex={-1}
                >
                  <i className={`bi ${showPassword ? 'bi-eye-slash-fill' : 'bi-eye-fill'}`}></i>
                </button>
              </div>
              
              {nuevaContrasena && (
                <div className="password-strength mt-2">
                  <ProgressBar 
                    now={passwordStrength.strength === 'weak' ? 33 : passwordStrength.strength === 'medium' ? 66 : 100} 
                    variant={passwordStrength.strength === 'weak' ? 'danger' : passwordStrength.strength === 'medium' ? 'warning' : 'success'}
                    className="mb-1"
                    style={{ height: '8px' }}
                  />
                  <small style={{ color: passwordStrength.color }}>
                    Fortaleza: {passwordStrength.label}
                  </small>
                  
                  {/* Indicadores de requisitos */}
                  <div className="password-requirements mt-2" style={{ fontSize: '0.875rem' }}>
                    <div style={{ color: passwordRequirements.hasMinLength ? '#28a745' : '#dc3545' }}>
                      <i className={`bi bi-${passwordRequirements.hasMinLength ? 'check-circle-fill' : 'x-circle-fill'} me-1`}></i>
                      Mínimo 8 caracteres
                    </div>
                    <div style={{ color: passwordRequirements.hasUppercase ? '#28a745' : '#dc3545' }}>
                      <i className={`bi bi-${passwordRequirements.hasUppercase ? 'check-circle-fill' : 'x-circle-fill'} me-1`}></i>
                      Al menos una mayúscula
                    </div>
                    <div style={{ color: passwordRequirements.hasLowercase ? '#28a745' : '#dc3545' }}>
                      <i className={`bi bi-${passwordRequirements.hasLowercase ? 'check-circle-fill' : 'x-circle-fill'} me-1`}></i>
                      Al menos una minúscula
                    </div>
                    <div style={{ color: passwordRequirements.hasNumber ? '#28a745' : '#dc3545' }}>
                      <i className={`bi bi-${passwordRequirements.hasNumber ? 'check-circle-fill' : 'x-circle-fill'} me-1`}></i>
                      Al menos un número
                    </div>
                  </div>
                </div>
              )}
            </Form.Group>

            <Form.Group className="form-group-custom">
              <Form.Label>
                <i className="bi bi-check2-circle me-2"></i>
                Confirmar Contraseña
              </Form.Label>
              <div className="input-wrapper-custom password-wrapper">
                <Form.Control
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Repite la contraseña"
                  value={confirmarContrasena}
                  onChange={(e) => setConfirmarContrasena(e.target.value)}
                  required
                  disabled={loading}
                  minLength={8}
                  className="input-custom"
                />
                <button
                  type="button"
                  className="password-toggle-custom"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  tabIndex={-1}
                >
                  <i className={`bi ${showConfirmPassword ? 'bi-eye-slash-fill' : 'bi-eye-fill'}`}></i>
                </button>
              </div>
            </Form.Group>

            <button 
              type="submit" 
              className={`btn-custom btn-success ${loading ? 'loading' : ''}`}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner-custom"></span>
                  Actualizando...
                </>
              ) : (
                <>
                  <i className="bi bi-check-circle-fill"></i>
                  Cambiar Contraseña
                </>
              )}
            </button>
          </Form>
        )}

        {/* Indicador de pasos mejorado */}
        <div className="recuperar-steps">
          <div className={`recuperar-step ${step >= 1 ? 'active' : ''} ${step > 1 ? 'completed' : ''}`}>
            <div className="recuperar-step-circle">
              {step > 1 ? <i className="bi bi-check-lg"></i> : '1'}
            </div>
            <div className="recuperar-step-label">DNI</div>
          </div>
          
          <div className={`recuperar-step-line ${step > 1 ? 'active' : ''}`}></div>
          
          <div className={`recuperar-step ${step >= 2 ? 'active' : ''} ${step > 2 ? 'completed' : ''}`}>
            <div className="recuperar-step-circle">
              {step > 2 ? <i className="bi bi-check-lg"></i> : '2'}
            </div>
            <div className="recuperar-step-label">Código</div>
          </div>
          
          <div className={`recuperar-step-line ${step > 2 ? 'active' : ''}`}></div>
          
          <div className={`recuperar-step ${step >= 3 ? 'active' : ''}`}>
            <div className="recuperar-step-circle">3</div>
            <div className="recuperar-step-label">Nueva</div>
          </div>
        </div>
      </Modal.Body>
    </Modal>
  );
}
