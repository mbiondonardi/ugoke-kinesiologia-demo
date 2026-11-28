import Button from "../../components/Button";
import "./PlanificacionExerciseItem.css";

export default function PlanificacionExerciseItem(props) {
  const { 
    ejercicio, 
    onEdit, 
    onRemove, 
    onMoveUp, 
    onMoveDown, 
    isFirst, 
    isLast,
    onAgregar,
    yaAgregado 
  } = props;

  // Determinar si estamos en modo "selección" o modo "edición"
  const isSelectionMode = onAgregar !== undefined;

  return (
    <div className="d-flex align-items-center justify-content-between gap-2 p-3">
      {/* Botones de ordenamiento con flechas - solo en modo edición */}
      {!isSelectionMode && (
        <div className="d-flex flex-column gap-1">
          <Button
            variant="outline-secondary"
            size="sm"
            onClick={onMoveUp}
            disabled={isFirst || !onMoveUp}
            title="Mover arriba"
            style={{ width: '30px', height: '30px', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0.25rem' }}
          >
            <i className="bi bi-arrow-up"></i>
          </Button>
          <Button
            variant="outline-secondary"
            size="sm"
            onClick={onMoveDown}
            disabled={isLast || !onMoveDown}
            title="Mover abajo"
            style={{ width: '30px', height: '30px', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0.25rem' }}
          >
            <i className="bi bi-arrow-down"></i>
          </Button>
        </div>
      )}

      <div className="d-flex align-items-center gap-3 flex-grow-1">
        <img 
          src={ejercicio.imagenUrl || ejercicio.imagen || '/UgokeSinFondo.png'} 
          alt={ejercicio.nombre} 
          style={{ width: 50, height: 50, objectFit: 'cover', borderRadius: '4px' }} 
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = '/UgokeSinFondo.png';
          }}
        />
        <div className="flex-grow-1 exercise-info">
          <div className="fw-bold">{ejercicio.nombre}</div>
          <small className="text-muted d-block">{ejercicio.descripcion}</small>
          {(ejercicio.series > 0 || ejercicio.repeticiones > 0 || ejercicio.tiempoRepeticion > 0 || ejercicio.porcentajePeso > 0) && (
            <div className="ejercicio-detalles mt-1">
              {ejercicio.repeticiones > 0 && (
                <span className="detalle-badge">
                  <i className="bi bi-arrow-repeat me-1"></i>
                  {ejercicio.repeticiones} repeticiones
                </span>
              )}
              {ejercicio.series > 0 && (
                <span className="detalle-badge">
                  <i className="bi bi-collection me-1"></i>
                  {ejercicio.series} series
                </span>
              )}
              {ejercicio.tiempoRepeticion > 0 && (
                <span className="detalle-badge">
                  <i className="bi bi-clock me-1"></i>
                  {ejercicio.tiempoRepeticion}s
                </span>
              )}
              {ejercicio.porcentajePeso > 0 && (
                <span className="detalle-badge">
                  <i className="bi bi-circle-half me-1"></i>
                  {ejercicio.porcentajePeso}%
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Botones según el modo */}
      {isSelectionMode ? (
        // Modo selección: botón para agregar
        <div className="d-flex gap-2 flex-shrink-0">
          <button 
            type="button" 
            className={`btn btn-sm ${yaAgregado ? 'btn-secondary' : 'btn-primary'}`}
            onClick={() => onAgregar(ejercicio)}
            disabled={yaAgregado}
            title={yaAgregado ? 'Ya agregado al plan' : 'Agregar al plan'}
          >
            <i className={`bi ${yaAgregado ? 'bi-check-circle' : 'bi-plus-circle'}`}></i> 
            {yaAgregado ? ' Agregado' : ' Agregar'}
          </button>
        </div>
      ) : (
        // Modo edición: botones de editar y quitar
        <div className="d-flex gap-2 flex-shrink-0">
          <Button 
            variant="outline-primary"
            size="sm"
            onClick={() => onEdit(ejercicio)}
            title="Editar parámetros"
          >
            <i className="bi bi-pencil"></i> Editar
          </Button>
          <Button 
            variant="outline-danger"
            size="sm"
            onClick={() => onRemove(ejercicio.id)}
            title="Quitar del plan"
          >
            <i className="bi bi-trash"></i> Quitar
          </Button>
        </div>
      )}
    </div>
  );
}