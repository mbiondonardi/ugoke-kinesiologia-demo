import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../store/authStore";
import Button from "../../components/Button";
// (Componentes de builder eliminados)
// Import de ejercicios eliminado (el modal gestiona la carga de ejercicios)
// Eliminados getZonasCache, getTiposCache porque ya no se filtran ejercicios en esta página
import { getPlanes, getPlanDetalle, crearPlan, actualizarPlan, actualizarFavorito } from "../../services/planificacionesService";
import PlanCard from "./PlanCard";
import PlanFormModal from "./components/PlanFormModal";
import PlanDetailModal from "./components/PlanDetailModal";
import ConfirmRegistroDialog from "../../components/ConfirmRegistroDialog";
import ErrorDialog from "../../components/ErrorDialog";
import FilterBar from "../../components/FilterBar";
import { includesIgnoringAccents } from "../../utils/textUtils";
import { getErrorMessage } from "../../utils/errorMessages";

export default function PlanificacionPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const user = useAuth((s) => s.user);
  // Estados del antiguo builder eliminados
  const [planes, setPlanes] = useState([]);
  const [detallePlan, setDetallePlan] = useState(null);
  const [loadingPlanes, setLoadingPlanes] = useState(true);
  const [showPlanFormModal, setShowPlanFormModal] = useState(false);
  const [planToEdit, setPlanToEdit] = useState(null); // Estado para el plan a editar
  const [busquedaPlan, setBusquedaPlan] = useState("");

  // Estados para confirmación y errores
  const [confirmSave, setConfirmSave] = useState({ show: false, data: null, isEdit: false });
  const [errorState, setErrorState] = useState({ show: false, title: '', message: '' });

  const loadPlanes = async () => {
    setLoadingPlanes(true);
    try {
      const data = await getPlanes();
      console.log('Todas las planificaciones cargadas:', data);
      // Filtrar solo planes con favorito = true
      const allPlanes = Array.isArray(data) ? data : (data?.rows ?? []);
      const planesFavoritos = allPlanes.filter(plan => {
        const esFavorito = plan.favorito === true || plan.favorito === 1 || plan.favorito === "1";
        return esFavorito;
      });
      console.log('Planes favoritos después de filtrar:', planesFavoritos);
      setPlanes(planesFavoritos);
    } catch (e) {
      console.error("Error al cargar datos:", e);
      setPlanes([]);
    }
    setLoadingPlanes(false);
  };

  useEffect(() => {
    loadPlanes();
  }, []);

  // Mostrar detalle de un plan (definida antes de los useEffect que la necesitan)
  const handleVerDetalle = async (plan) => {
    setDetallePlan(null);
    try {
      const detalle = await getPlanDetalle(plan.id);
      setDetallePlan(detalle);
    } catch (e) {
      console.error("Error al cargar detalle del plan:", e);
      const { title, message } = getErrorMessage(e, 'PLAN.DETALLE');
      setErrorState({
        show: true,
        title,
        message
      });
    }
  };

  // Detectar parámetros de URL para acciones
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const action = params.get('action');

    // Abrir modal si la acción es crear
    if (action === 'create') {
      setShowPlanFormModal(true);
      setPlanToEdit(null);
      // Limpiar el parámetro de la URL
      navigate(location.pathname, { replace: true });
    }
  }, [location.search]);

  // Manejar apertura automática del modal cuando vienen planId y action=view
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const action = params.get('action');
    const planId = params.get('planId');

    console.log('🔍 DEBUG - Parámetros URL:', { action, planId, planesLength: planes.length, loadingPlanes });

    // Abrir modal de consulta si viene planId y action=view
    if (action === 'view' && planId && !loadingPlanes) {
      console.log('✅ Cargando plan con ID:', planId);
      
      // Buscar primero en la lista de planes favoritos
      let plan = planes.find(p => p.id === parseInt(planId));
      
      if (plan) {
        console.log('📋 Plan encontrado en favoritos:', plan.nombre);
        handleVerDetalle(plan);
        navigate(location.pathname, { replace: true });
      } else {
        // Si no está en favoritos, cargarlo directamente desde el backend
        console.log('🌐 Plan no está en favoritos, cargando desde backend...');
        getPlanDetalle(parseInt(planId))
          .then(detalle => {
            console.log('📋 Plan cargado desde backend:', detalle.nombre);
            setDetallePlan(detalle);
            navigate(location.pathname, { replace: true });
          })
          .catch(error => {
            console.error('❌ Error al cargar plan:', error);
            setErrorState({
              show: true,
              title: 'Error al cargar plan',
              message: 'No se pudo cargar el plan solicitado'
            });
            navigate(location.pathname, { replace: true });
          });
      }
    }
  }, [planes, loadingPlanes, location.search]);

  // Función intermedia para mostrar confirmación
  const handleSubmitPlanWithConfirm = (planData) => {
    const isEdit = !!planToEdit;
    setConfirmSave({ show: true, data: planData, isEdit });
  };

  // Confirmar guardado
  const confirmSavePlan = async () => {
    const { data, isEdit } = confirmSave;
    setConfirmSave({ show: false, data: null, isEdit: false });
    if (!data) return;

    if (isEdit) {
      await handleActualizarPlan(data);
    } else {
      await handleCrearPlanCompleto(data);
    }
  };

  const cancelSave = () => setConfirmSave({ show: false, data: null, isEdit: false });

  // Guardar nuevo plan completo (desde el modal mejorado)
  const handleCrearPlanCompleto = async (planData) => {
    setErrorState({ show: false, title: '', message: '' });
    try {
      const profesionalUsuarioId = user?.id ?? null;
      const payload = {
        nombre: planData.nombre,
        descripcion: planData.descripcion || "",
        dias: planData.dias || 1, // Incluir días al crear
        pacienteId: planData.pacienteId ?? null,
        profesionalId: planData.profesionalId ?? null,
        profesionalUsuarioId,
        favorito: planData.favorito !== undefined ? planData.favorito : true, // Incluir favorito
        ejercicios: planData.ejercicios || [] // Puede tener ejercicios o estar vacío
      };
      
      await crearPlan(payload);
      setShowPlanFormModal(false);
      setPlanToEdit(null);
      
      // Recargar planes (solo favoritos)
      await loadPlanes(); // Usar la función loadPlanes que ya filtra por favoritos
    } catch (e) {
      console.error("Error al crear plan completo:", e);
      const { title, message } = getErrorMessage(e, 'PLAN.CREAR');
      setErrorState({
        show: true,
        title,
        message
      });
    }
  };

  // Actualizar plan existente
  const handleActualizarPlan = async (planData) => {
    setErrorState({ show: false, title: '', message: '' });
    try {
      const profesionalUsuarioId = user?.id ?? null;
      const payload = {
        nombre: planData.nombre,
        descripcion: planData.descripcion || "",
        dias: planData.dias || 1, // Incluir días al actualizar
        pacienteId: planData.pacienteId ?? planToEdit?.pacienteId ?? null,
        profesionalId: planData.profesionalId ?? planToEdit?.profesionalId ?? null,
        profesionalUsuarioId,
        favorito: planData.favorito !== undefined ? planData.favorito : (planToEdit?.favorito ?? true), // Incluir favorito
        ejercicios: planData.ejercicios || []
      };
      
      await actualizarPlan(planData.id, payload);
      setShowPlanFormModal(false);
      setPlanToEdit(null);
      
      // Recargar planes (solo favoritos)
      await loadPlanes(); // Usar la función loadPlanes que ya filtra por favoritos
    } catch (e) {
      console.error("Error al actualizar plan:", e);
      const { title, message } = getErrorMessage(e, 'PLAN.ACTUALIZAR');
      setErrorState({
        show: true,
        title,
        message
      });
    }
  };

  // Abrir modal para editar un plan
  const handleEditarPlan = async (plan) => {
    try {
      // Cargar el detalle completo del plan
      const detalle = await getPlanDetalle(plan.id);
      setPlanToEdit(detalle);
      setShowPlanFormModal(true);
    } catch (e) {
      console.error("Error al cargar plan para editar:", e);
      const errorMsg = e?.response?.data?.error || e?.message || "Error al cargar el plan para edición";
      setErrorState({
        show: true,
        title: 'Error al cargar plan',
        message: errorMsg
      });
    }
  };

  // Cerrar modal y limpiar plan en edición
  const handleCerrarModal = () => {
    setShowPlanFormModal(false);
    setPlanToEdit(null);
  };

  const handleCerrarDetalle = () => setDetallePlan(null);

  // Manejar toggle de favorito
  const handleToggleFavorito = async (planId, favoritoActual) => {
    try {
      await actualizarFavorito(planId, !favoritoActual);
      
      // Si el modal de detalle está abierto y es el mismo plan, actualizar el estado local
      if (detallePlan && detallePlan.id === planId) {
        setDetallePlan({ ...detallePlan, favorito: !favoritoActual });
      }
      
      // Si se marca como no favorito, el plan desaparecerá de la lista
      await loadPlanes();
    } catch (err) {
      console.error('Error al actualizar favorito:', err);
      setErrorState({
        show: true,
        title: 'Error al actualizar favorito',
        message: 'No se pudo actualizar el estado de favorito del plan'
      });
    }
  };

  // Filtros y búsqueda de planes
  const planesFiltrados = planes.filter(plan => {
    if (busquedaPlan && !includesIgnoringAccents(plan.nombre, busquedaPlan)) return false;
    return true;
  });

  // Lógica de ejercicios eliminada (ahora se gestiona dentro del modal PlanFormModal)

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="display-5 m-0 text-gradient fw-bold">Planes de Rehabilitación</h2>
        <Button 
          variant="primary"
          onClick={() => setShowPlanFormModal(true)}
          title="Crear plan completo con paciente, descripción y ejercicios"
        >
          <i className="bi bi-plus-lg me-1"></i>
          Nuevo plan de rehabilitación
        </Button>
      </div>

      {/* Filtros con FilterBar */}
      <FilterBar
        filters={[
          {
            type: 'text',
            label: 'Buscar planes',
            value: busquedaPlan,
            onChange: (e) => setBusquedaPlan(e.target.value),
            placeholder: 'Buscar por nombre del plan...',
            flex: '1 1 300px'
          }
        ]}
        onRefresh={() => setBusquedaPlan("")}
        refreshLabel="Limpiar"
        showRefresh={!!busquedaPlan}
      />

      {/* Información de resultados */}
      {!loadingPlanes && (
        <div className="d-flex justify-content-end mb-3">
          <div className="text-muted small">
            {busquedaPlan ? (
              <>Mostrando {planesFiltrados.length} de {planes.length} planes</>
            ) : (
              <>{planes.length} planes en total</>
            )}
          </div>
        </div>
      )}

      {/* Listado de planes existentes */}
      <div className="mb-4">
        {loadingPlanes ? (
          <div className="text-center text-muted py-4">
            <div className="spinner-border spinner-border-sm me-2" role="status"></div>
            Cargando planes...
          </div>
        ) : planes.length === 0 ? (
          <div className="text-center text-muted py-4">
            <i className="bi bi-folder-x fs-1 d-block mb-2"></i>
            <h5>No hay planes registrados</h5>
            <p>Crea tu primer plan de rehabilitación para comenzar.</p>
          </div>
        ) : planesFiltrados.length === 0 ? (
          <div className="text-center text-muted py-4">
            <i className="bi bi-search fs-1 d-block mb-2"></i>
            <h5>No se encontraron planes</h5>
            <p>No hay planes que coincidan con "{busquedaPlan}".</p>
            <Button 
              variant="outline-secondary"
              size="sm"
              onClick={() => setBusquedaPlan("")}
            >
              Limpiar búsqueda
            </Button>
          </div>
        ) : (
          <div className="row g-3">
            {planesFiltrados.map(plan => (
              <div key={plan.id} className="col-md-6 col-lg-4">
                <PlanCard 
                  plan={plan} 
                  onClick={() => handleVerDetalle(plan)}
                  onEdit={handleEditarPlan}
                  onToggleFavorito={handleToggleFavorito}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal de detalle de plan - Nuevo componente estético */}
      <PlanDetailModal
        plan={detallePlan}
        show={!!detallePlan && !detallePlan.error}
        onClose={handleCerrarDetalle}
        onToggleFavorito={handleToggleFavorito}
      />

      {/* Modal de error al cargar detalle */}
      {detallePlan?.error && (
        <ErrorDialog
          show={true}
          title="Error al cargar detalle"
          message={detallePlan.error}
          showDetailsButton={false}
          onClose={handleCerrarDetalle}
        />
      )}

      {/* Modal para crear/editar plan predefinido */}
      <PlanFormModal
        show={showPlanFormModal}
        onClose={handleCerrarModal}
        onSubmit={handleSubmitPlanWithConfirm}
        planToEdit={planToEdit}
      />

      {/* Diálogo de confirmación de guardado */}
      <ConfirmRegistroDialog
        show={confirmSave.show}
        message={
          confirmSave.isEdit
            ? '¿Confirmar actualización del plan?'
            : '¿Confirmar creación del plan?'
        }
        confirmText={confirmSave.isEdit ? 'Actualizar' : 'Confirmar'}
        cancelText="Cancelar"
        onConfirm={confirmSavePlan}
        onCancel={cancelSave}
      />

      {/* Diálogo de errores */}
      <ErrorDialog
        show={errorState.show}
        title={errorState.title}
        message={errorState.message}
        showDetailsButton={false}
        onClose={() => setErrorState({ show: false, title: '', message: '' })}
      />
    </div>
  );
}
