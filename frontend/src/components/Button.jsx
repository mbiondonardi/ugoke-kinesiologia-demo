import React from 'react';
import './Button.css';

/**
 * Componente de botón personalizado del sistema Ugoke
 * 
 * @param {Object} props - Propiedades del componente
 * @param {string} props.variant - Tipo de botón: 'primary', 'secondary', 'success', 'danger', 'warning', 'info', 'outline-primary', 'outline-secondary', 'outline-danger', 'outline-info', 'outline-light'
 * @param {string} props.size - Tamaño del botón: 'sm', 'md', 'lg'
 * @param {boolean} props.disabled - Estado deshabilitado
 * @param {function} props.onClick - Función de clic
 * @param {string} props.type - Tipo de botón HTML: 'button', 'submit', 'reset'
 * @param {string} props.className - Clases CSS adicionales
 * @param {React.ReactNode} props.children - Contenido del botón
 */
const Button = ({ 
  variant = 'primary', 
  size = 'md', 
  disabled = false, 
  onClick, 
  type = 'button',
  className = '',
  children,
  ...rest 
}) => {
  const baseClass = 'ugoke-btn';
  const variantClass = `ugoke-btn--${variant}`;
  const sizeClass = `ugoke-btn--${size}`;
  const disabledClass = disabled ? 'ugoke-btn--disabled' : '';
  
  const buttonClasses = `${baseClass} ${variantClass} ${sizeClass} ${disabledClass} ${className}`.trim();

  return (
    <button
      type={type}
      className={buttonClasses}
      onClick={onClick}
      disabled={disabled}
      {...rest}
    >
      {children}
    </button>
  );
};

export default Button;
