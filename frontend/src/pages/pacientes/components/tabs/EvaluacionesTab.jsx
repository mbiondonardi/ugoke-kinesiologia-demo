import React from 'react';

const EvaluacionesTab = ({ paciente }) => (
  <div>
    <h4>Evaluaciones</h4>
    <ul>
      <li><strong>Postural:</strong> {paciente.postural || '-'} {paciente.posturalNotas && `(Notas: ${paciente.posturalNotas})`}</li>
      <li><strong>Funcional del dolor:</strong> {paciente.funcionalDolor || '-'} {paciente.funcionalDolorNotas && `(Notas: ${paciente.funcionalDolorNotas})`}</li>
      <li><strong>Test de movilidad:</strong> {paciente.testMovilidad || '-'}</li>
    </ul>
  </div>
);

export default EvaluacionesTab;
