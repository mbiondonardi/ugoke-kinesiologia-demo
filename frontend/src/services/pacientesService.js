import http from './http.service';

const API_URL = '/api/pacientes';

export const getPacientes = async () => {
  const res = await http.get(API_URL);
  return res.data;
};

export const getPacienteById = async (id) => {
  const res = await http.get(`${API_URL}/${id}`);
  return res.data;
};



export const createPaciente = async (data) => {
  const res = await http.post(API_URL, data);
  return res.data;
};

export const updatePaciente = async (id, data) => {
  const res = await http.put(`${API_URL}/${id}`, data);
  return res.data;
};

export const updatePacienteEstado = async (id, estado) => {
  const res = await http.patch(`${API_URL}/${id}/estado`, { estado });
  return res.data;
};

export const deletePaciente = async (id) => {
  const res = await http.delete(`${API_URL}/${id}`);
  return res.data;
};

// Buscar pacientes por nombre
export const getPacientesByNombre = async (nombre) => {
  const res = await http.get(`${API_URL}/buscar/nombre?nombre=${encodeURIComponent(nombre)}`);
  return res.data;
};

// Buscar pacientes por apellido
export const getPacientesByApellido = async (apellido) => {
  const res = await http.get(`${API_URL}/buscar/apellido?apellido=${encodeURIComponent(apellido)}`);
  return res.data;
};

// Buscar pacientes por DNI
export const getPacientesByDni = async (dni) => {
  const res = await http.get(`/api/pacientes/buscar/dni?dni=${encodeURIComponent(dni)}`);
  return res.data;
};

// Obtener adherencia del paciente
export const getAdherenciaPaciente = async (id) => {
  const res = await http.get(`${API_URL}/${id}/adherencia`);
  return res.data;
};
