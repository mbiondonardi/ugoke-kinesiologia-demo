import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import PacienteCard from './components/PacienteCard';
import PacienteFormModal from './components/PacienteFormModal';
import SesionFormModal from './components/SesionFormModal';
import Pagination from './components/Pagination';
import Button from '../../components/Button';
import {
  getPacientes,
  getPacienteById,
  createPaciente,
  updatePaciente,
  deletePaciente
} from '../../services/pacientesService';
import { createSesion } from '../../services/sesionesService';
import { usePagination } from './hooks/usePagination';
import './Pacientes.css';
import ConfirmRegistroDialog from '../../components/ConfirmRegistroDialog';
import ConfirmDeleteDialog from '../../components/ConfirmDeleteDialog';
import ErrorDialog from '../../components/ErrorDialog';
import SuccessDialog from '../../components/SuccessDialog';
import EstadoDot from './components/EstadoDot';
import FilterBar from '../../components/FilterBar';
import { startsWithIgnoringAccents } from '../../utils/textUtils';
import { getErrorMessage } from '../../utils/errorMessages';

const PacientesPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [selectedPaciente, setSelectedPaciente] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [showSessionForm, setShowSessionForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  // Estados para tabs y edición por tab
  const [activeTab, setActiveTab] = useState(0);
  const [editTab, setEditTab] = useState(0);
  const [pacientes, setPacientes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sesionesKey, setSesionesKey] = useState(0); // Para forzar recarga de sesiones

  const [confirmDelete, setConfirmDelete] = useState({ show: false, paciente: null });
  const [confirmSave, setConfirmSave] = useState({ show: false, mode: 'create', data: null }); // NUEVO
  const [errorState, setErrorState] = useState({ show: false, title: '', message: '' }); // NUEVO: Para errores
  const [successState, setSuccessState] = useState({ show: false, title: '', message: '' }); // NUEVO: Para éxitos

  // Filtros
  const [filters, setFilters] = useState({
    dni: '',
    nombre: '',
    apellido: '',
    estado: ''
  });

  // Filtros iniciales para resetear
  const initialFilters = { dni: '', nombre: '', apellido: '', estado: '' };

  // Detectar parámetros de URL para filtros y acciones
  React.useEffect(() => {
    const params = new URLSearchParams(location.search);
    const estado = params.get('estado');
    const action = params.get('action');

    // Aplicar filtro de estado si viene en la URL
    if (estado) {
      setFilters(prev => ({ ...prev, estado: estado }));
    }

    // Abrir formulario si la acción es crear
    if (action === 'create') {
      setShowForm(true);
      setEditMode(false);
    }

    // Limpiar parámetros de la URL después de procesarlos (excepto pacienteId para view)
    if (estado || (action && action !== 'view')) {
      navigate(location.pathname, { replace: true });
    }
  }, [location.search]);

  // Manejar apertura automática del modal cuando vienen pacienteId y action=view
  React.useEffect(() => {
    const params = new URLSearchParams(location.search);
    const action = params.get('action');
    const pacienteId = params.get('pacienteId');
    const tab = params.get('tab');

    // Abrir modal de consulta si viene pacienteId y action=view Y ya se cargaron los pacientes
    if (action === 'view' && pacienteId && pacientes.length > 0 && !loading) {
      const paciente = pacientes.find(p => p.id === parseInt(pacienteId));
      if (paciente) {
        // Abrir el modal con el paciente seleccionado
        setSelectedPaciente({ 
          ...paciente, 
          id: paciente.id, 
          telefono: paciente.telefono || paciente.usuario?.telefono || paciente.contacto 
        });
        setEditMode(false);
        
        // Si viene el parámetro tab, cambiar a esa pestaña
        if (tab === 'turnos') {
          setActiveTab(3); // Pestaña de Turnos y Adherencia
        }
        
        // Limpiar parámetros después de abrir el modal
        navigate(location.pathname, { replace: true });
      }
    }
  }, [pacientes, loading, location.search]);

  // Consultar todos los pacientes al montar
  React.useEffect(() => {
    setLoading(true);
    getPacientes().then(data => {
      const pacientesConId = data.map(p => {
        let id = p.id;
        if (!id && p.usuario && p.usuario.id) id = p.usuario.id;
        if (!id && p.pacienteId) id = p.pacienteId;
        return { ...p, id };
      });
      setPacientes(pacientesConId);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  // Filtro combinado en frontend usando los filtros del estado
  const filteredPacientes = React.useMemo(() => {
    return pacientes.filter(p => {
      const dniValue = String(p.dni || p.usuario?.dni || '');
      const nombreValue = p.usuario?.nombre || p.nombre || '';
      const apellidoValue = p.usuario?.apellido || p.apellido || '';
      
      // Manejar estado que puede ser objeto o string
      let estadoValue = '';
      if (typeof p.estado === 'string') {
        estadoValue = p.estado.toLowerCase();
      } else if (p.estado && typeof p.estado === 'object' && p.estado.nombre) {
        estadoValue = p.estado.nombre.toLowerCase();
      } else if (typeof p.estadoPaciente === 'string') {
        estadoValue = p.estadoPaciente.toLowerCase();
      } else if (p.estadoPaciente && typeof p.estadoPaciente === 'object' && p.estadoPaciente.nombre) {
        estadoValue = p.estadoPaciente.nombre.toLowerCase();
      }

      // Filtrar desde el inicio - AHORA IGNORANDO ACENTOS
      const dniMatch = filters.dni ? dniValue.startsWith(filters.dni) : true;
      const nombreMatch = filters.nombre ? startsWithIgnoringAccents(nombreValue, filters.nombre) : true;
      const apellidoMatch = filters.apellido ? startsWithIgnoringAccents(apellidoValue, filters.apellido) : true;
      const estadoMatch = filters.estado ? estadoValue === filters.estado.toLowerCase() : true;

      return dniMatch && nombreMatch && apellidoMatch && estadoMatch;
    });
  }, [pacientes, filters.dni, filters.nombre, filters.apellido, filters.estado]);

  // Ordenar pacientes por próximo turno (más cercano primero)
  const sortedPacientes = React.useMemo(() => {
    const ahora = new Date();
    
    return [...filteredPacientes].sort((a, b) => {
      // Obtener el próximo turno de cada paciente
      const turnosFuturosA = a.turnos?.filter(t => new Date(t.fechaHora) > ahora) || [];
      const turnosFuturosB = b.turnos?.filter(t => new Date(t.fechaHora) > ahora) || [];
      
      const proximoTurnoA = turnosFuturosA.length 
        ? new Date(Math.min(...turnosFuturosA.map(t => new Date(t.fechaHora).getTime())))
        : null;
      
      const proximoTurnoB = turnosFuturosB.length 
        ? new Date(Math.min(...turnosFuturosB.map(t => new Date(t.fechaHora).getTime())))
        : null;
      
      // Pacientes sin turnos van al final
      if (!proximoTurnoA && !proximoTurnoB) return 0;
      if (!proximoTurnoA) return 1;
      if (!proximoTurnoB) return -1;
      
      // Ordenar por próximo turno (más cercano primero)
      return proximoTurnoA.getTime() - proximoTurnoB.getTime();
    });
  }, [filteredPacientes]);

  // Hook de paginación - 12 pacientes por página
  const pagination = usePagination(sortedPacientes, 12);

  // Guardar paciente (crear o editar)
  const handleSave = async (data) => {
    // quitamos window.confirm y delegamos al modal personalizado
    setLoading(true);
    setErrorState({ show: false, title: '', message: '' }); // Limpiar errores previos
    try {
      let pacienteGuardado;
      if (editMode && selectedPaciente) {
        const pacienteId = selectedPaciente.id || selectedPaciente.pacienteId || selectedPaciente.usuarioId;
        if (!pacienteId || isNaN(pacienteId)) {
          const errorMsg = 'Error interno: el paciente seleccionado no tiene un id válido.';
          setErrorState({
            show: true,
            title: 'Error al guardar',
            message: errorMsg
          });
          setLoading(false);
          return;
        }
        pacienteGuardado = await updatePaciente(pacienteId, data);
        pacienteGuardado.id = pacienteId;
        
        // Recargar el paciente completo con todos sus datos actualizados
        const pacienteActualizado = await getPacienteById(pacienteId);
        
        // Construir el objeto completo del paciente con todos los campos necesarios
        const pacienteCompleto = {
          ...pacienteActualizado,
          id: pacienteId,
          // Asegurar que todos los campos del usuario estén disponibles
          nombre: pacienteActualizado.nombre || pacienteActualizado.usuario?.nombre || '',
          apellido: pacienteActualizado.apellido || pacienteActualizado.usuario?.apellido || '',
          dni: pacienteActualizado.dni || pacienteActualizado.usuario?.dni || '',
          email: pacienteActualizado.email || pacienteActualizado.usuario?.email || '',
          edad: pacienteActualizado.edad || pacienteActualizado.usuario?.edad || '',
          telefono: pacienteActualizado.telefono || pacienteActualizado.usuario?.telefono || pacienteActualizado.contacto || '',
        };
        
        setPacientes(pacientes.map(p => p.id === pacienteId ? pacienteCompleto : p));
        setSelectedPaciente(pacienteCompleto);
      } else {
        pacienteGuardado = await createPaciente(data);
        setPacientes([...pacientes, pacienteGuardado]);
        // Solo volver a null si es un paciente nuevo
        setSelectedPaciente(null);
      }
      setShowForm(false);
      setEditMode(false);
      
      // Mostrar mensaje de éxito
      setSuccessState({
        show: true,
        title: editMode ? '¡Paciente actualizado!' : '¡Paciente registrado!',
        message: editMode 
          ? 'Los datos del paciente se actualizaron exitosamente' 
          : 'El paciente fue registrado exitosamente en el sistema'
      });
    } catch (err) {
      // Usar el contexto apropiado según sea creación o actualización
      const context = editMode ? 'PACIENTE.ACTUALIZAR' : 'PACIENTE.CREAR';
      const { title, message } = getErrorMessage(err, context);
      setErrorState({
        show: true,
        title,
        message
      });
    }
    setLoading(false);
  };

  // Eliminar paciente (ejecuta el borrado real)
  const handleDelete = async (id) => {
    setLoading(true);
    try {
      await deletePaciente(id);
      setPacientes(pacientes.filter(p => p.id !== id));
      setSelectedPaciente(null);
    } catch (err) {
      const { title, message } = getErrorMessage(err, 'PACIENTE.ELIMINAR');
      setErrorState({
        show: true,
        title,
        message
      });
    }
    setLoading(false);
  };

  const askDeletePaciente = (paciente) => {
    setConfirmDelete({ show: true, paciente });
  };

  const confirmDeletePaciente = async () => {
    const id = confirmDelete.paciente?.id;
    setConfirmDelete({ show: false, paciente: null });
    if (!id) return;
    try {
      await handleDelete(id);
    } catch (e) {
      console.error("Error al eliminar paciente:", e);
      // opcional: mostrar error
    }
  };

  const cancelDeletePaciente = () => setConfirmDelete({ show: false, paciente: null });

  // NUEVO: abrir modal de confirmación para registrar/editar
  const askSavePaciente = (data) => {
    setConfirmSave({ show: true, mode: editMode ? 'edit' : 'create', data });
  };

  const confirmSavePaciente = async () => {
    const data = confirmSave.data;
    setConfirmSave({ show: false, mode: 'create', data: null });
    if (!data) return;
    await handleSave(data);
  };

  const cancelSavePaciente = () => setConfirmSave({ show: false, mode: 'create', data: null });

  // Manejar registro de sesión
  const handleRegisterSession = () => {
    setShowSessionForm(true);
  };

  const handleSaveSession = async (data) => {
    try {
      await createSesion(data);
      setShowSessionForm(false);
      setSesionesKey(prev => prev + 1); // Forzar recarga de sesiones
      setActiveTab(1); // Cambiar a la tab de Seguimiento
      
      // Recargar la lista completa de pacientes para actualizar el ordenamiento
      const pacientesActualizados = await getPacientes();
      const pacientesConId = pacientesActualizados.map(p => {
        let id = p.id;
        if (!id && p.usuario && p.usuario.id) id = p.usuario.id;
        if (!id && p.pacienteId) id = p.pacienteId;
        return { ...p, id };
      });
      setPacientes(pacientesConId);
      
      // Actualizar el paciente seleccionado con los nuevos datos
      if (selectedPaciente) {
        const pacienteActualizado = pacientesConId.find(p => p.id === selectedPaciente.id);
        if (pacienteActualizado) {
          setSelectedPaciente({
            ...pacienteActualizado,
            telefono: pacienteActualizado.telefono || pacienteActualizado.usuario?.telefono || pacienteActualizado.contacto
          });
        }
      }
    } catch (err) {
      const { title, message } = getErrorMessage(err, 'SESION.CREAR');
      setErrorState({
        show: true,
        title,
        message
      });
      throw err;
    }
  };

  return (
    <div className="container py-4">
      {/* Solo mostrar header, filtros y botón cuando NO hay paciente seleccionado */}
      {!selectedPaciente && (
        <>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h2 className="display-5 m-0 text-gradient fw-bold">Pacientes</h2>
            <Button 
              variant="primary"
              onClick={() => setShowForm(true)}
              title="Registrar un nuevo paciente"
            >
              <i className="bi bi-plus-lg me-1"></i>
              Registrar paciente
            </Button>
          </div>

          {/* Filtros con FilterBar */}
          <FilterBar
            filters={[
              {
                type: 'text',
                label: 'Apellido',
                value: filters.apellido,
                onChange: (e) => setFilters(f => ({ ...f, apellido: e.target.value })),
                placeholder: 'Buscar por apellido...',
                flex: '1 1 220px'
              },
              {
                type: 'text',
                label: 'Nombre',
                value: filters.nombre,
                onChange: (e) => setFilters(f => ({ ...f, nombre: e.target.value })),
                placeholder: 'Buscar por nombre...',
                flex: '1 1 220px'
              },
              {
                type: 'text',
                label: 'DNI',
                value: filters.dni,
                onChange: (e) => setFilters(f => ({ ...f, dni: e.target.value })),
                placeholder: 'Buscar por DNI...',
                flex: '1 1 220px'
              },
              {
                type: 'select',
                label: 'Estado',
                value: filters.estado,
                onChange: (e) => setFilters(f => ({ ...f, estado: e.target.value })),
                flex: '0 0 180px',
                options: [
                  { value: '', label: 'Todos' },
                  { value: 'activo', label: '🟢 Activo' },
                  { value: 'inactivo', label: '🔴 Inactivo' },
                  { value: 'suspendido', label: '🟠 Suspendido' }
                ]
              }
            ]}
            onRefresh={() => setFilters(initialFilters)}
            refreshLabel="Refrescar"
          />

          {/* Mensaje de error si no hay resultados */}
          {(filters.dni || filters.nombre || filters.apellido || filters.estado) && sortedPacientes.length === 0 && (
            <div className="pacientes-state error mt-2">
              No existe ningún paciente con esos datos.
            </div>
          )}
        </>
      )}

      {/* Listado de pacientes o estado de carga */}
      {!selectedPaciente && (
        <>
          {loading ? (
            <div className="pacientes-state loading">
              <div className="spinner-border spinner-border-sm" /> Cargando…
            </div>
          ) : (
            <div className="pacientes-listado">
              {sortedPacientes.length > 0 ? (
                <>
                  <div className="row g-3 mt-3">
                    {pagination.pageItems.map(p => (
                      <div className="col-md-6 col-lg-4" key={p.id}>
                        {(() => {
                          // Manejar estado que puede ser objeto o string
                          let estadoLower = '';
                          const estado = p.estado || p.estadoPaciente;
                          if (typeof estado === 'string') {
                            estadoLower = estado.toLowerCase();
                          } else if (estado && typeof estado === 'object' && estado.nombre) {
                            estadoLower = estado.nombre.toLowerCase();
                          }
                          
                          const extraClass = estadoLower === 'suspendido' ? ' is-suspendido' : estadoLower === 'inactivo' ? ' is-inactivo' : '';
                          const badgeLabel = estadoLower === 'suspendido' ? 'Suspendido' : estadoLower === 'inactivo' ? 'Inactivo' : '';
                          return (
                            <div 
                              className={`card shadow-sm h-100 paciente-card${extraClass}`} 
                              style={{ 
                                borderRadius: 16, 
                                position: 'relative',
                                cursor: 'pointer',
                                transition: 'all 0.3s ease'
                              }}
                              onClick={() => { 
                                setSelectedPaciente({ ...p, id: p.id, telefono: p.telefono || p.usuario?.telefono || p.contacto }); 
                                setEditMode(false); 
                              }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.transform = "translateY(-4px)";
                                e.currentTarget.style.boxShadow = "0 8px 25px rgba(0, 0, 0, 0.15)";
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.transform = "translateY(0)";
                                e.currentTarget.style.boxShadow = "";
                              }}
                            >
                              {badgeLabel && (
                                <span className="estado-badge">{badgeLabel}</span>
                              )}
                              {/* Dot de estado + dropdown Bootstrap con estado local */}
                              <EstadoDot
                                id={p.id}
                                initialEstado={estadoLower}
                                onSync={(nuevo) => {
                                  setPacientes(prev => prev.map(x => x.id === p.id ? { ...x, estado: nuevo } : x));
                                  if (selectedPaciente?.id === p.id) {
                                    setSelectedPaciente(prevSel => prevSel ? { ...prevSel, estado: nuevo } : prevSel);
                                  }
                                }}
                              />
                              <div className="card-body d-flex flex-column justify-content-between">
                                <div>
                                  <h5 className="card-title mb-1">
                                    {(p.apellido || p.usuario?.apellido || '') + ' ' + (p.nombre || p.usuario?.nombre || '')}
                                  </h5>
                                  <div className="small text-secondary mb-2">
                                    Edad: {p.edad || p?.usuario?.edad || '-'} | DNI: {p.usuario?.dni || p.dni || '-'}
                                  </div>
                                  <div className="small">Email: {p.usuario?.email || p.email || '-'}</div>
                                  <div className="small">Contacto: {p.telefono || p.usuario?.telefono || p.contacto || '-'}</div>
                                </div>
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                    ))}
                  </div>

                  {/* Componente de Paginación */}
                  <Pagination
                    currentPage={pagination.currentPage}
                    totalPages={pagination.totalPages}
                    onPageChange={pagination.goToPage}
                    totalItems={pagination.totalItems}
                    startIndex={pagination.startIndex}
                    endIndex={pagination.endIndex}
                    variant="primary"
                  />
                </>
              ) : (
                <div className="pacientes-empty">
                  <div className="emoji">🗂️</div>
                  <h3>Sin resultados</h3>
                  <p>Probá cambiando la búsqueda o registrá un nuevo paciente.</p>
                  <button className="btn btn-ugoke" onClick={() => setShowForm(true)}>
                    <i className="bi bi-plus-lg me-1" /> Nuevo paciente
                  </button>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* Card del paciente seleccionado */}
      {selectedPaciente && !showForm && (
        <PacienteCard
          paciente={selectedPaciente}
          onEdit={tabIdx => { setShowForm(true); setEditMode(true); setEditTab(tabIdx); }}
          onBack={() => setSelectedPaciente(null)}
          onDelete={askDeletePaciente}
          onRegisterSession={handleRegisterSession}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          sesionesKey={sesionesKey}
          onEstadoChanged={(nuevo) => {
            // actualizar en lista
            setPacientes(prev => prev.map(x => x.id === selectedPaciente.id ? { ...x, estado: nuevo } : x));
            // actualizar seleccionado
            setSelectedPaciente(prevSel => prevSel ? { ...prevSel, estado: nuevo } : prevSel);
          }}
        />
      )}

      {/* Formulario de registro/edición y confirmaciones */}
      {showForm && (
        <PacienteFormModal
          show={showForm}
          paciente={editMode ? selectedPaciente : null}
          onClose={() => { 
            setShowForm(false); 
            // Solo volver a null si NO estábamos editando un paciente ya consultado
            if (!editMode || !selectedPaciente) {
              setSelectedPaciente(null);
            }
            setEditMode(false); 
          }}
          onSave={askSavePaciente}
          confirming={confirmSave.show}
          editTab={editTab}
        />
      )}

      {/* Formulario de registro de sesión */}
      {showSessionForm && selectedPaciente && (
        <SesionFormModal
          show={showSessionForm}
          paciente={selectedPaciente}
          onClose={() => setShowSessionForm(false)}
          onSave={handleSaveSession}
        />
      )}

      {/* Diálogo de confirmación de registro/edición */}
      <ConfirmRegistroDialog
        show={confirmSave.show}
        message={
          confirmSave.mode === 'edit'
            ? '¿Confirmar actualización de datos del paciente?'
            : '¿Confirmar registro del paciente?'
        }
        confirmText={confirmSave.mode === 'edit' ? 'Actualizar' : 'Confirmar'}
        cancelText="Cancelar"
        onConfirm={confirmSavePaciente}
        onCancel={cancelSavePaciente}
      />

      {/* Confirmación para Eliminar */}
      <ConfirmDeleteDialog
        show={confirmDelete.show}
        message={`¿Confirmar eliminación de ${(confirmDelete.paciente?.apellido || confirmDelete.paciente?.usuario?.apellido || '')} ${(confirmDelete.paciente?.nombre || confirmDelete.paciente?.usuario?.nombre || '')}?`}
        confirmText="Eliminar"
        cancelText="Cancelar"
        onConfirm={confirmDeletePaciente}
        onCancel={cancelDeletePaciente}
      />

      {/* Diálogo de errores */}
      <ErrorDialog
        show={errorState.show}
        title={errorState.title}
        message={errorState.message}
        buttonText="Ver detalles"
        showDetailsButton={false}
        onClose={() => setErrorState({ show: false, title: '', message: '' })}
      />

      {/* Diálogo de éxito */}
      <SuccessDialog
        show={successState.show}
        title={successState.title}
        message={successState.message}
        buttonText="Aceptar"
        onClose={() => setSuccessState({ show: false, title: '', message: '' })}
      />
    </div>
  );
};

export default PacientesPage;
