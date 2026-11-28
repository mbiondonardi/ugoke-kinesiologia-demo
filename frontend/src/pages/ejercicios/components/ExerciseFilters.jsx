import React from "react";
import Button from "../../../components/Button";

export default function ExerciseFilters({ 
  q, setQ, 
  fZona, setFZona, 
  fTipo, setFTipo, 
  onRefresh, 
  onSearch, 
  ZONAS = [], 
  TIPOS = [], 
  loadingZonasTipos = false 
}) {

  return (
    <div className="card mt-3 shadow-sm border-0" style={{borderRadius:16}}>
      <div 
        className="card-body d-flex align-items-end gap-3 flex-wrap" 
        style={{
        
      
        }}
      >
        {/* Campo de búsqueda */}
        <div style={{ flex: "1 1 280px", minWidth: "280px" }}>
          <label className="form-label mb-1 fw-semibold text-secondary small">Buscar por nombre</label>
          <input
            className="form-control"
            value={q}
            onChange={e=>setQ(e.target.value)}
            placeholder="Ej: Puente de glúteos"
            style={{borderRadius:8}}
            onKeyDown={e => { if (e.key === "Enter") onSearch?.(); }}
          />
        </div>
        
        {/* Filtro de zona */}
        <div style={{ flex: "0 0 160px" }}>
          <label className="form-label mb-1 fw-semibold text-secondary small">Zona</label>
          <select
            className="form-select"
            value={fZona}
            onChange={e=>setFZona(e.target.value)}
            disabled={loadingZonasTipos}
            style={{borderRadius:8}}
          >
            <option value="">Todas</option>
            {ZONAS.map(z => (
              <option key={z.value} value={z.value}>{z.label}</option>
            ))}
          </select>
        </div>
        
       
        
        {/* Botones de acción */}
        <div style={{ flex: "0 0 auto", marginLeft: "auto" }}>
          <div className="d-flex gap-2">
            <Button 
              variant="outline-primary"
              onClick={onRefresh}
            >
              <i className="bi bi-arrow-clockwise me-1" /> Refrescar
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
