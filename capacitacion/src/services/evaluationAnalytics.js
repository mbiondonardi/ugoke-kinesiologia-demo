// Servicio de telemetrÃ­a pedagÃ³gica y analÃ­tica de evaluaciones de Ugoke.
// Implementa almacenamiento hÃ­brido:
// 1. Persistencia local inmediata en localStorage (funciona aÃºn sin backend o en hosting estÃ¡tico).
// 2. SincronizaciÃ³n con el endpoint local /api/analytics (en server.js y en Vite dev server).
// 3. Muestra base realista (N = 35 pacientes evaluados) activable/desactivable para anÃ¡lisis comparativo.

import { simulatorStages } from '../data/simulatorData';

const STORAGE_KEY = 'ugoke_analytics_sessions_v1';
const CURRENT_SESSION_ID_KEY = 'ugoke_analytics_current_session_id_v1';
const INCLUDE_DEMO_KEY = 'ugoke_analytics_include_demo_v1';
const TRAINER_AUTH_KEY = 'ugoke_trainer_authenticated_v1';

export const TRAINER_ACCESS_CODE = '123456';

// Mapa de casos extraÃ­do dinÃ¡micamente de simulatorStages para garantizar consistencia total de opciones y respuestas correctas
const SIMULATOR_CASES_BY_ID = {};
for (const stage of simulatorStages) {
  for (const c of stage.cases) {
    const correctIdx = c.options.findIndex((o) => o.correct);
    SIMULATOR_CASES_BY_ID[c.id] = {
      ...c,
      stageNumber: stage.number,
      stageTitle: stage.title,
      correctIdx: correctIdx >= 0 ? correctIdx : 0
    };
  }
}

