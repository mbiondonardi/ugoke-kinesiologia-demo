import React, { useState } from 'react';
import { teamMembers } from '../../data/teamData';

const RINGS = ['ring-ugoke-100', 'ring-pastel-agua', 'ring-ugoke-100', 'ring-pastel-lavanda', 'ring-ugoke-100'];

export default function TeamSection() {
  const [imageErrors, setImageErrors] = useState({});

  const handleImageError = (id) => {
    setImageErrors(prev => ({ ...prev, [id]: true }));
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1 max-w-2xl">
        <h2 className="titulo-seccion">¿Quiénes armamos esta guía?</h2>
        <p className="texto-suave">
          Somos estudiantes universitarios y preparamos esta capacitación para acompañarte en tu rehabilitación con Ugoke.
        </p>
      </div>

      <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6">
        {teamMembers.map((member, i) => (
          <li key={member.id} className="flex flex-col items-center text-center gap-3">
            <div className={`w-24 h-24 rounded-full overflow-hidden ring-[6px] dark:ring-slate-800 ${RINGS[i % RINGS.length]}`}>
              {!imageErrors[member.id] ? (
                <img
                  src={member.image}
                  alt=""
                  onError={() => handleImageError(member.id)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-ugoke-600 text-white flex items-center justify-center font-display font-semibold text-[24px]">
                  {member.initials}
                </div>
              )}
            </div>
            <p className="font-semibold text-sm text-slate-900 dark:text-white">{member.name}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
