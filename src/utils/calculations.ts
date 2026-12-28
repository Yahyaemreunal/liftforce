import {
  BodyMeasurementEntry,
  MuscleGroup,
  WeekdayKey,
  WeightEntry,
  WorkoutExerciseLog,
  WorkoutSession,
} from '../types';

export const WEEKDAYS: { key: WeekdayKey; label: string; short: string; jsDay: number }[] = [
  { key: 'mon', label: 'Pazartesi', short: 'Pzt', jsDay: 1 },
  { key: 'tue', label: 'Salı', short: 'Sal', jsDay: 2 },
  { key: 'wed', label: 'Çarşamba', short: 'Çar', jsDay: 3 },
  { key: 'thu', label: 'Perşembe', short: 'Per', jsDay: 4 },
  { key: 'fri', label: 'Cuma', short: 'Cum', jsDay: 5 },
  { key: 'sat', label: 'Cumartesi', short: 'Cmt', jsDay: 6 },
  { key: 'sun', label: 'Pazar', short: 'Paz', jsDay: 0 },
];

export const TR_MONTHS = [
  'Ocak',
  'Şubat',
  'Mart',
  'Nisan',
  'Mayıs',
  'Haziran',
  'Temmuz',
  'Ağustos',
  'Eylül',
  'Ekim',
  'Kasım',
  'Aralık',
];

export const TR_MONTHS_SHORT = [
  'Oca',
  'Şub',
  'Mar',
  'Nis',
  'May',
  'Haz',
  'Tem',
  'Ağu',
  'Eyl',
  'Eki',
  'Kas',
  'Ara',
];

export function getTodayWeekdayKey(date = new Date()): WeekdayKey {
  const jsDay = date.getDay();
  return WEEKDAYS.find((w) => w.jsDay === jsDay)?.key ?? 'mon';
}

export function getWeekdayLabel(key: WeekdayKey): string {
  return WEEKDAYS.find((w) => w.key === key)?.label ?? '';
}

export function getWeekdayShort(key: WeekdayKey): string {
  return WEEKDAYS.find((w) => w.key === key)?.short ?? '';
}

export function formatTrDate(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  return `${d} ${TR_MONTHS_SHORT[m - 1]} ${y}`;
}

export function formatTrDayMonth(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  return `${d} ${TR_MONTHS_SHORT[m - 1]}`;
}

export function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/** Epley 1RM formula: w * (1 + r / 30), returns w for 1 rep */
export function calcEpley1RM(weightKg: number, reps: number): number {
  if (weightKg <= 0 || reps <= 0) return 0;
  if (reps === 1) return round1(weightKg);
  return round1(weightKg * (1 + reps / 30));
}

export function calcSessionVolume(exercises: WorkoutExerciseLog[]): number {
  return round1(
    exercises.reduce((total, ex) => {
      return (
        total +
        ex.sets.reduce((sum, set) => {
          if (set.completed && set.setType === 'working' && set.weightKg > 0 && set.reps > 0) {
            return sum + set.weightKg * set.reps;
          }
          return sum;
        }, 0)
      );
    }, 0)
  );
}

function normalizeExerciseName(name: string): string {
  return name.trim().toLowerCase();
}

export interface PreviousExerciseSummary {
  date: string;
  sets: { weightKg: number; reps: number; setType: 'working' | 'warmup' }[];
  maxWeight: number;
  best1RM: number;
  note: string;
  compactSummary: string;
}