// Mapeo pedagÃ³gico de cada caso del Simulador ClÃ­nico a su Objetivo EspecÃ­fico (OE) y competencia del Checklist
export const CASE_METADATA = {
  1: {
    id: 1,
    shortLabel: 'Cerrar sesiÃ³n en celular/PC ajena',
    dimension: 'Privacidad ClÃ­nica',
    stage: 1,
    oe: 'OE1',
    checklistId: 1,
    distractorInsight: 'Minimizar el navegador deja expuesta la historia clÃ­nica en dispositivos familiares o barriales.',
    pedagogicalAction: 'Reforzar en el MÃ³dulo 1 la diferencia visual entre cerrar la pestaÃ±a del navegador y tocar "Cerrar SesiÃ³n" en el menÃº lateral.'
  },
  2: {
    id: 2,
    shortLabel: 'Crear acceso directo en pantalla de inicio',
    dimension: 'AutonomÃ­a de Ingreso',
    stage: 1,
    oe: 'OE1',
    checklistId: 1,
    distractorInsight: 'Buscar el link en WhatsApp o correo cada maÃ±ana genera abandono por fricciÃ³n digital en mayores de 45 aÃ±os.',
    pedagogicalAction: 'AcompaÃ±ar la configuraciÃ³n del MÃ³dulo 0 durante los Ãºltimos 2 minutos de la primera consulta presencial.'
  },
  3: {
    id: 3,
    shortLabel: 'RecuperaciÃ³n segura de clave olvidada',
    dimension: 'Seguridad de Cuenta',
    stage: 1,
    oe: 'OE1',
    checklistId: 1,
    distractorInsight: 'Intentar usar el DNI de otro familiar expone al paciente a realizar ejercicios contraindicados para su lesiÃ³n.',
    pedagogicalAction: 'Destacar en la guÃ­a de acceso que cada rutina estÃ¡ calibrada exclusivamente para el DNI del paciente titular.'
  },
  4: {
    id: 4,
    shortLabel: 'Respeto de series (3x10) y pausa de 45s',
    dimension: 'DosificaciÃ³n BiomecÃ¡nica',
    stage: 2,
    oe: 'OE2',
    checklistId: 3,
    distractorInsight: 'Hacer las 30 repeticiones de corrido sin pausa produce fatiga muscular prematura y compensaciones posturales.',
    pedagogicalAction: 'Incorporar en los audios del MÃ³dulo 2 la explicaciÃ³n biolÃ³gica de por quÃ© la pausa de 45s es parte activa del ejercicio.'
  },
  5: {
    id: 5,
    shortLabel: 'Freno inmediato ante dolor punzante (7/10)',
    dimension: 'Protocolo de Alerta ClÃ­nica',
    stage: 2,
    oe: 'OE3',
    checklistId: 4,
    distractorInsight: 'Persistir con dolor agudo bajo el mito "si duele sirve" o automedicarse agrava lesiones tendinosas o postquirÃºrgicas.',
    pedagogicalAction: 'Mantener alerta roja destacada en MÃ³dulo 3 y Tarjeta de Bolsillo con acceso directo al WhatsApp del kinesiÃ³logo (351 555-0199).'
  },
  6: {
    id: 6,
    shortLabel: 'Priorizar control postural sobre velocidad',
    dimension: 'Calidad Motriz',
    stage: 2,
    oe: 'OE2',
    checklistId: 2,
    distractorInsight: 'Apurarse para terminar antes provoca arqueo lumbar y pÃ©rdida de tÃ©cnica.',
    pedagogicalAction: 'Recordar en el MÃ³dulo 2 que el ritmo lo marca cada paciente y que prevalece la estabilidad.'
  },
  7: {
    id: 7,
    shortLabel: 'Continuidad con PDF / Tarjeta ante corte de red',
    dimension: 'Resiliencia Offline',
    stage: 3,
    oe: 'OE2',
    checklistId: 3,
    distractorInsight: 'Suspender todo el fin de semana por falta de Wi-Fi interrumpe la adherencia cuando ya existe soporte offline.',
    pedagogicalAction: 'Promover que el paciente descargue el PDF de su plan activo y la Tarjeta de Bolsillo apenas inicia una nueva etapa.'
  },
  8: {
    id: 8,
    shortLabel: 'Triage de soporte: Clave web vs. Urgencia mÃ©dica',
    dimension: 'Canales de ComunicaciÃ³n',
    stage: 3,
    oe: 'OE3',
    checklistId: 4,
    distractorInsight: 'Confundir el canal de soporte informÃ¡tico (contacto@ugoke.com) con el WhatsApp clÃ­nico o el 107 satura la atenciÃ³n.',
    pedagogicalAction: 'Reforzar la distinciÃ³n de colores en el MÃ³dulo 3: Verde para consultas clÃ­nicas/dolor y Azul para soporte tÃ©cnico web.'
  },
  9: {
    id: 9,
    shortLabel: 'AutogestiÃ³n previa al control presencial',
    dimension: 'Corresponsabilidad ClÃ­nica',
    stage: 3,
    oe: 'OE2',
    checklistId: 2,
    distractorInsight: 'Desinstalar la web o intentar cambiar cargas por cuenta propia impide el ajuste clÃ­nico matriculado.',
    pedagogicalAction: 'Fomentar que el paciente lleve registradas sus sensaciones de esfuerzo a cada sesiÃ³n presencial de control.'
  }
};

export const OBJECTIVES_META = [
  {
    code: 'OE1',
    title: 'Acceso Seguro, Privacidad y Acceso Directo',
    subtitle: 'Ingreso con DNI, cambio de clave temporal, anclaje en pantalla de inicio y cierre de sesiÃ³n en equipos ajenos.',
    target: 85
  },
  {
    code: 'OE2',
    title: 'DosificaciÃ³n, Postura y Continuidad Offline',
    subtitle: 'InterpretaciÃ³n de series, repeticiones y pausas de 45s, ejecuciÃ³n postural controlada y uso del PDF / Tarjeta sin Wi-Fi.',
    target: 80
  },
  {
    code: 'OE3',
    title: 'Alerta Temprana de Dolor y Triage de Soporte',
    subtitle: 'DetenciÃ³n inmediata ante dolor agudo punzante, aviso por WhatsApp al kinesiÃ³logo y diferenciaciÃ³n del soporte tÃ©cnico.',
    target: 90
  }
];

