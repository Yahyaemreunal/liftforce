import React, { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import {
  Dumbbell,
  ListChecks,
  Scale,
  Settings,
  TrendingUp,
  WifiOff,
} from 'lucide-react';
import { RestTimerBar } from './components/RestTimerBar';
import { SettingsModal } from './components/SettingsModal';
import { WorkoutSummaryModal } from './components/WorkoutSummaryModal';
import { createSeedState, formatDateISO } from './data/seedData';
import {
  ActiveWorkoutDraft,
  AppSettings,
  AppState,
  BodyMeasurementEntry,
  ExerciseLibraryItem,
  NavTab,
  ProgramDay,
  WeightEntry,
  WorkoutExerciseLog,
  WorkoutSession,
} from './types';
import {
  calcSessionVolume,
  countSessionPRs,
  getPreviousExercisePerformance,
  getTodayWeekdayKey,
} from './utils/calculations';
import {
  createWakeLockController,
  playTimerDoneSound,
  triggerVibration,
  unlockAudioContext,
} from './utils/device';
import { createEmptyState, loadAppState, saveAppState } from './utils/storage';
import { ProgramsView } from './views/ProgramsView';
import { WorkoutView } from './views/WorkoutView';

const ProgressView = lazy(() =>
  import('./views/ProgressView').then((m) => ({ default: m.ProgressView }))
);
const WeightView = lazy(() =>
  import('./views/WeightView').then((m) => ({ default: m.WeightView }))
);

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export function App() {
  const [state, setState] = useState<AppState>(() => loadAppState());
  const [activeTab, setActiveTab] = useState<NavTab>('workout');
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Live Workout Stopwatch
  const [nowMs, setNowMs] = useState(() => Date.now());

  // Rest Timer state (wall-clock anchored)
  const [restTotalSec, setRestTotalSec] = useState(0);
  const [restEndMs, setRestEndMs] = useState<number | null>(null);
  const [restJustFinished, setRestJustFinished] = useState(false);

  // Summary / Finish Modal
  const [summaryModal, setSummaryModal] = useState<{
    mode: 'confirm' | 'saved' | null;
    savedSession: WorkoutSession | null;
  }>({ mode: null, savedSession: null });

  // Online & PWA Install
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  // Wake Lock
  const wakeLockRef = useRef(createWakeLockController());
  const [wakeLockActive, setWakeLockActive] = useState(false);

  // iOS Standalone black-translucent fix: 100vh/inset-0 stops env(safe-area-inset-top) short of physical bottom
  const safeTopProbeRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const measureStandaloneShell = () => {
      const nav = window.navigator as Navigator & { standalone?: boolean };
      if (!nav.standalone) {
        document.documentElement.style.setProperty('--app-height', '100%');
        return;
      }
      const safeTop = safeTopProbeRef.current?.getBoundingClientRect().height ?? 0;
      const isLandscape = window.matchMedia('(orientation: landscape)').matches;
      const physicalHeight = isLandscape
        ? Math.min(window.screen.width, window.screen.height)
        : Math.max(window.screen.width, window.screen.height);

      if (safeTop > 0 && window.innerHeight < physicalHeight) {
        const fullHeight = Math.min(physicalHeight, Math.round(window.innerHeight + safeTop));
        document.documentElement.style.setProperty('--app-height', `${fullHeight}px`);
      } else {
        document.documentElement.style.setProperty('--app-height', '100%');
      }
    };

    measureStandaloneShell();
    const raf = window.requestAnimationFrame(measureStandaloneShell);
    const timer = window.setTimeout(measureStandaloneShell, 120);
    window.addEventListener('resize', measureStandaloneShell);
    window.addEventListener('orientationchange', measureStandaloneShell);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      window.removeEventListener('resize', measureStandaloneShell);
      window.removeEventListener('orientationchange', measureStandaloneShell);
    };
  }, []);

  // Persist to LocalStorage whenever state changes
  useEffect(() => {
    saveAppState(state);
  }, [state]);

  // Apply accent color on root HTML
  useEffect(() => {
    document.documentElement.setAttribute('data-accent', state.settings.accentColor);
  }, [state.settings.accentColor]);

  // Online/Offline listeners + PWA beforeinstallprompt
  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
    };
  }, []);

  // Wake Lock lifecycle during active workout
  useEffect(() => {
    let cancelled = false;
    const syncWakeLock = async () => {
      if (state.activeDraft && state.settings.wakeLockEnabled) {
        const ok = await wakeLockRef.current.acquire();
        if (!cancelled) setWakeLockActive(ok);
      } else {
        await wakeLockRef.current.release();
        if (!cancelled) setWakeLockActive(false);
      }
    };
    void syncWakeLock();

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        void syncWakeLock();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [Boolean(state.activeDraft), state.settings.wakeLockEnabled]);

  // Global 500ms ticker for Stopwatch & Rest Timer
  useEffect(() => {
    const needsTick =
      Boolean(state.activeDraft?.runningSinceMs) || restEndMs !== null;
    if (!needsTick) return;

    const id = window.setInterval(() => {
      const current = Date.now();
      setNowMs(current);
      if (restEndMs !== null && current >= restEndMs) {
        setRestEndMs(null);
        setRestJustFinished(true);
        if (state.settings.soundEnabled) playTimerDoneSound();
        if (state.settings.vibrationEnabled) triggerVibration();
      }
    }, 350);

    return () => window.clearInterval(id);
  }, [
    state.activeDraft?.runningSinceMs,
    restEndMs,
    state.settings.soundEnabled,
    state.settings.vibrationEnabled,
  ]);

  const elapsedSeconds = useMemo(() => {
    if (!state.activeDraft) return 0;
    const extra = state.activeDraft.runningSinceMs
      ? Math.max(0, Math.floor((nowMs - state.activeDraft.runningSinceMs) / 1000))
      : 0;
    return state.activeDraft.elapsedBaseSeconds + extra;
  }, [state.activeDraft, nowMs]);

  const restRemainingSeconds = useMemo(() => {
    if (restEndMs === null) return 0;
    return Math.max(0, Math.ceil((restEndMs - nowMs) / 1000));
  }, [restEndMs, nowMs]);

  const startRestTimer = (seconds: number) => {
    unlockAudioContext();
    const safe = Math.max(5, seconds);
    const now = Date.now();
    setNowMs(now);
    setRestTotalSec(safe);
    setRestEndMs(now + safe * 1000);
    setRestJustFinished(false);
  };

  const adjustRestTimer = (deltaSeconds: number) => {
    if (restEndMs === null) return;
    const now = Date.now();
    const nextEnd = Math.max(now + 1000, restEndMs + deltaSeconds * 1000);
    const newRemaining = Math.ceil((nextEnd - now) / 1000);
    setRestEndMs(nextEnd);
    setRestTotalSec((prev) => Math.max(prev, newRemaining));
  };

  const dismissRestTimer = () => {
    setRestEndMs(null);
    setRestJustFinished(false);
  };

  // Start workout from a ProgramDay (pre-filling weights from previous session)
  const handleStartProgramDay = (day: ProgramDay) => {
    unlockAudioContext();
    const now = Date.now();
    const exercises: WorkoutExerciseLog[] = day.exercises.map((pe, idx) => {
      const prev = getPreviousExercisePerformance(pe.name, state.workouts);
      const fallbackWeight = prev?.sets[0]?.weightKg ?? 20;
      const repHintMatch = pe.targetReps.match(/\d+/);
      const fallbackReps = prev?.sets[0]?.reps ?? (repHintMatch ? Number(repHintMatch[0]) : 10);

      const sets = Array.from({ length: Math.max(1, pe.targetSets) }, (_, sIdx) => ({
        id: `set-${now.toString(36)}-${idx}-${sIdx}-${Math.random().toString(36).slice(2, 5)}`,
        setType: 'working' as const,
        weightKg: prev?.sets[sIdx]?.weightKg ?? fallbackWeight,
        reps: prev?.sets[sIdx]?.reps ?? fallbackReps,
        completed: false,
      }));

      return {
        id: `we-${now.toString(36)}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
        exerciseName: pe.name,
        muscleGroup: pe.muscleGroup,
        targetSets: pe.targetSets,
        targetReps: pe.targetReps,
        note: pe.note?.trim() || prev?.note || '',
        sets,
      };
    });

    const draft: ActiveWorkoutDraft = {
      id: `draft-${now.toString(36)}`,
      programDayId: day.id,
      dayName: day.name,
      weekday: day.weekday,
      date: formatDateISO(new Date()),
      startedAt: new Date(now).toISOString(),
      elapsedBaseSeconds: 0,
      runningSinceMs: now,
      exercises,
      cardio: {
        enabled: day.cardio.enabled,
        activity: day.cardio.activity,
        durationMin: day.cardio.durationMin,
        speedKmh: day.cardio.speedKmh,
        inclinePct: day.cardio.inclinePct,
        completed: false,
      },
    };

    setNowMs(now);
    setState((prev) => ({ ...prev, activeDraft: draft }));
    setActiveTab('workout');
  };

  const handleStartEmptyWorkout = () => {
    unlockAudioContext();
    const now = Date.now();
    const draft: ActiveWorkoutDraft = {
      id: `draft-${now.toString(36)}`,
      programDayId: null,
      dayName: 'Serbest Antrenman',
      weekday: getTodayWeekdayKey(),
      date: formatDateISO(new Date()),
      startedAt: new Date(now).toISOString(),
      elapsedBaseSeconds: 0,
      runningSinceMs: now,
      exercises: [],
      cardio: {
        enabled: false,
        activity: 'Eğimli Yürüyüş',
        durationMin: 25,
        speedKmh: 4.0,
        inclinePct: 12,
        completed: false,
      },
    };
    setNowMs(now);
    setState((prev) => ({ ...prev, activeDraft: draft }));
    setActiveTab('workout');
  };

  const handleTogglePauseDraft = () => {
    setState((prev) => {
      if (!prev.activeDraft) return prev;
      const now = Date.now();
      if (prev.activeDraft.runningSinceMs !== null) {
        const extra = Math.max(0, Math.floor((now - prev.activeDraft.runningSinceMs) / 1000));
        return {
          ...prev,
          activeDraft: {
            ...prev.activeDraft,
            elapsedBaseSeconds: prev.activeDraft.elapsedBaseSeconds + extra,
            runningSinceMs: null,
          },
        };
      }
      return {
        ...prev,
        activeDraft: {
          ...prev.activeDraft,
          runningSinceMs: now,
        },
      };
    });
  };

  const handleCancelDraft = () => {
    dismissRestTimer();
    setState((prev) => ({ ...prev, activeDraft: null }));
  };

  const draftSummaryForConfirm = useMemo(() => {
    if (!state.activeDraft) return null;
    const d = state.activeDraft;
    const completedWorkingSets = d.exercises.reduce(
      (sum, ex) => sum + ex.sets.filter((s) => s.completed && s.setType === 'working').length,
      0
    );
    const totalWorkingSets = d.exercises.reduce(
      (sum, ex) => sum + ex.sets.filter((s) => s.setType === 'working').length,
      0
    );
    const totalVolumeKg = calcSessionVolume(d.exercises);
    const prCount = countSessionPRs(d.exercises, state.workouts);
    return {
      dayName: d.dayName,
      durationSeconds: elapsedSeconds,
      completedWorkingSets,
      totalWorkingSets,
      totalVolumeKg,
      prCount,
      prExercises: [],
      cardioCompleted: d.cardio.enabled && d.cardio.completed,
      cardioDurationMin: d.cardio.durationMin,
    };
  }, [state.activeDraft, state.workouts, elapsedSeconds]);

  const handleConfirmFinishWorkout = () => {
    if (!state.activeDraft) return;
    const draft = state.activeDraft;
    const finalDuration = Math.max(60, elapsedSeconds);
    const prCount = countSessionPRs(draft.exercises, state.workouts);
    const totalVolumeKg = calcSessionVolume(draft.exercises);

    const newSession: WorkoutSession = {
      id: `workout-${Date.now().toString(36)}`,
      programDayId: draft.programDayId,
      dayName: draft.dayName,
      date: draft.date,
      startedAt: draft.startedAt,
      completedAt: new Date().toISOString(),
      durationSeconds: finalDuration,
      exercises: draft.exercises,
      cardio: draft.cardio.enabled ? draft.cardio : null,
      totalVolumeKg,
      prCount,
    };

    dismissRestTimer();
    setState((prev) => ({
      ...prev,
      activeDraft: null,
      workouts: [...prev.workouts, newSession],
    }));
    setSummaryModal({ mode: 'saved', savedSession: newSession });
  };

  // Program actions
  const handleSaveProgramDay = (day: ProgramDay) => {
    setState((prev) => {
      const exists = prev.programs.some((p) => p.id === day.id);
      return {
        ...prev,
        programs: exists
          ? prev.programs.map((p) => (p.id === day.id ? day : p))
          : [...prev.programs, day],
      };
    });
  };

  const handleDeleteProgramDay = (dayId: string) => {
    setState((prev) => ({
      ...prev,
      programs: prev.programs.filter((p) => p.id !== dayId),
    }));
  };

  const handleApplyTemplate = (days: ProgramDay[], mode: 'append' | 'replace') => {
    setState((prev) => ({
      ...prev,
      programs: mode === 'replace' ? days : [...prev.programs, ...days],
    }));
  };

  // Weight & Measurement actions
  const handleSaveWeight = (entry: WeightEntry) => {
    setState((prev) => {
      const exists = prev.weights.some((w) => w.id === entry.id);
      const nextWeights = exists
        ? prev.weights.map((w) => (w.id === entry.id ? entry : w))
        : [...prev.weights, entry];
      return { ...prev, weights: nextWeights };
    });
  };

  const handleDeleteWeight = (id: string) => {
    setState((prev) => ({
      ...prev,
      weights: prev.weights.filter((w) => w.id !== id),
    }));
  };

  const handleSaveMeasurement = (entry: BodyMeasurementEntry) => {
    setState((prev) => ({
      ...prev,
      measurements: [...prev.measurements, entry],
    }));
  };

  const handleDeleteMeasurement = (id: string) => {
    setState((prev) => ({
      ...prev,
      measurements: prev.measurements.filter((m) => m.id !== id),
    }));
  };

  const updateSettings = (patch: Partial<AppSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  };

  const handleCreateCustomExercise = (item: ExerciseLibraryItem) => {
    setState((prev) => ({
      ...prev,
      customExercises: [...prev.customExercises, item],
    }));
  };

  const handlePromptInstallPWA = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const res = await installPrompt.userChoice;
    if (res.outcome === 'accepted') {
      setInstallPrompt(null);
    }
  };

  const navItems: { key: NavTab; label: string; icon: React.ReactNode }[] = [
    { key: 'workout', label: 'Antrenman', icon: <Dumbbell className="w-5 h-5" /> },
    { key: 'programs', label: 'Programlar', icon: <ListChecks className="w-5 h-5" /> },
    { key: 'progress', label: 'İlerleme', icon: <TrendingUp className="w-5 h-5" /> },
    { key: 'weight', label: 'Kilo', icon: <Scale className="w-5 h-5" /> },
  ];

  return (
    <div
      data-accent={state.settings.accentColor}
      className="fixed top-0 inset-x-0 h-[var(--app-height)] bg-zinc-950 text-zinc-50 flex flex-col overflow-hidden"
    >
      <div
        ref={safeTopProbeRef}
        aria-hidden="true"
        className="pt-safe fixed top-0 left-0 w-0 pointer-events-none opacity-0"
      />
      {/* Top App Header */}
      <header className="shrink-0 z-40 bg-zinc-950/95 backdrop-blur-md border-b border-zinc-900 pt-safe">
        <div className="max-w-xl mx-auto px-3.5 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={`${import.meta.env.BASE_URL}logo-mark.png`}
              alt="LiftForce"
              className="w-11 h-11 rounded-xl object-contain bg-[#0a0b0d] border border-amber-500/25 shadow-[0_0_12px_rgba(249,115,22,0.18)] shrink-0"
            />
            <div className="min-w-0" lang="en">
              <h1 className="text-base font-extrabold tracking-wide text-zinc-50 leading-none truncate">
                LIFTFORCE
              </h1>
              <p className="text-[10px] text-zinc-400 tracking-wider mt-1 truncate">
                GYM &amp; WEIGHT TRACKER
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!isOnline && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-[11px] font-semibold text-amber-300">
                <WifiOff className="w-3 h-3" />
                Çevrimdışı
              </span>
            )}

            {state.activeDraft && activeTab !== 'workout' && (
              <button
                type="button"
                onClick={() => setActiveTab('workout')}
                className="px-2.5 py-2 rounded-xl accent-soft-bg border text-[11px] font-semibold accent-text flex items-center gap-1.5"
              >
                <span className="w-1.5 h-1.5 rounded-full accent-bg animate-pulse" />
                Dön
              </button>
            )}

            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="min-h-[44px] px-3 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-200 hover:text-white active:scale-95 flex items-center gap-1.5 transition-transform"
              aria-label="Ayarlar ve Yedekleme"
              title="Ayarlar & Yedekleme"
            >
              <Settings className="w-4 h-4 accent-text" />
              <span className="text-xs font-semibold">Ayarlar</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main
        className="flex-1 min-h-0 overflow-y-auto overscroll-y-contain max-w-xl w-full mx-auto px-3 pb-8"
        style={{ WebkitOverflowScrolling: 'touch' }}
      >
        {activeTab === 'workout' && (
          <WorkoutView
            programs={state.programs}
            workouts={state.workouts}
            activeDraft={state.activeDraft}
            elapsedSeconds={elapsedSeconds}
            settings={state.settings}
            wakeLockActive={wakeLockActive}
            customExercises={state.customExercises}
            onStartProgramDay={handleStartProgramDay}
            onStartEmptyWorkout={handleStartEmptyWorkout}
            onUpdateDraft={(updater) =>
              setState((prev) =>
                prev.activeDraft ? { ...prev, activeDraft: updater(prev.activeDraft) } : prev
              )
            }
            onTogglePauseDraft={handleTogglePauseDraft}
            onCancelDraft={handleCancelDraft}
            onOpenFinishConfirm={() => setSummaryModal({ mode: 'confirm', savedSession: null })}
            onSetCompleted={(sec) => startRestTimer(sec ?? state.settings.defaultRestSeconds)}
            onChangeWeightStep={(step) => updateSettings({ weightStep: step })}
            onChangeDefaultBar={(barKg) => updateSettings({ barbellWeightKg: barKg })}
            onCreateCustomExercise={handleCreateCustomExercise}
          />
        )}

        {activeTab === 'programs' && (
          <ProgramsView
            programs={state.programs}
            customExercises={state.customExercises}
            onSaveProgramDay={handleSaveProgramDay}
            onDeleteProgramDay={handleDeleteProgramDay}
            onReorderProgramDays={(nextPrograms) =>
              setState((prev) => ({ ...prev, programs: nextPrograms }))
            }
            onStartProgramDay={handleStartProgramDay}
            onApplyTemplate={handleApplyTemplate}
            onCreateCustomExercise={handleCreateCustomExercise}
          />
        )}

        {activeTab === 'progress' && (
          <Suspense
            fallback={
              <div className="py-12 text-center text-xs text-zinc-500">Grafikler yükleniyor...</div>
            }
          >
            <ProgressView
              workouts={state.workouts}
              programs={state.programs}
              accentColor={state.settings.accentColor}
              onDeleteWorkout={(id) =>
                setState((prev) => ({
                  ...prev,
                  workouts: prev.workouts.filter((w) => w.id !== id),
                }))
              }
            />
          </Suspense>
        )}

        {activeTab === 'weight' && (
          <Suspense
            fallback={
              <div className="py-12 text-center text-xs text-zinc-500">Kilo modülü yükleniyor...</div>
            }
          >
            <WeightView
              weights={state.weights}
              measurements={state.measurements}
              targetWeightKg={state.settings.targetWeightKg}
              startingWeightKg={state.settings.startingWeightKg}
              accentColor={state.settings.accentColor}
              onSaveWeight={handleSaveWeight}
              onDeleteWeight={handleDeleteWeight}
              onUpdateWeightTargets={(targetWeightKg, startingWeightKg) =>
                updateSettings({ targetWeightKg, startingWeightKg })
              }
              onSaveMeasurement={handleSaveMeasurement}
              onDeleteMeasurement={handleDeleteMeasurement}
            />
          </Suspense>
        )}
      </main>

      {/* Rest Timer Floating Bar */}
      <RestTimerBar
        remainingSeconds={restRemainingSeconds}
        totalSeconds={restTotalSec}
        isActive={restEndMs !== null}
        justFinished={restJustFinished}
        onSelectPreset={startRestTimer}
        onAdjust={adjustRestTimer}
        onDismiss={dismissRestTimer}
      />

      {/* Bottom Navigation Bar */}
      <nav
        className="shrink-0 z-40 bg-zinc-950/95 backdrop-blur-md border-t border-zinc-900 pb-safe"
        aria-label="Ana Menü"
      >
        <div className="max-w-xl mx-auto grid grid-cols-4 h-14 px-2">
          {navItems.map((item) => {
            const active = activeTab === item.key;
            const showActiveDot = item.key === 'workout' && Boolean(state.activeDraft);
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setActiveTab(item.key)}
                className={`relative flex flex-col items-center justify-center gap-1 rounded-2xl transition-colors ${
                  active ? 'accent-text' : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                <div className="relative">
                  {item.icon}
                  {showActiveDot && (
                    <span className="absolute -top-0.5 -right-1 w-2 h-2 rounded-full accent-bg ring-2 ring-zinc-950" />
                  )}
                </div>
                <span className="text-[11px] font-semibold">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Modals */}
      <WorkoutSummaryModal
        mode={summaryModal.mode}
        draftSummary={draftSummaryForConfirm}
        savedSession={summaryModal.savedSession}
        onClose={() => {
          const wasSaved = summaryModal.mode === 'saved';
          setSummaryModal({ mode: null, savedSession: null });
          if (wasSaved) setActiveTab('progress');
        }}
        onConfirmSave={handleConfirmFinishWorkout}
      />

      <SettingsModal
        open={settingsOpen}
        state={state}
        isOnline={isOnline}
        canInstallPWA={Boolean(installPrompt)}
        onPromptInstallPWA={handlePromptInstallPWA}
        onClose={() => setSettingsOpen(false)}
        onUpdateSettings={updateSettings}
        onImportState={(imported) => setState(imported)}
        onLoadSeedData={() => setState(createSeedState())}
        onResetAllData={() => setState(createEmptyState())}
      />
    </div>
  );
}

export default App;
