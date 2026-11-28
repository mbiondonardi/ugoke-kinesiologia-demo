import React from 'react';

const facts = [
  {
    term: 'Para quién es',
    text: 'Para personas en tratamiento, y para quienes las acompañan.'
  },
  {
    term: 'Cuánto lleva',
    text: 'Unos 20 minutos, a tu ritmo, desde el celular o la compu.'
  },
  {
    term: 'Para qué sirve',
    text: 'Para seguir tu plan en casa con confianza y saber a quién avisarle si algo no va bien.'
  }
];

export default function MetadataCards() {
  return (
    <dl className="grid grid-cols-1 md:grid-cols-3 border-y border-slate-200 dark:border-slate-800 divide-y md:divide-y-0 md:divide-x divide-slate-200 dark:divide-slate-800">
      {facts.map(({ term, text }) => (
        <div key={term} className="py-5 md:px-6 md:first:pl-0 md:last:pr-0">
          <dt className="font-display font-semibold text-lg text-ugoke-600 dark:text-ugoke-200">{term}</dt>
          <dd className="text-sm text-slate-800 dark:text-slate-200 mt-1">{text}</dd>
        </div>
      ))}
    </dl>
  );
}