function buildDemoCohort() {
  // Distractores mÃ¡s frecuentes por caso (distintos del Ã­ndice correcto de simulatorData.js)
  const wrongPrimaryDistractor = { 1: 0, 2: 1, 3: 1, 4: 1, 5: 0, 6: 0, 7: 0, 8: 1, 9: 1 };
  const wrongSecondaryDistractor = { 1: 2, 2: 0, 3: 2, 4: 2, 5: 2, 6: 1, 7: 2, 8: 0, 9: 2 };

  // Ãndices de los 35 pacientes que fallan cada caso para reflejar hallazgos pedagÃ³gicos reales:
  // C4 (Pausas de 45s): 71% acierto (29% error)
  // C7 (PDF Offline ante corte de internet): 69% acierto (31% error)
  // C8 (Triage soporte vs WhatsApp): 77% acierto (23% error)
  // C5 (Freno ante dolor agudo): 94% acierto (6% error)
  const missIndicesByCase = {
    1: [3, 11, 22, 30],
    2: [2, 7, 14, 19, 26, 33],
    3: [5, 18, 29],
    4: [1, 4, 8, 12, 15, 20, 23, 27, 31, 34],
    5: [9, 25],
    6: [6, 13, 21, 28, 32],
    7: [0, 3, 6, 10, 14, 17, 21, 24, 28, 31, 34],
    8: [2, 5, 9, 13, 18, 23, 27, 33],
    9: [4, 12, 20, 30]
  };

  const quickQuizMisses = {
    1: [2, 7, 11, 16, 22], // 86% acierto en Check 1
    2: [0, 3, 6, 8, 12, 19, 24], // 80% acierto en Check 2 (luego baja en Simulador integrador)
    3: [5, 9, 25] // 91% acierto en Check 3
  };

  const baseTimestamp = Date.UTC(2026, 9, 18, 14, 0, 0);
  const cohort = [];

  for (let i = 0; i < 35; i++) {
    const simulatorAnswers = {};
    for (let c = 1; c <= 9; c++) {
      const correctIdx = SIMULATOR_CASES_BY_ID[c]?.correctIdx ?? 0;
      const missed = missIndicesByCase[c].includes(i);
      if (!missed) {
        simulatorAnswers[c] = {
          optionIdx: correctIdx,
          correct: true
        };
      } else {
        const useSecondary = i % 4 === 0;
        simulatorAnswers[c] = {
          optionIdx: useSecondary ? wrongSecondaryDistractor[c] : wrongPrimaryDistractor[c],
          correct: false
        };
      }
    }

    const quickQuizzes = {
      1: {
        optionIdx: quickQuizMisses[1].includes(i) ? 0 : 1,
        correct: !quickQuizMisses[1].includes(i)
      },
      2: {
        optionIdx: quickQuizMisses[2].includes(i) ? 1 : 0,
        correct: !quickQuizMisses[2].includes(i)
      },
      3: {
        optionIdx: quickQuizMisses[3].includes(i) ? 0 : 1,
        correct: !quickQuizMisses[3].includes(i)
      }
    };

    // En la Lista de Cotejo los pacientes declaran alto dominio (91%-97%),
    // evidenciando brecha metacognitiva en el punto 3 (Series, pausas de 45s y PDF offline).
    const checklist = {
      1: i !== 11,
      2: i !== 13 && i !== 28,
      3: i !== 6 && i !== 24,
      4: i !== 25
    };

    cohort.push({
      id: `demo-pac-${String(i + 1).padStart(2, '0')}`,
      sessionId: `demo-pac-${String(i + 1).padStart(2, '0')}`,
      isDemo: true,
      createdAt: new Date(baseTimestamp + i * 3600 * 1000 * 5).toISOString(),
      updatedAt: new Date(baseTimestamp + i * 3600 * 1000 * 5 + 780000).toISOString(),
      durationSeconds: 420 + ((i * 37) % 480),
      retries: i % 5 === 0 ? 1 : 0,
      printedPocketCard: i % 3 !== 0,
      quickQuizzes,
      simulatorAnswers,
      checklist
    });
  }

  return cohort;
}

