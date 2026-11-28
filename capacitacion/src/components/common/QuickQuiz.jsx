import React, { useState } from 'react';
import { Check, CheckCircle2, HelpCircle, X, XCircle } from 'lucide-react';
import { recordQuickQuizAnswer } from '../../services/evaluationAnalytics';
import { markModuleDone } from '../../services/progress';

const LETTERS = ['A', 'B', 'C', 'D'];

// Pregunta de fin de módulo: se puede intentar de nuevo y, al acertar, el módulo queda terminado
export default function QuickQuiz({ number, moduleId, question, options }) {
  const [selected, setSelected] = useState(null);
  const chosen = selected === null ? null : options[selected];
  const titleId = `pregunta-rapida-${number}`;

  const handleSelect = (idx, option) => {
    setSelected(idx);
    recordQuickQuizAnswer(number, idx, Boolean(option?.correct));
    if (option?.correct && moduleId) markModuleDone(moduleId);
  };

  return (
    <div className="panel space-y-4">
      <span className="chip">
        <HelpCircle className="w-4 h-4" aria-hidden="true" />
        Pregunta rápida
      </span>
      <h2 id={titleId} className="titulo-seccion">{question}</h2>

      <div role="group" aria-labelledby={titleId} className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {options.map((option, idx) => {
          const isSelected = selected === idx;
          const isRight = isSelected && option.correct;
          const isWrong = isSelected && !option.correct;
          return (
            <button
              key={idx}
              type="button"
              aria-pressed={isSelected}
              onClick={() => handleSelect(idx, option)}
              className={`flex items-start gap-3 text-left p-4 rounded-2xl border-2 text-sm font-medium transition active:scale-[0.99] ${
                isRight
                  ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-950 dark:text-emerald-100'
                  : isWrong
                  ? 'bg-rose-50 dark:bg-rose-950/50 border-rose-400 text-rose-950 dark:text-rose-100'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-ugoke-500 text-slate-800 dark:text-slate-100'
              }`}
            >
              <span className={`w-8 h-8 rounded-full font-bold text-[15px] flex items-center justify-center shrink-0 ${
                isRight
                  ? 'bg-emerald-700 text-white'
                  : isWrong
                  ? 'bg-rose-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200'
              }`}>
                {isRight ? <Check className="w-4 h-4 stroke-[3]" aria-hidden="true" /> : isWrong ? <X className="w-4 h-4 stroke-[3]" aria-hidden="true" /> : LETTERS[idx]}
              </span>
              <span>{option.text}</span>
            </button>
          );
        })}
      </div>

      <div aria-live="polite">
        {chosen && (
          <div
            key={selected}
            className={`animate-aparecer p-4 rounded-2xl text-sm flex items-start gap-3 ${
              chosen.correct
                ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-950 dark:text-emerald-100'
                : 'bg-rose-100 dark:bg-rose-950 text-rose-950 dark:text-rose-100'
            }`}
          >
            {chosen.correct ? (
              <CheckCircle2 className="w-6 h-6 text-emerald-700 dark:text-emerald-300 shrink-0" aria-hidden="true" />
            ) : (
              <XCircle className="w-6 h-6 text-rose-700 dark:text-rose-300 shrink-0" aria-hidden="true" />
            )}
            <div>
              <strong>{chosen.correct ? '¡Muy bien! ' : 'Probá de nuevo. '}</strong>
              {chosen.feedback}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
