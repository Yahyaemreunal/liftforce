import React, { useMemo, useState } from 'react';
import {
  Award,
  Calculator,
  Check,
  ChevronRight,
  Clock,
  Dumbbell,
  Flame,
  Footprints,
  History,
  Minus,
  Pause,
  Play,
  Plus,
  RefreshCw,
  ShieldCheck,
  StickyNote,
  Trash2,
  X,
} from 'lucide-react';
import { ExercisePickerModal } from '../components/ExercisePickerModal';
import { PlateCalculatorModal } from '../components/PlateCalculatorModal';
import {
  ActiveWorkoutDraft,
  AppSettings,
  ExerciseLibraryItem,
  MuscleGroup,
  ProgramDay,
  WorkoutExerciseLog,
  WorkoutSession,
} from '../types';
import {
  calcSessionVolume,
  evaluateExerciseSetPRs,
  formatTrDate,
  getPreviousExercisePerformance,
  getTodayWeekdayKey,
  getWeekdayLabel,
  getWeekdayShort,
} from '../utils/calculations';
import { formatDuration, formatNumberTR } from '../utils/device';

interface WorkoutViewProps {
  programs: ProgramDay[];
  workouts: WorkoutSession[];
  activeDraft: ActiveWorkoutDraft | null;
  elapsedSeconds: number;
  settings: AppSettings;
  wakeLockActive: boolean;
  customExercises: ExerciseLibraryItem[];
  onStartProgramDay: (day: ProgramDay) => void;
  onStartEmptyWorkout: () => void;
  onUpdateDraft: (updater: (draft: ActiveWorkoutDraft) => ActiveWorkoutDraft) => void;
  onTogglePauseDraft: () => void;
  onCancelDraft: () => void;
  onOpenFinishConfirm: () => void;
  onSetCompleted: (exerciseDefaultRestSec?: number) => void;
  onChangeWeightStep: (step: number) => void;
  onChangeDefaultBar: (barKg: number) => void;
  onCreateCustomExercise: (item: ExerciseLibraryItem) => void;
}

const WEIGHT_STEPS = [1, 1.25, 2.5, 5];

