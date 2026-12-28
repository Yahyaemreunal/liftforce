import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BarChart3,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  Footprints,
  Trash2,
  TrendingUp,
  Trophy,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AccentColor, ProgramDay, WorkoutSession } from '../types';
import {
  calcEpley1RM,
  formatTrDate,
  getAllLoggedExerciseNames,
  getExerciseProgressSeries,
  getMonthlyStats,
  getMuscleGroupBreakdown,
  TR_MONTHS,
} from '../utils/calculations';
import { formatDuration, formatNumberTR } from '../utils/device';

interface ProgressViewProps {
  workouts: WorkoutSession[];
  programs: ProgramDay[];
  accentColor: AccentColor;
  onDeleteWorkout: (workoutId: string) => void;
}

const DOT_COLOR_CLASS: Record<string, string> = {
  emerald: 'bg-emerald-500',
  amber: 'bg-amber-500',
  sky: 'bg-sky-500',
  rose: 'bg-rose-500',
  violet: 'bg-violet-500',
};

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export const ProgressView: React.FC<ProgressViewProps> = ({
  workouts,
  programs,
  accentColor,
  onDeleteWorkout,
}) => {
  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const [muscleScope, setMuscleScope] = useState<'week' | 'month' | 'all'>('month');
  const [muscleMetric, setMuscleMetric] = useState<'sets' | 'volumeKg'>('sets');

  const exerciseNames = useMemo(() => getAllLoggedExerciseNames(workouts), [workouts]);
  const [selectedExercise, setSelectedExercise] = useState<string>('');

  useEffect(() => {
    if (exerciseNames.length > 0 && (!selectedExercise || !exerciseNames.includes(selectedExercise))) {
      const preferred = exerciseNames.find((n) => n.toLowerCase().includes('bench')) ?? exerciseNames[0];
      setSelectedExercise(preferred);
    }
  }, [exerciseNames, selectedExercise]);

  const accentHex = accentColor === 'amber' ? '#f59e0b' : '#10b981';

  const programColorLookup = useMemo(() => {
    const map = new Map<string, string>();
    programs.forEach((p) => map.set(p.id, p.color));
    return map;
  }, [programs]);

  const workoutsByDate = useMemo(() => {
    const map = new Map<string, WorkoutSession[]>();
    for (const w of workouts) {
      const list = map.get(w.date) ?? [];
      list.push(w);
      map.set(w.date, list);
    }
    return map;
  }, [workouts]);

  // Select latest workout in viewed month automatically if nothing selected
  useEffect(() => {
    const prefix = `${viewYear}-${pad2(viewMonth + 1)}-`;
    const inMonth = workouts
      .filter((w) => w.date.startsWith(prefix))
      .sort((a, b) => b.date.localeCompare(a.date));
    if (inMonth.length > 0) {
      setSelectedDate((prev) => (prev && prev.startsWith(prefix) ? prev : inMonth[0].date));
    } else {
      setSelectedDate(null);
    }
  }, [viewYear, viewMonth, workouts]);

  const monthlyStats = useMemo(
    () => getMonthlyStats(workouts, viewYear, viewMonth),
    [workouts, viewYear, viewMonth]
  );

  const muscleBreakdown = useMemo(
    () => getMuscleGroupBreakdown(workouts, muscleScope, viewYear, viewMonth),
    [workouts, muscleScope, viewYear, viewMonth]
  );

  const exerciseSeries = useMemo(
    () => (selectedExercise ? getExerciseProgressSeries(selectedExercise, workouts) : []),
    [selectedExercise, workouts]
  );

  const exerciseKPIs = useMemo(() => {
    if (exerciseSeries.length === 0) return null;
    const maxWeight = Math.max(...exerciseSeries.map((p) => p.maxWeight));
    const best1RM = Math.max(...exerciseSeries.map((p) => p.estimated1RM));
    const firstW = exerciseSeries[0].maxWeight;
    const lastW = exerciseSeries[exerciseSeries.length - 1].maxWeight;
    return {
      maxWeight,
      best1RM,
      deltaWeight: Math.round((lastW - firstW) * 10) / 10,
      lastPoint: exerciseSeries[exerciseSeries.length - 1],
    };
  }, [exerciseSeries]);

  // Build Monday-first calendar cells
  const calendarCells = useMemo(() => {
    const firstDayOfMonth = new Date(viewYear, viewMonth, 1);
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const jsStartDay = firstDayOfMonth.getDay(); // 0=Sun..6=Sat
    const mondayOffset = jsStartDay === 0 ? 6 : jsStartDay - 1;

    const cells: { day: number | null; iso: string | null }[] = [];
    for (let i = 0; i < mondayOffset; i++) cells.push({ day: null, iso: null });
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({ day: d, iso: `${viewYear}-${pad2(viewMonth + 1)}-${pad2(d)}` });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const todayISO = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
  const selectedDayWorkouts = selectedDate ? workoutsByDate.get(selectedDate) ?? [] : [];

  const goMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  return (
    <div className="space-y-5 pt-3.5 pb-6">
      {/* Monthly Header + Stats */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-zinc-50">Aylık İlerleme & Analiz</h2>
          <p className="text-xs text-zinc-400">Takvim, hacim, kas grubu dağılımı ve 1RM gelişimi</p>
        </div>
        <div className="flex items-center gap-1 bg-zinc-900 border border-zinc-800 rounded-xl p-1">
          <button
            type="button"
            onClick={() => goMonth(-1)}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800"
            aria-label="Önceki Ay"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-xs font-semibold text-zinc-100 px-2 min-w-[92px] text-center">
            {TR_MONTHS[viewMonth]} {viewYear}
          </span>
          <button
            type="button"
            onClick={() => goMonth(1)}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800"
            aria-label="Sonraki Ay"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 4 Monthly Stat Cards */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-3.5 space-y-1">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Toplam Antrenman</span>
            <CalendarIcon className="w-4 h-4 accent-text" />
          </div>
          <p className="text-xl font-bold text-zinc-50 tabular-nums">
            {monthlyStats.totalWorkouts} Gün
          </p>
          <p className="text-[11px] text-zinc-500 tabular-nums">
            {monthlyStats.totalCardioMin > 0
              ? `+ ${monthlyStats.totalCardioMin} dk kardiyo`
              : 'Bu aydaki kayıtlar'}
          </p>
        </div>

        <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-3.5 space-y-1">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Toplam Hacim</span>
            <Flame className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-xl font-bold text-zinc-50 tabular-nums">
            {formatNumberTR(monthlyStats.totalVolumeKg, 0)} kg
          </p>
          <p className="text-[11px] text-zinc-500 tabular-nums">
            {monthlyStats.totalWorkingSets} çalışma seti
          </p>
        </div>

        <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-3.5 space-y-1">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>En İstikrarlı Hafta</span>
            <Trophy className="w-4 h-4 text-sky-400" />
          </div>
          <p className="text-sm font-bold text-zinc-50 pt-0.5">
            {monthlyStats.mostConsistentWeekLabel}
          </p>
          <p className="text-[11px] text-zinc-500">
            {monthlyStats.mostConsistentWeekCount > 0
              ? `${monthlyStats.mostConsistentWeekCount} antrenman`
              : 'Henüz kayıt yok'}
          </p>
        </div>

        <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-3.5 space-y-1">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Haftalık Seri</span>
            <Award className="w-4 h-4 accent-text" />
          </div>
          <p className="text-xl font-bold text-zinc-50 tabular-nums">
            {monthlyStats.weeklyStreak} Hafta
          </p>
          <p className="text-[11px] text-zinc-500">Kesintisiz aktif seri</p>
        </div>
      </div>

      {/* Monthly Calendar View */}
      <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-4 space-y-3">
        <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-medium text-zinc-500">
          {['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'].map((d) => (
            <span key={d}>{d}</span>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {calendarCells.map((cell, idx) => {
            if (!cell.day || !cell.iso) {
              return <div key={`empty-${idx}`} className="h-11" />;
            }
            const dayWorkouts = workoutsByDate.get(cell.iso) ?? [];
            const isToday = cell.iso === todayISO;
            const isSelected = cell.iso === selectedDate;

            return (
              <button
                key={cell.iso}
                type="button"
                onClick={() => setSelectedDate(cell.iso)}
                className={`h-11 rounded-xl flex flex-col items-center justify-center gap-1 border transition-colors ${
                  isSelected
                    ? 'accent-soft-bg border-[var(--accent)] text-zinc-50'
                    : dayWorkouts.length > 0
                    ? 'bg-zinc-950/90 border-zinc-800 text-zinc-100 hover:border-zinc-700'
                    : 'bg-transparent border-transparent text-zinc-400 hover:bg-zinc-950/50'
                } ${isToday && !isSelected ? 'ring-1 ring-zinc-600' : ''}`}
              >
                <span className="text-xs font-semibold tabular-nums leading-none">{cell.day}</span>
                <div className="flex items-center gap-0.5 h-1.5">
                  {dayWorkouts.slice(0, 3).map((w) => {
                    const colorKey =
                      (w.programDayId && programColorLookup.get(w.programDayId)) || accentColor;
                    return (
                      <span
                        key={w.id}
                        className={`w-1.5 h-1.5 rounded-full ${
                          DOT_COLOR_CLASS[colorKey] ?? DOT_COLOR_CLASS[accentColor]
                        }`}
                      />
                    );
                  })}
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Day Workout Summary */}
        {selectedDate && (
          <div className="pt-2 border-t border-zinc-800 space-y-2.5">
            <p className="text-xs font-semibold text-zinc-400">
              {formatTrDate(selectedDate)} Antrenman Özeti
            </p>
            {selectedDayWorkouts.length === 0 ? (
              <p className="text-xs text-zinc-500 py-2">Bu tarihte kayıtlı antrenman yok.</p>
            ) : (
              selectedDayWorkouts.map((w) => (
                <div
                  key={w.id}
                  className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="text-sm font-bold text-zinc-100">{w.dayName}</h4>
                      <div className="flex items-center gap-2 text-[11px] text-zinc-400 mt-0.5 tabular-nums">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {formatDuration(w.durationSeconds)}
                        </span>
                        <span>•</span>
                        <span>{formatNumberTR(w.totalVolumeKg, 0)} kg hacim</span>
                        {w.prCount > 0 && (
                          <>
                            <span>•</span>
                            <span className="text-amber-400 font-semibold">{w.prCount} PR</span>
                          </>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setDeleteConfirmId(w.id)}
                      className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-zinc-900"
                      title="Kaydı Sil"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {deleteConfirmId === w.id && (
                    <div className="p-2 rounded-lg bg-rose-950/40 border border-rose-500/30 flex items-center justify-between text-xs">
                      <span className="text-rose-200">Bu antrenman kaydı silinsin mi?</span>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => setDeleteConfirmId(null)}
                          className="px-2 py-1 rounded bg-zinc-900 text-zinc-300"
                        >
                          İptal
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteWorkout(w.id);
                            setDeleteConfirmId(null);
                          }}
                          className="px-2 py-1 rounded bg-rose-600 text-white font-semibold"
                        >
                          Sil
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    {w.exercises.map((ex) => {
                      const working = ex.sets.filter((s) => s.completed && s.setType === 'working');
                      const best1RM = working.length
                        ? Math.max(...working.map((s) => calcEpley1RM(s.weightKg, s.reps)))
                        : 0;
                      return (
                        <div
                          key={ex.id}
                          className="text-xs bg-zinc-900/70 rounded-lg px-2.5 py-2 space-y-0.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-zinc-200">{ex.exerciseName}</span>
                            {best1RM > 0 && (
                              <span className="text-[10px] text-zinc-500 tabular-nums">
                                1RM ~{best1RM}kg
                              </span>
                            )}
                          </div>
                          <p className="text-zinc-400 tabular-nums">
                            {working.length > 0
                              ? working.map((s) => `${s.weightKg}kg×${s.reps}`).join(' • ')
                              : 'Tamamlanmış çalışma seti yok'}
                          </p>
                          {ex.note && <p className="text-[11px] text-zinc-500 italic">Not: {ex.note}</p>}
                        </div>
                      );
                    })}
                  </div>

                  {w.cardio?.enabled && w.cardio.completed && (
                    <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-zinc-900/70 text-[11px] text-zinc-300">
                      <span className="flex items-center gap-1.5">
                        <Footprints className="w-3.5 h-3.5 accent-text" />
                        {w.cardio.activity}
                      </span>
                      <span className="tabular-nums text-zinc-400">
                        {w.cardio.durationMin} dk • Hız {w.cardio.speedKmh} • Eğim %{w.cardio.inclinePct}
                      </span>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Muscle Group Distribution Chart */}
      <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 accent-text" />
            <h3 className="text-sm font-bold text-zinc-100">Kas Grubu Dağılımı</h3>
          </div>
          <div className="flex items-center gap-1 bg-zinc-950 border border-zinc-800 rounded-lg p-0.5 text-[11px]">
            {(['sets', 'volumeKg'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMuscleMetric(m)}
                className={`px-2 py-1 rounded-md font-medium ${
                  muscleMetric === m ? 'accent-bg' : 'text-zinc-400'
                }`}
              >
                {m === 'sets' ? 'Set' : 'Tonaj'}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-1.5">
          {([
            { k: 'week', lbl: 'Bu Hafta' },
            { k: 'month', lbl: 'Seçili Ay' },
            { k: 'all', lbl: 'Tüm Zamanlar' },
          ] as const).map((sc) => (
            <button
              key={sc.k}
              type="button"
              onClick={() => setMuscleScope(sc.k)}
              className={`flex-1 py-1.5 rounded-xl text-xs font-medium border ${
                muscleScope === sc.k
                  ? 'accent-soft-bg accent-text'
                  : 'bg-zinc-950 border-zinc-800 text-zinc-400'
              }`}
            >
              {sc.lbl}
            </button>
          ))}
        </div>

        {muscleBreakdown.length === 0 ? (
          <p className="text-xs text-zinc-500 py-6 text-center">
            Bu dönem için kas grubu verisi bulunamadı.
          </p>
        ) : (
          <div className="h-56 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <BarChart
                data={muscleBreakdown}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 4, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" horizontal={false} />
                <XAxis
                  type="number"
                  stroke="#71717a"
                  tick={{ fill: '#a1a1aa', fontSize: 11 }}
                  axisLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="muscleGroup"
                  width={68}
                  stroke="#71717a"
                  tick={{ fill: '#e4e4e7', fontSize: 11 }}
                  axisLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                  contentStyle={{
                    backgroundColor: '#18181b',
                    borderColor: '#3f3f46',
                    borderRadius: '12px',
                    fontSize: '12px',
                    color: '#fafafa',
                  }}
                  formatter={(value) => {
                    const num = Number(value ?? 0);
                    return muscleMetric === 'sets'
                      ? [`${num} Set`, 'Çalışma Seti']
                      : [`${formatNumberTR(num, 0)} kg`, 'Toplam Tonaj'];
                  }}
                />
                <Bar
                  dataKey={muscleMetric}
                  fill={accentHex}
                  radius={[0, 6, 6, 0]}
                  barSize={18}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Exercise Progression & Estimated 1RM Chart */}
      <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 accent-text" />
            <h3 className="text-sm font-bold text-zinc-100">Hareket Bazlı Gelişim & 1RM</h3>
          </div>
        </div>

        {exerciseNames.length === 0 ? (
          <p className="text-xs text-zinc-500 py-6 text-center">
            Gelişim grafiği görmek için en az bir antrenman tamamla.
          </p>
        ) : (
          <>
            <select
              value={selectedExercise}
              onChange={(e) => setSelectedExercise(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-zinc-100 focus:outline-none focus:border-zinc-600"
            >
              {exerciseNames.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>

            {exerciseKPIs && (
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2.5 rounded-xl bg-zinc-950 border border-zinc-800">
                  <p className="text-[10px] text-zinc-400">En Yüksek Kilo</p>
                  <p className="text-sm font-bold text-zinc-100 tabular-nums mt-0.5">
                    {exerciseKPIs.maxWeight} kg
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-zinc-950 border border-zinc-800">
                  <p className="text-[10px] text-zinc-400">Tahmini 1RM</p>
                  <p className="text-sm font-bold text-sky-400 tabular-nums mt-0.5">
                    {exerciseKPIs.best1RM} kg
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-zinc-950 border border-zinc-800">
                  <p className="text-[10px] text-zinc-400">Toplam Artış</p>
                  <p
                    className={`text-sm font-bold tabular-nums mt-0.5 ${
                      exerciseKPIs.deltaWeight >= 0 ? 'accent-text' : 'text-rose-400'
                    }`}
                  >
                    {exerciseKPIs.deltaWeight >= 0 ? '+' : ''}
                    {exerciseKPIs.deltaWeight} kg
                  </p>
                </div>
              </div>
            )}

            <div className="h-60 w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <LineChart
                  data={exerciseSeries}
                  margin={{ top: 8, right: 12, left: -12, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                  <XAxis
                    dataKey="label"
                    stroke="#71717a"
                    tick={{ fill: '#a1a1aa', fontSize: 11 }}
                  />
                  <YAxis
                    stroke="#71717a"
                    tick={{ fill: '#a1a1aa', fontSize: 11 }}
                    domain={['auto', 'auto']}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#18181b',
                      borderColor: '#3f3f46',
                      borderRadius: '12px',
                      fontSize: '12px',
                      color: '#fafafa',
                    }}
                    labelFormatter={(_, payload) => {
                      const pt = payload?.[0]?.payload as { date?: string; bestSetText?: string } | undefined;
                      return pt?.date ? `${formatTrDate(pt.date)} • En iyi: ${pt.bestSetText}` : '';
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="maxWeight"
                    name="Maks Ağırlık (kg)"
                    stroke={accentHex}
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: accentHex }}
                    activeDot={{ r: 6 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="estimated1RM"
                    name="Tahmini 1RM (Epley)"
                    stroke="#38bdf8"
                    strokeWidth={2}
                    strokeDasharray="4 4"
                    dot={{ r: 3, fill: '#38bdf8' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <p className="text-[11px] text-zinc-500 text-center">
              Düz çizgi: En yüksek ağırlık (kg) • Kesikli mavi çizgi: Tahmini 1RM (Epley formülü)
            </p>
          </>
        )}
      </div>
    </div>
  );
};
