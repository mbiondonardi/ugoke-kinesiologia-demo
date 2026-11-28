// Estados de paciente centralizados para reutilización
export const ESTADOS_PACIENTE = {
  activo: {
    key: 'activo',
    label: 'Activo',
    className: 'estado-activo',
    color: '#22c55e',
  },
  inactivo: {
    key: 'inactivo',
    label: 'Inactivo',
    className: 'estado-inactivo',
    color: '#ef4444',
  },
  suspendido: {
    key: 'suspendido',
    label: 'Suspendido',
    className: 'estado-suspendido',
    color: '#f59e0b',
  },
};

export const normalizeEstado = (estado) => (estado || '').toString().trim().toLowerCase();

export const estadoToClass = (estado) => {
  const key = normalizeEstado(estado);
  return ESTADOS_PACIENTE[key]?.className || 'estado-desconocido';
};

export const ESTADOS_OPCIONES = [
  ESTADOS_PACIENTE.activo,
  ESTADOS_PACIENTE.inactivo,
  ESTADOS_PACIENTE.suspendido,
];

export const estadoToColor = (estado) => {
  const key = normalizeEstado(estado);
  return ESTADOS_PACIENTE[key]?.color || '#94a3b8';
};
