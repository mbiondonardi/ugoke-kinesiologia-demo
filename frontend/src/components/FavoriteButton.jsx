/**
 * FavoriteButton Component
 * Based on design by icochran10 from Uiverse.io
 * Licensed under MIT License
 * Copyright (c) 2025 icochran10
 * 
 * Adapted for React by Ugoke Team
 */

import React from 'react';
import './FavoriteButton.css';

const FavoriteButton = ({ 
  isFavorite, 
  onChange, 
  size = 'medium',
  showLabel = true,
  className = '',
  disabled = false 
}) => {
  const handleChange = (e) => {
    if (!disabled && onChange) {
      onChange(e.target.checked);
    }
  };

  const sizeClasses = {
    small: 'favorite-btn-small',
    medium: 'favorite-btn-medium',
    large: 'favorite-btn-large'
  };

  return (
    <label className={`favorite-button-wrapper ${className}`}>
      <input 
        type="checkbox" 
        checked={isFavorite} 
        onChange={handleChange}
        className="favorite-checkbox" 
        disabled={disabled}
      />
      <div className={`favorite-button ${sizeClasses[size]} ${disabled ? 'favorite-button-disabled' : ''}`}>
        {showLabel && (
          <div className="favorite-label">
            {isFavorite ? 'FAVORITO' : 'FAVORITO'}
          </div>
        )}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          strokeWidth="1.5"
          stroke="currentColor"
          className="favorite-star"
        >
          <path
            d="M11.48 3.499a.562.562 0 0 1 1.04 0l2.125 5.111a.563.563 0 0 0 .475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 0 0-.182.557l1.285 5.385a.562.562 0 0 1-.84.61l-4.725-2.885a.562.562 0 0 0-.586 0L6.982 20.54a.562.562 0 0 1-.84-.61l1.285-5.386a.562.562 0 0 0-.182-.557l-4.204-3.602a.562.562 0 0 1 .321-.988l5.518-.442a.563.563 0 0 0 .475-.345L11.48 3.5Z"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </label>
  );
};

export default FavoriteButton;
