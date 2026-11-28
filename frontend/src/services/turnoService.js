import http from './http.service';

const API_URL = '/api/turnos';

export const getTurnos = async () => {
  const res = await http.get(API_URL);
  return res.data;
};

export const getTurnoById = async (id) => {
  const res = await http.get(`${API_URL}/${id}`);
  return res.data;
};

export const getTurnosPorProfesional = async (profesionalId, fechaInicio, fechaFin) => {
  let url = `${API_URL}/profesional/${profesionalId}`;
  const params = new URLSearchParams();
  
  if (fechaInicio) params.append('fechaInicio', fechaInicio);
  if (fechaFin) params.append('fechaFin', fechaFin);
  
  if (params.toString()) {
    url += `?${params.toString()}`;
  }
  
  const res = await http.get(url);
  return res.data;
};

export const getTurnosPorPaciente = async (pacienteId, fechaInicio, fechaFin) => {
  let url = `${API_URL}/paciente/${pacienteId}`;
  const params = new URLSearchParams();
  
  if (fechaInicio) params.append('fechaInicio', fechaInicio);
  if (fechaFin) params.append('fechaFin', fechaFin);
  
  if (params.toString()) {
    url += `?${params.toString()}`;
  }
  
  const res = await http.get(url);
  return res.data;
};

export const getTurnosLibres = async (profesionalId, fechaInicio, fechaFin) => {
  let url = `${API_URL}/profesional/${profesionalId}/libres`;
  const params = new URLSearchParams();
  
  if (fechaInicio) params.append('fechaInicio', fechaInicio);
  if (fechaFin) params.append('fechaFin', fechaFin);
  
  if (params.toString()) {
    url += `?${params.toString()}`;
  }
  
  const res = await http.get(url);
  return res.data;
};

// Alias para mantener consistencia con el nombre usado en componentes
export const getTurnosLibresPorProfesional = getTurnosLibres;

export const crearTurno = async (data) => {
  const res = await http.post(API_URL, data);
  return res.data;
};

export const actualizarTurno = async (id, data) => {
  const res = await http.put(`${API_URL}/${id}`, data);
  return res.data;
};

export const asignarPacienteTurno = async (id, data) => {
  const res = await http.patch(`${API_URL}/${id}/asignar`, data);
  return res.data;
};

export const liberarTurno = async (id) => {
  const res = await http.patch(`${API_URL}/${id}/liberar`);
  return res.data;
};

export const confirmarTurno = async (id) => {
  const res = await http.patch(`${API_URL}/${id}/confirmar`);
  return res.data;
};

export const marcarAsistencia = async (id, asistio) => {
  const res = await http.patch(`${API_URL}/${id}/asistencia`, { asistio });
  return res.data;
};

export const eliminarTurno = async (id) => {
  const res = await http.delete(`${API_URL}/${id}`);
  return res.data;
};
