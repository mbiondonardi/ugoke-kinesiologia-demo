import React from 'react';

const AdherenciaTab = ({ paciente }) => (
  <div>
    <h4>Adherencia</h4>
    <ul>
      <li><strong>% de adherencia:</strong> {paciente.porcentajeAdherencia || '-'}</li>
      <li><strong>Interpretación:</strong> {paciente.interpretacionAdherencia || '-'}</li>
    </ul>
  </div>
);

export default AdherenciaTab;
