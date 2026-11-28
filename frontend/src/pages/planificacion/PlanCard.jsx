import React from "react";

export default function PlanCard({ plan, onClick, onEdit }) {
  const handleEdit = (e) => {
    e.stopPropagation(); // Evitar que se dispare el onClick del card
    if (onEdit) {
      onEdit(plan);
    }
  };

  return (
    <div 
      className="card h-100 border-0 position-relative overflow-hidden" 
      style={{ 
        cursor: "pointer", 
        transition: "all 0.3s ease",
        background: "linear-gradient(135deg, #0077B6 0%, #00B3D8 100%)",
        borderRadius: "12px"
      }} 
      onClick={onClick}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-4px)";
        e.currentTarget.style.boxShadow = "0 8px 25px rgba(0, 119, 182, 0.4)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow = "0 4px 15px rgba(0,0,0,0.1)";
      }}
    >
      {/* Botones de acción en la esquina superior derecha */}
      <div className="position-absolute top-0 end-0 m-2 d-flex gap-2" style={{ zIndex: 10 }}>
        {/* Botón de editar */}
        {onEdit && (
          <button
            className="btn btn-sm"
            onClick={handleEdit}
            title="Editar planificación"
            style={{ 
              padding: '6px 10px',
              transition: 'all 0.2s ease',
              backgroundColor: 'rgba(255, 255, 255, 0.2)',
              border: 'none',
              color: 'white',
              borderRadius: '8px',
              backdropFilter: 'blur(10px)'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "rgba(255, 255, 255, 0.3)";
              e.currentTarget.style.transform = "scale(1.05)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "rgba(255, 255, 255, 0.2)";
              e.currentTarget.style.transform = "scale(1)";
            }}
          >
            <i className="bi bi-pencil" style={{ fontSize: '0.9rem' }}></i>
          </button>
        )}
      </div>

      <div className="card-body d-flex flex-column text-white p-4">
        <div className="d-flex align-items-center gap-2 mb-3">
          <h5 className="card-title mb-0 fw-bold" style={{ fontSize: '1.3rem', lineHeight: '1.3' }}>
            {plan.nombre}
          </h5>
          {/* Indicador de favorito (solo visual) - Al lado del nombre */}
          {plan.favorito && (
            <div
              title="Plan favorito"
              style={{ 
                color: '#FFD700',
                pointerEvents: 'none',
                filter: 'drop-shadow(0 2px 4px rgba(0, 0, 0, 0.3))'
              }}
            >
              <i className="bi bi-star-fill" style={{ fontSize: '1.1rem' }}></i>
            </div>
          )}
        </div>
        
        {plan.descripcion && (
          <p className="text-white-50 small mb-3" style={{ 
            maxHeight: '60px', 
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical'
          }}>
            {plan.descripcion}
          </p>
        )}
        
        <div className="mt-auto">
          <div className="row g-2">
            <div className="col-6">
              <div 
                className="d-flex flex-column align-items-center justify-content-center p-3 rounded"
                style={{ 
                  backgroundColor: 'rgba(255, 255, 255, 0.15)',
                  backdropFilter: 'blur(10px)',
                  border: '1px solid rgba(255, 255, 255, 0.2)'
                }}
              >
                <i className="bi bi-lightning-charge-fill mb-2" style={{ fontSize: '1.8rem' }}></i>
                <div className="fw-bold" style={{ fontSize: '1.5rem', lineHeight: 1 }}>
                  {plan.ejercicios?.length ?? 0}
                </div>
                <small className="text-white-50" style={{ fontSize: '0.75rem' }}>Ejercicios</small>
              </div>
            </div>
            
            <div className="col-6">
              <div 
                className="d-flex flex-column align-items-center justify-content-center p-3 rounded"
                style={{ 
                  backgroundColor: 'rgba(255, 255, 255, 0.15)',
                  backdropFilter: 'blur(10px)',
                  border: '1px solid rgba(255, 255, 255, 0.2)'
                }}
              >
                <i className="bi bi-calendar-week-fill mb-2" style={{ fontSize: '1.8rem' }}></i>
                <div className="fw-bold" style={{ fontSize: '1.5rem', lineHeight: 1 }}>
                  {plan.dias ?? 1}
                </div>
                <small className="text-white-50" style={{ fontSize: '0.75rem' }}>
                  {(plan.dias ?? 1) === 1 ? 'Día' : 'Días'}
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div 
        style={{
          position: 'absolute',
          top: '-50%',
          right: '-20%',
          width: '200px',
          height: '200px',
          borderRadius: '50%',
          background: 'rgba(255, 255, 255, 0.1)',
          pointerEvents: 'none'
        }}
      />
    </div>
  );
}
