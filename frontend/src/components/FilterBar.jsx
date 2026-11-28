import React from 'react';
import './FilterBar.css';

/**
 * FilterBar - Componente de filtros estandarizado
 * 
 * @param {Array} filters - Array de objetos con la configuración de cada filtro
 *   Ejemplo: [
 *     { type: 'text', label: 'Nombre', value: '', onChange: fn, placeholder: '...', flex: '1 1 220px' },
 *     { type: 'select', label: 'Estado', value: '', onChange: fn, options: [...], flex: '0 0 180px' },
 *   ]
 * @param {Function} onRefresh - Callback para el botón de refrescar
 * @param {String} refreshLabel - Texto del botón refrescar (default: "Refrescar")
 * @param {Boolean} showRefresh - Mostrar botón refrescar (default: true)
 */
export default function FilterBar({ 
  filters = [], 
  onRefresh, 
  refreshLabel = "Refrescar",
  showRefresh = true,
  className = ""
}) {
  return (
    <div className={`filter-bar-container ${className}`}>
      <div className="filter-bar-card">
        <div className="filter-bar-content">
          {/* Renderizar cada filtro */}
          {filters.map((filter, index) => (
            <div 
              key={index} 
              className="filter-item"
              style={{ 
                flex: filter.flex || '1 1 220px',
                minWidth: filter.minWidth || '180px'
              }}
            >
              {filter.label && (
                <label className="filter-label">
                  {filter.label}
                </label>
              )}
              
              {filter.type === 'text' && (
                <input
                  type="text"
                  className="filter-input"
                  value={filter.value}
                  onChange={filter.onChange}
                  placeholder={filter.placeholder || ''}
                  autoComplete="off"
                  onKeyDown={filter.onKeyDown}
                  disabled={filter.disabled}
                />
              )}
              
              {filter.type === 'select' && (
                <select
                  className="filter-select"
                  value={filter.value}
                  onChange={filter.onChange}
                  disabled={filter.disabled}
                >
                  {filter.options?.map((option, idx) => (
                    <option key={idx} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              )}

              {filter.type === 'number' && (
                <input
                  type="number"
                  className="filter-input"
                  value={filter.value}
                  onChange={filter.onChange}
                  placeholder={filter.placeholder || ''}
                  min={filter.min}
                  max={filter.max}
                  disabled={filter.disabled}
                />
              )}
            </div>
          ))}
          
          {/* Botón de refrescar */}
          {showRefresh && onRefresh && (
            <div className="filter-actions">
              <button
                className="filter-btn-refresh"
                type="button"
                onClick={onRefresh}
                title="Refrescar y limpiar filtros"
              >
                <i className="bi bi-arrow-clockwise" />
                <span className="filter-btn-text">{refreshLabel}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
