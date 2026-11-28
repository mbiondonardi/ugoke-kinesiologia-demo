import { useState, useEffect } from 'react';
import { Modal, Form, Button, Alert, Row, Col, Card } from 'react-bootstrap';

const DIAS_SEMANA = [
  { value: 1, label: 'Lunes' },
  { value: 2, label: 'Martes' },
  { value: 3, label: 'Miércoles' },
  { value: 4, label: 'Jueves' },
  { value: 5, label: 'Viernes' },
  { value: 6, label: 'Sábado' },
  { value: 0, label: 'Domingo' }
];

export default function SucursalFormModal({ 
  show, 
  onHide, 
  onSave, 
  sucursales = [],
  sucursalEditando = null,
  profesionalId 
}) {
  const [formData, setFormData] = useState({
    sucursalId: '',
    nombreNueva: '',
    direccionNueva: '',
    diasAtencion: [],
    horaInicio: '08:00',
    horaFin: '20:00',
    horariosPorDia: null
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [modoCrearNueva, setModoCrearNueva] = useState(false);
  const [horariosPersonalizados, setHorariosPersonalizados] = useState(false);

  // Normalizar horarios: convertir objetos simples a arrays
  const normalizarHorarios = (horarios) => {
    if (!horarios) return null;
    
    const normalizados = {};
    for (const dia in horarios) {
      const horario = horarios[dia];
      if (Array.isArray(horario)) {
        normalizados[dia] = horario;
      } else if (horario.inicio && horario.fin) {
        normalizados[dia] = [horario];
      }
    }
    return Object.keys(normalizados).length > 0 ? normalizados : null;
  };

  // Cargar datos cuando se edita
  useEffect(() => {
    if (show) {
      if (sucursalEditando) {
        const tieneHorariosPorDia = sucursalEditando.horariosPorDia !== null && 
                                     sucursalEditando.horariosPorDia !== undefined;
        
        setFormData({
          sucursalId: sucursalEditando.sucursalId,
          nombreNueva: '',
          direccionNueva: '',
          diasAtencion: sucursalEditando.diasAtencion || [],
          horaInicio: sucursalEditando.horaInicio || '08:00',
          horaFin: sucursalEditando.horaFin || '20:00',
          horariosPorDia: normalizarHorarios(sucursalEditando.horariosPorDia)
        });
        setModoCrearNueva(false);
        setHorariosPersonalizados(tieneHorariosPorDia);
      } else {
        setFormData({
          sucursalId: '',
          nombreNueva: '',
          direccionNueva: '',
          diasAtencion: [1, 2, 3, 4, 5],
          horaInicio: '08:00',
          horaFin: '20:00',
          horariosPorDia: null
        });
        setModoCrearNueva(false);
        setHorariosPersonalizados(false);
      }
      setError('');
    }
  }, [show, sucursalEditando]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleDiaToggle = (dia) => {
    setFormData(prev => {
      const diasActuales = [...prev.diasAtencion];
      const index = diasActuales.indexOf(dia);
      
      if (index > -1) {
        diasActuales.splice(index, 1);
        
        if (prev.horariosPorDia) {
          const nuevosHorarios = { ...prev.horariosPorDia };
          delete nuevosHorarios[dia];
          return {
            ...prev,
            diasAtencion: diasActuales.sort((a, b) => a - b),
            horariosPorDia: Object.keys(nuevosHorarios).length > 0 ? nuevosHorarios : null
          };
        }
      } else {
        diasActuales.push(dia);
        
        if (prev.horariosPorDia) {
          const nuevosHorarios = { 
            ...prev.horariosPorDia,
            [dia]: [{ inicio: prev.horaInicio, fin: prev.horaFin }]
          };
          return {
            ...prev,
            diasAtencion: diasActuales.sort((a, b) => a - b),
            horariosPorDia: nuevosHorarios
          };
        }
      }
      
      return {
        ...prev,
        diasAtencion: diasActuales.sort((a, b) => a - b)
      };
    });
  };

  const toggleHorariosPersonalizados = () => {
    setHorariosPersonalizados(prev => {
      const nuevo = !prev;
      
      if (nuevo) {
        const horariosPorDia = {};
        formData.diasAtencion.forEach(dia => {
          horariosPorDia[dia] = [{ inicio: formData.horaInicio, fin: formData.horaFin }];
        });
        setFormData(prev => ({
          ...prev,
          horariosPorDia
        }));
      } else {
        setFormData(prev => ({
          ...prev,
          horariosPorDia: null
        }));
      }
      
      return nuevo;
    });
  };

  const handleHorarioDiaChange = (dia, franjaIndex, campo, valor) => {
    setFormData(prev => {
      const nuevosHorarios = { ...prev.horariosPorDia };
      const franjas = [...(nuevosHorarios[dia] || [])];
      franjas[franjaIndex] = {
        ...franjas[franjaIndex],
        [campo]: valor
      };
      nuevosHorarios[dia] = franjas;
      
      return {
        ...prev,
        horariosPorDia: nuevosHorarios
      };
    });
  };

  const agregarFranjaDia = (dia) => {
    setFormData(prev => {
      const nuevosHorarios = { ...prev.horariosPorDia };
      const franjasActuales = nuevosHorarios[dia] || [];
      
      const ultimaFranja = franjasActuales[franjasActuales.length - 1];
      const nuevaFranja = ultimaFranja 
        ? { inicio: ultimaFranja.fin, fin: '20:00' }
        : { inicio: '08:00', fin: '20:00' };
      
      nuevosHorarios[dia] = [...franjasActuales, nuevaFranja];
      
      return {
        ...prev,
        horariosPorDia: nuevosHorarios
      };
    });
  };

  const eliminarFranjaDia = (dia, franjaIndex) => {
    setFormData(prev => {
      const nuevosHorarios = { ...prev.horariosPorDia };
      const franjas = [...(nuevosHorarios[dia] || [])];
      
      if (franjas.length <= 1) {
        return prev;
      }
      
      franjas.splice(franjaIndex, 1);
      nuevosHorarios[dia] = franjas;
      
      return {
        ...prev,
        horariosPorDia: nuevosHorarios
      };
    });
  };

  const validarFormulario = () => {
    if (modoCrearNueva) {
      if (!formData.nombreNueva.trim()) {
        setError('Debe ingresar el nombre de la sucursal');
        return false;
      }
    } else {
      if (!formData.sucursalId && !sucursalEditando) {
        setError('Debe seleccionar una sucursal');
        return false;
      }
    }

    if (formData.diasAtencion.length === 0) {
      setError('Debe seleccionar al menos un día de atención');
      return false;
    }

    if (horariosPersonalizados && formData.horariosPorDia) {
      for (const dia of formData.diasAtencion) {
        const franjas = formData.horariosPorDia[dia] || [];
        
        if (franjas.length === 0) {
          const nombreDia = DIAS_SEMANA.find(d => d.value === dia)?.label || dia;
          setError(`Debe especificar al menos una franja horaria para ${nombreDia}`);
          return false;
        }
        
        for (let i = 0; i < franjas.length; i++) {
          const franja = franjas[i];
          if (!franja.inicio || !franja.fin) {
            const nombreDia = DIAS_SEMANA.find(d => d.value === dia)?.label || dia;
            setError(`Debe especificar horario completo para ${nombreDia}`);
            return false;
          }
          
          const [horaI, minI] = franja.inicio.split(':').map(Number);
          const [horaF, minF] = franja.fin.split(':').map(Number);
          
          if (horaF < horaI || (horaF === horaI && minF <= minI)) {
            const nombreDia = DIAS_SEMANA.find(d => d.value === dia)?.label || dia;
            setError(`El horario de ${nombreDia} (franja ${i + 1}) es inválido`);
            return false;
          }
          
          for (let j = i + 1; j < franjas.length; j++) {
            const otraFranja = franjas[j];
            const [horaI2, minI2] = otraFranja.inicio.split(':').map(Number);
            const [horaF2, minF2] = otraFranja.fin.split(':').map(Number);
            
            const inicio1 = horaI * 60 + minI;
            const fin1 = horaF * 60 + minF;
            const inicio2 = horaI2 * 60 + minI2;
            const fin2 = horaF2 * 60 + minF2;
            
            if ((inicio1 >= inicio2 && inicio1 < fin2) ||
                (fin1 > inicio2 && fin1 <= fin2) ||
                (inicio2 >= inicio1 && inicio2 < fin1) ||
                (fin2 > inicio1 && fin2 <= fin1)) {
              const nombreDia = DIAS_SEMANA.find(d => d.value === dia)?.label || dia;
              setError(`Las franjas horarias de ${nombreDia} se superponen`);
              return false;
            }
          }
        }
      }
    } else {
      if (!formData.horaInicio || !formData.horaFin) {
        setError('Debe especificar horario de inicio y fin');
        return false;
      }

      const [horaI, minI] = formData.horaInicio.split(':').map(Number);
      const [horaF, minF] = formData.horaFin.split(':').map(Number);
      
      if (horaF < horaI || (horaF === horaI && minF <= minI)) {
        setError('La hora de fin debe ser posterior a la hora de inicio');
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!validarFormulario()) {
      return;
    }

    setLoading(true);

    try {
      const dataToSave = {
        ...formData,
        profesionalId,
        sucursalId: modoCrearNueva ? null : parseInt(formData.sucursalId),
        crearNueva: modoCrearNueva,
        nombreNueva: modoCrearNueva ? formData.nombreNueva : undefined,
        direccionNueva: modoCrearNueva ? formData.direccionNueva : undefined,
        horariosPorDia: horariosPersonalizados ? formData.horariosPorDia : null
      };

      await onSave(dataToSave, sucursalEditando?.id);
      onHide();
    } catch (err) {
      console.error('Error al guardar sucursal:', err);
      setError(err.response?.data?.error || err.message || 'Error al guardar la sucursal');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal show={show} onHide={onHide} size="lg" centered>
      <Modal.Header closeButton>
        <Modal.Title>
          <i className="bi bi-building me-2"></i>
          {sucursalEditando ? 'Editar Sucursal' : 'Agregar Sucursal'}
        </Modal.Title>
      </Modal.Header>

      <Form onSubmit={handleSubmit}>
        <Modal.Body style={{ maxHeight: '70vh', overflowY: 'auto' }}>
          {error && (
            <Alert variant="danger" dismissible onClose={() => setError('')}>
              <i className="bi bi-exclamation-triangle me-2"></i>
              {error}
            </Alert>
          )}

          {!sucursalEditando && (
            <div className="mb-3">
              <div className="btn-group w-100" role="group">
                <button
                  type="button"
                  className={`btn ${!modoCrearNueva ? 'btn-primary' : 'btn-outline-secondary'}`}
                  onClick={() => setModoCrearNueva(false)}
                  disabled={loading}
                >
                  <i className="bi bi-list-check me-2"></i>
                  Seleccionar Existente
                </button>
                <button
                  type="button"
                  className={`btn ${modoCrearNueva ? 'btn-primary' : 'btn-outline-secondary'}`}
                  onClick={() => setModoCrearNueva(true)}
                  disabled={loading}
                >
                  <i className="bi bi-plus-circle me-2"></i>
                  Crear Nueva
                </button>
              </div>
            </div>
          )}

          {!modoCrearNueva && !sucursalEditando && (
            <Form.Group className="mb-3">
              <Form.Label>
                <i className="bi bi-building me-2"></i>
                Sucursal
              </Form.Label>
              <Form.Select
                name="sucursalId"
                value={formData.sucursalId}
                onChange={handleChange}
                disabled={loading}
                required
              >
                <option value="">Seleccione una sucursal...</option>
                {sucursales.map(suc => (
                  <option key={suc.id} value={suc.id}>
                    {suc.nombre} - {suc.direccion}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
          )}

          {modoCrearNueva && !sucursalEditando && (
            <>
              <Form.Group className="mb-3">
                <Form.Label>
                  <i className="bi bi-building me-2"></i>
                  Nombre de la Sucursal *
                </Form.Label>
                <Form.Control
                  type="text"
                  name="nombreNueva"
                  value={formData.nombreNueva}
                  onChange={handleChange}
                  placeholder="Ej: Centro, Zona Norte, etc."
                  disabled={loading}
                  required
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>
                  <i className="bi bi-geo-alt me-2"></i>
                  Dirección
                </Form.Label>
                <Form.Control
                  type="text"
                  name="direccionNueva"
                  value={formData.direccionNueva}
                  onChange={handleChange}
                  placeholder="Dirección completa de la sucursal"
                  disabled={loading}
                />
              </Form.Group>
            </>
          )}

          <Form.Group className="mb-3">
            <Form.Label>
              <i className="bi bi-calendar-week me-2"></i>
              Días de Atención *
            </Form.Label>
            <div className="d-flex flex-wrap gap-2">
              {DIAS_SEMANA.map(dia => (
                <Button
                  key={dia.value}
                  type="button"
                  variant={formData.diasAtencion.includes(dia.value) ? 'primary' : 'outline-secondary'}
                  size="sm"
                  onClick={() => handleDiaToggle(dia.value)}
                  disabled={loading}
                >
                  {dia.label}
                </Button>
              ))}
            </div>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Check
              type="switch"
              id="horarios-personalizados-switch"
              label="Horarios diferentes por día"
              checked={horariosPersonalizados}
              onChange={toggleHorariosPersonalizados}
              disabled={loading || formData.diasAtencion.length === 0}
            />
            <Form.Text className="text-muted">
              {horariosPersonalizados 
                ? 'Cada día puede tener uno o más horarios (ej: mañana y tarde)'
                : 'Se usará el mismo horario para todos los días'
              }
            </Form.Text>
          </Form.Group>

          {!horariosPersonalizados ? (
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>
                    <i className="bi bi-clock me-2"></i>
                    Hora de Inicio *
                  </Form.Label>
                  <Form.Control
                    type="time"
                    name="horaInicio"
                    value={formData.horaInicio}
                    onChange={handleChange}
                    disabled={loading}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>
                    <i className="bi bi-clock me-2"></i>
                    Hora de Fin *
                  </Form.Label>
                  <Form.Control
                    type="time"
                    name="horaFin"
                    value={formData.horaFin}
                    onChange={handleChange}
                    disabled={loading}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>
          ) : (
            <Card className="mb-3">
              <Card.Header>
                <i className="bi bi-clock-history me-2"></i>
                Horarios por Día
              </Card.Header>
              <Card.Body>
                {formData.diasAtencion.sort((a, b) => a - b).map(dia => {
                  const nombreDia = DIAS_SEMANA.find(d => d.value === dia)?.label || '';
                  const franjas = formData.horariosPorDia?.[dia] || [{ inicio: '08:00', fin: '20:00' }];
                  
                  return (
                    <div key={dia} className="mb-3 border-bottom pb-3">
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <strong>{nombreDia}</strong>
                        <Button
                          variant="outline-success"
                          size="sm"
                          onClick={() => agregarFranjaDia(dia)}
                          disabled={loading}
                        >
                          <i className="bi bi-plus-circle me-1"></i>
                          Agregar franja
                        </Button>
                      </div>
                      
                      {franjas.map((franja, index) => (
                        <Row key={index} className="mb-2 align-items-center">
                          <Col xs={1} className="text-center">
                            <small className="text-muted">{index + 1}</small>
                          </Col>
                          <Col xs={4}>
                            <Form.Control
                              type="time"
                              value={franja.inicio}
                              onChange={(e) => handleHorarioDiaChange(dia, index, 'inicio', e.target.value)}
                              disabled={loading}
                              size="sm"
                              required
                            />
                          </Col>
                          <Col xs={1} className="text-center px-0">
                            <span className="text-muted small">a</span>
                          </Col>
                          <Col xs={4}>
                            <Form.Control
                              type="time"
                              value={franja.fin}
                              onChange={(e) => handleHorarioDiaChange(dia, index, 'fin', e.target.value)}
                              disabled={loading}
                              size="sm"
                              required
                            />
                          </Col>
                          <Col xs={2}>
                            {franjas.length > 1 && (
                              <Button
                                variant="outline-danger"
                                size="sm"
                                onClick={() => eliminarFranjaDia(dia, index)}
                                disabled={loading}
                              >
                                <i className="bi bi-trash"></i>
                              </Button>
                            )}
                          </Col>
                        </Row>
                      ))}
                    </div>
                  );
                })}
              </Card.Body>
            </Card>
          )}

          <Alert variant="info" className="mb-0">
            <i className="bi bi-info-circle me-2"></i>
            Los turnos se generarán automáticamente según estos horarios.
            La duración de cada turno es de 45 minutos.
            {horariosPersonalizados && ' Puedes agregar múltiples franjas por día (ej: 8-12 y 16-20).'}
          </Alert>
        </Modal.Body>

        <Modal.Footer>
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
                <span className="spinner-border spinner-border-sm me-2" />
                Guardando...
              </>
            ) : (
              <>
                <i className="bi bi-check-circle me-2"></i>
                Guardar
              </>
            )}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}
