import { useState, useEffect, useMemo } from "react";

/**
 * Hook personalizado para manejar paginación de pacientes
 * @param {Array} items - Array de items a paginar
 * @param {number} perPage - Items por página (default: 12)
 * @returns {Object} Estado y funciones de paginación
 */
export function usePagination(items = [], perPage = 12) {
  const [currentPage, setCurrentPage] = useState(1);

  // Calcular totales
  const totalPages = useMemo(() => {
    return Math.max(1, Math.ceil(items.length / perPage));
  }, [items.length, perPage]);

  // Ajustar página actual si es mayor que el total de páginas disponibles
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  // Calcular items de la página actual
  const pageItems = useMemo(() => {
    const startIndex = (currentPage - 1) * perPage;
    const endIndex = startIndex + perPage;
    return items.slice(startIndex, endIndex);
  }, [items, currentPage, perPage]);

  // Navegación
  const goToPage = (page) => {
    const validPage = Math.min(Math.max(1, page), totalPages);
    setCurrentPage(validPage);
  };

  const nextPage = () => goToPage(currentPage + 1);
  const prevPage = () => goToPage(currentPage - 1);

  // Información de estado
  const hasNextPage = currentPage < totalPages;
  const hasPrevPage = currentPage > 1;
  const isEmpty = items.length === 0;

  return {
    currentPage,
    totalPages,
    pageItems,
    goToPage,
    nextPage,
    prevPage,
    hasNextPage,
    hasPrevPage,
    isEmpty,
    totalItems: items.length,
    startIndex: items.length === 0 ? 0 : (currentPage - 1) * perPage + 1,
    endIndex: Math.min(currentPage * perPage, items.length)
  };
}
