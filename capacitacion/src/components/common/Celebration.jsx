import React from 'react';

const COLORS = ['bg-ugoke-600', 'bg-ugoke-300', 'bg-emerald-400', 'bg-amber-300'];
const PIECES = Array.from({ length: 20 }, (_, i) => {
  const angle = (i / 20) * Math.PI * 2;
  const distance = 90 + (i % 4) * 40;
  return {
    x: `${Math.round(Math.cos(angle) * distance)}px`,
    y: `${Math.round(Math.sin(angle) * distance * 0.7 - 24)}px`,
    spin: `${(i * 67) % 360}deg`,
    color: COLORS[i % COLORS.length],
    delay: `${(i % 5) * 30}ms`
  };
});

// Festejo breve al lograr algo. El contenedor padre tiene que ser `relative`.
export default function Celebration() {
  return (
    <div aria-hidden="true" className="no-print absolute inset-0 overflow-hidden pointer-events-none rounded-3xl">
      <div className="absolute left-1/2 top-1/3">
        {PIECES.map((piece, i) => (
          <span
            key={i}
            className={`papelito absolute w-2.5 h-2.5 rounded-sm ${piece.color}`}
            style={{ '--x': piece.x, '--y': piece.y, '--giro': piece.spin, animationDelay: piece.delay }}
          />
        ))}
      </div>
    </div>
  );
}
