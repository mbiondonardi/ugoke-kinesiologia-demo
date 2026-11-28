import React from 'react';


import DatosBasicosTab from './tabs/DatosBasicosTab';
import SesionesTab from './tabs/SesionesTab';
import PlanificacionesTab from './tabs/PlanificacionesTab';
import TurnosAdherenciaTab from './tabs/TurnosAdherenciaTab';


// Tab 1: Información personal (Datos básicos + Historial clínico)
const InfoPersonalTab = ({ paciente, onEdit }) => (
  <div>
    <DatosBasicosTab paciente={paciente} onEdit={onEdit} />
    {/* Si hay más info de historial clínico, agregar aquí */}
  </div>
);

// Tab 2: Seguimiento del paciente (Sesiones registradas)
const SeguimientoTab = ({ paciente, sesionesKey, onRegisterSession }) => (
  <div key={sesionesKey}>
    <SesionesTab paciente={paciente} onRegisterSession={onRegisterSession} />
  </div>
);

// Tab 3: Planificaciones
const PlanificacionesTabWrapper = ({ paciente }) => (
  <PlanificacionesTab paciente={paciente} />
);

// Tab 4: Turnos y Adherencia
const TurnosAdherenciaTabWrapper = ({ paciente }) => (
  <TurnosAdherenciaTab paciente={paciente} />
);

const tabs = [
  { label: 'Información personal', icon: 'bi-person', component: InfoPersonalTab },
  { label: 'Seguimiento', icon: 'bi-clipboard-check', component: SeguimientoTab },
  { label: 'Planificaciones', icon: 'bi-calendar-check', component: PlanificacionesTabWrapper },
  { label: 'Turnos y Adherencia', icon: 'bi-calendar-heart', component: TurnosAdherenciaTabWrapper },
];

const PacienteTabs = ({ paciente, activeTab, setActiveTab, sesionesKey, onRegisterSession, onEdit }) => {
  const TabComponent = tabs[activeTab].component;
  return (
    <div className="paciente-tabs-wrapper">
      <div className="nav nav-tabs mb-4" style={{ gap: 8 }}>
        {tabs.map((tab, idx) => (
          <button
            key={tab.label}
            className={`nav-link${activeTab === idx ? ' active' : ''}`}
            onClick={() => setActiveTab(idx)}
            style={{ borderRadius: 8, display: 'flex', alignItems: 'center', gap: 8 }}
          >
            <i className={`bi ${tab.icon}`}></i>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>
      <div className="tab-content">
        <TabComponent paciente={paciente} sesionesKey={sesionesKey} onRegisterSession={onRegisterSession} onEdit={onEdit} />
      </div>
    </div>
  );
};

export default PacienteTabs;
