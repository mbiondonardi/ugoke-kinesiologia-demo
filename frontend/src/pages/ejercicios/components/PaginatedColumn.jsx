import React, { useState } from "react";
import { createPortal } from "react-dom";
import Pagination from "./Pagination";
import ExerciseDetailModal from "./ExcerciseDetalleModal";

export default function PaginatedColumn({
  title,
  icon = "trophy",
  items = [],
  pagination,
  onEdit,
  onDelete,
  zonas = [],
  variant = "primary",
  emptyMessage = "No hay ejercicios disponibles"
}) {
  const { pageItems, isEmpty } = pagination;
  const [selectedExercise, setSelectedExercise] = useState(null);

  return (
    <div className="paginated-column h-100 d-flex flex-column">
      {/* Header de la columna */}
      <div 
        className="card shadow-sm border-0 h-100"
        style={{
          borderRadius: '12px',
          overflow: 'hidden'
        }}
      >
        <div 
          className="card-header text-center"
          style={{
            borderRadius: '12px 12px 0 0',
            background: '#fff',
            border: `2px solid ${variant === 'primary' ? '#00B3D8' : '#00A6CA'}`,
            borderBottom: 'none',
            boxShadow: '0 4px 12px rgba(0,179,216,0.08)',
            padding: '1rem',
            position: 'relative'
          }}
        >
          <div style={{
            position: 'absolute',
            top: 0, left: 0, right: 0, bottom: 0,
            background: variant === 'primary' ? 
              'linear-gradient(135deg, rgba(0,179,216,0.03), rgba(0,179,216,0.06))' : 
              'linear-gradient(135deg, rgba(0,166,202,0.03), rgba(0,166,202,0.06))',
            zIndex: 0
          }} />
          <h5 className="mb-0" style={{
            fontWeight: 800,
            letterSpacing: '0.5px',
            color: variant === 'primary' ? '#00B3D8' : '#00A6CA',
            position: 'relative',
            zIndex: 1,
            textShadow: '0 1px 2px rgba(0,0,0,0.05)'
          }}>
            {title}
          </h5>
          <small style={{
            opacity: 0.7,
            position: 'relative',
            zIndex: 1,
            color: variant === 'primary' ? '#00B3D8' : '#00A6CA'
          }}>
            {pagination.totalItems} {pagination.totalItems === 1 ? 'ejercicio' : 'ejercicios'}
          </small>
        </div>

        {/* Contenido */}
        <div className="card-body px-3 py-4 d-flex flex-column" style={{minHeight: '500px'}}>
          {isEmpty ? (
            <div className="text-center py-5 flex-grow-1 d-flex flex-column justify-content-center">
              <div className="mb-3" style={{fontSize: '3rem', opacity: 0.3}}>
                <i className={`bi bi-${icon}`}></i>
              </div>
              <p className="text-muted">{emptyMessage}</p>
            </div>
          ) : (
            <>
              <div className="row g-2">
                {pageItems.map(e => (
                  <div key={e.id} className="col-6" style={{maxWidth: '50%', flex: '0 0 50%'}}>
                    <div
                      className="exercise-card p-2"
                      style={{cursor: "pointer", minHeight: "120px", maxHeight: "140px", width: "100%"}}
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

              {/* Paginación */}
              <Pagination
                currentPage={pagination.currentPage}
                totalPages={pagination.totalPages}
                onPageChange={pagination.goToPage}
                totalItems={pagination.totalItems}
                startIndex={pagination.startIndex}
                endIndex={pagination.endIndex}
                variant={variant}
              />
            </>
          )}
        </div>
      </div>

      {/* Modal de detalles del ejercicio usando Portal */}
      {selectedExercise && createPortal(
        <ExerciseDetailModal
          exercise={selectedExercise}
          zonas={zonas}
          onClose={() => setSelectedExercise(null)}
          onEdit={onEdit}
          onDelete={onDelete}
        />,
        document.body
      )}
    </div>
  );
}
