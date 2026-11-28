import React, { useState, useEffect, useMemo } from 'react';
import {
  ArrowLeft,
  Download,
  Eye,
  EyeOff,
  Lock,
  Printer,
  Trash2,
  Unlock,
  UserPlus,
  XCircle
} from 'lucide-react';
import {
  TRAINER_ACCESS_CODE,
  isTrainerAuthenticated,
  setTrainerAuthenticated,
  computeAnalyticsSummary,
  simulateLivePatientAttempt,
  clearLiveSessions,
  fetchServerSessions
} from '../../services/evaluationAnalytics';

// Los tres reportes salen de la sección 9 (Seguimiento) del plan de capacitación.
// Nombres y metas iguales a los del documento.
const OBJETIVOS = {
  OE1: 'Acceso a la plataforma y gestión de la cuenta',
  OE2: 'Interpretación y seguimiento de la rutina',
  OE3: 'Resolución de dudas y derivación de consultas'
};

// Los cuatro ejes de la lista de cotejo "Lo que ya sé hacer"
const EJES = {
  1: 'Acceso y contraseña',
  2: 'Ejecución postural segura',
  3: 'Series, descansos y PDF sin conexión',
  4: 'Conducta ante dolor agudo'
};

const UMBRAL_BRECHA = 15;
const MARCAS_EJE = [0, 25, 50, 75, 100];

// null = todavía no hay respuestas para calcularlo
const pct = (n) => (n == null ? '—' : `${n} %`);

const botonBarra =
  'inline-flex items-center gap-2 h-10 px-4 rounded-full text-xs font-bold transition border';
const botonSecundario = `${botonBarra} border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800`;

