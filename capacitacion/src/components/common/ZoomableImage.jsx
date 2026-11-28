import React from 'react';
import { ZoomIn } from 'lucide-react';

// Captura de pantalla que se amplía al tocarla (también con teclado: Tab + Enter)
export default function ZoomableImage({ src, alt, caption, onOpen }) {
  return (
    <figure className="space-y-2">
      <button
        type="button"
        onClick={() => onOpen?.({ src, alt })}
        className="zoomable-image group relative block w-full fondo-pastel p-2.5 sm:p-3.5 rounded-[1.75rem] cursor-zoom-in"
        aria-label={`Ampliar imagen: ${alt}`}
      >
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          className="rounded-2xl w-full"
        />
        <span
          aria-hidden="true"
          className="no-print absolute bottom-5 right-5 sm:bottom-6 sm:right-6 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white text-ugoke-800 text-2xs font-bold transition group-hover:bg-ugoke-100"
        >
          <ZoomIn className="w-4 h-4" />
          Ampliar
        </span>
      </button>
      {caption && (
        <figcaption className="text-xs text-center text-slate-800 dark:text-slate-200">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
