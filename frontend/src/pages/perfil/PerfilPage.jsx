import { useState } from 'react';
import { Container, Card, Button, Row, Col } from 'react-bootstrap';
import { useAuth } from '../../store/authStore';
import ChangePasswordModal from '../../components/ChangePasswordModal';
import EditProfileModal from '../../components/EditProfileModal';
import SucursalesSection from './SucursalesSection';
import './PerfilPage.css';

export default function PerfilPage() {
  const user = useAuth(state => state.user);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [showEditProfile, setShowEditProfile] = useState(false);

  if (!user) {
    return (
      <Container className="mt-5">
        <Card>
          <Card.Body>
            <Card.Title>Error</Card.Title>
            <Card.Text>No hay usuario autenticado</Card.Text>
          </Card.Body>
        </Card>
      </Container>
    );
  }

  return (
    <Container className="mt-4 perfil-page">
  <h2 className="display-5 mb-4 text-gradient fw-bold">Mi Perfil</h2>
      <Row>
        {/* Columna izquierda - Información Personal */}
        <Col lg={8} md={12}>
          <Card className="shadow-sm">
            <Card.Header className="perfil-titulo d-flex justify-content-between align-items-center">
              <h5 className="mb-0">
                <i className="bi bi-person-circle me-2"></i>
                Información Personal
              </h5>
              {/* Solo mostrar botón de editar para profesionales */}
              {user?.rol === 'profesional' && (
                <button 
                  className="perfil-edit-btn"
                  onClick={() => setShowEditProfile(true)}
                  aria-label="Editar perfil"
                >
                  <i className="bi bi-pencil-square"></i>
                  <span>Editar</span>
                </button>
              )}
            </Card.Header>
            <Card.Body>
              <div className="perfil-info">
                <div className="info-row">
                  <strong>Nombre:</strong>
                  <span>{user.nombre || 'No especificado'}</span>
                </div>
                <div className="info-row">
                  <strong>Apellido:</strong>
                  <span>{user.apellido || 'No especificado'}</span>
                </div>
                <div className="info-row">
                  <strong>DNI:</strong>
                  <span>{user.dni}</span>
                </div>
                <div className="info-row">
                  <strong>Email:</strong>
                  <span>{user.email || 'No especificado'}</span>
                </div>
                <div className="info-row">
                  <strong>Teléfono:</strong>
                  <span>{user.telefono || 'No especificado'}</span>
                </div>
                <div className="info-row">
                  <strong>Rol:</strong>
                  <span className="badge bg-info text-dark">
                    {user.rol === 'profesional' ? 'Profesional' : 
                     user.rol === 'paciente' ? 'Paciente' : 
                     user.rol}
                  </span>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        {/* Columna derecha - Seguridad */}
        <Col lg={4} md={12}>
          <Card className="shadow-sm">
            <Card.Header className="bg-secondary text-white">
              <h5 className="mb-0">
                <i className="bi bi-shield-lock me-2"></i>
                Seguridad
              </h5>
            </Card.Header>
            <Card.Body>
              <p className="text-muted">
                Mantén tu cuenta segura cambiando tu contraseña regularmente.
              </p>
              {user?.rol === 'paciente' && (
                <div className="alert alert-info mb-3">
                  <i className="bi bi-info-circle-fill me-2"></i>
                  <strong>Recuerda:</strong> Es importante cambiar tu contraseña por seguridad.
                </div>
              )}
              <Button 
                variant="primary" 
                onClick={() => setShowChangePassword(true)}
                className="d-flex align-items-center gap-2"
              >
                <i className="bi bi-key"></i>
                Cambiar Contraseña
              </Button>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Sección de Sucursales - Solo para profesionales */}
      {user?.rol === 'profesional' && user?.profesionalId && (
        <Row className="mt-4">
          <Col xs={12}>
            <SucursalesSection profesionalId={user.profesionalId} />
          </Col>
        </Row>
      )}

      <ChangePasswordModal 
        show={showChangePassword}
        onHide={() => setShowChangePassword(false)}
        isFirstLogin={false}
      />

      {/* Modal de edición solo se muestra para profesionales */}
      {user?.rol === 'profesional' && (
        <EditProfileModal 
          show={showEditProfile}
          onHide={() => setShowEditProfile(false)}
        />
      )}
    </Container>
  );
}
