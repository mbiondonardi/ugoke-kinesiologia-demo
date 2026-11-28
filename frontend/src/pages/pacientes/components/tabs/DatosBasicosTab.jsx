
import React, { useState } from 'react';

const DatosBasicosTab = ({ paciente, onEdit }) => {
  const [showAntecedentes, setShowAntecedentes] = useState(false);
  const [showCirugias, setShowCirugias] = useState(false);
  const [showHistorial, setShowHistorial] = useState(false);
  const [filtroAntecedentes, setFiltroAntecedentes] = useState('');
  const [filtroCirugias, setFiltroCirugias] = useState('');
  const [filtroHistorial, setFiltroHistorial] = useState('');

  // Simulación de datos filtrables (puedes adaptar a tu modelo real)
  const antecedentesList = paciente.antecedentesEnfermedades?.split(';') || [];
  const cirugiasList = paciente.cirugias?.split(';') || [];
  const historialList = paciente.historialClinico?.split(';') || [];

  return (
    <div style={{ position: 'relative' }}>
      {onEdit && (
        <button 
          className="btn btn-ugoke btn-sm" 
          onClick={() => onEdit(0)}
          title="Editar información personal"
          style={{ position: 'absolute', top: 0, right: 0, zIndex: 10 }}
        >
          <i className="bi bi-pencil me-1"></i>
          Editar
        </button>
      )}
      <ul>
        <li><strong>Ocupación:</strong> {paciente.ocupacion || '-'}</li>
        <li><strong>Hábitos de vida:</strong> {paciente.habitos || paciente.usuario?.habitos || '-'}</li>
        <li>
          <strong>Antecedentes / enfermedades:</strong> {antecedentesList.length ? antecedentesList[0] : '-'}
          <button className="btn btn-link btn-sm ms-2" onClick={() => setShowAntecedentes(v => !v)}>
            Ver más información
          </button>
          {showAntecedentes && (
            <div className="mt-2 border rounded p-2 bg-light">
              <input
                type="text"
                className="form-control form-control-sm mb-2"
                placeholder="Filtrar por palabra..."
                value={filtroAntecedentes}
                onChange={e => setFiltroAntecedentes(e.target.value)}
              />
              <ul className="mb-0">
                {antecedentesList.filter(a => a.toLowerCase().includes(filtroAntecedentes.toLowerCase())).map((a, i) => (
                  <li key={i}>{a}</li>
                ))}
                {antecedentesList.length === 0 && <li className="text-muted">Sin antecedentes registrados</li>}
              </ul>
            </div>
          )}
        </li>
        <li>
          <strong>Cirugías realizadas:</strong> {cirugiasList.length ? cirugiasList[0] : '-'}
          <button className="btn btn-link btn-sm ms-2" onClick={() => setShowCirugias(v => !v)}>
            Ver más información
          </button>
          {showCirugias && (
            <div className="mt-2 border rounded p-2 bg-light">
              <input
                type="text"
                className="form-control form-control-sm mb-2"
                placeholder="Filtrar por palabra..."
                value={filtroCirugias}
                onChange={e => setFiltroCirugias(e.target.value)}
              />
              <ul className="mb-0">
                {cirugiasList.filter(c => c.toLowerCase().includes(filtroCirugias.toLowerCase())).map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
                {cirugiasList.length === 0 && <li className="text-muted">Sin cirugías registradas</li>}
              </ul>
            </div>
          )}
        </li>
        <li>
          <strong>Historial clínico:</strong> {historialList.length ? historialList[0] : '-'}
          <button className="btn btn-link btn-sm ms-2" onClick={() => setShowHistorial(v => !v)}>
            Ver más información
          </button>
          {showHistorial && (
            <div className="mt-2 border rounded p-2 bg-light">
              <input
                type="text"
                className="form-control form-control-sm mb-2"
                placeholder="Filtrar por palabra..."
                value={filtroHistorial}
                onChange={e => setFiltroHistorial(e.target.value)}
              />
              <ul className="mb-0">
                {historialList.filter(h => h.toLowerCase().includes(filtroHistorial.toLowerCase())).map((h, i) => (
                  <li key={i}>{h}</li>
                ))}
                {historialList.length === 0 && <li className="text-muted">Sin historial registrado</li>}
              </ul>
            </div>
          )}
        </li>
      </ul>
    </div>
  );
};

export default DatosBasicosTab;
