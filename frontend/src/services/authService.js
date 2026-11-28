import httpService from "./http.service";
import { sessionActivityManager } from "../utils/sessionActivity";

export async function login({ dni, password }) {
  const { data } = await httpService.post("/api/auth/login", { dni, password });
  
  // Guardar el token en sessionStorage
  if (data.token) {
    sessionStorage.setItem("accessToken", data.token);
    // Resetear el temporizador de actividad después del login
    sessionActivityManager.resetActivity();
  }
  
  return data.user;
}

export async function changePassword({ currentPassword, newPassword, confirmPassword }) {
  const { data } = await httpService.post("/api/auth/change-password", {
    currentPassword,
    newPassword,
    confirmPassword
  });
  
  // Actualizar el token en sessionStorage
  if (data.token) {
    sessionStorage.setItem("accessToken", data.token);
    // Resetear el temporizador de actividad después del cambio de contraseña
    sessionActivityManager.resetActivity();
  }
  
  return data;
}

export function validatePasswordRequirements(password) {
  return {
    hasMinLength: password.length >= 8,
    hasUppercase: /[A-Z]/.test(password),
    hasLowercase: /[a-z]/.test(password),
    hasNumber: /\d/.test(password),
  };
}

export function isPasswordValid(password) {
  const requirements = validatePasswordRequirements(password);
  return requirements.hasMinLength && 
         requirements.hasUppercase && 
         requirements.hasLowercase && 
         requirements.hasNumber;
}

export function getPasswordStrength(password) {
  if (!password) return { strength: 'none', label: '', color: '' };
  
  let score = 0;
  
  // Longitud
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  
  // Complejidad
  if (/[a-z]/.test(password)) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[@$!%*?&]/.test(password)) score++;
  
  if (score <= 2) return { strength: 'weak', label: 'Débil', color: '#dc3545' };
  if (score <= 4) return { strength: 'medium', label: 'Media', color: '#ffc107' };
  return { strength: 'strong', label: 'Fuerte', color: '#28a745' };
}

export async function updateProfile({ nombre, apellido, email, telefono }) {
  const { data } = await httpService.put("/api/auth/profile", {
    nombre,
    apellido,
    email,
    telefono
  });
  
  return data;
}