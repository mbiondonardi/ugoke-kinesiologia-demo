import React from 'react';

const TratamientoTab = ({ paciente }) => (
  <div>
    <h4>Tratamiento</h4>
    <ul>
      <li><strong>Resultados del tratamiento realizado:</strong> {paciente.resultadosTratamiento || '-'}</li>
      <li><strong>Trabajo de fuerza:</strong> {paciente.trabajoFuerza || '-'}</li>
      <li><strong>Terapia manual:</strong> {paciente.terapiaManual || '-'}</li>
    </ul>
  </div>
);

export default TratamientoTab;
