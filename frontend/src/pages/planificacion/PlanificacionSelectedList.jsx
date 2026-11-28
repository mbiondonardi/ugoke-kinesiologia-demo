import PlanificacionExerciseItem from "./PlanificacionExerciseItem";
import Button from "../../components/Button";
import { useState } from "react";

export default function PlanificacionSelectedList({ ejercicios, onQuitar, onMover, onEditar, dias = 1, onAgregarDia, onEliminarDia }) {
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({});
  const [draggingId, setDraggingId] = useState(null);
  const [draggingFromDia, setDraggingFromDia] = useState(null);
  const [collapsedDias, setCollapsedDias] = useState({}); // Estado para días colapsados

  const handleEdit = (e) => {
    setEditId(e._internalId); // Usar _internalId en lugar de id
    setForm({
      series: e.series || '',
      repeticiones: e.repeticiones || '',
      tiempoRepeticion: e.tiempoRepeticion || '',
      porcentajePeso: e.porcentajePeso > 0 ? e.porcentajePeso : '', // Convertir 0 o null a vacío
      observaciones: e.observaciones || '',
      dia: e.dia || 1
    });
  };

  const handleSave = (internalId) => {
    // Convertir los valores a los tipos correctos, manejando strings y números
    const payload = {
      series: form.series ? parseInt(form.series, 10) : null,
      repeticiones: form.repeticiones ? parseInt(form.repeticiones, 10) : null,
      tiempoRepeticion: form.tiempoRepeticion ? parseInt(form.tiempoRepeticion, 10) : null,
      porcentajePeso: form.porcentajePeso ? parseInt(form.porcentajePeso, 10) : null,
      observaciones: form.observaciones?.trim() || null,
      dia: form.dia || 1
    };
    onEditar(internalId, payload);
    setEditId(null);
  };

  const handleCancel = () => {
    setEditId(null);
    setForm({});
  };

  // Drag handlers with support for moving between days
  const handleDragStart = (internalId, dia) => {
    setDraggingId(internalId);
    setDraggingFromDia(dia);
  };

  const handleDragEnterDay = (targetDia) => {
    if (!draggingId || draggingFromDia === null) return;
    
    // Si se arrastra a un día diferente, cambiar el día del ejercicio
    if (draggingFromDia !== targetDia) {
      const ejercicio = ejercicios.find(e => e._internalId === draggingId);
      if (ejercicio) {
        onEditar(draggingId, { dia: targetDia });
        setDraggingFromDia(targetDia); // Actualizar día de origen
      }
    }
  };

  const handleDragEnter = (targetInternalId, targetDia) => {
    if (!draggingId || draggingId === targetInternalId) return;
    
    const ejerciciosDia = ejercicios.filter(e => e.dia === targetDia);
    const fromIdx = ejerciciosDia.findIndex(x => x._internalId === draggingId);
    const toIdx = ejerciciosDia.findIndex(x => x._internalId === targetInternalId);
    
    if (fromIdx === -1 || toIdx === -1) return;
    
    // Obtener índices globales
    const fromGlobalIdx = ejercicios.findIndex(x => x._internalId === draggingId);
    const toGlobalIdx = ejercicios.findIndex(x => x._internalId === targetInternalId);
    
    onMover(fromGlobalIdx, toGlobalIdx);
  };

  const handleDragEnd = () => {
    setDraggingId(null);
    setDraggingFromDia(null);
  };

  const toggleCollapseDia = (dia) => {
    setCollapsedDias(prev => ({
      ...prev,
      [dia]: !prev[dia]
    }));
  };

  // Agrupar ejercicios por día
  const ejerciciosPorDia = {};
  for (let d = 1; d <= dias; d++) {
    ejerciciosPorDia[d] = ejercicios.filter(e => (e.dia || 1) === d);
  }

  if (!ejercicios || ejercicios.length === 0) {
    return (
      <div className="card">
        <div className="card-body text-center text-muted">
          <p>No hay ejercicios seleccionados</p>
          <small>Selecciona ejercicios de la lista de la izquierda</small>
        </div>
      </div>
    );
  }

  return (
    <div className="d-flex flex-column gap-3" style={{ marginTop: '20px' }}>
      {/* Renderizar cada día */}
      {Array.from({ length: dias }, (_, index) => index + 1).map((dia) => (
        <div 
          key={dia} 
          className="card"
          onDragOver={(e) => e.preventDefault()}
          onDrop={() => handleDragEnterDay(dia)}
        >
          <div 
            className="card-header d-flex justify-content-between align-items-center" 
            style={{
              background: 'linear-gradient(135deg, #00B3D8 0%, #00A6CA 100%)',
              color: 'white',
              cursor: 'pointer'
            }}
            onClick={() => toggleCollapseDia(dia)}
          >
            <h6 className="mb-0 d-flex align-items-center">
              <i className={`bi ${collapsedDias[dia] ? 'bi-chevron-right' : 'bi-chevron-down'} me-2`}></i>
              <i className="bi bi-calendar-day me-2"></i>
              Día {dia}
              <span className="badge ms-2" style={{
                backgroundColor: 'rgba(255, 255, 255, 0.25)',
                color: 'white',
                fontWeight: '500'
              }}>
                {ejerciciosPorDia[dia]?.length || 0} {ejerciciosPorDia[dia]?.length === 1 ? 'ejercicio' : 'ejercicios'}
              </span>
            </h6>
            <div className="d-flex gap-2" onClick={(e) => e.stopPropagation()}>
              {dias > 1 && (
                <Button
                  variant="outline-light"
                  size="sm"
                  onClick={() => onEliminarDia?.(dia)}
                  title="Eliminar este día"
                >
                  <i className="bi bi-trash"></i>
                </Button>
              )}
            </div>
          </div>
          {!collapsedDias[dia] && (
            <div className="card-body p-0">
              {ejerciciosPorDia[dia]?.length > 0 ? (
              <ul className="list-group list-group-flush">
                {ejerciciosPorDia[dia].map((ej) => (
                  <li
                    key={ej._internalId} // Usar _internalId como key único
                    className={`list-group-item p-0 ${draggingId === ej._internalId ? 'opacity-50' : ''}`}
                    draggable={editId !== ej._internalId}
                    onDragStart={() => handleDragStart(ej._internalId, dia)}
                    onDragEnter={() => handleDragEnter(ej._internalId, dia)}
                    onDragOver={(e) => e.preventDefault()}
                    onDragEnd={handleDragEnd}
                  >
                    {editId === ej._internalId ? (
                      // Modo edición inline
                <div className="p-3">
                  <div className="d-flex align-items-start gap-3 mb-3">
                    <img src={ej.imagenUrl || ej.imagen} alt={ej.nombre} style={{ width: 50, height: 50, objectFit: 'cover', borderRadius: '4px' }} />
                    <div className="flex-grow-1">
                      <h6 className="mb-1">{ej.nombre}</h6>
                      <small className="text-muted">{ej.descripcion}</small>
                    </div>
                  </div>
                  
                  <div className="row g-2">
                    <div className="col-md-3">
                      <label className="form-label small">Series</label>
                      <input
                        type="number"
                        className="form-control form-control-sm"
                        value={form.series}
                        onChange={(e) => setForm({ ...form, series: e.target.value })}
                        min="0"
                      />
                    </div>
                    <div className="col-md-3">
                      <label className="form-label small">Repeticiones</label>
                      <input
                        type="number"
                        className="form-control form-control-sm"
                        value={form.repeticiones}
                        onChange={(e) => setForm({ ...form, repeticiones: e.target.value })}
                        min="0"
                      />
                    </div>
                    <div className="col-md-3">
                      <label className="form-label small">Tiempo (seg)</label>
                      <input
                        type="number"
                        className="form-control form-control-sm"
                        value={form.tiempoRepeticion}
                        onChange={(e) => setForm({ ...form, tiempoRepeticion: e.target.value })}
                        min="0"
                      />
                    </div>
                    <div className="col-md-3">
                      <label className="form-label small">% Peso</label>
                      <input
                        type="number"
                        className="form-control form-control-sm"
                        value={form.porcentajePeso || ''}
                        onChange={(e) => setForm({ ...form, porcentajePeso: e.target.value })}
                        min="0"
                        max="100"
                        placeholder="Opcional"
                      />
                    </div>
                    <div className="col-12">
                      <label className="form-label small">Observaciones</label>
                      <textarea
                        className="form-control form-control-sm"
                        rows="2"
                        value={form.observaciones}
                        onChange={(e) => setForm({ ...form, observaciones: e.target.value })}
                      />
                    </div>
                  </div>
                  
                  <div className="d-flex gap-2 mt-3">
                    <Button
                      variant="success"
                      size="sm"
                      onClick={() => handleSave(ej._internalId)}
                    >
                      Guardar
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={handleCancel}
                    >
                      Cancelar
                    </Button>
                  </div>
                </div>
              ) : (
                // Modo vista normal
                <PlanificacionExerciseItem
                  ejercicio={ej}
                  onEdit={handleEdit}
                  onRemove={() => onQuitar(ej._internalId)}
                  onMoveUp={() => {
                    const ejerciciosDelDia = ejerciciosPorDia[dia];
                    const currentIndex = ejerciciosDelDia.findIndex(e => e._internalId === ej._internalId);
                    if (currentIndex > 0) {
                      const globalCurrentIndex = ejercicios.findIndex(e => e._internalId === ej._internalId);
                      const globalPrevIndex = ejercicios.findIndex(e => e._internalId === ejerciciosDelDia[currentIndex - 1]._internalId);
                      onMover(globalCurrentIndex, globalPrevIndex);
                    }
                  }}
                  onMoveDown={() => {
                    const ejerciciosDelDia = ejerciciosPorDia[dia];
                    const currentIndex = ejerciciosDelDia.findIndex(e => e._internalId === ej._internalId);
                    if (currentIndex < ejerciciosDelDia.length - 1) {
                      const globalCurrentIndex = ejercicios.findIndex(e => e._internalId === ej._internalId);
                      const globalNextIndex = ejercicios.findIndex(e => e._internalId === ejerciciosDelDia[currentIndex + 1]._internalId);
                      onMover(globalCurrentIndex, globalNextIndex);
                    }
                  }}
                  isFirst={ejerciciosPorDia[dia].findIndex(e => e._internalId === ej._internalId) === 0}
                  isLast={ejerciciosPorDia[dia].findIndex(e => e._internalId === ej._internalId) === ejerciciosPorDia[dia].length - 1}
                />
              )}
                  </li>
                ))}
              </ul>
            ) : (
              <div className="p-3 text-center text-muted">
                <p className="mb-0">No hay ejercicios en este día</p>
                <small>Arrastra ejercicios aquí o agrégalos desde la lista</small>
              </div>
            )}
            </div>
          )}
        </div>
      ))}

      {/* Botón para agregar más días */}
      <div className="text-center">
        <Button
          variant="outline-primary"
          onClick={onAgregarDia}
        >
          <i className="bi bi-plus-circle me-2"></i>
          Agregar Día {dias + 1}
        </Button>
      </div>
    </div>
  );
}
