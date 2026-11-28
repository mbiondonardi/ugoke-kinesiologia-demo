import React from "react";
import { generatePageNumbers } from "../utils/paginationHelpers";
import "./Pagination.css";

export default function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  totalItems = 0,
  startIndex = 0,
  endIndex = 0,
  variant = "primary" // primary, secondary
}) {
  if (totalPages <= 1) return null;

  const pageNumbers = generatePageNumbers(currentPage, totalPages);

  return (
    <div className="d-flex flex-column gap-3 mt-4">
      {/* Información de resultados */}
      <div className="text-center">
        <small className="text-muted">
          Mostrando <strong>{startIndex}</strong> - <strong>{endIndex}</strong> de{" "}
          <strong>{totalItems}</strong> ejercicios
        </small>
      </div>

      {/* Controles de navegación */}
      <nav aria-label="Paginación de ejercicios">
        <ul className="pagination justify-content-center mb-0">
          {/* Botón Anterior */}
          <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
            <button
              className="page-link"
              onClick={() => onPageChange(currentPage - 1)}
              disabled={currentPage === 1}
              style={{
                borderRadius: '8px 0 0 8px',
                border: '1px solid #dee2e6',
                color: variant === 'primary' ? '#00B3D8' : '#6c757d'
              }}
            >
              <i className="bi bi-chevron-left"></i>
            </button>
          </li>

          {/* Números de página */}
          {pageNumbers.map((page, index) => {
            if (page === '...') {
              return (
                <li key={`ellipsis-${index}`} className="page-item disabled">
                  <span className="page-link" style={{ border: '1px solid #dee2e6' }}>...</span>
                </li>
              );
            }

            const isActive = page === currentPage;
            return (
              <li key={page} className={`page-item ${isActive ? 'active' : ''}`}>
                <button
                  className="page-link"
                  onClick={() => onPageChange(page)}
                  style={{
                    border: '1px solid #dee2e6',
                    backgroundColor: isActive 
                      ? (variant === 'primary' ? '#00B3D8' : '#6c757d')
                      : 'transparent',
                    color: isActive ? 'white' : (variant === 'primary' ? '#00B3D8' : '#6c757d'),
                    fontWeight: isActive ? 600 : 400,
                    minWidth: '40px'
                  }}
                >
                  {page}
                </button>
              </li>
            );
          })}

          {/* Botón Siguiente */}
          <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
            <button
              className="page-link"
              onClick={() => onPageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              style={{
                borderRadius: '0 8px 8px 0',
                border: '1px solid #dee2e6',
                color: variant === 'primary' ? '#00B3D8' : '#6c757d'
              }}
            >
              <i className="bi bi-chevron-right"></i>
            </button>
          </li>
        </ul>
      </nav>
    </div>
  );
}
