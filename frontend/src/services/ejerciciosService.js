// DELETE: eliminar ejercicio
export async function deleteEjercicio(id) {
  const res = await fetch(`${API_URL}/ejercicios/${id}`, {
    method: "DELETE"
  });
  if (!res.ok) throw new Error("Error al eliminar ejercicio");
  return true;
}

import { API_URL } from "../constants/config";

// GET: listar zonas musculares
export async function getZonas() {
  const res = await fetch(`${API_URL}/zonas`);
  if (!res.ok) throw new Error("Error al obtener zonas musculares");
  return res.json();
}

// GET: listar tipos de ejercicio
export async function getTiposEjercicio() {
  const res = await fetch(`${API_URL}/tipos-ejercicio`);
  if (!res.ok) throw new Error("Error al obtener tipos de ejercicio");
  return res.json();
}

// GET: listar ejercicios
export async function getEjercicios() {
  const res = await fetch(`${API_URL}/ejercicios`);
  if (!res.ok) throw new Error("Error al obtener ejercicios");
  return res.json();
}

export async function crearEjercicio(data) {
  const res = await fetch(`${API_URL}/ejercicios`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al crear ejercicio");
  return res.json();
}

// PUT: editar ejercicio
export async function editarEjercicio(id, data) {
  const res = await fetch(`${API_URL}/ejercicios/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al editar ejercicio");
  return res.json();
}
