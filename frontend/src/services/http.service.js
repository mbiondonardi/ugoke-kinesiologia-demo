import axios from "axios";
import modalService from "./modalDialog.service";

const API_URL = (import.meta.env.VITE_API_URL || "/api").replace(/\/$/, "");
const API_BASE_URL = API_URL.replace(/\/api\/?$/, "");

const httpService = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // Permite enviar cookies al backend
  headers: {
    "Content-type": "application/json",
  },
});

httpService.interceptors.request.use(
  (request) => {
    if (!request.skipLoading) {
      modalService.BloquearPantalla(true);
    }
    const accessToken = sessionStorage.getItem("accessToken");
    if (accessToken) {
      request.headers["Authorization"] = "Bearer " + accessToken;
    }
    return request;
  },
  (error) => {
    return Promise.reject(error);
  }
);

httpService.interceptors.response.use(
  (response) => {
    if (!response.config?.skipLoading) {
      modalService.BloquearPantalla(false);
    }
    return response;
  },
  (error) => {
    if (!error?.config?.skipLoading) {
      modalService.BloquearPantalla(false);
    }

    const status = error?.response?.status;
    const sessionExpired = error?.response?.data?.sessionExpired;
    
    if (status === 401) {
      // Si la sesión expiró por inactividad, mostrar mensaje específico
      if (sessionExpired) {
        sessionStorage.removeItem("accessToken");
        error.message = "Tu sesión expiró por inactividad. Por favor inicia sesión nuevamente.";
      } else {
        // no autenticado - limpiar token
        sessionStorage.removeItem("accessToken");
        error.message = "Debe loguearse para acceder a esta funcionalidad";
      }
    } else if (status === 403) {
      // no autorizado
      error.message = "Usuario no autorizado para acceder a esta funcionalidad";
    } else if (!error?.response) {
      // error de red / CORS / servidor caído
      error.message = "No se pudo conectar con el servidor";
    } else {
      // Priorizar el campo 'error' que viene del backend, luego 'message'
      error.message =
        error?.response?.data?.error ??
        error?.response?.data?.message ??
        "Actualmente tenemos inconvenientes en el servidor, por favor intente más tarde";
    }
    if (!error?.config?.silent) {
      modalService.Alert(error.message);
    }

    return Promise.reject(error);
  }
);

export default httpService;