export function getPreviousExercisePerformance(
  exerciseName: string,
  workouts: WorkoutSession[],
  excludeSessionId?: string
): PreviousExerciseSummary | null {
  const target = normalizeExerciseName(exerciseName);
  if (!target) return null;

  const sorted = [...workouts]
    .filter((w) => w.id !== excludeSessionId)
    .sort((a, b) => b.date.localeCompare(a.date) || b.completedAt.localeCompare(a.completedAt));

  for (const session of sorted) {
    const match = session.exercises.find((ex) => normalizeExerciseName(ex.exerciseName) === target);
    if (!match) continue;
    const completedSets = match.sets.filter((s) => s.completed && s.reps > 0);
    if (completedSets.length === 0) continue;

    const working = completedSets.filter((s) => s.setType === 'working');
    const basis = working.length > 0 ? working : completedSets;
    const maxWeight = Math.max(...basis.map((s) => s.weightKg));
    const best1RM = Math.max(...basis.map((s) => calcEpley1RM(s.weightKg, s.reps)));
    const compactSummary = basis.map((s) => `${s.weightKg}kg×${s.reps}`).join(' • ');

    return {
      date: session.date,
      sets: basis.map((s) => ({ weightKg: s.weightKg, reps: s.reps, setType: s.setType })),
      maxWeight,
      best1RM,
      note: match.note,
      compactSummary,
    };
  }

  return null;
}

export interface HistoricalExerciseBests {
  hasHistory: boolean;
  maxWeight: number;
  maxSetVolume: number;
  best1RM: number;
}

export function getExerciseHistoricalBests(
  exerciseName: string,
  workouts: WorkoutSession[]
): HistoricalExerciseBests {
  const target = normalizeExerciseName(exerciseName);
  let hasHistory = false;
  let maxWeight = 0;
  let maxSetVolume = 0;
  let best1RM = 0;

  for (const session of workouts) {
    for (const ex of session.exercises) {
      if (normalizeExerciseName(ex.exerciseName) !== target) continue;
      for (const set of ex.sets) {
        if (!set.completed || set.setType !== 'working' || set.weightKg <= 0 || set.reps <= 0) continue;
        hasHistory = true;
        if (set.weightKg > maxWeight) maxWeight = set.weightKg;
        const vol = set.weightKg * set.reps;
        if (vol > maxSetVolume) maxSetVolume = vol;
        const e1rm = calcEpley1RM(set.weightKg, set.reps);
        if (e1rm > best1RM) best1RM = e1rm;
      }
    }
  }

  return { hasHistory, maxWeight, maxSetVolume, best1RM };
}

export interface SetPRStatus {
  isPRWeight: boolean;
  isPRVolume: boolean;
  isAnyPR: boolean;
}

/**
 * Evaluates each set in an active exercise against historical bests + earlier completed working sets
 * in the same exercise so that breaking a previous record triggers the PR badge accurately.
 */
export function evaluateExerciseSetPRs(
  exercise: WorkoutExerciseLog,
  workouts: WorkoutSession[]
): Record<string, SetPRStatus> {
  const hist = getExerciseHistoricalBests(exercise.exerciseName, workouts);
  const result: Record<string, SetPRStatus> = {};

  let runningMaxWeight = hist.maxWeight;
  let runningMaxVolume = hist.maxSetVolume;

  for (const set of exercise.sets) {
    if (!hist.hasHistory || !set.completed || set.setType !== 'working' || set.weightKg <= 0 || set.reps <= 0) {
      result[set.id] = { isPRWeight: false, isPRVolume: false, isAnyPR: false };
      continue;
    }

    const setVol = set.weightKg * set.reps;
    const isPRWeight = set.weightKg > runningMaxWeight;
    const isPRVolume = setVol > runningMaxVolume;

    if (isPRWeight) runningMaxWeight = set.weightKg;
    if (isPRVolume) runningMaxVolume = setVol;

    result[set.id] = {
      isPRWeight,
      isPRVolume,
      isAnyPR: isPRWeight || isPRVolume,
    };
  }

  return result;
}

export function countSessionPRs(exercises: WorkoutExerciseLog[], priorWorkouts: WorkoutSession[]): number {
  let count = 0;
  for (const ex of exercises) {
    const statuses = evaluateExerciseSetPRs(ex, priorWorkouts);
    if (Object.values(statuses).some((s) => s.isAnyPR)) {
      count += Object.values(statuses).filter((s) => s.isAnyPR).length;
    }
  }
  return count;
}

