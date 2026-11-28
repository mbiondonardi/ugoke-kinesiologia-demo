import React, { useState } from 'react';
import { Award, Check } from 'lucide-react';
import { checklistItems } from '../../data/checklistData';
import { recordChecklistState } from '../../services/evaluationAnalytics';
import { readSessionState, writeSessionState } from '../../services/progress';

const STATE_KEY = 'ugoke_lista_v1';

export default function ChecklistAutonomia() {
  // Se guarda en la sesión: al volver de otro módulo, las marcas siguen y no se pisa lo ya registrado
  const [checkedItems, setCheckedItems] = useState(() => readSessionState(STATE_KEY, {}));

  const toggleCheck = (id) => {
    const next = { ...checkedItems, [id]: !checkedItems[id] };
    setCheckedItems(next);
    writeSessionState(STATE_KEY, next);
    recordChecklistState(next);
  };

  const completedCount = checklistItems.filter((item) => checkedItems[item.id]).length;
  const allCompleted = completedCount === checklistItems.length;

  return (
    <div id="checklist-box" className="no-print panel scroll-mt-24 space-y-5">
      <div className="flex items-end justify-between flex-wrap gap-2">
        <div className="space-y-1">
          <span className="chip">Paso 2 de 2</span>
          <h2 className="titulo-seccion">Lo que ya sé hacer</h2>
          <p className="texto-suave">Marcá lo que ya te sale. Es solo para vos: no hay respuestas malas.</p>
        </div>
        <span className="text-sm font-bold tabular-nums text-slate-800 dark:text-slate-200">
          {completedCount} de {checklistItems.length}
        </span>
      </div>

      <div className="space-y-2.5">
        {checklistItems.map((item) => {
          const isChecked = Boolean(checkedItems[item.id]);
          return (
            <button
              key={item.id}
              type="button"
              role="checkbox"
              aria-checked={isChecked}
              onClick={() => toggleCheck(item.id)}
              className={`w-full text-left flex items-start gap-3 p-4 rounded-2xl border-2 transition select-none active:scale-[0.995] ${
                isChecked
                  ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50'
                  : 'border-slate-200 dark:border-slate-700 hover:border-ugoke-500'
              }`}
            >
              <span className={`w-7 h-7 rounded-lg flex items-center justify-center border-2 transition shrink-0 ${
                isChecked
                  ? 'bg-emerald-700 border-emerald-700 text-white'
                  : 'border-slate-500 dark:border-slate-400'
              }`}>
                {isChecked && <Check className="w-5 h-5 stroke-[3]" aria-hidden="true" />}
              </span>
              <span>
                <span className="block font-bold text-sm text-slate-900 dark:text-white">{item.title}</span>
                <span className="block text-sm text-slate-800 dark:text-slate-200">{item.description}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div aria-live="polite">
        {allCompleted && (
          <p className="animate-aparecer flex items-center gap-3 p-4 rounded-2xl bg-emerald-100 dark:bg-emerald-950 text-sm font-bold text-emerald-950 dark:text-emerald-100">
            <Award className="w-6 h-6 shrink-0" aria-hidden="true" />
            ¡Felicitaciones! Ya sabés todo lo que necesitás para seguir tu plan en casa.
          </p>
        )}
      </div>
    </div>
  );
}
