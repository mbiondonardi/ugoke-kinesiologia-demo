import { useState, useEffect } from 'react';
import { Modal, Form, Button, Alert } from 'react-bootstrap';
import { updateProfile } from '../services/authService';
import { useAuth } from '../store/authStore';
import { getErrorMessage } from '../utils/errorMessages';

export default function EditProfileModal({ show, onHide }) {
  const user = useAuth(state => state.user);
  const updateUser = useAuth(state => state.updateUser);
  
  const [formData, setFormData] = useState({
    nombre: '',
    apellido: '',
    email: '',
    telefono: ''
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Cargar datos del usuario cuando se abre el modal
  useEffect(() => {
    if (show && user) {
      setFormData({
        nombre: user.nombre || '',
        apellido: user.apellido || '',
        email: user.email || '',
        telefono: user.telefono || ''
      });
      setError('');
    }
  }, [show, user]);

  // Limpiar backdrops cuando el modal se cierra completamente
  const handleModalExited = () => {
    // Solo limpiar estilos del body, NO manipular el DOM directamente
    document.body.classList.remove('modal-open');
    document.body.style.overflow = '';
    document.body.style.paddingRight = '';
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validaciones
    if (!formData.nombre.trim() || !formData.apellido.trim()) {
      setError('Nombre y apellido son obligatorios');
      return;
    }

    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setError('Email inválido');
      return;
    }

    try {
      setLoading(true);
      const response = await updateProfile(formData);
      
      // Actualizar el usuario en el store
      updateUser(response.user);
      
      // Cerrar modal INMEDIATAMENTE
      onHide();
      
    } catch (err) {
      console.error('Error al actualizar perfil:', err);
      const { title, message } = getErrorMessage(err, 'PERFIL.ACTUALIZAR');
      setError(`${title}: ${message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal 
      show={show} 
      onHide={onHide} 
      onExited={handleModalExited}
      centered 
      className="ugoke-modal"
      animation={true}
    >
      <Modal.Header closeButton>
        <Modal.Title>
          <i className="bi bi-pencil-square"></i>
          Editar Perfil
        </Modal.Title>
      </Modal.Header>
      
      <Modal.Body>
        {error && (
          <Alert variant="danger" dismissible onClose={() => setError('')}>
            <i className="bi bi-exclamation-triangle-fill"></i>
            {error}
          </Alert>
        )}

        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3">
            <Form.Label>
              <i className="bi bi-person"></i>
              Nombre <span className="text-danger">*</span>
            </Form.Label>
            <Form.Control
              type="text"
              name="nombre"
              value={formData.nombre}
              onChange={handleChange}
              placeholder="Ingresa tu nombre"
              required
              disabled={loading}
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>
              <i className="bi bi-person"></i>
              Apellido <span className="text-danger">*</span>
            </Form.Label>
            <Form.Control
              type="text"
              name="apellido"
              value={formData.apellido}
              onChange={handleChange}
              placeholder="Ingresa tu apellido"
              required
              disabled={loading}
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>
              <i className="bi bi-envelope"></i>
              Email
            </Form.Label>
            <Form.Control
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="ejemplo@correo.com"
              disabled={loading}
            />
            <Form.Text className="text-muted">
              <i className="bi bi-info-circle"></i>
              Asegúrate de ingresar un email válido
            </Form.Text>
          </Form.Group>

          <Form.Group className="mb-4">
            <Form.Label>
              <i className="bi bi-telephone"></i>
              Teléfono
            </Form.Label>
            <Form.Control
              type="tel"
              name="telefono"
              value={formData.telefono}
              onChange={handleChange}
              placeholder="Ej: 351 234-5678"
              disabled={loading}
            />
          </Form.Group>

          <div className="modal-footer">
            <Button 
              variant="secondary" 
              onClick={onHide}
              disabled={loading}
            >
              Cancelar
            </Button>
            <Button 
              variant="primary" 
              type="submit"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                  {' '}Guardando...
                </>
              ) : (
                <>
                  <i className="bi bi-check-lg"></i>
                  {' '}Guardar Cambios
                </>
              )}
            </Button>
          </div>
        </Form>
      </Modal.Body>
    </Modal>
  );
}
