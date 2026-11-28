import { useEffect, useState, useCallback } from "react";
import ReactDOM from "react-dom";
import { useForm } from "react-hook-form";
import { getEjercicios } from "../../../services/ejerciciosService";
import { getZonasCache, getTiposCache } from "../../ejercicios/constants/exercisesCatalog";
import PlanificacionSelectedList from "../PlanificacionSelectedList";
import PlantillasFavoritasCarousel from "./PlantillasFavoritasCarousel";
import FavoriteButton from "../../../components/FavoriteButton";
import Button from "../../../components/Button";
import { getPlanDetalle } from "../../../services/planificacionesService";
import { includesIgnoringAccents } from "../../../utils/textUtils";
import modalService from "../../../services/modalDialog.service";

export default function PlanFormModal({
  show,
  onClose,
  onSubmit,
  defaultValues = {},
  planToEdit = null, // Nuevo prop para el plan a editar
  showFavoritoToggle = false, // Nuevo prop para mostrar/ocultar el botón de favorito
  isForPatient = false, // Nuevo prop para indicar si se está creando para un paciente específico
}) {
  // Estados para ejercicios
  const [ejercicios, setEjercicios] = useState([]);
  const [ejerciciosSeleccionados, setEjerciciosSeleccionados] = useState([]);
  const [ejercicioConfigurando, setEjercicioConfigurando] = useState(null);
  const [zonas, setZonas] = useState([]);
  const [tipos, setTipos] = useState([]);
  const [loadingData, setLoadingData] = useState(false);
  const [dias, setDias] = useState(1); // Nuevo estado para manejar días
  const [favorito, setFavorito] = useState(true); // Estado para manejar favorito (por defecto true)
  
  // Estados para plantillas favoritas
  const [plantillaSeleccionada, setPlantillaSeleccionada] = useState(null);
  const [mostrarPlantillas, setMostrarPlantillas] = useState(true); // Controla si se muestran las plantillas
  
  // Estados para filtros de ejercicios
  const [busquedaEjercicio, setBusquedaEjercicio] = useState("");
  const [filtroZona, setFiltroZona] = useState("");
  const [filtroTipo, setFiltroTipo] = useState("");

  const {
    register,
    handleSubmit,
  formState: { errors, isSubmitting },
  reset,
  } = useForm({
    defaultValues: {
      nombre: "",
      descripcion: "",
      ...defaultValues,
    },
  });

  const loadData = useCallback(async () => {
    setLoadingData(true);
    try {
      const [ejerciciosData, zonasData, tiposData] = await Promise.all([
        getEjercicios(),
        getZonasCache(),
        getTiposCache()
      ]);
      
      setEjercicios(Array.isArray(ejerciciosData) ? ejerciciosData : (ejerciciosData?.rows ?? []));
      setZonas(zonasData.map(z => ({ value: z.id, label: z.nombre })));
      setTipos(tiposData.map(t => ({ value: t.id, label: t.nombre })));
    } catch (error) {
      console.error("Error al cargar datos:", error);
      setEjercicios([]);
      setZonas([]);
      setTipos([]);
    } finally {
      setLoadingData(false);
    }
  }, []);

  // Funciones para manejar ejercicios
  const seleccionarEjercicio = (ejercicio) => {
    // Permitir repetir ejercicios (comentamos la validación)
    // if (ejerciciosSeleccionados.some(e => e.id === ejercicio.id)) return;
    setEjercicioConfigurando({
      ...ejercicio,
      series: 3,
      repeticiones: 10,
      tiempoRepeticion: 2,
      porcentajePeso: null, // Inicializar como null en lugar de 0
      observaciones: "",
      dia: dias // Inicializar con el último día disponible por defecto
    });
  };

  const cancelarConfiguracion = () => {
    setEjercicioConfigurando(null);
  };

  const actualizarConfiguracion = (cambios) => {
    setEjercicioConfigurando(prev => prev ? { ...prev, ...cambios } : prev);
  };

  const confirmarAgregarEjercicio = () => {
    if (!ejercicioConfigurando) return;
    // Permitir repetir ejercicios (comentamos la validación)
    // if (ejerciciosSeleccionados.some(e => e.id === ejercicioConfigurando.id)) {
    //   setEjercicioConfigurando(null);
    //   return;
    // }
    // Generar un ID único interno para evitar conflictos con React keys
    const uniqueInternalId = `${ejercicioConfigurando.id}-${Date.now()}-${Math.random()}`;
    const nuevo = { 
      ...ejercicioConfigurando, 
      dia: ejercicioConfigurando.dia || dias, // Usar día seleccionado o último día por defecto
      _internalId: uniqueInternalId // ID único para React
    };
    setEjerciciosSeleccionados(prev => [...prev, nuevo]);
    setEjercicioConfigurando(null);
    setTimeout(() => {
      const nodo = document.getElementById(`plan-ej-${uniqueInternalId}`);
      nodo?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 120);
  };

  const quitarEjercicio = (internalId) => {
    setEjerciciosSeleccionados(ejerciciosSeleccionados.filter(e => e._internalId !== internalId));
    if (ejercicioConfigurando?._internalId === internalId) {
      setEjercicioConfigurando(null);
    }
  };

  const editarEjercicio = (internalId, cambios) => {
    setEjerciciosSeleccionados(ejerciciosSeleccionados.map(e => 
      e._internalId === internalId ? { ...e, ...cambios } : e
    ));
  };

  // Funciones para manejar días
  const handleAgregarDia = () => {
    setDias(prev => prev + 1);
  };

  const handleEliminarDia = (diaEliminar) => {
    if (dias <= 1) return; // No permitir eliminar si solo hay 1 día
    
    // Eliminar ejercicios del día y renumerar días posteriores
    setEjerciciosSeleccionados(prev => 
      prev
        .filter(ej => ej.dia !== diaEliminar) // Eliminar ejercicios del día
        .map(ej => {
          if (ej.dia > diaEliminar) {
            // Renumerar días posteriores
            return { ...ej, dia: ej.dia - 1 };
          }
          return ej;
        })
    );
    
    setDias(prev => prev - 1);
  };

  // Función para manejar la selección de plantillas
  const handleSelectPlantilla = async (plantilla) => {
    if (!plantilla) {
      // Crear desde cero - resetear todo
      setPlantillaSeleccionada(null);
      reset({
        nombre: "",
        descripcion: "",
      });
      setEjerciciosSeleccionados([]);
      setDias(1);
      setMostrarPlantillas(false); // Comprimir el carrusel
      return;
    }

    try {
      // Cargar los detalles completos de la plantilla
      const plantillaCompleta = await getPlanDetalle(plantilla.id);
      
      setPlantillaSeleccionada(plantillaCompleta);
      
      // Autocompletar el formulario con los datos de la plantilla
      reset({
        nombre: plantillaCompleta.nombre || "",
        descripcion: plantillaCompleta.descripcion || "",
      });

      // Cargar ejercicios de la plantilla
      if (plantillaCompleta.ejercicios && Array.isArray(plantillaCompleta.ejercicios)) {
        const ejerciciosConFormato = plantillaCompleta.ejercicios.map((ej, index) => ({
          id: ej.id,
          nombre: ej.nombre || '',
          descripcion: ej.descripcion || '',
          imagen: ej.imagenUrl || '',
          imagenUrl: ej.imagenUrl || '',
          videoUrl: ej.videoUrl || '',
          zonaId: ej.zonaId || ej.zona?.id,
          tipoEjercicioId: ej.tipoEjercicioId || ej.tipo?.id,
          series: ej.series || 0,
          repeticiones: ej.repeticiones || 0,
          porcentajePeso: ej.porcentajePeso > 0 ? ej.porcentajePeso : null,
          tiempoRepeticion: ej.tiempoRepeticiones || ej.tiempoRepeticion || 0,
          observaciones: ej.observaciones || '',
          zona: ej.zona || null,
          tipo: ej.tipo || null,
          dia: ej.dia || 1,
          _internalId: `${ej.id}-${index}-${Date.now()}-${Math.random()}`
        }));
        setEjerciciosSeleccionados(ejerciciosConFormato);
        
        // Establecer el número de días
        const maxDia = Math.max(...ejerciciosConFormato.map(e => e.dia || 1), 1);
        const diasFinales = Math.max(maxDia, plantillaCompleta.dias || 1);
        setDias(diasFinales);
      }

      // Comprimir el carrusel después de seleccionar
      setMostrarPlantillas(false);
    } catch (error) {
      console.error('Error al cargar plantilla:', error);
      modalService.Alert('Error al cargar la plantilla seleccionada', 'Error');
    }
  };

  // Filtrar ejercicios
  const ejerciciosFiltrados = ejercicios.filter(ejercicio => {
    const matchNombre = !busquedaEjercicio || 
      includesIgnoringAccents(ejercicio.nombre, busquedaEjercicio);
    const matchZona = !filtroZona || String(ejercicio.zonaId) === String(filtroZona);
    const matchTipo = !filtroTipo || String(ejercicio.tipoEjercicioId) === String(filtroTipo);
    
    return matchNombre && matchZona && matchTipo;
  });

  // Cargar datos al abrir el modal
  useEffect(() => {
    if (show) {
      loadData();
      
      // Si hay un plan para editar, cargar sus datos
      if (planToEdit) {
        const safeDefaults = {
          nombre: planToEdit.nombre || "",
          descripcion: planToEdit.descripcion || "",
        };
        reset(safeDefaults);
        
        // Cargar el estado de favorito
        setFavorito(planToEdit.favorito !== undefined ? planToEdit.favorito : true);
        
        // Cargar ejercicios seleccionados del plan
        if (planToEdit.ejercicios && Array.isArray(planToEdit.ejercicios)) {
          const ejerciciosConFormato = planToEdit.ejercicios.map((ej, index) => ({
            id: ej.id,
            nombre: ej.nombre || '',
            descripcion: ej.descripcion || '',
            imagen: ej.imagenUrl || '',
            imagenUrl: ej.imagenUrl || '',
            videoUrl: ej.videoUrl || '',
            zonaId: ej.zonaId || ej.zona?.id,
            tipoEjercicioId: ej.tipoEjercicioId || ej.tipo?.id,
            series: ej.series || 0,
            repeticiones: ej.repeticiones || 0,
            porcentajePeso: ej.porcentajePeso > 0 ? ej.porcentajePeso : null, // Convertir 0 a null
            tiempoRepeticion: ej.tiempoRepeticiones || ej.tiempoRepeticion || 0,
            observaciones: ej.observaciones || '',
            zona: ej.zona || null,
            tipo: ej.tipo || null,
            dia: ej.dia || 1, // Cargar día del ejercicio
            _internalId: `${ej.id}-${index}-${Date.now()}-${Math.random()}` // Generar ID único interno
          }));
          setEjerciciosSeleccionados(ejerciciosConFormato);
          
          // Calcular el número máximo de días basado en los ejercicios cargados
          const maxDia = Math.max(...ejerciciosConFormato.map(e => e.dia || 1), 1);
          // Si el plan tiene más días que el máximo calculado, usar el del plan
          const diasFinales = Math.max(maxDia, planToEdit.dias || 1);
          setDias(diasFinales);
        } else {
          setEjerciciosSeleccionados([]);
        }
      } else {
        // Resetear con valores por defecto seguros si es nuevo plan
        const safeDefaults = {
          nombre: defaultValues?.nombre || "",
          descripcion: defaultValues?.descripcion || "",
        };
        reset(safeDefaults);
        setEjerciciosSeleccionados([]);
        setDias(1); // Resetear días a 1 para nuevo plan
        setFavorito(defaultValues?.favorito !== undefined ? defaultValues.favorito : true); // Resetear favorito
        setPlantillaSeleccionada(null); // Resetear plantilla seleccionada
        setMostrarPlantillas(true); // Mostrar carrusel de plantillas para nuevo plan
      }
      
      setBusquedaEjercicio("");
      setFiltroZona("");
      setFiltroTipo("");
      setEjercicioConfigurando(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show, loadData, reset, planToEdit]); // Agregamos planToEdit como dependencia

  // Debug: Log cuando cambian los estados relacionados con plantillas
  useEffect(() => {
    console.log('Estado del modal - planToEdit:', planToEdit, 'isForPatient:', isForPatient, 'mostrarPlantillas:', mostrarPlantillas, 'show:', show);
  }, [planToEdit, isForPatient, mostrarPlantillas, show]);

  const submit = async (data) => {
    const ejerciciosMapped = ejerciciosSeleccionados.map((ej) => {
      const ejercicioData = {
        ejercicioId: ej.id,
        series: ej.series,
        repeticiones: ej.repeticiones,
        tiempoRepeticiones: ej.tiempoRepeticion ?? 0,
        observaciones: ej.observaciones || "",
        dia: ej.dia || 1 // Incluir día del ejercicio
      };
      
      // Solo incluir porcentajePeso si tiene un valor válido
      if (ej.porcentajePeso != null && ej.porcentajePeso > 0) {
        ejercicioData.porcentajePeso = ej.porcentajePeso;
      } else {
        ejercicioData.porcentajePeso = 0;
      }
      
      return ejercicioData;
    });

    const payload = {
      nombre: data.nombre,
      descripcion: data.descripcion,
      dias: dias, // Incluir total de días tanto para crear como actualizar
      ejercicios: ejerciciosMapped,
      favorito: favorito, // Incluir estado de favorito
      // Si estamos editando, incluir el id del plan
      ...(planToEdit && { id: planToEdit.id }),
    };
    
    await onSubmit?.(payload);
  };

  // Helpers para clases del modal controlado
  const modalClass = `modal fade ${show ? "show d-block" : ""}`;
  const backdrop = show ? <div className="modal-backdrop fade show" /> : null;

  return ReactDOM.createPortal(
    <>
      <div className={`${modalClass} ugoke-modal`} tabIndex="-1" role="dialog" aria-hidden={!show}>
        <div 
          className="modal-dialog modal-xl modal-dialog-scrollable" 
          role="document"
          style={{
            height: '90vh',
            maxHeight: '90vh',
            margin: '5vh auto'
          }}
        >
          <div className="modal-content" style={{ position: 'relative', height: '100%' }}>
            <form onSubmit={handleSubmit(submit)} noValidate>
              <div className="modal-header">
                <div className="d-flex align-items-center gap-3 flex-grow-1">
                  <h5 className="modal-title mb-0">
                    <i className="bi bi-clipboard2-pulse-fill"></i>
                    {planToEdit ? "Editar plan de rehabilitación" : "Crear plan de rehabilitación"}
                  </h5>
                  
                  {/* Botón de favorito - solo se muestra si showFavoritoToggle es true */}
                  {showFavoritoToggle && (
                    <FavoriteButton
                      isFavorite={favorito}
                      onChange={setFavorito}
                      size="small"
                      showLabel={true}
                    />
                  )}
                </div>
                <button type="button" className="btn-close" onClick={onClose} aria-label="Close" />
              </div>

              <div 
                className="modal-body"
              >
                {/* Carrusel de plantillas favoritas - solo mostrar al crear nuevo plan dentro de un paciente */}
                {!planToEdit && isForPatient && (
                  <PlantillasFavoritasCarousel 
                    onSelectPlantilla={handleSelectPlantilla}
                    plantillaSeleccionada={plantillaSeleccionada}
                    isCollapsed={!mostrarPlantillas}
                  />
                )}

                {/* Nombre del plan */}
                <div className="mb-3">
                  <label className="form-label">
                    <i className="bi bi-card-heading"></i>
                    Nombre del plan <span className="text-danger">*</span>
                  </label>
                  <input
                    className={`form-control ${errors.nombre ? "is-invalid" : ""}`}
                    {...register("nombre", {
                      required: "El nombre del plan es obligatorio",
                      minLength: { value: 2, message: "Mínimo 2 caracteres" },
                      maxLength: { value: 100, message: "Máximo 100 caracteres" },
                    })}
                    placeholder="p. ej., Rehabilitación Rodilla Izquierda"
                    autoFocus
                  />
                  {errors.nombre && <div className="invalid-feedback">{errors.nombre.message}</div>}
                  <div className="form-text">
                    Ingresa un nombre descriptivo para el plan de rehabilitación
                  </div>
                </div>

                {/* Plan predefinido: ya no se selecciona paciente - Solo mostrar si NO es para paciente */}
                {!isForPatient && (
                  <div className="alert alert-secondary py-2">
                    <small>
                      Este plan se guardará como plantilla predefinida. Podrás asignarlo a un paciente más adelante.
                    </small>
                  </div>
                )}

                {/* Descripción */}
                <div className="mb-3">
                  <label className="form-label">
                    <i className="bi bi-text-paragraph"></i>
                    Descripción
                  </label>
                  <textarea
                    className={`form-control ${errors.descripcion ? "is-invalid" : ""}`}
                    rows={4}
                    {...register("descripcion", {
                      maxLength: { value: 500, message: "Máximo 500 caracteres" },
                    })}
                    placeholder="Describe los objetivos del plan, patología, fase de rehabilitación, etc."
                  />
                  {errors.descripcion && <div className="invalid-feedback">{errors.descripcion.message}</div>}
                  <div className="form-text">
                    Opcional: Incluye detalles sobre la patología, objetivos terapéuticos, restricciones, etc.
                  </div>
                </div>

                {/* Sección de selección de ejercicios */}
                <div className="border-top pt-4 mt-4">
                  <h6 className="mb-3">
                    <i className="bi bi-list-task me-2"></i>
                    Seleccionar ejercicios para el plan
                  </h6>

                  {/* Filtros de ejercicios */}
                  <div className="row g-2 mb-3 align-items-end">
                    <div className="col-md-4">
                      <label className="form-label">Buscar ejercicio</label>
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="p. ej., Puente..."
                        value={busquedaEjercicio}
                        onChange={(e) => setBusquedaEjercicio(e.target.value)}
                        style={{
                          border: '2px solid #000',
                          borderRadius: '8px'
                        }}
                      />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label">Zona</label>
                      <select
                        className="form-select form-select-sm"
                        value={filtroZona}
                        onChange={(e) => setFiltroZona(e.target.value)}
                        disabled={loadingData}
                        style={{
                          border: '2px solid #000',
                          borderRadius: '8px'
                        }}
                      >
                        <option value="">Todas</option>
                        {zonas.map((zona) => (
                          <option key={zona.value} value={zona.value}>
                            {zona.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col-md-4">
                      <label className="form-label">Tipo</label>
                      <select
                        className="form-select form-select-sm"
                        value={filtroTipo}
                        onChange={(e) => setFiltroTipo(e.target.value)}
                        disabled={loadingData}
                        style={{
                          border: '2px solid #000',
                          borderRadius: '8px'
                        }}
                      >
                        <option value="">Todos</option>
                        {tipos.map((tipo) => (
                          <option key={tipo.value} value={tipo.value}>
                            {tipo.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Lista de ejercicios disponibles - ancho completo */}
                  <div className="row g-3">
                    <div className="col-12">
                      <h6 className="h6 mb-2">
                        <i className="bi bi-list-ul"></i> Ejercicios disponibles
                      </h6>
                      <div 
                        className="border rounded p-2 ejercicios-disponibles-container" 
                        style={{ height: "350px", overflowY: "auto" }}
                      >
                        {loadingData ? (
                          <div className="text-center text-muted py-3">
                            <div className="spinner-border spinner-border-sm me-2"></div>
                            Cargando ejercicios...
                          </div>
                        ) : ejerciciosFiltrados.length === 0 ? (
                          <div className="text-center text-muted py-3">
                            <i className="bi bi-search mb-2 d-block"></i>
                            No hay ejercicios que coincidan con los filtros
                          </div>
                        ) : (
                          <div className="row g-2">
                            {ejerciciosFiltrados.map((ejercicio) => (
                              <div key={ejercicio.id} className="col-md-6 col-lg-4">
                                <div className="d-flex align-items-center gap-2 p-2 rounded border h-100 ejercicio-selector-card">
                                  <img 
                                    src={ejercicio.imagenUrl || ejercicio.imagen || '/UgokeSinFondo.png'} 
                                    alt={ejercicio.nombre} 
                                    style={{ width: 50, height: 50, objectFit: 'cover', borderRadius: '4px', flexShrink: 0 }} 
                                    onError={(e) => {
                                      e.target.onerror = null;
                                      e.target.src = '/UgokeSinFondo.png';
                                    }}
                                  />
                                  <div className="flex-grow-1 min-w-0">
                                    <div className="fw-medium text-truncate" style={{ fontSize: '0.9rem' }}>{ejercicio.nombre}</div>
                                    <small className="text-muted d-block text-truncate">
                                      {ejercicio.zona?.nombre || 'Sin zona'}
                                    </small>
                                  </div>
                                  <Button
                                    variant="primary"
                                    size="sm"
                                    onClick={() => seleccionarEjercicio(ejercicio)}
                                    title="Agregar ejercicio"
                                    style={{ flexShrink: 0 }}
                                  >
                                    <i className="bi bi-plus-lg"></i>
                                  </Button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Panel de configuración flotante separado - aparece a la derecha bien separado */}
                  {ejercicioConfigurando && (
                    <div 
                      style={{
                        position: 'fixed',
                        top: '50%',
                        right: '-400px',
                        transform: 'translateY(-50%) translateX(-100%)',
                        width: '380px',
                        height: '90vh',
                        maxHeight: '90vh',
                        backgroundColor: '#ffffff',
                        border: '3px solid #00B3D8',
                        borderRadius: '16px',
                        boxShadow: '0 10px 40px rgba(0, 179, 216, 0.4)',
                        zIndex: 99999,
                        display: 'flex',
                        flexDirection: 'column',
                        animation: 'slideInFromRight 0.3s ease-out'
                      }}
                      className="configurar-ejercicio-panel"
                    >
                      <style>
                        {`
                          @keyframes slideInFromRight {
                            from {
                              transform: translateY(-50%) translateX(0);
                              opacity: 0;
                            }
                            to {
                              transform: translateY(-50%) translateX(-100%);
                              opacity: 1;
                            }
                          }
                        `}
                      </style>
                      <div 
                        style={{
                          background: 'linear-gradient(135deg, #00B3D8 0%, #00A6CA 100%)',
                          padding: '1rem 1.25rem',
                          color: 'white',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          flexShrink: 0
                        }}
                      >
                        <h6 className="mb-0" style={{ color: 'white', fontWeight: '600' }}>
                          <i className="bi bi-sliders me-2"></i>
                          Configurar Ejercicio
                        </h6>
                        <button 
                          type="button" 
                          onClick={cancelarConfiguracion}
                          style={{
                            background: 'rgba(255, 255, 255, 0.2)',
                            border: 'none',
                            borderRadius: '50%',
                            width: '32px',
                            height: '32px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            color: 'white',
                            transition: 'all 0.2s'
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.3)';
                            e.currentTarget.style.transform = 'rotate(90deg)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)';
                            e.currentTarget.style.transform = 'rotate(0deg)';
                          }}
                        >
                          <i className="bi bi-x-lg"></i>
                        </button>
                      </div>
                      
                      <div 
                        className="p-3 configurar-ejercicio-panel-body" 
                        style={{ 
                          flex: 1, 
                          overflowY: 'auto',
                          overflowX: 'hidden'
                        }}
                      >
                        <div className="mb-3">
                          <label className="form-label" style={{ fontSize: '0.9rem', fontWeight: '600' }}>
                            <i className="bi bi-heart-pulse" style={{ color: '#00B3D8' }}></i> Ejercicio
                          </label>
                          <input
                            type="text"
                            className="form-control"
                            value={ejercicioConfigurando.nombre}
                            readOnly
                            style={{ fontSize: '0.9rem' }}
                          />
                          <div className="form-text configurar-ejercicio-meta" style={{ fontSize: '0.85rem' }}>
                            <i className="bi bi-tag"></i> {ejercicioConfigurando.zona?.nombre || "Sin zona"} • {ejercicioConfigurando.tipo?.nombre || "Sin tipo"}
                          </div>
                        </div>
                        
                        <div className="row g-3">
                          <div className="col-6">
                            <label className="form-label" style={{ fontSize: '0.85rem', fontWeight: '600' }}>
                              <i className="bi bi-repeat" style={{ color: '#00B3D8' }}></i> Series
                            </label>
                            <input
                              type="number"
                              min="1"
                              max="20"
                              className="form-control"
                              value={ejercicioConfigurando.series}
                              onChange={(e) => actualizarConfiguracion({ series: parseInt(e.target.value) || 1 })}
                            />
                          </div>
                          <div className="col-6">
                            <label className="form-label" style={{ fontSize: '0.85rem', fontWeight: '600' }}>
                              <i className="bi bi-arrow-repeat" style={{ color: '#00B3D8' }}></i> Repeticiones
                            </label>
                            <input
                              type="number"
                              min="1"
                              max="200"
                              className="form-control"
                              value={ejercicioConfigurando.repeticiones}
                              onChange={(e) => actualizarConfiguracion({ repeticiones: parseInt(e.target.value) || 1 })}
                            />
                          </div>
                          <div className="col-6">
                            <label className="form-label" style={{ fontSize: '0.85rem', fontWeight: '600' }}>
                              <i className="bi bi-percent" style={{ color: '#00B3D8' }}></i> Peso (%)
                            </label>
                            <input
                              type="number"
                              min="0"
                              max="100"
                              className="form-control"
                              value={ejercicioConfigurando.porcentajePeso || ''}
                              onChange={(e) => actualizarConfiguracion({ 
                                porcentajePeso: e.target.value === '' ? null : parseInt(e.target.value) || null 
                              })}
                              placeholder="Opcional"
                            />
                          </div>
                          <div className="col-6">
                            <label className="form-label" style={{ fontSize: '0.85rem', fontWeight: '600' }}>
                              <i className="bi bi-stopwatch" style={{ color: '#00B3D8' }}></i> Tiempo (seg)
                            </label>
                            <input
                              type="number"
                              min="0"
                              max="120"
                              className="form-control"
                              value={ejercicioConfigurando.tiempoRepeticion || 0}
                              onChange={(e) => actualizarConfiguracion({ tiempoRepeticion: parseInt(e.target.value) || 0 })}
                            />
                          </div>
                          <div className="col-12">
                            <label className="form-label" style={{ fontSize: '0.85rem', fontWeight: '600' }}>
                              <i className="bi bi-calendar-day" style={{ color: '#00B3D8' }}></i> Día del plan
                            </label>
                            <select
                              className="form-select"
                              value={ejercicioConfigurando.dia || dias}
                              onChange={(e) => actualizarConfiguracion({ dia: parseInt(e.target.value) || dias })}
                            >
                              {Array.from({ length: dias }, (_, i) => i + 1).map(diaNum => (
                                <option key={diaNum} value={diaNum}>Día {diaNum}</option>
                              ))}
                            </select>
                          </div>
                          <div className="col-12">
                            <label className="form-label" style={{ fontSize: '0.85rem', fontWeight: '600' }}>
                              <i className="bi bi-chat-left-text" style={{ color: '#00B3D8' }}></i> Observaciones
                            </label>
                            <textarea
                              className="form-control"
                              rows={2}
                              value={ejercicioConfigurando.observaciones}
                              onChange={(e) => actualizarConfiguracion({ observaciones: e.target.value })}
                              placeholder="Notas adicionales..."
                              style={{ fontSize: '0.9rem' }}
                            />
                          </div>
                        </div>
                        
                        <div className="d-grid gap-2 mt-3">
                          <Button 
                            variant="primary"
                            onClick={confirmarAgregarEjercicio}
                          >
                            <i className="bi bi-plus-lg me-2"></i>
                            Agregar al plan
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Lista modularizada de ejercicios seleccionados */}
                  <div className="mt-4">
                    <PlanificacionSelectedList
                      ejercicios={ejerciciosSeleccionados}
                      dias={dias}
                      onAgregarDia={handleAgregarDia}
                      onEliminarDia={handleEliminarDia}
                      onQuitar={quitarEjercicio}
                      onMover={(from, to) => {
                        if (to < 0 || to >= ejerciciosSeleccionados.length) return;
                        setEjerciciosSeleccionados(prev => {
                          const updated = [...prev];
                          const [moved] = updated.splice(from, 1);
                          updated.splice(to, 0, moved);
                          return updated;
                        });
                      }}
                      onEditar={editarEjercicio}
                    />
                  </div>
                  <br />
                  <br />
                </div>
              </div>

              <div
                className="modal-footer"
                style={{
                  position: "sticky",
                  bottom: 0,
                  zIndex: 5,
                  boxShadow: "0 -4px 12px rgba(0,0,0,0.05)",
                }}
              >
                <Button
                  variant="outline-secondary"
                  onClick={() => {
                    reset(defaultValues);
                    onClose?.();
                  }}
                >
                  Cancelar
                </Button>
                <Button 
                  variant="success"
                  type="submit"
                  disabled={isSubmitting || loadingData}
                >
                  {isSubmitting ? (
                    <>
                      <div className="spinner-border spinner-border-sm me-2" role="status"></div>
                      Guardando...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-check-lg me-1"></i>
                      Guardar plan {ejerciciosSeleccionados.length > 0 && `(${ejerciciosSeleccionados.length} ejercicios)`}
                    </>
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
      {backdrop}
    </>,
    document.body
  );
}