/** Returns Monday 00:00 ISO date string of the ISO week containing `isoDate` */
export function getWeekStartISO(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  const day = dt.getDay(); // 0 = Sun
  const diffToMon = day === 0 ? -6 : 1 - day;
  dt.setDate(dt.getDate() + diffToMon);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export interface MonthlyStats {
  totalWorkouts: number;
  totalVolumeKg: number;
  totalWorkingSets: number;
  totalCardioMin: number;
  mostConsistentWeekLabel: string;
  mostConsistentWeekCount: number;
  weeklyStreak: number;
}

export function calculateWeeklyStreak(workouts: WorkoutSession[], referenceDate = new Date()): number {
  if (workouts.length === 0) return 0;
  const activeWeeks = new Set(workouts.map((w) => getWeekStartISO(w.date)));
  const todayISO = `${referenceDate.getFullYear()}-${String(referenceDate.getMonth() + 1).padStart(2, '0')}-${String(
    referenceDate.getDate()
  ).padStart(2, '0')}`;
  const currentWeekStart = getWeekStartISO(todayISO);

  // Start checking from current week; if no workout yet this week, allow previous week to keep streak alive
  let cursor = currentWeekStart;
  if (!activeWeeks.has(cursor)) {
    const [y, m, d] = cursor.split('-').map(Number);
    const prev = new Date(y, m - 1, d - 7);
    cursor = `${prev.getFullYear()}-${String(prev.getMonth() + 1).padStart(2, '0')}-${String(prev.getDate()).padStart(2, '0')}`;
    if (!activeWeeks.has(cursor)) return 0;
  }

  let streak = 0;
  while (activeWeeks.has(cursor)) {
    streak += 1;
    const [y, m, d] = cursor.split('-').map(Number);
    const prev = new Date(y, m - 1, d - 7);
    cursor = `${prev.getFullYear()}-${String(prev.getMonth() + 1).padStart(2, '0')}-${String(prev.getDate()).padStart(2, '0')}`;
  }
  return streak;
}

export function getMonthlyStats(
  workouts: WorkoutSession[],
  year: number,
  monthIndex0: number,
  referenceDate = new Date()
): MonthlyStats {
  const prefix = `${year}-${String(monthIndex0 + 1).padStart(2, '0')}-`;
  const monthWorkouts = workouts.filter((w) => w.date.startsWith(prefix));

  let totalVolumeKg = 0;
  let totalWorkingSets = 0;
  let totalCardioMin = 0;
  const weekCounts = new Map<string, number>();

  for (const w of monthWorkouts) {
    totalVolumeKg += calcSessionVolume(w.exercises);
    for (const ex of w.exercises) {
      totalWorkingSets += ex.sets.filter((s) => s.completed && s.setType === 'working').length;
    }
    if (w.cardio?.enabled && w.cardio.completed) {
      totalCardioMin += w.cardio.durationMin;
    }
    const wk = getWeekStartISO(w.date);
    weekCounts.set(wk, (weekCounts.get(wk) ?? 0) + 1);
  }

  let bestWeekStart = '';
  let bestCount = 0;
  for (const [wk, cnt] of weekCounts.entries()) {
    if (cnt > bestCount || (cnt === bestCount && wk > bestWeekStart)) {
      bestCount = cnt;
      bestWeekStart = wk;
    }
  }

  let mostConsistentWeekLabel = '—';
  if (bestWeekStart) {
    const [wy, wm, wd] = bestWeekStart.split('-').map(Number);
    const startDt = new Date(wy, wm - 1, wd);
    const endDt = new Date(wy, wm - 1, wd + 6);
    const sLbl = `${startDt.getDate()} ${TR_MONTHS_SHORT[startDt.getMonth()]}`;
    const eLbl = `${endDt.getDate()} ${TR_MONTHS_SHORT[endDt.getMonth()]}`;
    mostConsistentWeekLabel = `${sLbl} – ${eLbl}`;
  }

  return {
    totalWorkouts: monthWorkouts.length,
    totalVolumeKg: Math.round(totalVolumeKg),
    totalWorkingSets,
    totalCardioMin,
    mostConsistentWeekLabel,
    mostConsistentWeekCount: bestCount,
    weeklyStreak: calculateWeeklyStreak(workouts, referenceDate),
  };
}

export interface ExerciseProgressPoint {
  date: string;
  label: string;
  maxWeight: number;
  estimated1RM: number;
  volumeKg: number;
  bestSetText: string;
}

export function getAllLoggedExerciseNames(workouts: WorkoutSession[]): string[] {
  const map = new Map<string, string>();
  for (const w of workouts) {
    for (const ex of w.exercises) {
      const key = normalizeExerciseName(ex.exerciseName);
      if (!map.has(key)) map.set(key, ex.exerciseName.trim());
    }
  }
  return Array.from(map.values()).sort((a, b) => a.localeCompare(b, 'tr'));
}

export function getExerciseProgressSeries(
  exerciseName: string,
  workouts: WorkoutSession[]
): ExerciseProgressPoint[] {
  const target = normalizeExerciseName(exerciseName);
  const sorted = [...workouts].sort((a, b) => a.date.localeCompare(b.date));
  const points: ExerciseProgressPoint[] = [];

  for (const session of sorted) {
    const ex = session.exercises.find((e) => normalizeExerciseName(e.exerciseName) === target);
    if (!ex) continue;
    const working = ex.sets.filter((s) => s.completed && s.setType === 'working' && s.weightKg > 0 && s.reps > 0);
    if (working.length === 0) continue;

    let maxWeight = 0;
    let best1RM = 0;
    let volumeKg = 0;
    let bestSet = working[0];

    for (const set of working) {
      volumeKg += set.weightKg * set.reps;
      if (set.weightKg > maxWeight) maxWeight = set.weightKg;
      const e1 = calcEpley1RM(set.weightKg, set.reps);
      if (e1 > best1RM) {
        best1RM = e1;
        bestSet = set;
      }
    }

    points.push({
      date: session.date,
      label: formatTrDayMonth(session.date),
      maxWeight: round1(maxWeight),
      estimated1RM: round1(best1RM),
      volumeKg: Math.round(volumeKg),
      bestSetText: `${bestSet.weightKg}kg × ${bestSet.reps}`,
    });
  }

  return points;
}

export interface MuscleGroupStat {
  muscleGroup: MuscleGroup;
  sets: number;
  volumeKg: number;
}

export function getMuscleGroupBreakdown(
  workouts: WorkoutSession[],
  scope: 'week' | 'month' | 'all',
  year?: number,
  monthIndex0?: number,
  referenceDate = new Date()
): MuscleGroupStat[] {
  const todayISO = `${referenceDate.getFullYear()}-${String(referenceDate.getMonth() + 1).padStart(2, '0')}-${String(
    referenceDate.getDate()
  ).padStart(2, '0')}`;
  const currentWeek = getWeekStartISO(todayISO);
  const monthPrefix =
    year !== undefined && monthIndex0 !== undefined
      ? `${year}-${String(monthIndex0 + 1).padStart(2, '0')}-`
      : '';

  const filtered = workouts.filter((w) => {
    if (scope === 'all') return true;
    if (scope === 'week') return getWeekStartISO(w.date) === currentWeek;
    return monthPrefix ? w.date.startsWith(monthPrefix) : true;
  });

  const map = new Map<MuscleGroup, { sets: number; volumeKg: number }>();
  for (const w of filtered) {
    for (const ex of w.exercises) {
      const working = ex.sets.filter((s) => s.completed && s.setType === 'working');
      if (working.length === 0) continue;
      const mg = ex.muscleGroup || 'Diğer';
      const cur = map.get(mg) ?? { sets: 0, volumeKg: 0 };
      cur.sets += working.length;
      cur.volumeKg += working.reduce((s, set) => s + set.weightKg * set.reps, 0);
      map.set(mg, cur);
    }
  }

  return Array.from(map.entries())
    .map(([muscleGroup, val]) => ({
      muscleGroup,
      sets: val.sets,
      volumeKg: Math.round(val.volumeKg),
    }))
    .sort((a, b) => b.sets - a.sets);
}

export interface WeightPeriodAverage {
  periodKey: string;
  label: string;
  avgKg: number;
  diffFromPrevKg: number | null;
  count: number;
}

export interface WeightAnalytics {
  sorted: WeightEntry[];
  latest: WeightEntry | null;
  earliest: WeightEntry | null;
  startWeightKg: number | null;
  totalChangeKg: number | null;
  weeklyDiffKg: number | null;
  monthlyDiffKg: number | null;
  remainingToTargetKg: number | null;
  progressPercent: number;
  targetReached: boolean;
  weeklyAverages: WeightPeriodAverage[];
  monthlyAverages: WeightPeriodAverage[];
  chartSeries: {
    date: string;
    label: string;
    weightKg: number;
    weeklyAvgKg: number;
  }[];
}

export function getWeightAnalytics(
  weights: WeightEntry[],
  targetWeightKg: number | null,
  startingWeightKg: number | null
): WeightAnalytics {
  const sorted = [...weights].sort((a, b) => a.date.localeCompare(b.date));
  const latest = sorted.length > 0 ? sorted[sorted.length - 1] : null;
  const earliest = sorted.length > 0 ? sorted[0] : null;
  const startWeight = startingWeightKg ?? earliest?.weightKg ?? null;

  const totalChangeKg =
    latest && startWeight !== null ? round1(latest.weightKg - startWeight) : null;

  // Weekly averages grouped by ISO week
  const weekGroups = new Map<string, number[]>();
  const monthGroups = new Map<string, number[]>();

  for (const w of sorted) {
    const wk = getWeekStartISO(w.date);
    const arr = weekGroups.get(wk) ?? [];
    arr.push(w.weightKg);
    weekGroups.set(wk, arr);

    const mk = w.date.slice(0, 7);
    const marr = monthGroups.get(mk) ?? [];
    marr.push(w.weightKg);
    monthGroups.set(mk, marr);
  }

  const weekKeys = Array.from(weekGroups.keys()).sort();
  const weeklyAverages: WeightPeriodAverage[] = weekKeys.map((wk, idx) => {
    const vals = weekGroups.get(wk)!;
    const avg = round1(vals.reduce((s, v) => s + v, 0) / vals.length);
    const prevAvg =
      idx > 0
        ? round1(
            weekGroups.get(weekKeys[idx - 1])!.reduce((s, v) => s + v, 0) /
              weekGroups.get(weekKeys[idx - 1])!.length
          )
        : null;
    return {
      periodKey: wk,
      label: formatTrDayMonth(wk),
      avgKg: avg,
      diffFromPrevKg: prevAvg !== null ? round1(avg - prevAvg) : null,
      count: vals.length,
    };
  });

  const monthKeys = Array.from(monthGroups.keys()).sort();
  const monthlyAverages: WeightPeriodAverage[] = monthKeys.map((mk, idx) => {
    const vals = monthGroups.get(mk)!;
    const avg = round1(vals.reduce((s, v) => s + v, 0) / vals.length);
    const prevAvg =
      idx > 0
        ? round1(
            monthGroups.get(monthKeys[idx - 1])!.reduce((s, v) => s + v, 0) /
              monthGroups.get(monthKeys[idx - 1])!.length
          )
        : null;
    const [y, m] = mk.split('-').map(Number);
    return {
      periodKey: mk,
      label: `${TR_MONTHS_SHORT[m - 1]} ${y}`,
      avgKg: avg,
      diffFromPrevKg: prevAvg !== null ? round1(avg - prevAvg) : null,
      count: vals.length,
    };
  });

  // Weekly diff (+/-) based on last two weekly averages or fallback to last 2 points ~7 days apart
  let weeklyDiffKg: number | null = null;
  if (weeklyAverages.length >= 2) {
    weeklyDiffKg = weeklyAverages[weeklyAverages.length - 1].diffFromPrevKg;
  } else if (sorted.length >= 2) {
    weeklyDiffKg = round1(sorted[sorted.length - 1].weightKg - sorted[sorted.length - 2].weightKg);
  }

  let monthlyDiffKg: number | null = null;
  if (monthlyAverages.length >= 2) {
    monthlyDiffKg = monthlyAverages[monthlyAverages.length - 1].diffFromPrevKg;
  } else if (totalChangeKg !== null) {
    monthlyDiffKg = totalChangeKg;
  }

  let remainingToTargetKg: number | null = null;
  let progressPercent = 0;
  let targetReached = false;

  if (latest && targetWeightKg !== null) {
    remainingToTargetKg = round1(targetWeightKg - latest.weightKg);
    const baseline = startWeight ?? latest.weightKg;
    const totalDelta = targetWeightKg - baseline;
    if (Math.abs(totalDelta) < 0.05) {
      targetReached = Math.abs(latest.weightKg - targetWeightKg) < 0.15;
      progressPercent = targetReached ? 100 : 0;
    } else {
      const done = latest.weightKg - baseline;
      const ratio = done / totalDelta;
      progressPercent = Math.max(0, Math.min(100, Math.round(ratio * 100)));
      targetReached =
        (totalDelta < 0 && latest.weightKg <= targetWeightKg) ||
        (totalDelta > 0 && latest.weightKg >= targetWeightKg);
      if (targetReached) progressPercent = 100;
    }
  }

  const weekAvgLookup = new Map(weeklyAverages.map((w) => [w.periodKey, w.avgKg]));
  const chartSeries = sorted.map((item) => ({
    date: item.date,
    label: formatTrDayMonth(item.date),
    weightKg: item.weightKg,
    weeklyAvgKg: weekAvgLookup.get(getWeekStartISO(item.date)) ?? item.weightKg,
  }));

  return {
    sorted,
    latest,
    earliest,
    startWeightKg: startWeight,
    totalChangeKg,
    weeklyDiffKg,
    monthlyDiffKg,
    remainingToTargetKg,
    progressPercent,
    targetReached,
    weeklyAverages,
    monthlyAverages,
    chartSeries,
  };
}

export interface PlateResult {
  targetKg: number;
  barKg: number;
  achievableKg: number;
  perSide: { weight: number; count: number }[];
  remainderPerSide: number;
}

const STANDARD_PLATES = [25, 20, 15, 10, 5, 2.5, 1.25];

export function calculateBarbellPlates(targetKg: number, barKg = 20): PlateResult {
  const safeTarget = Math.max(0, targetKg);
  const safeBar = Math.max(0, barKg);
  if (safeTarget <= safeBar) {
    return {
      targetKg: safeTarget,
      barKg: safeBar,
      achievableKg: safeBar,
      perSide: [],
      remainderPerSide: 0,
    };
  }

  let perSideRemaining = round2((safeTarget - safeBar) / 2);
  const perSide: { weight: number; count: number }[] = [];

  for (const plate of STANDARD_PLATES) {
    if (perSideRemaining >= plate - 0.001) {
      const count = Math.floor((perSideRemaining + 0.001) / plate);
      if (count > 0) {
        perSide.push({ weight: plate, count });
        perSideRemaining = round2(perSideRemaining - count * plate);
      }
    }
  }

  const loadedPerSide = perSide.reduce((s, p) => s + p.weight * p.count, 0);
  return {
    targetKg: safeTarget,
    barKg: safeBar,
    achievableKg: round2(safeBar + loadedPerSide * 2),
    perSide,
    remainderPerSide: Math.max(0, perSideRemaining),
  };
}

export function getLatestMeasurement(measurements: BodyMeasurementEntry[]): BodyMeasurementEntry | null {
  if (measurements.length === 0) return null;
  return [...measurements].sort((a, b) => b.date.localeCompare(a.date))[0];
}
