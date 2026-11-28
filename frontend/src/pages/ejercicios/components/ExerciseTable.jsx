import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { mapTipoSync } from "../constants/exercisesCatalog";
import ExerciseDetailModal from "./ExcerciseDetalleModal";
import './ExerciseTable.css';

export default function ExerciseTable({ items, onEdit, onDelete, tipos }) {
  const [selectedExercise, setSelectedExercise] = useState(null);
  const [openMenuId, setOpenMenuId] = useState(null);

  // Cerrar menú cuando se hace clic fuera
  useEffect(() => {
    const handleClickOutside = () => setOpenMenuId(null);
    if (openMenuId) {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [openMenuId]);

  // Agrupar ejercicios por tipo
  const ejerciciosPorTipo = {};
  items.forEach(e => {
    const tipoNombre = mapTipoSync(e.tipoEjercicioId ?? e.tipo, tipos || []);
    if (!ejerciciosPorTipo[tipoNombre]) ejerciciosPorTipo[tipoNombre] = [];
    ejerciciosPorTipo[tipoNombre].push(e);
  });

  return (
    <div className="row g-4 justify-content-center">
      {Object.entries(ejerciciosPorTipo).map(([tipoNombre, ejercicios], idx) => (
        <div className="col-md-6" key={tipoNombre}>
          <div className="card shadow-sm h-100 border-0">
            <div className="card-header text-center exercise-table-header" style={{
              borderRadius: '12px 12px 0 0',
              border: `2px solid ${idx === 0 ? '#00B3D8' : '#00A6CA'}`,
              borderBottom: 'none',
              boxShadow: '0 4px 12px rgba(0,179,216,0.08)',
              padding: '1rem',
              position: 'relative'
            }}>
              <div style={{
                position: 'absolute',
                top: 0, left: 0, right: 0, bottom: 0,
                background: idx === 0 ? 
                  'linear-gradient(135deg, rgba(0,179,216,0.03), rgba(0,179,216,0.06))' : 
                  'linear-gradient(135deg, rgba(0,166,202,0.03), rgba(0,166,202,0.06))',
                zIndex: 0
              }} />
              <h5 className="mb-0" style={{
                fontWeight: 800,
                letterSpacing: '0.5px',
                color: idx === 0 ? '#00B3D8' : '#00A6CA',
                position: 'relative',
                zIndex: 1,
                textShadow: '0 1px 2px rgba(0,0,0,0.05)'
              }}>
                {tipoNombre}
              </h5>
            </div>
            <div className="card-body px-3 py-4">
              {ejercicios.length === 0 ? (
                <div className="text-center text-secondary py-4">No hay ejercicios.</div>
              ) : (
                <div className="row g-2">
                  {ejercicios.map(e => (
                    <div key={e.id} className="col-6">
                      <div
                        className="exercise-card p-2"
                        style={{cursor: "pointer", minHeight: "120px"}}
                        onClick={() => setSelectedExercise(e)}
                      >
                        <div className="d-flex flex-column h-100">
                          <div className="text-center mb-2">
                            <img
                              src={e.imagenUrl}
                              alt={e.nombre}
                              style={{
                                width: 60,
                                height: 60,
                                objectFit: "cover",
                                borderRadius: 10,
                                boxShadow: "0 2px 8px rgba(0,0,0,0.07)"
                              }}
                            />
                          </div>
                          <div className="text-center flex-grow-1">
                            <div className="fw-semibold small mb-2" style={{color:"#222", fontSize: "0.85rem", lineHeight: "1.2"}}>
                              {e.nombre}
                            </div>
                            <div className="small text-muted" style={{fontSize: "0.75rem"}}>
                              Toca para ver detalles
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      ))}
      
      {/* Modal de detalles del ejercicio usando Portal */}
      {selectedExercise && createPortal(
        <ExerciseDetailModal
          exercise={selectedExercise}
          tipos={tipos}
          onClose={() => setSelectedExercise(null)}
          onEdit={onEdit}
          onDelete={onDelete}
        />,
        document.body
      )}
    </div>
  );
}