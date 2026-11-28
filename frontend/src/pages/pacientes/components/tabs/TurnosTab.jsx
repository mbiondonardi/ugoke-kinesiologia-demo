import React from 'react';

const TurnosTab = ({ paciente }) => (
  <div>
    <h4>Turnos</h4>
    <ul>
      <li><strong>Próximo turno asignado:</strong> {paciente.proximoTurno || '-'}</li>
      <li><strong>Historial de turnos:</strong> {paciente.historialTurnos || '-'}</li>
    </ul>
  </div>
);

export default TurnosTab;
