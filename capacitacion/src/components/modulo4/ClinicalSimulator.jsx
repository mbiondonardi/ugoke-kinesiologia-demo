import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  RotateCcw,
  X,
  XCircle
} from 'lucide-react';
import { simulatorStages } from '../../data/simulatorData';
import {
  recordSimulatorCaseAnswer,
  recordSimulatorRetry
} from '../../services/evaluationAnalytics';
import { markModuleDone, readSessionState, writeSessionState } from '../../services/progress';
import Celebration from '../common/Celebration';

const LETTERS = ['A', 'B', 'C', 'D'];
const STATE_KEY = 'ugoke_simulador_v1';
const allCases = simulatorStages.flatMap((stage) => stage.cases.map((c) => ({ ...c, stage })));
const totalCases = allCases.length;
const INITIAL_STATE = { answers: {}, currentId: allCases[0].id, showResult: false };

// Mismo criterio que el informe de capacitadores: se aprueba con 6 de 9
function getResult(correctCount) {
  if (correctCount === totalCases) {
    return {
      passed: true,
      title: '¡Excelente! Las resolviste todas.',
      text: 'Ya sabés manejarte con Ugoke de forma segura.'
    };
  }
  if (correctCount >= Math.ceil((totalCases * 2) / 3)) {
    return {
      passed: true,
      title: '¡Muy bien! Te salió casi todo.',
      text: 'Mirá abajo qué conviene repasar para que te salga todo.'
    };
  }
  return {
    passed: false,
    title: 'Vas por buen camino. Conviene repasar un poco.',
    text: 'Mirá estos temas con calma y volvé a intentarlo cuando quieras. No hay apuro.'
  };
}

