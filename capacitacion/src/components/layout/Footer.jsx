import React, { useRef } from 'react';
import { Activity } from 'lucide-react';
import { teamMembers } from '../../data/teamData';

const quickLinks = [
  { id: 'inicio', label: 'Inicio' },
  { id: 'acceso-y-perfil', label: 'Módulo 1: Entrar a Ugoke' },
  { id: 'mis-ejercicios', label: 'Módulo 2: Tus ejercicios' },
  { id: 'contacto', label: 'Módulo 3: Pedir ayuda' },
  { id: 'evaluacion', label: 'Módulo 4: Evaluación' },
  { id: 'encuesta', label: 'Tu opinión' }
];

export default function Footer({ setActiveTab }) {
  const teamNames = teamMembers.map(m => m.name).join(', ');
  const clickTimestampsRef = useRef([]);

  // Acceso oculto para capacitadores: 3 clics rápidos en el sello de copyright o marca
  const handleSecretTrainerTrigger = () => {
    const now = Date.now();
    const recent = clickTimestampsRef.current.filter(ts => now - ts < 1200);
    recent.push(now);
    clickTimestampsRef.current = recent;
    if (recent.length >= 3) {
      clickTimestampsRef.current = [];
      setActiveTab('reportes');
    }
  };

  return (
    <footer className="zona-oscura bg-ugoke-900 dark:bg-slate-900 dark:border-t dark:border-slate-800 text-ugoke-50 text-sm mt-16">
      <div className="max-w-6xl mx-auto px-4 pt-12 pb-8 grid grid-cols-1 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-8">

        <div className="space-y-3">
          <div
            onClick={handleSecretTrainerTrigger}
            className="flex items-center gap-2 text-white font-display font-semibold text-xl select-none"
          >
            <Activity className="w-5 h-5 text-ugoke-200" aria-hidden="true" />
            <span>Ugoke Kinesiología</span>
          </div>
          <p className="text-xs max-w-xs">
            Te acompañamos para que hagas tu rehabilitación en casa, con tu kinesiólogo siempre cerca.
          </p>
        </div>

        <nav aria-label="Ir a otra sección" className="space-y-2">
          <p className="text-sm font-bold text-white">Ir a</p>
          <ul className="space-y-1 text-xs">
            {quickLinks.map((link) => (
              <li key={link.id}>
                <button type="button" onClick={() => setActiveTab(link.id)} className="min-h-8 hover:text-white hover:underline underline-offset-2 text-left">
                  {link.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>

      </div>

      <div className="max-w-6xl mx-auto px-4 pb-8">
        <p
          onClick={handleSecretTrainerTrigger}
          className="text-2xs text-ugoke-200 pt-5 border-t border-white/10 select-none"
        >
          © 2026 Ugoke Kinesiología. Equipo: {teamNames}.
        </p>
      </div>
    </footer>
  );
}
