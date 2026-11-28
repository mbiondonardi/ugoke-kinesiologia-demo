import React from 'react';

// Una persona sentada en su casa, estirando la pierna: de eso se trata Ugoke.
// Decorativa: los lectores de pantalla la saltean.
export default function IlustracionCasa({ className = '' }) {
  return (
    <svg viewBox="0 0 420 400" aria-hidden="true" className={className}>
      {/* Ventana en arco y sol */}
      <path d="M50 386V190a160 160 0 0 1 320 0v196z" className="fill-pastel-celeste dark:fill-slate-800" />
      <circle cx="296" cy="122" r="42" className="fill-amber-200 dark:fill-amber-300" />

      {/* Planta */}
      <g className="fill-emerald-300 dark:fill-emerald-400">
        <path d="M88 330c-24-14-30-44-22-70 22 12 32 40 22 70z" />
        <path d="M88 330c-4-30 8-56 30-68 8 28-4 56-30 68z" />
        <path d="M88 332c-16-6-34-4-46-14 14-12 36-8 46 14z" />
      </g>
      <path d="M66 328h44l-6 58H72z" className="fill-rose-300 dark:fill-rose-400" />

      {/* Piso */}
      <rect x="24" y="378" width="372" height="14" rx="7" className="fill-ugoke-200 dark:fill-slate-600" />

      {/* Silla */}
      <g className="stroke-purple-300 dark:stroke-purple-400" fill="none" strokeLinecap="round" strokeWidth="12">
        <path d="M136 188v112" />
        <path d="M140 300h100" strokeWidth="14" />
        <path d="M148 306l-8 72" />
        <path d="M232 306l8 72" />
      </g>

      {/* Pierna de apoyo */}
      <g fill="none" strokeLinecap="round">
        <path d="M176 276l88 2" strokeWidth="36" className="stroke-slate-400 dark:stroke-slate-500" />
        <path d="M264 280v78" strokeWidth="28" className="stroke-slate-400 dark:stroke-slate-500" />
        <path d="M262 368h32" strokeWidth="18" className="stroke-ugoke-300" />
      </g>

      {/* Cuerpo */}
      <g fill="none" strokeLinecap="round">
        <path d="M178 272l-4-92" strokeWidth="56" className="stroke-ugoke-600 dark:stroke-ugoke-400" />
        <path d="M175 152v16" strokeWidth="20" className="stroke-rose-200" />
      </g>

      {/* Cabeza y pelo */}
      <circle cx="176" cy="112" r="32" className="fill-rose-200" />
      <path d="M146 116a31 31 0 0 1 54-27c-16 9-34 16-54 27z" className="fill-slate-300" />
      <circle cx="146" cy="88" r="13" className="fill-slate-300" />

      {/* Pierna que se estira */}
      <g fill="none" strokeLinecap="round">
        <path d="M180 270l92-8" strokeWidth="36" className="stroke-slate-500 dark:stroke-slate-400" />
        <path d="M272 262l82-44" strokeWidth="28" className="stroke-slate-500 dark:stroke-slate-400" />
        <path d="M356 214l8-28" strokeWidth="18" className="stroke-ugoke-300" />
      </g>

      {/* Brazo */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M172 192l34 50 42 6" strokeWidth="22" className="stroke-ugoke-500 dark:stroke-ugoke-300" />
      </g>
      <circle cx="256" cy="250" r="12" className="fill-rose-200" />

      {/* El movimiento */}
      <path
        d="M304 344a96 96 0 0 0 80-82"
        fill="none"
        strokeWidth="5"
        strokeLinecap="round"
        strokeDasharray="1 13"
        className="stroke-ugoke-600 dark:stroke-ugoke-200"
      />
      <path
        d="M372 268l12-10 8 14"
        fill="none"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="stroke-ugoke-600 dark:stroke-ugoke-200"
      />
    </svg>
  );
}