export default function ClinicalSimulator({ onGoToTab, onContinue }) {
  // Se guarda en la sesión: si vas a repasar un módulo y volvés, tus respuestas siguen acá
  const [state, setState] = useState(() => readSessionState(STATE_KEY, INITIAL_STATE));
  const { answers, currentId, showResult } = state;
  const contentRef = useRef(null);
  const headingRef = useRef(null);
  const feedbackRef = useRef(null);
  const isFirstRender = useRef(true);

  useEffect(() => {
    writeSessionState(STATE_KEY, state);
  }, [state]);

  // Al cambiar de situación: lleva el foco al título y sube si quedó fuera de la pantalla
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    headingRef.current?.focus({ preventScroll: true });
    if (contentRef.current && contentRef.current.getBoundingClientRect().top < 80) {
      contentRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [currentId, showResult]);

  const currentIndex = Math.max(allCases.findIndex((c) => c.id === currentId), 0);
  const current = allCases[currentIndex];
  const selectedIdx = answers[current.id];
  const hasAnswered = selectedIdx !== undefined;
  const selectedOption = hasAnswered ? current.options[selectedIdx] : null;

  const isCorrect = (c) => Boolean(c.options[answers[c.id]]?.correct);
  const answeredCount = allCases.filter((c) => c.id in answers).length;
  const correctCount = allCases.filter(isCorrect).length;
  const isComplete = answeredCount === totalCases;
  const firstPending = allCases.find((c) => !(c.id in answers));
  const toReview = allCases.filter((c) => c.id in answers && !isCorrect(c));
  const result = isComplete ? getResult(correctCount) : null;

  const goTo = (caseId) => setState((prev) => ({ ...prev, currentId: caseId, showResult: false }));
  const openResult = () => setState((prev) => ({ ...prev, showResult: true }));

  // Vale la primera respuesta: una vez revelada la opción correcta ya no se puede cambiar
  const handleSelectOption = (optionIdx) => {
    if (hasAnswered) return;
    const option = current.options[optionIdx];
    recordSimulatorCaseAnswer(current.id, optionIdx, Boolean(option.correct));
    setState((prev) => ({ ...prev, answers: { ...prev.answers, [current.id]: optionIdx } }));
    if (answeredCount + 1 === totalCases) markModuleDone('evaluacion');
    // En el celular la devolución puede quedar abajo: se acerca sin saltar
    requestAnimationFrame(() => feedbackRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }));
  };

  const resetSimulator = () => {
    recordSimulatorRetry();
    setState(INITIAL_STATE);
  };

  const nextCase = allCases[currentIndex + 1];

  return (
    <div id="simulador-box" className="no-print panel scroll-mt-24 space-y-5">
      <div className="space-y-1 max-w-3xl">
        <span className="chip">Paso 1 de 2</span>
        <h2 className="titulo-seccion">Practicá con situaciones de todos los días</h2>
        <p className="texto-suave">
          Son {totalCases} situaciones. Elegí lo que harías vos y enseguida te contamos por qué. Vale la primera respuesta, pero podés volver a intentar al final.
        </p>
      </div>

      {/* Mapa de situaciones: muestra el avance y permite saltar a cualquiera */}
      <nav aria-label="Situaciones" className="grid grid-cols-1 sm:grid-cols-3 gap-x-4 gap-y-3">
        {simulatorStages.map((stage) => (
          <div key={stage.number} className="flex sm:flex-col items-center sm:items-start justify-between gap-2">
            <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{stage.title}</p>
            <ul className="flex gap-1.5 shrink-0">
              {stage.cases.map((c) => {
                const answered = c.id in answers;
                const right = answered && isCorrect(c);
                const isCurrent = !showResult && c.id === current.id;
                const stateLabel = !answered ? 'sin responder' : right ? 'bien' : 'para repasar';
                return (
                  <li key={c.id}>
                    <button
                      type="button"
                      onClick={() => goTo(c.id)}
                      aria-current={isCurrent ? 'step' : undefined}
                      aria-label={`Situación ${c.id}, ${stateLabel}`}
                      className={`w-11 h-11 shrink-0 rounded-full font-bold text-[15px] flex items-center justify-center transition active:scale-95 ${
                        right
                          ? 'bg-emerald-700 text-white'
                          : answered
                          ? 'bg-rose-600 text-white'
                          : 'fondo-pastel text-ugoke-800 dark:text-slate-100 hover:brightness-95'
                      } ${isCurrent ? 'ring-[3px] ring-offset-2 ring-ugoke-600 dark:ring-ugoke-200 ring-offset-white dark:ring-offset-slate-900' : ''}`}
                    >
                      {right ? <Check className="w-5 h-5 stroke-[3]" aria-hidden="true" /> : answered ? <X className="w-5 h-5 stroke-[3]" aria-hidden="true" /> : c.id}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div ref={contentRef} className="scroll-mt-24">
        {showResult && result ? (
          <div className="relative fondo-pastel rounded-[2rem] p-5 sm:p-7 space-y-5 animate-aparecer">
            {result.passed && <Celebration />}
            <div className="text-center space-y-1">
              <Award className={`w-10 h-10 mx-auto ${result.passed ? 'text-emerald-700 dark:text-emerald-300' : 'text-ugoke-600 dark:text-ugoke-200'}`} aria-hidden="true" />
              <p className="font-display font-semibold text-5xl text-ugoke-700 dark:text-ugoke-100">
                {correctCount} de {totalCases}
              </p>
              <h3 ref={headingRef} tabIndex={-1} className="font-display font-semibold text-xl text-slate-900 dark:text-white focus:outline-none">
                {result.title}
              </h3>
              <p className="texto-suave">{result.text}</p>
            </div>

            {toReview.length > 0 && (
              <div className="space-y-2">
                <p className="font-bold text-sm text-slate-900 dark:text-white">Para repasar</p>
                <ul className="space-y-2">
                  {toReview.map((c) => (
                    <li key={c.id} className="flex flex-col md:flex-row md:items-center justify-between gap-2 p-3 pl-4 rounded-[1.5rem] bg-white dark:bg-slate-900">
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{c.tema}</p>
                      <div className="flex flex-col sm:flex-row gap-2 shrink-0">
                        <button type="button" onClick={() => goTo(c.id)} className="btn btn-suave">
                          Ver la situación
                        </button>
                        <button type="button" onClick={() => onGoToTab?.(c.repaso.tab)} className="btn btn-suave">
                          <BookOpen className="w-4 h-4" aria-hidden="true" />
                          {c.repaso.label}
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex flex-col sm:flex-row justify-center gap-3">
              <button type="button" onClick={resetSimulator} className="btn btn-blanco">
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                Volver a intentar
              </button>
              <button type="button" onClick={onContinue} className="btn btn-primario">
                <span>Seguir con el paso 2</span>
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : (
          <div key={current.id} className="space-y-4 animate-aparecer">
            <div>
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Situación {current.id} de {totalCases}: {current.stage.description}
              </p>
              <h3 ref={headingRef} tabIndex={-1} id={`caso-${current.id}`} className="font-display font-semibold text-xl text-slate-900 dark:text-white mt-1 focus:outline-none">
                {current.text}
              </h3>
            </div>

            <div role="group" aria-labelledby={`caso-${current.id}`} className="grid grid-cols-1 gap-2.5">
              {current.options.map((opt, idx) => {
                const isSelected = selectedIdx === idx;
                const showAsCorrect = hasAnswered && opt.correct;
                const showAsWrong = hasAnswered && isSelected && !opt.correct;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectOption(idx)}
                    aria-disabled={hasAnswered}
                    aria-pressed={isSelected}
                    className={`flex items-start gap-3 p-4 rounded-2xl border-2 text-left text-sm font-medium transition ${
                      hasAnswered ? 'cursor-default' : 'active:scale-[0.99] hover:border-ugoke-500'
                    } ${
                      showAsCorrect
                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50'
                        : showAsWrong
                        ? 'border-rose-400 bg-rose-50 dark:bg-rose-950/50'
                        : hasAnswered
                        ? 'border-slate-200 dark:border-slate-700 opacity-75'
                        : 'border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <span className={`w-8 h-8 rounded-full font-bold text-[15px] flex items-center justify-center shrink-0 ${
                      showAsCorrect
                        ? 'bg-emerald-700 text-white'
                        : showAsWrong
                        ? 'bg-rose-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200'
                    }`}>
                      {showAsCorrect ? <Check className="w-4 h-4 stroke-[3]" aria-hidden="true" /> : showAsWrong ? <X className="w-4 h-4 stroke-[3]" aria-hidden="true" /> : LETTERS[idx]}
                    </span>
                    <span className="text-slate-800 dark:text-slate-100 flex-1">
                      {opt.text}
                      {hasAnswered && (isSelected || opt.correct) && (
                        <span className="block mt-1 text-xs font-bold text-slate-800 dark:text-slate-200">
                          {isSelected && opt.correct && 'Tu respuesta, y es la correcta'}
                          {isSelected && !opt.correct && 'Tu respuesta'}
                          {!isSelected && opt.correct && 'La respuesta correcta'}
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>

            <div ref={feedbackRef} aria-live="polite" className="scroll-mb-24">
              {selectedOption && (
                <div className={`animate-aparecer flex items-start gap-3 p-4 rounded-2xl text-sm ${
                  selectedOption.correct
                    ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-950 dark:text-emerald-100'
                    : 'bg-rose-100 dark:bg-rose-950 text-rose-950 dark:text-rose-100'
                }`}>
                  {selectedOption.correct ? (
                    <CheckCircle2 className="w-6 h-6 text-emerald-700 dark:text-emerald-300 shrink-0" aria-hidden="true" />
                  ) : (
                    <XCircle className="w-6 h-6 text-rose-700 dark:text-rose-300 shrink-0" aria-hidden="true" />
                  )}
                  <div>
                    <strong>{selectedOption.correct ? '¡Muy bien! ' : 'Esta no es la mejor opción. '}</strong>
                    {selectedOption.feedback}
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-col-reverse sm:flex-row justify-between gap-3">
              {currentIndex > 0 ? (
                <button type="button" onClick={() => goTo(allCases[currentIndex - 1].id)} className="btn btn-suave">
                  <ArrowLeft className="w-5 h-5" aria-hidden="true" />
                  <span>Anterior</span>
                </button>
              ) : <span aria-hidden="true" />}

              {isComplete ? (
                <button type="button" onClick={openResult} className="btn btn-primario">
                  <Award className="w-5 h-5" aria-hidden="true" />
                  <span>Ver mi resultado</span>
                </button>
              ) : nextCase ? (
                <button type="button" onClick={() => goTo(nextCase.id)} className={`btn ${hasAnswered ? 'btn-primario' : 'btn-suave'}`}>
                  <span>{hasAnswered ? 'Siguiente situación' : 'Saltear por ahora'}</span>
                  <ArrowRight className="w-5 h-5" aria-hidden="true" />
                </button>
              ) : (
                <button type="button" onClick={() => goTo(firstPending.id)} className="btn btn-primario">
                  <span>{totalCases - answeredCount === 1 ? 'Te falta 1: ir a responderla' : `Te faltan ${totalCases - answeredCount}: ir a responderlas`}</span>
                  <ArrowRight className="w-5 h-5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