const DEMO_COHORT = buildDemoCohort();

function readLocalSessions() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalSessions(sessions) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
  } catch {
    // Ignorar si el navegador bloquea localStorage
  }
}

export function getOrCreateCurrentSessionId() {
  if (typeof window === 'undefined') return 'local-session';
  try {
    let id = window.sessionStorage.getItem(CURRENT_SESSION_ID_KEY);
    if (!id) {
      id = `pac-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      window.sessionStorage.setItem(CURRENT_SESSION_ID_KEY, id);
    }
    return id;
  } catch {
    return 'local-session';
  }
}

function getOrCreateCurrentSession(sessions) {
  const sessionId = getOrCreateCurrentSessionId();
  let session = sessions.find((s) => (s.id || s.sessionId) === sessionId);
  if (!session) {
    session = {
      id: sessionId,
      sessionId,
      isDemo: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      durationSeconds: 0,
      retries: 0,
      printedPocketCard: false,
      quickQuizzes: {},
      simulatorAnswers: {},
      checklist: {}
    };
    sessions.push(session);
  }
  return session;
}

async function syncSessionToServer(session) {
  if (typeof window === 'undefined' || typeof fetch === 'undefined') return;
  try {
    await fetch('./api/analytics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ session })
    });
  } catch {
    // Fallback silencioso en hosting estÃ¡tico
  }
}

export async function fetchServerSessions() {
  if (typeof window === 'undefined' || typeof fetch === 'undefined') return readLocalSessions();
  try {
    const res = await fetch('./api/analytics', { cache: 'no-store' });
    if (!res.ok) return readLocalSessions();
    const data = await res.json();
    if (Array.isArray(data?.sessions)) {
      const local = readLocalSessions();
      const map = new Map();
      for (const s of [...data.sessions, ...local]) {
        const key = s?.id || s?.sessionId;
        if (!key) continue;
        const prev = map.get(key);
        if (!prev || new Date(s.updatedAt || 0) >= new Date(prev.updatedAt || 0)) {
          map.set(key, { ...s, id: key, sessionId: key });
        }
      }
      const merged = Array.from(map.values());
      writeLocalSessions(merged);
      return merged;
    }
  } catch {
    // Fallback a localStorage
  }
  return readLocalSessions();
}

export function recordQuickQuizAnswer(quizNumber, optionIdx, isCorrect) {
  const sessions = readLocalSessions();
  const current = getOrCreateCurrentSession(sessions);
  if (!current.quickQuizzes) current.quickQuizzes = {};

  if (!(quizNumber in current.quickQuizzes)) {
    current.quickQuizzes[quizNumber] = {
      optionIdx,
      correct: Boolean(isCorrect),
      answeredAt: new Date().toISOString()
    };
  } else {
    current.quickQuizzes[quizNumber].lastOptionIdx = optionIdx;
    current.quickQuizzes[quizNumber].attempts = (current.quickQuizzes[quizNumber].attempts || 1) + 1;
  }

  current.updatedAt = new Date().toISOString();
  writeLocalSessions(sessions);
  syncSessionToServer(current);
}

export function recordSimulatorCaseAnswer(caseId, optionIdx, isCorrect) {
  const sessions = readLocalSessions();
  const current = getOrCreateCurrentSession(sessions);
  if (!current.simulatorAnswers) current.simulatorAnswers = {};

  current.simulatorAnswers[caseId] = {
    optionIdx,
    correct: Boolean(isCorrect),
    answeredAt: new Date().toISOString()
  };

  const createdMs = new Date(current.createdAt).getTime();
  const nowMs = Date.now();
  if (!Number.isNaN(createdMs) && nowMs > createdMs) {
    current.durationSeconds = Math.min(3600, Math.max(30, Math.round((nowMs - createdMs) / 1000)));
  }

  current.updatedAt = new Date().toISOString();
  writeLocalSessions(sessions);
  syncSessionToServer(current);
}

export function recordSimulatorRetry() {
  const sessions = readLocalSessions();
  const current = getOrCreateCurrentSession(sessions);
  current.retries = (current.retries || 0) + 1;
  current.updatedAt = new Date().toISOString();
  writeLocalSessions(sessions);
  syncSessionToServer(current);
}

export function recordChecklistState(checkedMap) {
  const sessions = readLocalSessions();
  const current = getOrCreateCurrentSession(sessions);
  current.checklist = { ...checkedMap };
  current.updatedAt = new Date().toISOString();
  writeLocalSessions(sessions);
  syncSessionToServer(current);
}

export function recordPocketCardPrint() {
  const sessions = readLocalSessions();
  const current = getOrCreateCurrentSession(sessions);
  current.printedPocketCard = true;
  current.updatedAt = new Date().toISOString();
  writeLocalSessions(sessions);
  syncSessionToServer(current);
}

export function simulateLivePatientAttempt() {
  const sessions = readLocalSessions();
  const simulatorAnswers = {};

  for (let c = 1; c <= 9; c++) {
    const correctIdx = SIMULATOR_CASES_BY_ID[c]?.correctIdx ?? 0;
    const threshold = c === 4 || c === 7 ? 0.65 : 0.85;
    const hit = Math.random() < threshold;
    if (hit) {
      simulatorAnswers[c] = { optionIdx: correctIdx, correct: true };
    } else {
      const wrongOpts = [0, 1, 2].filter((o) => o !== correctIdx);
      const chosen = wrongOpts[Math.floor(Math.random() * wrongOpts.length)];
      simulatorAnswers[c] = { optionIdx: chosen, correct: false };
    }
  }

  const q1Correct = Math.random() < 0.84;
  const q2Correct = Math.random() < 0.78;
  const q3Correct = Math.random() < 0.9;

  const sessionId = `vivo-${Date.now().toString(36).slice(-4)}-${Math.random().toString(36).slice(2, 4)}`;
  const newSession = {
    id: sessionId,
    sessionId,
    isDemo: false,
    createdAt: new Date(Date.now() - 480000).toISOString(),
    updatedAt: new Date().toISOString(),
    durationSeconds: 360 + Math.floor(Math.random() * 300),
    retries: Math.random() < 0.25 ? 1 : 0,
    printedPocketCard: Math.random() < 0.7,
    quickQuizzes: {
      1: { optionIdx: q1Correct ? 1 : 0, correct: q1Correct },
      2: { optionIdx: q2Correct ? 0 : 1, correct: q2Correct },
      3: { optionIdx: q3Correct ? 1 : 0, correct: q3Correct }
    },
    simulatorAnswers,
    checklist: {
      1: true,
      2: true,
      3: Math.random() < 0.92,
      4: true
    }
  };

  sessions.push(newSession);
  writeLocalSessions(sessions);
  syncSessionToServer(newSession);
  return sessions;
}

export function clearLiveSessions() {
  writeLocalSessions([]);
  if (typeof window !== 'undefined') {
    try {
      window.sessionStorage.removeItem(CURRENT_SESSION_ID_KEY);
    } catch {
      // ignore
    }
  }
  try {
    fetch('./api/analytics', { method: 'DELETE' }).catch(() => {});
  } catch {
    // ignore
  }
  return [];
}

// Por defecto la muestra piloto queda afuera: el informe arranca solo con los intentos reales
export function getIncludeDemoFlag() {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(INCLUDE_DEMO_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setIncludeDemoFlag(include) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(INCLUDE_DEMO_KEY, include ? 'true' : 'false');
  } catch {
    // ignore
  }
}

export const getIncludeDemoPreference = getIncludeDemoFlag;
export const setIncludeDemoPreference = setIncludeDemoFlag;

export function isTrainerAuthenticated() {
  if (typeof window === 'undefined') return false;
  try {
    return window.sessionStorage.getItem(TRAINER_AUTH_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setTrainerAuthenticated(auth) {
  if (typeof window === 'undefined') return;
  try {
    if (auth) {
      window.sessionStorage.setItem(TRAINER_AUTH_KEY, 'true');
    } else {
      window.sessionStorage.removeItem(TRAINER_AUTH_KEY);
    }
  } catch {
    // ignore
  }
}

export function computeAnalyticsSummary(options = {}) {
  const includeDemo = options.includeDemo !== undefined ? options.includeDemo : false;
  const local = readLocalSessions();
  const extra = Array.isArray(options.extraSessions) ? options.extraSessions : [];

  // Deduplicar sesiones en vivo por ID
  const liveMap = new Map();
  for (const s of [...extra, ...local]) {
    const key = s?.id || s?.sessionId;
    if (!key || s.isDemo) continue;
    const hasActivity =
      (s.simulatorAnswers && Object.keys(s.simulatorAnswers).length > 0) ||
      (s.quickQuizzes && Object.keys(s.quickQuizzes).length > 0) ||
      (s.checklist && Object.keys(s.checklist).length > 0) ||
      s.printedPocketCard;
    if (!hasActivity) continue;
    const prev = liveMap.get(key);
    if (!prev || new Date(s.updatedAt || 0) >= new Date(prev.updatedAt || 0)) {
      liveMap.set(key, s);
    }
  }

  const liveSessions = Array.from(liveMap.values());
  const activeSessions = [
    ...(includeDemo ? DEMO_COHORT : []),
    ...liveSessions
  ];

  const totalSessions = activeSessions.length;
  const demoCount = includeDemo ? DEMO_COHORT.length : 0;
  const liveCount = liveSessions.length;

  // 1. EstadÃ­sticas por Caso (1..9)
  const caseStats = [];
  for (let c = 1; c <= 9; c++) {
    const meta = CASE_METADATA[c];
    const simCase = SIMULATOR_CASES_BY_ID[c];
    let answeredCount = 0;
    let correctCount = 0;
    const optionCounts = [0, 0, 0];

    for (const s of activeSessions) {
      const ans = s.simulatorAnswers?.[c];
      if (ans && typeof ans.optionIdx === 'number') {
        answeredCount++;
        if (ans.optionIdx >= 0 && ans.optionIdx <= 2) {
          optionCounts[ans.optionIdx]++;
        }
        if (ans.correct) correctCount++;
      }
    }

    const accuracy = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;
    const errorRate = answeredCount > 0 ? 100 - accuracy : 0;

    const optionDistribution = (simCase?.options || []).map((opt, idx) => ({
      optionIdx: idx,
      text: opt.text,
      correct: Boolean(opt.correct),
      count: optionCounts[idx] || 0,
      pct: answeredCount > 0 ? Math.round(((optionCounts[idx] || 0) / answeredCount) * 100) : 0
    }));

    caseStats.push({
      caseId: c,
      shortLabel: meta.shortLabel,
      dimension: meta.dimension,
      objective: meta.oe,
      checklistId: meta.checklistId,
      answeredCount,
      correctCount,
      accuracy,
      errorRate,
      optionDistribution,
      distractorInsight: meta.distractorInsight,
      pedagogicalAction: meta.pedagogicalAction
    });
  }

  // 2. KPIs Globales del Simulador
  let completedSimulatorCount = 0;
  let passedCount = 0;
  let sumCorrect9 = 0;
  let sessionsWithSim = 0;
  let retrySessions = 0;
  let printedCount = 0;

  for (const s of activeSessions) {
    if (s.printedPocketCard) printedCount++;
    if ((s.retries || 0) > 0) retrySessions++;
    const keys = Object.keys(s.simulatorAnswers || {});
    if (keys.length > 0) {
      sessionsWithSim++;
      const corr = keys.filter((k) => s.simulatorAnswers[k]?.correct).length;
      sumCorrect9 += corr;
      if (keys.length >= 6) {
        completedSimulatorCount++;
        if (corr >= 6) passedCount++;
      }
    }
  }

  const avgScore9 = sessionsWithSim > 0 ? Number((sumCorrect9 / sessionsWithSim).toFixed(1)) : 0;
  const avgScorePct = sessionsWithSim > 0 ? Math.round(((sumCorrect9 / sessionsWithSim) / 9) * 100) : 0;
  const passRate = completedSimulatorCount > 0 ? Math.round((passedCount / completedSimulatorCount) * 100) : 0;
  const retryRate = totalSessions > 0 ? Math.round((retrySessions / totalSessions) * 100) : 0;
  const pocketCardRate = totalSessions > 0 ? Math.round((printedCount / totalSessions) * 100) : 0;
  const criticalSafetyAccuracy = caseStats.find((c) => c.caseId === 5)?.accuracy ?? 0;

  // 3. Cumplimiento por Objetivo EspecÃ­fico (OE1, OE2, OE3)
  const objectiveStats = OBJECTIVES_META.map((obj) => {
    const related = caseStats.filter((c) => c.objective === obj.code);
    const totalAns = related.reduce((acc, c) => acc + c.answeredCount, 0);
    const totalCorr = related.reduce((acc, c) => acc + c.correctCount, 0);
    const accuracy = totalAns > 0 ? Math.round((totalCorr / totalAns) * 100) : 0;
    return {
      ...obj,
      accuracy
    };
  });

  // 4. Brecha Metacognitiva (Checklist vs. Casos Reales Equivalentes)
  const checklistDefs = [
    { id: 1, title: 'Acceso Seguro, Clave y Cierre de SesiÃ³n (OE1)', cases: [1, 2, 3] },
    { id: 2, title: 'Control Postural y Seguimiento del Plan (OE2)', cases: [6, 9] },
    { id: 3, title: 'Series, Pausas de 45s y Uso de PDF Offline (OE2)', cases: [4, 7] },
    { id: 4, title: 'Protocolo ante Dolor Agudo y Canales de Soporte (OE3)', cases: [5, 8] }
  ];

  const sessionsWithChecklist = activeSessions.filter(
    (s) => s.checklist && Object.keys(s.checklist).length > 0
  );

  const checklistStats = checklistDefs.map((def) => {
    const checkedCount = sessionsWithChecklist.filter((s) => Boolean(s.checklist?.[def.id])).length;
    const selfReportedPct =
      sessionsWithChecklist.length > 0
        ? Math.round((checkedCount / sessionsWithChecklist.length) * 100)
        : 0;

    const relCases = caseStats.filter((c) => def.cases.includes(c.caseId));
    const totalAns = relCases.reduce((acc, c) => acc + c.answeredCount, 0);
    const totalCorr = relCases.reduce((acc, c) => acc + c.correctCount, 0);
    const actualAccuracyPct = totalAns > 0 ? Math.round((totalCorr / totalAns) * 100) : 0;

    return {
      id: def.id,
      title: def.title,
      selfReportedPct,
      actualAccuracyPct,
      gap: selfReportedPct - actualAccuracyPct
    };
  });

  // 5. ProgresiÃ³n de Checks de AutonomÃ­a (MÃ³dulos 1-3)
  const quickQuizDefs = [
    { quizNum: 1, title: 'Check 1: Seguridad y SesiÃ³n (MÃ³dulo 1)', objective: 'OE1' },
    { quizNum: 2, title: 'Check 2: Continuidad sin Wi-Fi (MÃ³dulo 2)', objective: 'OE2' },
    { quizNum: 3, title: 'Check 3: Alerta de Dolor Agudo (MÃ³dulo 3)', objective: 'OE3' }
  ];

  const quickQuizStats = quickQuizDefs.map((q) => {
    let total = 0;
    let corr = 0;
    for (const s of activeSessions) {
      const entry = s.quickQuizzes?.[q.quizNum];
      if (entry && typeof entry.correct === 'boolean') {
        total++;
        if (entry.correct) corr++;
      }
    }
    return {
      ...q,
      answeredCount: total,
      accuracy: total > 0 ? Math.round((corr / total) * 100) : 0
    };
  });

  const topErrorCases = [...caseStats].sort((a, b) => b.errorRate - a.errorRate);

  return {
    totalSessions,
    demoCount,
    liveCount,
    completedSimulatorCount,
    passRate,
    avgScore9,
    avgScorePct,
    retryRate,
    pocketCardRate,
    criticalSafetyAccuracy,
    objectiveStats,
    checklistStats,
    quickQuizStats,
    caseStats,
    topErrorCases
  };
}