export const WorkoutView: React.FC<WorkoutViewProps> = ({
  programs,
  workouts,
  activeDraft,
  elapsedSeconds,
  settings,
  wakeLockActive,
  customExercises,
  onStartProgramDay,
  onStartEmptyWorkout,
  onUpdateDraft,
  onTogglePauseDraft,
  onCancelDraft,
  onOpenFinishConfirm,
  onSetCompleted,
  onChangeWeightStep,
  onChangeDefaultBar,
  onCreateCustomExercise,
}) => {
  const [pickerMode, setPickerMode] = useState<'add' | { swapExerciseId: string } | null>(null);
  const [plateModal, setPlateModal] = useState<{
    open: boolean;
    initialKg: number;
    targetExerciseId?: string;
    targetSetId?: string;
  }>({ open: false, initialKg: 60 });
  const [openNoteIds, setOpenNoteIds] = useState<Record<string, boolean>>({});
  const [confirmCancel, setConfirmCancel] = useState(false);

  const todayWeekday = useMemo(() => getTodayWeekdayKey(), []);
  const todayPrograms = useMemo(
    () => programs.filter((p) => p.weekday === todayWeekday),
    [programs, todayWeekday]
  );
  const otherPrograms = useMemo(
    () => programs.filter((p) => p.weekday !== todayWeekday),
    [programs, todayWeekday]
  );

  const recentWorkouts = useMemo(
    () => [...workouts].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3),
    [workouts]
  );

  const cycleWeightStep = () => {
    const idx = WEIGHT_STEPS.indexOf(settings.weightStep);
    const next = WEIGHT_STEPS[(idx + 1) % WEIGHT_STEPS.length];
    onChangeWeightStep(next);
  };

  // ==================== IDLE / START WORKOUT SCREEN ====================
  if (!activeDraft) {
    return (
      <div className="space-y-5 pt-3.5 pb-6">
        {/* Today Banner */}
        <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
              Bugün • {getWeekdayLabel(todayWeekday)}
            </p>
            <h2 className="text-lg font-bold text-zinc-50 mt-0.5">
              {todayPrograms.length > 0 ? 'Antrenmana Hazır mısın?' : 'Bugün Dinlenme Günü'}
            </h2>
            <p className="text-xs text-zinc-400 mt-1">
              {todayPrograms.length > 0
                ? 'Bugünün programını tek dokunuşla başlatabilir veya başka bir gün seçebilirsin.'
                : 'İstersen aşağıdan herhangi bir program gününü veya serbest antrenman başlatabilirsin.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setPlateModal({ open: true, initialKg: 60 })}
            className="shrink-0 p-3 rounded-2xl bg-zinc-950 border border-zinc-800 text-zinc-300 hover:text-white flex flex-col items-center gap-1"
            title="Plaka Hesaplayıcı"
          >
            <Calculator className="w-5 h-5 accent-text" />
            <span className="text-[10px] font-medium">Plaka</span>
          </button>
        </div>

        {/* Suggested Today Program Cards */}
        {todayPrograms.length > 0 && (
          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider accent-text px-1">
              Bugünün Programı
            </h3>
            {todayPrograms.map((day) => (
              <div
                key={day.id}
                className="rounded-2xl bg-zinc-900 border accent-soft-bg p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full accent-bg mb-1.5">
                      {getWeekdayLabel(day.weekday)}
                    </span>
                    <h4 className="text-lg font-bold text-zinc-50">{day.name}</h4>
                    <p className="text-xs text-zinc-300 mt-1">
                      {day.exercises.length} hareket
                      {day.cardio.enabled ? ` • + ${day.cardio.durationMin} dk ${day.cardio.activity}` : ''}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {day.exercises.slice(0, 4).map((ex) => (
                    <span
                      key={ex.id}
                      className="text-[11px] px-2.5 py-1 rounded-lg bg-zinc-950/90 border border-zinc-800 text-zinc-300"
                    >
                      {ex.name} ({ex.targetSets}×{ex.targetReps})
                    </span>
                  ))}
                  {day.exercises.length > 4 && (
                    <span className="text-[11px] px-2 py-1 text-zinc-400">
                      +{day.exercises.length - 4} hareket
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => onStartProgramDay(day)}
                  className="w-full py-3.5 rounded-xl font-bold text-sm accent-bg flex items-center justify-center gap-2 active:scale-[0.99] transition-transform"
                >
                  <Play className="w-4 h-4 fill-current" />
                  Antrenmanı Başlat
                </button>
              </div>
            ))}
          </div>
        )}

        {/* All Other Program Days */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              {todayPrograms.length > 0 ? 'Diğer Program Günleri' : 'Program Günlerinden Başlat'}
            </h3>
          </div>

          {otherPrograms.length === 0 && todayPrograms.length === 0 ? (
            <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-5 text-center space-y-2">
              <p className="text-sm text-zinc-300 font-medium">Henüz kayıtlı bir program günü yok.</p>
              <p className="text-xs text-zinc-500">
                Programlar sekmesinden gün ekleyebilir veya hemen serbest antrenman başlatabilirsin.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {otherPrograms.map((day) => (
                <button
                  key={day.id}
                  type="button"
                  onClick={() => onStartProgramDay(day)}
                  className="w-full text-left rounded-2xl bg-zinc-900 hover:bg-zinc-800/80 border border-zinc-800 p-3.5 flex items-center justify-between gap-3 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-300">
                        {getWeekdayShort(day.weekday)}
                      </span>
                      <p className="font-semibold text-sm text-zinc-100 truncate">{day.name}</p>
                    </div>
                    <p className="text-xs text-zinc-400 mt-1 truncate">
                      {day.exercises.map((e) => e.name).join(' • ') || 'Hareket eklenmemiş'}
                    </p>
                  </div>
                  <div className="shrink-0 w-9 h-9 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-center accent-text">
                    <Play className="w-4 h-4 fill-current" />
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Free Workout */}
          <button
            type="button"
            onClick={onStartEmptyWorkout}
            className="w-full py-3.5 rounded-2xl bg-zinc-900 hover:bg-zinc-800/70 border border-dashed border-zinc-700 text-sm font-semibold text-zinc-200 flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4 accent-text" />
            Boş / Serbest Antrenman Başlat
          </button>
        </div>

        {/* Recent Workouts Preview */}
        {recentWorkouts.length > 0 && (
          <div className="space-y-2.5">
            <div className="flex items-center gap-1.5 px-1 text-xs font-semibold uppercase tracking-wider text-zinc-400">
              <History className="w-3.5 h-3.5" />
              Son Antrenmanlar
            </div>
            <div className="space-y-2">
              {recentWorkouts.map((w) => (
                <div
                  key={w.id}
                  className="rounded-2xl bg-zinc-900/70 border border-zinc-800/80 px-3.5 py-3 flex items-center justify-between gap-2"
                >
                  <div>
                    <p className="text-sm font-semibold text-zinc-100">{w.dayName}</p>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      {formatTrDate(w.date)} • {w.exercises.length} hareket • {formatDuration(w.durationSeconds)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-zinc-200 tabular-nums">
                      {formatNumberTR(w.totalVolumeKg, 0)} kg
                    </p>
                    <p className="text-[11px] text-zinc-500">Hacim</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <PlateCalculatorModal
          open={plateModal.open}
          initialTargetKg={plateModal.initialKg}
          defaultBarKg={settings.barbellWeightKg}
          onClose={() => setPlateModal((prev) => ({ ...prev, open: false }))}
          onChangeDefaultBar={onChangeDefaultBar}
        />
      </div>
    );
  }

  // ==================== ACTIVE WORKOUT MODE ====================
  const isPaused = activeDraft.runningSinceMs === null;
  const totalWorkingSets = activeDraft.exercises.reduce(
    (sum, ex) => sum + ex.sets.filter((s) => s.setType === 'working').length,
    0
  );
  const completedWorkingSets = activeDraft.exercises.reduce(
    (sum, ex) => sum + ex.sets.filter((s) => s.completed && s.setType === 'working').length,
    0
  );
  const totalSetsAny = activeDraft.exercises.reduce((sum, ex) => sum + ex.sets.length, 0);
  const completedSetsAny = activeDraft.exercises.reduce(
    (sum, ex) => sum + ex.sets.filter((s) => s.completed).length,
    0
  );
  const progressPct = totalSetsAny > 0 ? Math.round((completedSetsAny / totalSetsAny) * 100) : 0;
  const liveVolumeKg = calcSessionVolume(activeDraft.exercises);

  const updateExercise = (exId: string, fn: (ex: WorkoutExerciseLog) => WorkoutExerciseLog) => {
    onUpdateDraft((draft) => ({
      ...draft,
      exercises: draft.exercises.map((ex) => (ex.id === exId ? fn(ex) : ex)),
    }));
  };

  const handleAddExerciseToDraft = ({ name, muscleGroup }: { name: string; muscleGroup: MuscleGroup }) => {
    const prev = getPreviousExercisePerformance(name, workouts);
    const defaultWeight = prev?.sets[0]?.weightKg ?? 20;
    const defaultReps = prev?.sets[0]?.reps ?? 10;

    if (pickerMode && typeof pickerMode === 'object' && pickerMode.swapExerciseId) {
      updateExercise(pickerMode.swapExerciseId, (ex) => ({
        ...ex,
        exerciseName: name,
        muscleGroup,
        note: prev?.note ?? '',
      }));
      return;
    }

    const newExercise: WorkoutExerciseLog = {
      id: `we-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      exerciseName: name,
      muscleGroup,
      targetSets: 3,
      targetReps: '8-12',
      note: prev?.note ?? '',
      sets: [0, 1, 2].map((i) => ({
        id: `set-${Date.now().toString(36)}-${i}-${Math.random().toString(36).slice(2, 5)}`,
        setType: 'working',
        weightKg: prev?.sets[i]?.weightKg ?? defaultWeight,
        reps: prev?.sets[i]?.reps ?? defaultReps,
        completed: false,
      })),
    };

    onUpdateDraft((draft) => ({
      ...draft,
      exercises: [...draft.exercises, newExercise],
    }));
  };

  return (
    <div className="space-y-4 pb-28">
      {/* Sticky Active HUD */}
      <div className="sticky top-[calc(65px+env(safe-area-inset-top))] z-30 -mx-3 px-3 py-2.5 bg-zinc-950/95 backdrop-blur-md border-b border-zinc-800/80 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full accent-bg animate-pulse shrink-0" />
              <input
                type="text"
                value={activeDraft.dayName}
                onChange={(e) =>
                  onUpdateDraft((draft) => ({ ...draft, dayName: e.target.value }))
                }
                aria-label="Antrenman adı"
                className="font-bold text-sm text-zinc-50 bg-transparent border-b border-transparent focus:border-zinc-700 focus:outline-none min-w-0 w-full truncate"
              />
              {wakeLockActive && (
                <span
                  className="inline-flex items-center gap-0.5 text-[10px] px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-400"
                  title="Ekran antrenman boyunca açık tutuluyor"
                >
                  <ShieldCheck className="w-3 h-3 accent-text" />
                  Açık
                </span>
              )}
            </div>
            <div className="flex items-center gap-2.5 text-xs text-zinc-400 mt-0.5 tabular-nums">
              <span className="flex items-center gap-1 font-semibold text-zinc-200">
                <Clock className="w-3.5 h-3.5 accent-text" />
                {formatDuration(elapsedSeconds)}
              </span>
              <span>•</span>
              <span>{completedWorkingSets}/{totalWorkingSets} set</span>
              <span>•</span>
              <span className="flex items-center gap-0.5">
                <Flame className="w-3.5 h-3.5 text-amber-400" />
                {formatNumberTR(liveVolumeKg, 0)} kg
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onTogglePauseDraft}
              className="p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white"
              title={isPaused ? 'Süreyi Devam Ettir' : 'Duraklat'}
            >
              {isPaused ? <Play className="w-4 h-4 accent-text" /> : <Pause className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => setConfirmCancel(true)}
              className="p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-rose-400"
              title="Antrenmanı İptal Et"
            >
              <X className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onOpenFinishConfirm}
              className="px-3.5 py-2 rounded-xl text-xs font-bold accent-bg"
            >
              Bitir
            </button>
          </div>
        </div>

        {/* Progress Bar + Quick Step Pill */}
        <div className="flex items-center gap-2">
          <div className="flex-1 h-1.5 bg-zinc-900 rounded-full overflow-hidden">
            <div
              className="h-full accent-bg transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <button
            type="button"
            onClick={cycleWeightStep}
            className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white tabular-nums shrink-0"
            title="Ağırlık + / - artış miktarını değiştir"
          >
            ±{settings.weightStep} kg
          </button>
          <button
            type="button"
            onClick={() => setPlateModal({ open: true, initialKg: 60 })}
            className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white flex items-center gap-1 shrink-0"
          >
            <Calculator className="w-3 h-3 accent-text" />
            Plaka
          </button>
        </div>
      </div>

      {/* Cancel Confirm Banner */}
      {confirmCancel && (
        <div className="rounded-2xl bg-rose-950/50 border border-rose-500/40 p-3.5 flex items-center justify-between gap-3">
          <p className="text-xs text-rose-200">
            Aktif antrenmanı kaydetmeden iptal etmek istediğine emin misin?
          </p>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setConfirmCancel(false)}
              className="px-3 py-1.5 rounded-lg bg-zinc-900 text-xs text-zinc-200"
            >
              Vazgeç
            </button>
            <button
              type="button"
              onClick={() => {
                setConfirmCancel(false);
                onCancelDraft();
              }}
              className="px-3 py-1.5 rounded-lg bg-rose-600 text-xs font-semibold text-white"
            >
              İptal Et
            </button>
          </div>
        </div>
      )}

      {/* Exercise Cards */}
      {activeDraft.exercises.length === 0 ? (
        <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-6 text-center space-y-2">
          <Dumbbell className="w-8 h-8 text-zinc-600 mx-auto" />
          <p className="text-sm font-medium text-zinc-300">Henüz hareket eklenmedi.</p>
          <p className="text-xs text-zinc-500">Aşağıdaki "+ Hareket Ekle" butonundan başla.</p>
        </div>
      ) : (
        activeDraft.exercises.map((ex) => {
          const prevPerf = getPreviousExercisePerformance(ex.exerciseName, workouts);
          const prStatuses = evaluateExerciseSetPRs(ex, workouts);
          const noteVisible = openNoteIds[ex.id] || Boolean(ex.note?.trim());

          let workingCounter = 0;
          const lastWeight =
            ex.sets.find((s) => s.setType === 'working' && s.weightKg > 0)?.weightKg ??
            prevPerf?.maxWeight ??
            60;

          return (
            <div
              key={ex.id}
              className="rounded-2xl bg-zinc-900 border border-zinc-800 p-3.5 space-y-3"
            >
              {/* Exercise Header */}
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-bold text-base text-zinc-50 leading-snug">
                      {ex.exerciseName}
                    </h3>
                    <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-zinc-950 border border-zinc-800 text-zinc-400">
                      {ex.muscleGroup}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Hedef: <span className="text-zinc-200 font-medium">{ex.targetSets} × {ex.targetReps}</span>
                  </p>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      setPlateModal({
                        open: true,
                        initialKg: lastWeight,
                        targetExerciseId: ex.id,
                      })
                    }
                    className="p-2 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-400 hover:text-zinc-100"
                    title="Bu hareket için plaka hesapla"
                  >
                    <Calculator className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setOpenNoteIds((prev) => ({ ...prev, [ex.id]: !noteVisible }))
                    }
                    className={`p-2 rounded-xl border ${
                      noteVisible
                        ? 'accent-soft-bg accent-text'
                        : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-100'
                    }`}
                    title="Not Ekle"
                  >
                    <StickyNote className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPickerMode({ swapExerciseId: ex.id })}
                    className="p-2 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-400 hover:text-zinc-100"
                    title="Hareketi Değiştir"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateDraft((draft) => ({
                        ...draft,
                        exercises: draft.exercises.filter((item) => item.id !== ex.id),
                      }))
                    }
                    className="p-2 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-500 hover:text-rose-400"
                    title="Hareketi Kaldır"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Previous Workout Faded Hint */}
              <div className="px-3 py-2 rounded-xl bg-zinc-950/75 border border-zinc-800/70 text-xs text-zinc-400">
                {prevPerf ? (
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <span>
                      <span className="text-zinc-500">Bir Önceki ({formatTrDate(prevPerf.date)}): </span>
                      <span className="text-zinc-300 font-medium">{prevPerf.compactSummary}</span>
                    </span>
                    <span className="text-[11px] text-zinc-500 tabular-nums">
                      1RM ~{prevPerf.best1RM} kg
                    </span>
                  </div>
                ) : (
                  <span className="text-zinc-500">
                    Bir Önceki Antrenman: İlk kayıt — bugünkü değerler referans alınacak.
                  </span>
                )}
              </div>

              {/* Per-exercise Note Input */}
              {noteVisible ? (
                <div className="relative">
                  <input
                    type="text"
                    value={ex.note}
                    onChange={(e) =>
                      updateExercise(ex.id, (cur) => ({ ...cur, note: e.target.value }))
                    }
                    placeholder="Not ekle (örn. makine koltuğu 3. kademe, form temiz)..."
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-600"
                  />
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setOpenNoteIds((prev) => ({ ...prev, [ex.id]: true }))}
                  className="text-xs text-zinc-500 hover:text-zinc-300 flex items-center gap-1"
                >
                  <StickyNote className="w-3.5 h-3.5" />
                  Not ekle...
                </button>
              )}

              {/* Column Header */}
              <div className="grid grid-cols-[32px_1fr_1fr_46px] gap-2 px-1 text-[11px] font-medium text-zinc-500 text-center">
                <span>Set</span>
                <span>Kilo (kg)</span>
                <span>Tekrar</span>
                <span>Tamam</span>
              </div>

              {/* Set Rows */}
              <div className="space-y-2">
                {ex.sets.map((set) => {
                  const isWarmup = set.setType === 'warmup';
                  if (!isWarmup) workingCounter += 1;
                  const setLabel = isWarmup ? 'W' : String(workingCounter);
                  const pr = prStatuses[set.id];

                  return (
                    <div key={set.id} className="space-y-1">
                      <div
                        className={`grid grid-cols-[32px_1fr_1fr_46px] gap-2 items-center p-1.5 rounded-xl border transition-colors ${
                          set.completed
                            ? isWarmup
                              ? 'bg-zinc-950/70 border-amber-500/25'
                              : 'accent-soft-bg'
                            : 'bg-zinc-950/70 border-zinc-800/80'
                        }`}
                      >
                        {/* Set Type Toggle Badge (Working # <-> Warmup W) */}
                        <button
                          type="button"
                          onClick={() =>
                            updateExercise(ex.id, (cur) => ({
                              ...cur,
                              sets: cur.sets.map((s) =>
                                s.id === set.id
                                  ? { ...s, setType: s.setType === 'warmup' ? 'working' : 'warmup' }
                                  : s
                              ),
                            }))
                          }
                          title="Dokunarak Çalışma Seti / Isınma Seti (W) değiştir"
                          className={`h-11 w-8 rounded-lg text-xs font-bold flex items-center justify-center border transition-colors ${
                            isWarmup
                              ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                              : 'bg-zinc-900 border-zinc-700 text-zinc-200'
                          }`}
                        >
                          {setLabel}
                        </button>

                        {/* Weight Stepper */}
                        <div className="flex items-center bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden h-11">
                          <button
                            type="button"
                            onClick={() =>
                              updateExercise(ex.id, (cur) => ({
                                ...cur,
                                sets: cur.sets.map((s) =>
                                  s.id === set.id
                                    ? {
                                        ...s,
                                        weightKg: Math.max(
                                          0,
                                          Math.round((s.weightKg - settings.weightStep) * 100) / 100
                                        ),
                                      }
                                    : s
                                ),
                              }))
                            }
                            className="w-9 h-full flex items-center justify-center text-zinc-300 hover:bg-zinc-800 active:bg-zinc-700 shrink-0"
                            aria-label="Kiloyu azalt"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <input
                            type="number"
                            step="0.5"
                            min="0"
                            value={set.weightKg}
                            onChange={(e) => {
                              const val = Math.max(0, Number(e.target.value) || 0);
                              updateExercise(ex.id, (cur) => ({
                                ...cur,
                                sets: cur.sets.map((s) =>
                                  s.id === set.id ? { ...s, weightKg: val } : s
                                ),
                              }));
                            }}
                            className="w-full min-w-0 bg-transparent text-center text-sm font-bold tabular-nums text-zinc-100 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateExercise(ex.id, (cur) => ({
                                ...cur,
                                sets: cur.sets.map((s) =>
                                  s.id === set.id
                                    ? {
                                        ...s,
                                        weightKg:
                                          Math.round((s.weightKg + settings.weightStep) * 100) / 100,
                                      }
                                    : s
                                ),
                              }))
                            }
                            className="w-9 h-full flex items-center justify-center text-zinc-300 hover:bg-zinc-800 active:bg-zinc-700 shrink-0"
                            aria-label="Kiloyu artır"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Reps Stepper */}
                        <div className="flex items-center bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden h-11">
                          <button
                            type="button"
                            onClick={() =>
                              updateExercise(ex.id, (cur) => ({
                                ...cur,
                                sets: cur.sets.map((s) =>
                                  s.id === set.id ? { ...s, reps: Math.max(0, s.reps - 1) } : s
                                ),
                              }))
                            }
                            className="w-8 h-full flex items-center justify-center text-zinc-300 hover:bg-zinc-800 active:bg-zinc-700 shrink-0"
                            aria-label="Tekrarı azalt"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <input
                            type="number"
                            min="0"
                            value={set.reps}
                            onChange={(e) => {
                              const val = Math.max(0, Math.floor(Number(e.target.value) || 0));
                              updateExercise(ex.id, (cur) => ({
                                ...cur,
                                sets: cur.sets.map((s) =>
                                  s.id === set.id ? { ...s, reps: val } : s
                                ),
                              }));
                            }}
                            className="w-full min-w-0 bg-transparent text-center text-sm font-bold tabular-nums text-zinc-100 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateExercise(ex.id, (cur) => ({
                                ...cur,
                                sets: cur.sets.map((s) =>
                                  s.id === set.id ? { ...s, reps: s.reps + 1 } : s
                                ),
                              }))
                            }
                            className="w-8 h-full flex items-center justify-center text-zinc-300 hover:bg-zinc-800 active:bg-zinc-700 shrink-0"
                            aria-label="Tekrarı artır"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Complete Check Button */}
                        <button
                          type="button"
                          onClick={() => {
                            const willComplete = !set.completed;
                            updateExercise(ex.id, (cur) => ({
                              ...cur,
                              sets: cur.sets.map((s) =>
                                s.id === set.id
                                  ? {
                                      ...s,
                                      completed: willComplete,
                                      completedAt: willComplete ? new Date().toISOString() : undefined,
                                    }
                                  : s
                              ),
                            }));
                            if (willComplete) {
                              onSetCompleted(settings.defaultRestSeconds);
                            }
                          }}
                          className={`h-11 w-[46px] rounded-xl flex items-center justify-center border transition-all active:scale-95 ${
                            set.completed
                              ? 'accent-bg border-transparent shadow-sm'
                              : 'bg-zinc-900 border-zinc-700 text-zinc-400 hover:text-zinc-100'
                          }`}
                          aria-label="Seti tamamlandı olarak işaretle"
                        >
                          <Check className="w-5 h-5 stroke-[2.7]" />
                        </button>
                      </div>

                      {/* PR Badge or Warm-up label */}
                      {pr?.isAnyPR && (
                        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-500/35 text-amber-300 text-[11px] font-semibold">
                          <Award className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            PR (Yeni Rekor) —{' '}
                            {pr.isPRWeight && pr.isPRVolume
                              ? 'Maks Kilo & Hacim!'
                              : pr.isPRWeight
                              ? 'En Yüksek Kilo!'
                              : 'En Yüksek Set Hacmi!'}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Add / Remove Set Footer */}
              <div className="flex items-center justify-between pt-1">
                <span className="text-[11px] text-zinc-500">
                  İpucu: <span className="text-amber-300/90 font-semibold">W</span> ısınma seti PR/hacmi bozmaz
                </span>
                <div className="flex items-center gap-2">
                  {ex.sets.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        updateExercise(ex.id, (cur) => ({
                          ...cur,
                          sets: cur.sets.slice(0, -1),
                        }))
                      }
                      className="px-2.5 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-xs text-zinc-400 hover:text-rose-300"
                    >
                      Set Sil
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      updateExercise(ex.id, (cur) => {
                        const last = cur.sets[cur.sets.length - 1];
                        return {
                          ...cur,
                          sets: [
                            ...cur.sets,
                            {
                              id: `set-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
                              setType: 'working',
                              weightKg: last?.weightKg ?? 20,
                              reps: last?.reps ?? 10,
                              completed: false,
                            },
                          ],
                        };
                      })
                    }
                    className="px-3 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-xs font-semibold accent-text flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Set Ekle
                  </button>
                </div>
              </div>
            </div>
          );
        })
      )}

      {/* Add Exercise Mid-Workout */}
      <button
        type="button"
        onClick={() => setPickerMode('add')}
        className="w-full py-3.5 rounded-2xl bg-zinc-900 hover:bg-zinc-800/80 border border-dashed border-zinc-700 text-sm font-semibold text-zinc-200 flex items-center justify-center gap-2"
      >
        <Plus className="w-4 h-4 accent-text" />
        Antrenmana Hareket Ekle
      </button>

      {/* Cardio / Walk Section */}
      {!activeDraft.cardio.enabled ? (
        <button
          type="button"
          onClick={() =>
            onUpdateDraft((draft) => ({
              ...draft,
              cardio: { ...draft.cardio, enabled: true },
            }))
          }
          className="w-full py-3.5 rounded-2xl bg-zinc-900/70 border border-zinc-800 text-sm font-medium text-zinc-300 flex items-center justify-center gap-2"
        >
          <Footprints className="w-4 h-4 accent-text" />
          Kardiyo / Yürüyüş Bölümü Ekle
          <ChevronRight className="w-4 h-4 text-zinc-500" />
        </button>
      ) : (
        <div
          className={`rounded-2xl border p-4 space-y-3 transition-colors ${
            activeDraft.cardio.completed
              ? 'bg-zinc-900 accent-soft-bg'
              : 'bg-zinc-900 border-zinc-800'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Footprints className="w-5 h-5 accent-text" />
              <input
                type="text"
                value={activeDraft.cardio.activity}
                onChange={(e) =>
                  onUpdateDraft((draft) => ({
                    ...draft,
                    cardio: { ...draft.cardio, activity: e.target.value },
                  }))
                }
                className="bg-transparent font-bold text-base text-zinc-100 focus:outline-none border-b border-transparent focus:border-zinc-700"
              />
            </div>
            <button
              type="button"
              onClick={() =>
                onUpdateDraft((draft) => ({
                  ...draft,
                  cardio: { ...draft.cardio, enabled: false, completed: false },
                }))
              }
              className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400"
              title="Kardiyoyu Kaldır"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 space-y-1">
              <span className="text-[11px] text-zinc-400 block text-center">Süre (dk)</span>
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateDraft((d) => ({
                      ...d,
                      cardio: { ...d.cardio, durationMin: Math.max(1, d.cardio.durationMin - 5) },
                    }))
                  }
                  className="p-1 text-zinc-400 hover:text-white"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="font-bold text-sm tabular-nums">{activeDraft.cardio.durationMin}</span>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateDraft((d) => ({
                      ...d,
                      cardio: { ...d.cardio, durationMin: d.cardio.durationMin + 5 },
                    }))
                  }
                  className="p-1 text-zinc-400 hover:text-white"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 space-y-1">
              <span className="text-[11px] text-zinc-400 block text-center">Hız (km/s)</span>
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateDraft((d) => ({
                      ...d,
                      cardio: {
                        ...d.cardio,
                        speedKmh: Math.max(1, Math.round((d.cardio.speedKmh - 0.5) * 10) / 10),
                      },
                    }))
                  }
                  className="p-1 text-zinc-400 hover:text-white"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="font-bold text-sm tabular-nums">{activeDraft.cardio.speedKmh}</span>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateDraft((d) => ({
                      ...d,
                      cardio: {
                        ...d.cardio,
                        speedKmh: Math.round((d.cardio.speedKmh + 0.5) * 10) / 10,
                      },
                    }))
                  }
                  className="p-1 text-zinc-400 hover:text-white"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 space-y-1">
              <span className="text-[11px] text-zinc-400 block text-center">Eğim (%)</span>
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateDraft((d) => ({
                      ...d,
                      cardio: { ...d.cardio, inclinePct: Math.max(0, d.cardio.inclinePct - 1) },
                    }))
                  }
                  className="p-1 text-zinc-400 hover:text-white"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="font-bold text-sm tabular-nums">{activeDraft.cardio.inclinePct}</span>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateDraft((d) => ({
                      ...d,
                      cardio: { ...d.cardio, inclinePct: d.cardio.inclinePct + 1 },
                    }))
                  }
                  className="p-1 text-zinc-400 hover:text-white"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              onUpdateDraft((d) => ({
                ...d,
                cardio: { ...d.cardio, completed: !d.cardio.completed },
              }))
            }
            className={`w-full py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 border ${
              activeDraft.cardio.completed
                ? 'accent-bg border-transparent'
                : 'bg-zinc-950 border-zinc-800 text-zinc-200'
            }`}
          >
            <Check className="w-4 h-4" />
            {activeDraft.cardio.completed ? 'Kardiyo Tamamlandı' : 'Kardiyoyu Tamamla'}
          </button>
        </div>
      )}

      {/* Modals */}
      <ExercisePickerModal
        open={pickerMode !== null}
        customExercises={customExercises}
        onClose={() => setPickerMode(null)}
        onSelect={handleAddExerciseToDraft}
        onCreateCustomExercise={onCreateCustomExercise}
        title={
          pickerMode && typeof pickerMode === 'object'
            ? 'Hareketi Değiştir'
            : 'Antrenmana Hareket Ekle'
        }
      />

      <PlateCalculatorModal
        open={plateModal.open}
        initialTargetKg={plateModal.initialKg}
        defaultBarKg={settings.barbellWeightKg}
        onClose={() => setPlateModal((prev) => ({ ...prev, open: false }))}
        onChangeDefaultBar={onChangeDefaultBar}
        onApplyWeight={
          plateModal.targetExerciseId
            ? (kg) => {
                updateExercise(plateModal.targetExerciseId!, (cur) => ({
                  ...cur,
                  sets: cur.sets.map((s) =>
                    s.setType === 'working' && !s.completed ? { ...s, weightKg: kg } : s
                  ),
                }));
              }
            : undefined
        }
      />
    </div>
  );
};
