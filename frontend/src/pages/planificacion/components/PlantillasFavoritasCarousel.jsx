import { useState, useEffect } from 'react';
import './PlantillasFavoritasCarousel.css';
import { API_URL } from '../../../constants/config';

export default function PlantillasFavoritasCarousel({ onSelectPlantilla, plantillaSeleccionada, isCollapsed }) {
  const [plantillas, setPlantillas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(true); // Estado local para controlar expansión

  useEffect(() => {
    cargarPlantillasFavoritas();
  }, []);

  // Sincronizar con la prop isCollapsed cuando cambie
  useEffect(() => {
    setExpanded(!isCollapsed);
  }, [isCollapsed]);

  const toggleExpanded = () => {
    setExpanded(!expanded);
  };

  const cargarPlantillasFavoritas = async () => {
    try {
      setLoading(true);
      console.log('🔍 Cargando plantillas desde:', `${API_URL}/planificaciones`);
      const response = await fetch(`${API_URL}/planificaciones`);
      if (!response.ok) throw new Error('Error al cargar plantillas');
      const data = await response.json();
      console.log('📦 Total de planificaciones recibidas:', data.length);
      console.log('📄 Datos completos:', data);
      
      // Filtrar solo las que son favoritas (considerando true, 1, "1", etc.)
      const favoritas = data.filter(plan => {
        const esFavorito = plan.favorito === true || plan.favorito === 1 || plan.favorito === "1";
        if (esFavorito) {
          console.log('⭐ Planificación favorita encontrada:', {
            id: plan.id,
            nombre: plan.nombre,
            favorito: plan.favorito,
            dias: plan.dias,
            ejercicios: plan.ejercicios?.length || 0
          });
        }
        return esFavorito;
      });
      console.log('✅ Total de plantillas favoritas filtradas:', favoritas.length);
      console.log('📋 Lista de favoritas:', favoritas.map(p => ({ id: p.id, nombre: p.nombre })));
      setPlantillas(favoritas);
    } catch (error) {
      console.error('❌ Error al cargar plantillas favoritas:', error);
      setPlantillas([]);
    } finally {
      setLoading(false);
    }
  };

  const handlePlantillaClick = (plantilla) => {
    onSelectPlantilla(plantilla);
    setExpanded(false); // Comprimir automáticamente al seleccionar
  };

  const handleNuevaDesdeClick = () => {
    onSelectPlantilla(null);
    setExpanded(false); // Comprimir también al seleccionar "nueva desde cero"
  };

  if (loading) {
    return (
      <div className="plantillas-carousel-container">
        <div className="text-center py-3">
          <div className="spinner-border spinner-border-sm text-primary" role="status">
            <span className="visually-hidden">Cargando...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`plantillas-carousel-container ${!expanded ? 'collapsed' : ''}`}>
      <div className="plantillas-carousel-header">
        <div className="d-flex align-items-center gap-2">
          <h6 className="mb-0">
            <i className="bi bi-star-fill text-warning me-2"></i>
            {!expanded ? 'Plantillas' : plantillas.length > 0 ? 'Plantillas Favoritas' : 'Nueva Planificación'}
          </h6>
      {/* Botón para expandir/colapsar */}
      {/* Mostrar el toggle cuando haya una selección. Incluye el caso "nueva desde cero"
        donde `plantillaSeleccionada` es `null` (por eso comprobamos !== undefined). */}
      {(plantillaSeleccionada !== undefined) && (
            <button
              type="button"
              className="btn btn-sm btn-outline-primary"
              onClick={toggleExpanded}
              title={expanded ? "Comprimir carrusel" : "Expandir carrusel"}
              style={{
                padding: '4px 10px',
                fontSize: '0.85rem',
                borderRadius: '6px'
              }}
            >
              <i className={`bi ${expanded ? 'bi-chevron-up' : 'bi-chevron-down'}`}></i>
              <span className="ms-1">{expanded ? 'Comprimir' : 'Expandir'}</span>
            </button>
          )}
        </div>
        {expanded && (
          <small className="text-muted">
            {plantillas.length > 0 
              ? `Selecciona una plantilla o crea desde cero (${plantillas.length} disponibles)` 
              : 'Crea una nueva planificación desde cero'}
          </small>
        )}
      </div>
      
      {/* Debug info - remover después */}
      {expanded && plantillas.length === 0 && (
        <div className="alert alert-info small mt-2">
          <i className="bi bi-info-circle me-2"></i>
          No hay plantillas favoritas disponibles. Marca algunos planes como favoritos desde la pestaña "Planes".
        </div>
      )}
      
      <div className="plantillas-carousel-scroll">
        {/* Tarjeta para crear desde cero */}
        <div 
          className={`plantilla-card nueva-desde-cero ${!plantillaSeleccionada ? 'selected' : ''}`}
          onClick={handleNuevaDesdeClick}
        >
          <div className="plantilla-card-content">
            <div className="plantilla-icon">
              <i className="bi bi-plus-circle"></i>
            </div>
            {expanded && (
              <>
                <div className="plantilla-title">Nueva desde cero</div>
                <small className="plantilla-description">Crear planificación vacía</small>
              </>
            )}
          </div>
        </div>

        {/* Tarjetas de plantillas favoritas */}
        {plantillas.map((plantilla) => (
          <div 
            key={plantilla.id}
            className={`plantilla-card plantilla-favorita ${plantillaSeleccionada?.id === plantilla.id ? 'selected' : ''}`}
            onClick={() => handlePlantillaClick(plantilla)}
          >
            <div className="plantilla-card-content">
              {/* Check de selección */}
              {plantillaSeleccionada?.id === plantilla.id && (
                <div className="selected-check">
                  <i className="bi bi-check-circle-fill"></i>
                </div>
              )}
              
              {expanded && (
                <>
                  <div className="plantilla-header-info">
                    <i className="bi bi-star-fill text-warning me-1" style={{ fontSize: '0.9rem' }}></i>
                    <span className="plantilla-badge">Favorita</span>
                  </div>
                  <div className="plantilla-title">{plantilla.nombre}</div>
                  <div className="plantilla-stats">
                    <span className="stat-item">
                      <i className="bi bi-calendar-week me-1"></i>
                      {plantilla.dias} {plantilla.dias === 1 ? 'día' : 'días'}
                    </span>
                    <span className="stat-item">
                      <i className="bi bi-list-check me-1"></i>
                      {plantilla.ejercicios?.length || 0} ejercicios
                    </span>
                  </div>
                  {plantilla.descripcion && (
                    <small className="plantilla-description">
                      {plantilla.descripcion.length > 60 
                        ? `${plantilla.descripcion.substring(0, 60)}...` 
                        : plantilla.descripcion}
                    </small>
                  )}
                </>
              )}
              
              {!expanded && (
                <div className="plantilla-collapsed-content">
                  <i className="bi bi-file-earmark-medical-fill"></i>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