// Estado frente a la meta: texto + color, nunca solo color
function Estado({ valor, meta, excluyente = false }) {
  if (valor == null) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-2xs font-bold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
        <span className="w-1.5 h-1.5 rounded-full bg-slate-400" aria-hidden="true" />
        Sin datos
      </span>
    );
  }
  const cumple = valor >= meta;
  const estilos = cumple
    ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200'
    : excluyente
    ? 'bg-rose-50 text-rose-800 dark:bg-rose-950 dark:text-rose-200'
    : 'bg-amber-50 text-amber-900 dark:bg-amber-950 dark:text-amber-200';
  const punto = cumple ? 'bg-emerald-600' : excluyente ? 'bg-rose-600' : 'bg-amber-500';
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-2xs font-bold max-w-full ${estilos}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${punto}`} aria-hidden="true" />
      {cumple ? 'Cumple la meta' : excluyente ? 'No cumple · excluyente' : 'Debajo de la meta'}
    </span>
  );
}

// Reporte 1: anillo de avance con la marca de la meta sobre el aro
function Anillo({ valor, meta, etiqueta }) {
  const r = 52;
  const vuelta = 2 * Math.PI * r;
  const lleno = valor == null ? 0 : Math.min(100, Math.max(0, valor)) / 100;
  const angulo = (meta / 100) * 2 * Math.PI - Math.PI / 2;
  const marca = (dist) => [60 + dist * Math.cos(angulo), 60 + dist * Math.sin(angulo)];
  const [x1, y1] = marca(r - 11);
  const [x2, y2] = marca(r + 11);

  return (
    <div
      className="relative w-40 h-40 shrink-0"
      role="img"
      aria-label={`${etiqueta}: ${valor == null ? 'sin datos' : pct(valor)}. Meta ${pct(meta)}.`}
    >
      <svg viewBox="0 0 120 120" className="w-full h-full" aria-hidden="true">
        <title>{`${etiqueta}: ${pct(valor)} · meta ${pct(meta)}`}</title>
        <circle cx="60" cy="60" r={r} fill="none" strokeWidth="10" className="stroke-slate-100 dark:stroke-slate-800" />
        {valor != null && valor > 0 && (
          <circle
            cx="60"
            cy="60"
            r={r}
            fill="none"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={vuelta}
            strokeDashoffset={vuelta * (1 - lleno)}
            transform="rotate(-90 60 60)"
            className="stroke-ugoke-600 dark:stroke-ugoke-300 transition-all duration-700"
          />
        )}
        {/* Marca de la meta, con aro del color del fondo para despegarla del arco */}
        <line x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth="6" strokeLinecap="round" className="stroke-white dark:stroke-slate-900" />
        <line x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth="2.5" strokeLinecap="round" className="stroke-slate-900 dark:stroke-white" />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-display font-semibold text-2xl leading-none text-slate-900 dark:text-white tabular-nums whitespace-nowrap">
          {pct(valor)}
        </span>
        <span className="mt-1.5 text-2xs font-semibold text-slate-500 dark:text-slate-400">Meta {pct(meta)}</span>
      </div>
    </div>
  );
}

// Reporte 2: barra horizontal con la marca de la meta
function Medidor({ valor, meta, etiqueta }) {
  return (
    <div className="relative pt-5">
      <span
        className="absolute top-0 -translate-x-1/2 text-2xs font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap"
        style={{ left: `${meta}%` }}
      >
        Meta {pct(meta)}
      </span>
      <div
        className="relative h-2.5 rounded-full bg-slate-100 dark:bg-slate-800"
        role="meter"
        aria-label={etiqueta}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={valor ?? 0}
        aria-valuetext={valor == null ? `Sin datos, meta ${pct(meta)}` : `${pct(valor)}, meta ${pct(meta)}`}
        title={`${etiqueta}: ${pct(valor)} · meta ${pct(meta)}`}
      >
        {valor != null && (
          <div
            className="h-full rounded-full transition-all duration-700 bg-ugoke-600 dark:bg-ugoke-300"
            style={{ width: `${Math.min(100, Math.max(0, valor))}%` }}
          />
        )}
        <span
          aria-hidden="true"
          className="absolute -top-1 -bottom-1 w-0.5 rounded-full bg-slate-900 dark:bg-white"
          style={{ left: `${meta}%` }}
        />
      </div>
    </div>
  );
}

// Reporte 3: gráfico de pesas. Un punto por serie sobre la misma escala; la línea entre ambos es la brecha.
function Pesas({ filas, hayDatos, resumen }) {
  const leyenda = (
    <div className="flex flex-wrap items-center gap-5 text-xs font-semibold text-slate-700 dark:text-slate-300">
      <span className="order-last ml-auto font-bold text-slate-900 dark:text-white">{resumen}</span>
      <span className="flex items-center gap-2">
        <span className="w-3 h-3 rounded-full bg-serie-declara dark:bg-serie-declara-oscuro" aria-hidden="true" />
        Dice que lo sabe hacer
      </span>
      <span className="flex items-center gap-2">
        <span className="w-3 h-3 rounded-full bg-serie-resuelve dark:bg-serie-resuelve-oscuro" aria-hidden="true" />
        Lo resuelve bien
      </span>
    </div>
  );

  const punto = (valor, clases, texto) => (
    <span
      title={texto}
      className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full ring-2 ring-white dark:ring-slate-900 ${clases}`}
      style={{ left: `${valor}%` }}
    />
  );

  return (
    <div className="space-y-5">
      {leyenda}

      <div className="grid grid-cols-1 md:grid-cols-[minmax(0,15rem)_minmax(0,1fr)_6rem] gap-x-6">
        {filas.map((item) => {
          const alerta = hayDatos && item.gap >= UMBRAL_BRECHA;
          const desde = Math.min(item.selfReportedPct, item.actualAccuracyPct);
          const hasta = Math.max(item.selfReportedPct, item.actualAccuracyPct);
          return (
            <React.Fragment key={item.id}>
              <h3 className="pt-4 md:py-4 text-sm font-bold text-slate-900 dark:text-white md:border-b border-slate-100 dark:border-slate-800">
                {EJES[item.id]}
              </h3>

              <div className="relative h-12 md:border-b border-slate-100 dark:border-slate-800">
                {MARCAS_EJE.map((m) => (
                  <span key={m} aria-hidden="true" className="absolute inset-y-2 w-px bg-slate-100 dark:bg-slate-800" style={{ left: `${m}%` }} />
                ))}
                {hayDatos ? (
                  <>
                    <span
                      aria-hidden="true"
                      className={`absolute top-1/2 -translate-y-1/2 h-1 rounded-full ${alerta ? 'bg-amber-400 dark:bg-amber-500' : 'bg-slate-300 dark:bg-slate-600'}`}
                      style={{ left: `${desde}%`, width: `${hasta - desde}%` }}
                    />
                    {punto(item.actualAccuracyPct, 'bg-serie-resuelve dark:bg-serie-resuelve-oscuro', `Lo resuelve bien: ${pct(item.actualAccuracyPct)}`)}
                    {punto(item.selfReportedPct, 'bg-serie-declara dark:bg-serie-declara-oscuro', `Dice que lo sabe hacer: ${pct(item.selfReportedPct)}`)}
                    <span className="sr-only">
                      Dice que lo sabe hacer: {pct(item.selfReportedPct)}. Lo resuelve bien: {pct(item.actualAccuracyPct)}.
                    </span>
                  </>
                ) : (
                  <span className="absolute inset-0 flex items-center text-xs text-slate-500 dark:text-slate-400">Sin datos</span>
                )}
              </div>

              <div className="pb-4 md:py-0 flex md:justify-end items-center border-b border-slate-100 dark:border-slate-800">
                {hayDatos && (
                  <span
                    className={`inline-flex items-center px-2.5 py-1 rounded-full text-2xs font-bold tabular-nums whitespace-nowrap ${
                      alerta
                        ? 'bg-amber-50 text-amber-900 dark:bg-amber-950 dark:text-amber-200'
                        : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
                    }`}
                  >
                    {item.gap > 0 ? `+${item.gap} pts` : 'Calibrado'}
                    {alerta && <span className="sr-only"> (alerta)</span>}
                  </span>
                )}
              </div>
            </React.Fragment>
          );
        })}

        {/* Escala */}
        <span className="hidden md:block" aria-hidden="true" />
        <div className="relative h-6 hidden md:block" aria-hidden="true">
          {MARCAS_EJE.map((m) => (
            <span
              key={m}
              className="absolute top-1.5 -translate-x-1/2 text-2xs font-semibold tabular-nums whitespace-nowrap text-slate-500 dark:text-slate-400"
              style={{ left: `${m}%` }}
            >
              {m} %
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function Reporte({ numero, titulo, descripcion, accion, children }) {
  return (
    <section
      aria-labelledby={`reporte-${numero}`}
      className="bg-white dark:bg-slate-900 rounded-[1.5rem] border border-slate-200 dark:border-slate-800 break-inside-avoid"
    >
      <div className="px-6 md:px-8 pt-6 md:pt-8 pb-5 border-b border-slate-100 dark:border-slate-800 space-y-1.5">
        <p className="text-xs font-bold uppercase tracking-[0.08em] text-ugoke-600 dark:text-ugoke-200">
          Reporte {numero}
        </p>
        <h2 id={`reporte-${numero}`} className="font-display font-semibold text-xl md:text-2xl text-slate-900 dark:text-white">
          {titulo}
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-300 max-w-3xl">{descripcion}</p>
      </div>
      <div className="px-6 md:px-8 py-6">{children}</div>
      <div className="px-6 md:px-8 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 rounded-b-[1.5rem]">
        <p className="text-xs text-slate-700 dark:text-slate-300">
          <span className="font-bold text-slate-900 dark:text-white">Acción prevista en el plan: </span>
          {accion}
        </p>
      </div>
    </section>
  );
}

export default function TabReportesCapacitador({ setActiveTab }) {
  const [authenticated, setAuthenticated] = useState(() => isTrainerAuthenticated());
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');

  // Siempre arranca sin la muestra piloto: se suma solo al activar el interruptor
  const [includeDemo, setIncludeDemo] = useState(false);
  const [extraSessions, setExtraSessions] = useState([]);
  const [refreshTick, setRefreshTick] = useState(0);
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    let mounted = true;
    fetchServerSessions().then((serverList) => {
      if (mounted && Array.isArray(serverList) && serverList.length > 0) {
        setExtraSessions(serverList);
      }
    });
    return () => {
      mounted = false;
    };
  }, [refreshTick]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? '' : prev));
    }, 3500);
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (passwordInput.trim() === TRAINER_ACCESS_CODE) {
      setTrainerAuthenticated(true);
      setAuthenticated(true);
      setAuthError('');
      setPasswordInput('');
    } else {
      setAuthError('El código no es correcto. Revisalo e intentá de nuevo.');
    }
  };

  const handleLogout = () => {
    setTrainerAuthenticated(false);
    setAuthenticated(false);
    setPasswordInput('');
  };

  const handleToggleDemo = () => {
    const next = !includeDemo;
    setIncludeDemo(next);
    showToast(next ? 'Se incluye la muestra piloto.' : 'Solo se muestran los intentos registrados en vivo.');
  };

  const handleSimulatePatient = () => {
    simulateLivePatientAttempt();
    setRefreshTick((t) => t + 1);
    showToast('Se registró una evaluación de prueba.');
  };

  const handleClearLive = () => {
    clearLiveSessions();
    setExtraSessions([]);
    setRefreshTick((t) => t + 1);
    showToast('Se borraron los intentos en vivo de este navegador.');
  };

  const summary = useMemo(
    () => computeAnalyticsSummary({ includeDemo, extraSessions }),
    [includeDemo, extraSessions, refreshTick]
  );

  const hayDatos = summary.totalSessions > 0;

  const respondidosPorObjetivo = (code) =>
    summary.caseStats.filter((c) => c.objective === code).reduce((acc, c) => acc + c.answeredCount, 0);

  const indicadores = useMemo(() => {
    const caso5 = summary.caseStats.find((c) => c.caseId === 5);
    return [
      {
        id: 'aprobacion',
        nombre: 'Tasa de aprobación integradora',
        detalle: 'Pacientes que alcanzan el umbral de autonomía segura (6 de 9 situaciones o más).',
        valor: summary.completedSimulatorCount > 0 ? summary.passRate : null,
        meta: 85
      },
      {
        id: 'dolor',
        nombre: 'Protocolo ante dolor agudo',
        detalle: 'Pacientes que frenan el ejercicio y avisan por WhatsApp al kinesiólogo.',
        valor: caso5?.answeredCount > 0 ? summary.criticalSafetyAccuracy : null,
        meta: 95,
        excluyente: true
      },
      {
        id: 'sin-conexion',
        nombre: 'Adopción de soportes sin conexión',
        detalle: 'Pacientes que imprimen o guardan la tarjeta de bolsillo.',
        valor: hayDatos ? summary.pocketCardRate : null,
        meta: 70
      }
    ];
  }, [summary, hayDatos]);

  const objetivos = summary.objectiveStats.map((obj) => ({
    ...obj,
    valor: respondidosPorObjetivo(obj.code) > 0 ? obj.accuracy : null
  }));

  const brechasEnAlerta = hayDatos
    ? summary.checklistStats.filter((item) => item.gap >= UMBRAL_BRECHA).length
    : 0;

  const promedio = summary.completedSimulatorCount > 0 || summary.avgScore9 > 0 ? `${summary.avgScore9} / 9` : '—';

  const handleExportCSV = () => {
    const estado = (valor, meta) => (valor == null ? 'Sin datos' : valor >= meta ? 'Cumple' : 'No cumple');
    const rows = [['Reporte', 'Indicador', 'Valor (%)', 'Meta / umbral', 'Estado']];
    indicadores.forEach((ind) => {
      rows.push(['Indicadores críticos', ind.nombre, ind.valor ?? '', `>= ${ind.meta} %`, estado(ind.valor, ind.meta)]);
    });
    objetivos.forEach((obj) => {
      rows.push(['Logro por objetivo', `${obj.code}: ${OBJETIVOS[obj.code]}`, obj.valor ?? '', `>= ${obj.target} %`, estado(obj.valor, obj.target)]);
    });
    summary.checklistStats.forEach((item) => {
      rows.push([
        'Brecha de falsa autonomía',
        hayDatos
          ? `${EJES[item.id]} (declara ${item.selfReportedPct} % / resuelve ${item.actualAccuracyPct} %)`
          : EJES[item.id],
        hayDatos ? item.gap : '',
        `alerta si >= ${UMBRAL_BRECHA} puntos`,
        !hayDatos ? 'Sin datos' : item.gap >= UMBRAL_BRECHA ? 'Alerta' : 'Calibrado'
      ]);
    });

    const csvContent = '﻿' + rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(';')).join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ugoke-informe-seguimiento-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Se descargó el archivo CSV.');
  };

  // ============================================================================
  // Acceso restringido
  // ============================================================================
  if (!authenticated) {
    return (
      <div className="max-w-md mx-auto my-8 md:my-14 space-y-4">
        <button
          type="button"
          onClick={() => setActiveTab('inicio')}
          className="inline-flex items-center gap-1.5 min-h-10 text-xs font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white transition"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Volver al inicio
        </button>

        <div className="bg-white dark:bg-slate-900 rounded-[1.5rem] p-6 md:p-8 border border-slate-200 dark:border-slate-800 space-y-6">
          <div className="space-y-2">
            <span className="w-11 h-11 rounded-full bg-ugoke-50 dark:bg-slate-800 text-ugoke-600 dark:text-ugoke-200 flex items-center justify-center">
              <Lock className="w-5 h-5" aria-hidden="true" />
            </span>
            <h1 className="font-display font-semibold text-2xl text-slate-900 dark:text-white pt-2">
              Informe de seguimiento
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Acceso exclusivo para el equipo capacitador. Reúne, de forma anónima, los resultados de las evaluaciones de los pacientes.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="trainer-password" className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-2">
                Código de acceso
              </label>
              <div className="relative">
                <input
                  id="trainer-password"
                  type={showPassword ? 'text' : 'password'}
                  value={passwordInput}
                  onChange={(e) => {
                    setPasswordInput(e.target.value);
                    if (authError) setAuthError('');
                  }}
                  autoComplete="off"
                  autoFocus
                  aria-invalid={Boolean(authError)}
                  aria-describedby={authError ? 'trainer-error' : undefined}
                  className="w-full h-12 px-4 pr-12 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-sm tracking-widest focus:outline-none focus:ring-2 focus:ring-ugoke-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Ocultar código' : 'Mostrar código'}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-800 dark:hover:text-slate-100"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" aria-hidden="true" /> : <Eye className="w-4 h-4" aria-hidden="true" />}
                </button>
              </div>
              {authError && (
                <p id="trainer-error" role="alert" className="text-xs font-semibold text-rose-700 dark:text-rose-300 mt-2 flex items-center gap-1.5">
                  <XCircle className="w-4 h-4" aria-hidden="true" />
                  <span>{authError}</span>
                </p>
              )}
            </div>

            <button type="submit" className="btn btn-primario w-full">
              <Unlock className="w-4 h-4" aria-hidden="true" />
              <span>Ver el informe</span>
            </button>
          </form>

          <p className="text-2xs text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-4">
            Este panel no figura en el menú de los pacientes, para no generarles presión evaluativa. Se entra por{' '}
            <code className="font-semibold">#/reportes</code> o con tres clics en el sello del pie de página.
          </p>
        </div>
      </div>
    );
  }

  // ============================================================================
  // Informe
  // ============================================================================
  return (
    <div className="space-y-6 md:space-y-8 pb-12">
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl bg-slate-900 dark:bg-ugoke-200 text-white dark:text-ugoke-950 text-xs font-bold shadow-lg animate-fadeIn"
        >
          {toastMessage}
        </div>
      )}

      {/* Encabezado */}
      <div className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div className="space-y-2 max-w-3xl min-w-0">
            <p className="text-xs font-bold uppercase tracking-[0.08em] text-ugoke-600 dark:text-ugoke-200">
              Equipo capacitador · Seguimiento del plan
            </p>
            <h1 className="font-display font-semibold text-3xl md:text-4xl text-slate-900 dark:text-white">
              Informe de seguimiento
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Los tres reportes que el plan de capacitación define como decisivos: si los pacientes quedan en condiciones
              de usar Ugoke solos y seguros, si cada objetivo llega a su meta y si lo que creen saber coincide con lo que resuelven.
            </p>
          </div>

          <div className="no-print flex flex-wrap gap-2">
            <button type="button" onClick={handleExportCSV} className={botonSecundario}>
              <Download className="w-4 h-4" aria-hidden="true" />
              Exportar CSV
            </button>
            <button type="button" onClick={() => window.print()} className={botonSecundario}>
              <Printer className="w-4 h-4" aria-hidden="true" />
              Imprimir
            </button>
            <button type="button" onClick={handleLogout} className={botonSecundario}>
              <Lock className="w-4 h-4" aria-hidden="true" />
              Cerrar
            </button>
          </div>
        </div>

        {/* Datos del informe */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 md:px-6 rounded-[1.25rem] fondo-pastel">
          <dl className="flex flex-wrap gap-x-8 gap-y-2 text-sm">
            <div>
              <dt className="text-2xs font-semibold text-slate-600 dark:text-slate-400">Pacientes</dt>
              <dd className="font-display font-semibold text-xl text-slate-900 dark:text-white tabular-nums">{summary.totalSessions}</dd>
            </div>
            <div>
              <dt className="text-2xs font-semibold text-slate-600 dark:text-slate-400">Evaluaciones completas</dt>
              <dd className="font-display font-semibold text-xl text-slate-900 dark:text-white tabular-nums">{summary.completedSimulatorCount}</dd>
            </div>
            <div>
              <dt className="text-2xs font-semibold text-slate-600 dark:text-slate-400">Promedio</dt>
              <dd className="font-display font-semibold text-xl text-slate-900 dark:text-white tabular-nums">{promedio}</dd>
            </div>
          </dl>

          <div className="no-print flex flex-wrap items-center gap-2">
            <button
              type="button"
              role="switch"
              aria-checked={includeDemo}
              onClick={handleToggleDemo}
              className="inline-flex items-center gap-2.5 h-10 pl-1.5 pr-4 rounded-full text-xs font-bold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100"
            >
              <span className={`relative w-9 h-5 rounded-full transition ${includeDemo ? 'bg-ugoke-600 dark:bg-ugoke-300' : 'bg-slate-300 dark:bg-slate-700'}`}>
                <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white dark:bg-slate-950 transition-all ${includeDemo ? 'left-[1.125rem]' : 'left-0.5'}`} />
              </span>
              Incluir muestra piloto
            </button>
            <button type="button" onClick={handleSimulatePatient} className={botonSecundario}>
              <UserPlus className="w-4 h-4" aria-hidden="true" />
              Simular un paciente
            </button>
            {summary.liveCount > 0 && (
              <button type="button" onClick={handleClearLive} className={botonSecundario}>
                <Trash2 className="w-4 h-4" aria-hidden="true" />
                Borrar en vivo ({summary.liveCount})
              </button>
            )}
          </div>
        </div>

        {!hayDatos && (
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Todavía no hay evaluaciones registradas. Activá <strong>Incluir muestra piloto</strong> para ver los resultados de la prueba con 35 pacientes.
          </p>
        )}
      </div>

      {/* Reporte 1: anillos */}
      <Reporte
        numero={1}
        titulo="Indicadores críticos de la capacitación"
        descripcion="Eficacia del aprendizaje, seguridad clínica y continuidad en casa. El protocolo ante dolor agudo es excluyente: por debajo de la meta, el plan no se da por cumplido."
        accion="si una conducta supera el 25 % de error, el kinesiólogo dedica 3 minutos de la consulta a practicarla junto al paciente. Quien falla el protocolo de dolor lo revisa de forma obligatoria."
      >
        <ul className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {indicadores.map((ind) => (
            <li key={ind.id} className="flex flex-col items-center text-center gap-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">{ind.nombre}</h3>
              <Anillo valor={ind.valor} meta={ind.meta} etiqueta={ind.nombre} />
              <Estado valor={ind.valor} meta={ind.meta} excluyente={ind.excluyente} />
              <p className="text-xs text-slate-600 dark:text-slate-400 max-w-[16rem]">{ind.detalle}</p>
            </li>
          ))}
        </ul>
      </Reporte>

      {/* Reporte 2: barras con meta */}
      <Reporte
        numero={2}
        titulo="Logro por objetivo específico"
        descripcion="Porcentaje de respuestas correctas en las situaciones de la evaluación integradora, agrupadas por el objetivo que ponen a prueba."
        accion="cuando un objetivo queda debajo de su meta, se refuerza en el consultorio la conducta con más errores de ese objetivo."
      >
        <ul className="divide-y divide-slate-100 dark:divide-slate-800">
          {objetivos.map((obj) => (
            <li key={obj.code} className="grid grid-cols-1 md:grid-cols-[minmax(0,16rem)_minmax(0,1fr)_9.5rem] gap-x-8 gap-y-3 items-center py-5 first:pt-0 last:pb-0">
              <div>
                <p className="text-2xs font-bold text-ugoke-600 dark:text-ugoke-200">{obj.code}</p>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">{OBJETIVOS[obj.code]}</h3>
              </div>
              <Medidor valor={obj.valor} meta={obj.target} etiqueta={`${obj.code}: ${OBJETIVOS[obj.code]}`} />
              <div className="flex flex-wrap md:flex-col items-center md:items-end gap-x-3 gap-y-1.5">
                <span className="font-display font-semibold text-2xl text-slate-900 dark:text-white tabular-nums">{pct(obj.valor)}</span>
                <Estado valor={obj.valor} meta={obj.target} />
              </div>
            </li>
          ))}
        </ul>
      </Reporte>

      {/* Reporte 3: pesas */}
      <Reporte
        numero={3}
        titulo="Brecha de falsa autonomía"
        descripcion={`Compara lo que cada paciente marca en "Lo que ya sé hacer" con lo que realmente resuelve en las situaciones equivalentes. Cuanto más larga la línea entre los dos puntos, mayor la brecha; desde ${UMBRAL_BRECHA} puntos es una alerta.`}
        accion="ante una brecha de 15 puntos o más, se revisan las explicaciones, los ejemplos y los guiones de las audio-guías del módulo involucrado."
      >
        <Pesas
          filas={summary.checklistStats}
          hayDatos={hayDatos}
          resumen={
            !hayDatos
              ? 'Sin datos'
              : brechasEnAlerta === 0
              ? 'Sin alertas'
              : `${brechasEnAlerta} ${brechasEnAlerta === 1 ? 'eje en alerta' : 'ejes en alerta'}`
          }
        />
      </Reporte>

      <p className="text-2xs text-slate-500 dark:text-slate-400">
        Fuente: evaluaciones anónimas del portal (preguntas por módulo, evaluación integradora y lista de cotejo). Metas según la sección 9 del plan de capacitación.
      </p>
    </div>
  );
}
