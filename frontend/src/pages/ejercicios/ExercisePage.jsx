import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";
import { getEjercicios, crearEjercicio, editarEjercicio, deleteEjercicio } from "../../services/ejerciciosService";
import { getZonasCache, getTiposCache } from "./constants/exercisesCatalog";
import PaginatedColumn from "./components/PaginatedColumn";
import ExerciseFormModal from "./components/ExerciseFormModal";
import ConfirmRegistroDialog from "../../components/ConfirmRegistroDialog";
import ConfirmDeleteDialog from "../../components/ConfirmDeleteDialog";
import ErrorDialog from "../../components/ErrorDialog";
import FilterBar from "../../components/FilterBar";
import Button from "../../components/Button";
import { usePagination } from "./hooks/usePagination";
import { filterByTipo, getTipoIdByLabel } from "./utils/paginationHelpers";
import { includesIgnoringAccents } from "../../utils/textUtils";
import { getErrorMessage } from "../../utils/errorMessages";
import "./Exercise.css";

export default function EjerciciosPage() {
  const location = useLocation();
  const navigate = useNavigate();
  // Estados principales
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  // Estados de filtros  
  const [q, setQ] = useState("");
  const [fZona, setFZona] = useState("");
  const [fTipo, setFTipo] = useState("");

  // Estados para zonas y tipos dinámicos
  const [zonas, setZonas] = useState([]);
  const [tipos, setTipos] = useState([]);
  const [loadingZonasTipos, setLoadingZonasTipos] = useState(true);

  // Estados del modal de formulario
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);

  // Estados para confirmación y errores
  const [confirmSave, setConfirmSave] = useState({ show: false, data: null, isEdit: false });
  const [errorState, setErrorState] = useState({ show: false, title: '', message: '' });
  const [confirmDelete, setConfirmDelete] = useState({ show: false, item: null });

  // Constante de paginación
  const PER_PAGE = 8;

  // Cargar datos principales
  const load = async () => {
    setLoading(true);
    setErr("");
    try {
      const data = await getEjercicios();
      setItems(Array.isArray(data) ? data : (data?.rows ?? []));
    } catch (e) {
      console.error(e);
      setErr("No se pudieron cargar los ejercicios.");
    } finally {
      setLoading(false);
    }
  };

  // Función para refrescar y limpiar filtros
  const handleRefresh = async () => {
    setQ("");
    setFZona("");
    setFTipo("");
    await load();
  };

  // Funciones del modal
  const openModal = () => {
    setEditItem(null);
    setShowModal(true);
  };

  const openEditModal = (item) => {
    // Normalizar IDs para el formulario
    let zonaId = item.zonaId ?? item.zona_id ?? item.zona?.id;
    let tipoEjercicioId = item.tipoEjercicioId ?? item.tipo_ejercicio_id ?? item.tipo?.id;
    zonaId = zonaId !== undefined && zonaId !== null && zonaId !== '' ? Number(zonaId) : '';
    tipoEjercicioId = tipoEjercicioId !== undefined && tipoEjercicioId !== null && tipoEjercicioId !== '' ? Number(tipoEjercicioId) : '';
    
    setEditItem({
      ...item,
      zonaId,
      tipoEjercicioId,
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditItem(null);
  };

  const handleDelete = async (item) => {
    setConfirmDelete({ show: true, item });
  };

  const confirmDeleteEjercicio = async () => {
    const item = confirmDelete.item;
    setConfirmDelete({ show: false, item: null });
    if (!item) return;

    try {
      await deleteEjercicio(item.id);
      await load();
    } catch (e) {
      const { title, message } = getErrorMessage(e, 'EJERCICIO.ELIMINAR');
      setErrorState({
        show: true,
        title,
        message
      });
    }
  };

  const cancelDelete = () => setConfirmDelete({ show: false, item: null });

  const handleSubmit = async (data) => {
    setConfirmSave({ show: true, data, isEdit: !!(editItem && editItem.id) });
  };

  const confirmSaveEjercicio = async () => {
    const { data, isEdit } = confirmSave;
    setConfirmSave({ show: false, data: null, isEdit: false });
    if (!data) return;

    const payload = {
      ...data,
      zonaId: +data.zonaId,
      tipoEjercicioId: +data.tipoEjercicioId,
    };
    
    setErrorState({ show: false, title: '', message: '' });
    try {
      if (isEdit && editItem && editItem.id) {
        await editarEjercicio(editItem.id, payload);
      } else {
        await crearEjercicio(payload);
      }
      closeModal();
      await load();
    } catch (e) {
      console.error(e);
      // Usar el contexto apropiado según sea creación o actualización
      const context = isEdit ? 'EJERCICIO.ACTUALIZAR' : 'EJERCICIO.CREAR';
      const { title, message } = getErrorMessage(e, context);
      setErrorState({
        show: true,
        title,
        message
      });
    }
  };

  const cancelSave = () => setConfirmSave({ show: false, data: null, isEdit: false });

  // Effects
  useEffect(() => { 
    load(); 
  }, []);

  // Detectar parámetros de URL para acciones
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const action = params.get('action');

    // Abrir modal si la acción es crear
    if (action === 'create') {
      openModal();
      // Limpiar el parámetro de la URL
      navigate(location.pathname, { replace: true });
    }
  }, [location.search, navigate, location.pathname]);

  useEffect(() => {
    setLoadingZonasTipos(true);
    Promise.all([getZonasCache(), getTiposCache()])
      .then(([zonasData, tiposData]) => {
        setZonas(zonasData.map(z => ({ value: z.id, label: z.nombre })));
        setTipos(tiposData.map(t => ({ value: t.id, label: t.nombre })));
      })
      .catch(() => {
        setErr("No se pudieron cargar zonas o tipos de ejercicio.");
        setZonas([]);
        setTipos([]);
      })
      .finally(() => setLoadingZonasTipos(false));
  }, []);

  // Filtrado de ejercicios
  const filtered = useMemo(() => {
    const qn = q.trim();
    return items.filter(it => {
      if (qn && !includesIgnoringAccents(String(it.nombre ?? ""), qn)) return false;
      if (fZona && String(it.zonaId) !== String(fZona)) return false;
      if (fTipo && String(it.tipoEjercicioId) !== String(fTipo)) return false;
      return true;
    });
  }, [items, q, fZona, fTipo]);

  // IDs de tipos para separar por columnas
  const fuerzaTipoId = getTipoIdByLabel("Fuerza", tipos);
  const movilidadTipoId = getTipoIdByLabel("Movilidad", tipos);

  // Separar ejercicios por tipo
  const fuerzaItems = useMemo(
    () => filterByTipo(filtered, fuerzaTipoId),
    [filtered, fuerzaTipoId]
  );

  const movilidadItems = useMemo(
    () => filterByTipo(filtered, movilidadTipoId),
    [filtered, movilidadTipoId]
  );

  // Hooks de paginación por columna
  const fuerzaPagination = usePagination(fuerzaItems, PER_PAGE);
  const movilidadPagination = usePagination(movilidadItems, PER_PAGE);

  return (
    <div className="container py-4">
      {/* Header */}
      <div className="exercise-header d-flex align-items-center justify-content-between flex-wrap gap-2">
        <h2 className="display-5 mb-0 text-gradient fw-bold">Ejercicios</h2>
        <Button 
          variant="primary"
          onClick={openModal}
        >
          <i className="bi bi-plus-lg me-1"></i> Registrar ejercicio
        </Button>
      </div>

      {/* Filtros con FilterBar */}
      <FilterBar
        filters={[
          {
            type: 'text',
            label: 'Buscar por nombre',
            value: q,
            onChange: (e) => setQ(e.target.value),
            placeholder: 'Ej: Puente de glúteos',
            flex: '1 1 280px',
            onKeyDown: (e) => { if (e.key === "Enter") handleRefresh(); }
          },
          {
            type: 'select',
            label: 'Zona',
            value: fZona,
            onChange: (e) => setFZona(e.target.value),
            flex: '0 0 180px',
            disabled: loadingZonasTipos,
            options: [
              { value: '', label: 'Todas' },
              ...zonas.map(z => ({ value: z.value, label: z.label }))
            ]
          }
        ]}
        onRefresh={handleRefresh}
        refreshLabel="Refrescar"
      />

      {/* Contenido principal */}
      {loading || loadingZonasTipos ? (
        <div className="exercise-state loading">
          <div className="spinner-border spinner-border-sm" /> Cargando…
        </div>
      ) : err ? (
        <div className="exercise-state error">{err}</div>
      ) : filtered.length === 0 ? (
        <div className="exercise-empty">
          <div className="emoji">🗂️</div>
          <h3>Sin resultados</h3>
          <p>Probá cambiando los filtros o registrá un nuevo ejercicio.</p>
          <button className="btn btn-ugoke" onClick={openModal}>
            <i className="bi bi-plus-lg me-1"></i> Nuevo ejercicio
          </button>
        </div>
      ) : (
        <div className="exercise-table-wrap mt-4">
          <div className="row g-4">
            {/* Columna Fuerza */}
            <div className="col-lg-6">
              <PaginatedColumn
                title="Ejercicios de Fuerza"
                icon="lightning-charge-fill"
                items={fuerzaItems}
                pagination={fuerzaPagination}
                onEdit={openEditModal}
                onDelete={handleDelete}
                zonas={zonas}
                variant="primary"
                emptyMessage="No hay ejercicios de fuerza con los filtros aplicados"
              />
            </div>

            {/* Columna Movilidad */}
            <div className="col-lg-6">
              <PaginatedColumn
                title="Ejercicios de Movilidad"
                icon="arrows-move"
                items={movilidadItems}
                pagination={movilidadPagination}
                onEdit={openEditModal}
                onDelete={handleDelete}
                zonas={zonas}
                variant="secondary"
                emptyMessage="No hay ejercicios de movilidad con los filtros aplicados"
              />
            </div>
          </div>
        </div>
      )}

      {/* Modal de formulario usando Portal */}
      {showModal && createPortal(
        <ExerciseFormModal
          show={showModal}
          onClose={closeModal}
          onSubmit={handleSubmit}
          TIPOS={tipos}
          ZONAS={zonas}
          defaultValues={editItem || {}}
        />,
        document.body
      )}

      {/* Diálogo de confirmación de guardado */}
      <ConfirmRegistroDialog
        show={confirmSave.show}
        message={
          confirmSave.isEdit
            ? '¿Confirmar actualización del ejercicio?'
            : '¿Confirmar registro del ejercicio?'
        }
        confirmText={confirmSave.isEdit ? 'Actualizar' : 'Confirmar'}
        cancelText="Cancelar"
        onConfirm={confirmSaveEjercicio}
        onCancel={cancelSave}
      />

      {/* Diálogo de confirmación de eliminación */}
      <ConfirmDeleteDialog
        show={confirmDelete.show}
        message={`¿Confirmar eliminación del ejercicio "${confirmDelete.item?.nombre || ''}"?`}
        confirmText="Eliminar"
        cancelText="Cancelar"
        onConfirm={confirmDeleteEjercicio}
        onCancel={cancelDelete}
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