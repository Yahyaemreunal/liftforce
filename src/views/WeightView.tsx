import React, { useMemo, useState } from 'react';
import {
  Check,
  Edit3,
  Minus,
  Plus,
  Ruler,
  Scale,
  Target,
  Trash2,
  TrendingDown,
  TrendingUp,
  X,
} from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatDateISO } from '../data/seedData';
import { AccentColor, BodyMeasurementEntry, WeightEntry } from '../types';
import { formatTrDate, getLatestMeasurement, getWeightAnalytics } from '../utils/calculations';

interface WeightViewProps {
  weights: WeightEntry[];
  measurements: BodyMeasurementEntry[];
  targetWeightKg: number | null;
  startingWeightKg: number | null;
  accentColor: AccentColor;
  onSaveWeight: (entry: WeightEntry) => void;
  onDeleteWeight: (id: string) => void;
  onUpdateWeightTargets: (targetKg: number | null, startingKg: number | null) => void;
  onSaveMeasurement: (entry: BodyMeasurementEntry) => void;
  onDeleteMeasurement: (id: string) => void;
}

export const WeightView: React.FC<WeightViewProps> = ({
  weights,
  measurements,
  targetWeightKg,
  startingWeightKg,
  accentColor,
  onSaveWeight,
  onDeleteWeight,
  onUpdateWeightTargets,
  onSaveMeasurement,
  onDeleteMeasurement,
}) => {
  const analytics = useMemo(
    () => getWeightAnalytics(weights, targetWeightKg, startingWeightKg),
    [weights, targetWeightKg, startingWeightKg]
  );

  const [editingId, setEditingId] = useState<string | null>(null);
  const [dateInput, setDateInput] = useState<string>(() => formatDateISO(new Date()));
  const [weightInput, setWeightInput] = useState<number>(() => analytics.latest?.weightKg ?? 80);
  const [noteInput, setNoteInput] = useState<string>('');

  const [editingGoal, setEditingGoal] = useState(false);
  const [goalDraft, setGoalDraft] = useState<string>(
    targetWeightKg !== null ? String(targetWeightKg) : ''
  );
  const [startDraft, setStartDraft] = useState<string>(
    startingWeightKg !== null ? String(startingWeightKg) : ''
  );

  const [avgTab, setAvgTab] = useState<'weekly' | 'monthly'>('weekly');
  const [showMeasurements, setShowMeasurements] = useState(false);
  const [measDate, setMeasDate] = useState<string>(() => formatDateISO(new Date()));
  const [waistCm, setWaistCm] = useState<string>('');
  const [chestCm, setChestCm] = useState<string>('');
  const [armCm, setArmCm] = useState<string>('');
  const [hipCm, setHipCm] = useState<string>('');
  const [thighCm, setThighCm] = useState<string>('');
  const [measNote, setMeasNote] = useState<string>('');

  const accentHex = accentColor === 'amber' ? '#f59e0b' : '#10b981';

  const handleSubmitWeight = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dateInput || weightInput <= 0) return;
    onSaveWeight({
      id: editingId ?? `w-${Date.now().toString(36)}`,
      date: dateInput,
      weightKg: Math.round(weightInput * 10) / 10,
      note: noteInput.trim() || undefined,
    });
    setEditingId(null);
    setNoteInput('');
    setDateInput(formatDateISO(new Date()));
  };

  const handleStartEdit = (entry: WeightEntry) => {
    setEditingId(entry.id);
    setDateInput(entry.date);
    setWeightInput(entry.weightKg);
    setNoteInput(entry.note ?? '');
  };

  const handleSaveTargets = () => {
    const tVal = goalDraft.trim() ? Number(goalDraft) : null;
    const sVal = startDraft.trim() ? Number(startDraft) : null;
    onUpdateWeightTargets(
      tVal && tVal > 0 ? Math.round(tVal * 10) / 10 : null,
      sVal && sVal > 0 ? Math.round(sVal * 10) / 10 : null
    );
    setEditingGoal(false);
  };

  const handleSubmitMeasurement = (e: React.FormEvent) => {
    e.preventDefault();
    const w = waistCm ? Number(waistCm) : undefined;
    const c = chestCm ? Number(chestCm) : undefined;
    const a = armCm ? Number(armCm) : undefined;
    const h = hipCm ? Number(hipCm) : undefined;
    const t = thighCm ? Number(thighCm) : undefined;
    if (!w && !c && !a && !h && !t) return;
    onSaveMeasurement({
      id: `meas-${Date.now().toString(36)}`,
      date: measDate,
      waistCm: w,
      chestCm: c,
      armCm: a,
      hipCm: h,
      thighCm: t,
      note: measNote.trim() || undefined,
    });
    setWaistCm('');
    setChestCm('');
    setArmCm('');
    setHipCm('');
    setThighCm('');
    setMeasNote('');
  };

  const sortedMeasurements = useMemo(
    () => [...measurements].sort((a, b) => b.date.localeCompare(a.date)),
    [measurements]
  );
  const latestMeas = useMemo(() => getLatestMeasurement(measurements), [measurements]);

  const reversedWeights = useMemo(() => [...analytics.sorted].reverse(), [analytics.sorted]);

  return (
    <div className="space-y-5 pt-3.5 pb-6">
      {/* Header + Target Progress Card */}
      <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-4 space-y-3.5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-xs font-medium text-zinc-400">Güncel Vücut Ağırlığı</p>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="text-3xl font-extrabold text-zinc-50 tabular-nums">
                {analytics.latest ? `${analytics.latest.weightKg} kg` : '—'}
              </span>
              {analytics.totalChangeKg !== null && (
                <span
                  className={`text-xs font-semibold px-2 py-0.5 rounded-full tabular-nums ${
                    analytics.totalChangeKg <= 0
                      ? 'accent-soft-bg accent-text'
                      : 'bg-amber-500/15 text-amber-300'
                  }`}
                >
                  {analytics.totalChangeKg > 0 ? '+' : ''}
                  {analytics.totalChangeKg} kg
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setGoalDraft(targetWeightKg !== null ? String(targetWeightKg) : '');
              setStartDraft(
                (startingWeightKg ?? analytics.startWeightKg) !== null
                  ? String(startingWeightKg ?? analytics.startWeightKg)
                  : ''
              );
              setEditingGoal((v) => !v);
            }}
            className="px-3 py-1.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs font-semibold text-zinc-300 hover:text-white flex items-center gap-1.5"
          >
            <Target className="w-3.5 h-3.5 accent-text" />
            {targetWeightKg !== null ? `Hedef: ${targetWeightKg} kg` : 'Hedef Belirle'}
          </button>
        </div>

        {editingGoal && (
          <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 space-y-2.5">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[11px] text-zinc-400 block mb-1">Hedef Kilo (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  value={goalDraft}
                  onChange={(e) => setGoalDraft(e.target.value)}
                  placeholder="örn. 76.0"
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-100"
                />
              </div>
              <div>
                <label className="text-[11px] text-zinc-400 block mb-1">Başlangıç (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  value={startDraft}
                  onChange={(e) => setStartDraft(e.target.value)}
                  placeholder="Otomatik ilk kayıt"
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-100"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  onUpdateWeightTargets(null, null);
                  setEditingGoal(false);
                }}
                className="px-3 py-2 rounded-lg bg-zinc-900 text-xs text-zinc-400"
              >
                Hedefi Kaldır
              </button>
              <button
                type="button"
                onClick={handleSaveTargets}
                className="flex-1 py-2 rounded-lg text-xs font-bold accent-bg"
              >
                Hedefi Kaydet
              </button>
            </div>
          </div>
        )}

        {/* Target Progress Bar */}
        {targetWeightKg !== null && analytics.latest && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-400">
                {analytics.targetReached
                  ? 'Hedef kiloya ulaşıldı!'
                  : `Hedefe kalan: ${Math.abs(analytics.remainingToTargetKg ?? 0)} kg`}
              </span>
              <span className="font-bold accent-text tabular-nums">%{analytics.progressPercent}</span>
            </div>
            <div className="w-full h-2.5 bg-zinc-950 border border-zinc-800 rounded-full overflow-hidden">
              <div
                className="h-full accent-bg transition-all duration-500"
                style={{ width: `${analytics.progressPercent}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-zinc-500 tabular-nums">
              <span>Başlangıç: {analytics.startWeightKg ?? analytics.latest.weightKg} kg</span>
              <span>Hedef: {targetWeightKg} kg</span>
            </div>
          </div>
        )}
      </div>

      {/* Add / Edit Weight Form */}
      <form
        onSubmit={handleSubmitWeight}
        className="rounded-2xl bg-zinc-900 border border-zinc-800 p-4 space-y-3 overflow-hidden"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Scale className="w-4 h-4 accent-text" />
            <h3 className="text-sm font-bold text-zinc-100">
              {editingId ? 'Kilo Kaydını Düzenle' : 'Yeni Tartım Ekle'}
            </h3>
          </div>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setNoteInput('');
                setDateInput(formatDateISO(new Date()));
              }}
              className="text-xs text-zinc-400 hover:text-zinc-200 flex items-center gap-1"
            >
              <X className="w-3.5 h-3.5" />
              Vazgeç
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div className="min-w-0">
            <label className="text-[11px] text-zinc-400 block mb-1">Tarih</label>
            <input
              type="date"
              value={dateInput}
              onChange={(e) => setDateInput(e.target.value)}
              className="block w-full min-w-0 max-w-full box-border appearance-none h-11 bg-zinc-950 border border-zinc-800 rounded-xl px-3 text-sm text-zinc-100 text-left focus:outline-none focus:border-zinc-600"
            />
          </div>

          <div className="min-w-0">
            <label className="text-[11px] text-zinc-400 block mb-1">Kilo (kg)</label>
            <div className="flex items-center h-11 bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden">
              <button
                type="button"
                onClick={() => setWeightInput((v) => Math.max(20, Math.round((v - 0.1) * 10) / 10))}
                className="w-11 h-full flex items-center justify-center text-zinc-300 hover:bg-zinc-900"
              >
                <Minus className="w-4 h-4" />
              </button>
              <input
                type="number"
                step="0.1"
                min="20"
                max="300"
                value={weightInput}
                onChange={(e) => setWeightInput(Number(e.target.value) || 0)}
                className="w-full bg-transparent text-center font-bold text-base tabular-nums text-zinc-100 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setWeightInput((v) => Math.min(300, Math.round((v + 0.1) * 10) / 10))}
                className="w-11 h-full flex items-center justify-center text-zinc-300 hover:bg-zinc-900"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={noteInput}
            onChange={(e) => setNoteInput(e.target.value)}
            placeholder="Not (örn. sabah aç karnına)..."
            className="flex-1 min-w-0 bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-600"
          />
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl font-bold text-xs accent-bg flex items-center gap-1.5 shrink-0"
          >
            <Check className="w-4 h-4" />
            {editingId ? 'Güncelle' : 'Kaydet'}
          </button>
        </div>
      </form>

      {/* Weekly / Monthly Diff + Trend Line Chart */}
      <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-4 space-y-3">
        <div className="grid grid-cols-2 gap-2.5">
          <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800">
            <p className="text-[11px] text-zinc-400">Haftalık Fark</p>
            <div className="flex items-center gap-1.5 mt-0.5">
              {analytics.weeklyDiffKg !== null && analytics.weeklyDiffKg <= 0 ? (
                <TrendingDown className="w-4 h-4 accent-text" />
              ) : (
                <TrendingUp className="w-4 h-4 text-amber-400" />
              )}
              <span className="text-base font-bold text-zinc-100 tabular-nums">
                {analytics.weeklyDiffKg === null
                  ? '—'
                  : `${analytics.weeklyDiffKg > 0 ? '+' : ''}${analytics.weeklyDiffKg} kg`}
              </span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800">
            <p className="text-[11px] text-zinc-400">Aylık Fark</p>
            <div className="flex items-center gap-1.5 mt-0.5">
              {analytics.monthlyDiffKg !== null && analytics.monthlyDiffKg <= 0 ? (
                <TrendingDown className="w-4 h-4 accent-text" />
              ) : (
                <TrendingUp className="w-4 h-4 text-amber-400" />
              )}
              <span className="text-base font-bold text-zinc-100 tabular-nums">
                {analytics.monthlyDiffKg === null
                  ? '—'
                  : `${analytics.monthlyDiffKg > 0 ? '+' : ''}${analytics.monthlyDiffKg} kg`}
              </span>
            </div>
          </div>
        </div>

        {analytics.chartSeries.length === 0 ? (
          <p className="text-xs text-zinc-500 text-center py-6">
            Kilo grafiği için en az 1 kayıt ekle.
          </p>
        ) : (
          <>
            <div className="h-56 w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <LineChart
                  data={analytics.chartSeries}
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
                    domain={['dataMin - 1', 'dataMax + 1']}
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
                      const pt = payload?.[0]?.payload as { date?: string } | undefined;
                      return pt?.date ? formatTrDate(pt.date) : '';
                    }}
                  />
                  {targetWeightKg !== null && (
                    <ReferenceLine
                      y={targetWeightKg}
                      stroke="#71717a"
                      strokeDasharray="4 4"
                      label={{
                        value: `Hedef ${targetWeightKg}`,
                        position: 'insideTopRight',
                        fill: '#a1a1aa',
                        fontSize: 10,
                      }}
                    />
                  )}
                  <Line
                    type="monotone"
                    dataKey="weightKg"
                    name="Tartım (kg)"
                    stroke={accentHex}
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: accentHex }}
                  />
                  <Line
                    type="monotone"
                    dataKey="weeklyAvgKg"
                    name="Haftalık Ort. (kg)"
                    stroke="#38bdf8"
                    strokeWidth={2}
                    strokeDasharray="4 4"
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <p className="text-[11px] text-zinc-500 text-center">
              Düz çizgi: Tartım (kg) • Kesikli mavi çizgi: Haftalık ortalama trendi
            </p>
          </>
        )}

        {/* Weekly / Monthly Averages Table */}
        {(analytics.weeklyAverages.length > 0 || analytics.monthlyAverages.length > 0) && (
          <div className="pt-2 border-t border-zinc-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-300">Dönemsel Ortalamalar</span>
              <div className="flex gap-1 bg-zinc-950 border border-zinc-800 rounded-lg p-0.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => setAvgTab('weekly')}
                  className={`px-2.5 py-1 rounded-md font-medium ${
                    avgTab === 'weekly' ? 'accent-bg' : 'text-zinc-400'
                  }`}
                >
                  Haftalık
                </button>
                <button
                  type="button"
                  onClick={() => setAvgTab('monthly')}
                  className={`px-2.5 py-1 rounded-md font-medium ${
                    avgTab === 'monthly' ? 'accent-bg' : 'text-zinc-400'
                  }`}
                >
                  Aylık
                </button>
              </div>
            </div>

            <div className="space-y-1.5 max-h-40 overflow-y-auto">
              {(avgTab === 'weekly'
                ? [...analytics.weeklyAverages].reverse()
                : [...analytics.monthlyAverages].reverse()
              ).map((row) => (
                <div
                  key={row.periodKey}
                  className="flex items-center justify-between px-3 py-2 rounded-xl bg-zinc-950/80 border border-zinc-800/70 text-xs"
                >
                  <span className="text-zinc-300">
                    {avgTab === 'weekly' ? `${row.label} haftası` : row.label}{' '}
                    <span className="text-zinc-500">({row.count} ölçüm)</span>
                  </span>
                  <div className="flex items-center gap-2 tabular-nums">
                    <span className="font-bold text-zinc-100">{row.avgKg} kg</span>
                    {row.diffFromPrevKg !== null && (
                      <span
                        className={`text-[11px] font-semibold ${
                          row.diffFromPrevKg <= 0 ? 'accent-text' : 'text-amber-400'
                        }`}
                      >
                        ({row.diffFromPrevKg > 0 ? '+' : ''}
                        {row.diffFromPrevKg})
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Optional Body Measurements Section */}
      <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-4 space-y-3">
        <button
          type="button"
          onClick={() => setShowMeasurements((v) => !v)}
          className="w-full flex items-center justify-between text-left"
        >
          <div className="flex items-center gap-2">
            <Ruler className="w-4 h-4 accent-text" />
            <div>
              <h3 className="text-sm font-bold text-zinc-100">Vücut Ölçümleri (İsteğe Bağlı)</h3>
              <p className="text-[11px] text-zinc-400">
                {latestMeas
                  ? `Son ölçüm (${formatTrDate(latestMeas.date)}): ${
                      latestMeas.waistCm ? `Bel ${latestMeas.waistCm} cm` : ''
                    }${latestMeas.chestCm ? ` • Göğüs ${latestMeas.chestCm} cm` : ''}${
                      latestMeas.armCm ? ` • Kol ${latestMeas.armCm} cm` : ''
                    }`
                  : 'Bel, göğüs, kol, kalça ve bacak çevresi takibi'}
              </p>
            </div>
          </div>
          <span className="text-xs font-semibold accent-text">
            {showMeasurements ? 'Gizle' : 'Aç'}
          </span>
        </button>

        {showMeasurements && (
          <div className="pt-2 border-t border-zinc-800 space-y-3">
            <form onSubmit={handleSubmitMeasurement} className="space-y-2.5 overflow-hidden">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                <div className="min-w-0">
                  <label className="text-[10px] text-zinc-400 block mb-1">Tarih</label>
                  <input
                    type="date"
                    value={measDate}
                    onChange={(e) => setMeasDate(e.target.value)}
                    className="block w-full min-w-0 max-w-full box-border appearance-none bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-2 text-xs text-zinc-100 text-left"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-zinc-400 block mb-1">Bel (cm)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={waistCm}
                    onChange={(e) => setWaistCm(e.target.value)}
                    placeholder="88.0"
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-2 text-xs text-zinc-100"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-zinc-400 block mb-1">Göğüs (cm)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={chestCm}
                    onChange={(e) => setChestCm(e.target.value)}
                    placeholder="104.0"
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-2 text-xs text-zinc-100"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-zinc-400 block mb-1">Kol (cm)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={armCm}
                    onChange={(e) => setArmCm(e.target.value)}
                    placeholder="37.5"
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-2 text-xs text-zinc-100"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-zinc-400 block mb-1">Kalça (cm)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={hipCm}
                    onChange={(e) => setHipCm(e.target.value)}
                    placeholder="98.0"
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-2 text-xs text-zinc-100"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-zinc-400 block mb-1">Bacak (cm)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={thighCm}
                    onChange={(e) => setThighCm(e.target.value)}
                    placeholder="58.0"
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-2 text-xs text-zinc-100"
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={measNote}
                  onChange={(e) => setMeasNote(e.target.value)}
                  placeholder="Ölçüm notu..."
                  className="flex-1 bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-2 text-xs text-zinc-200"
                />
                <button type="submit" className="px-4 py-2 rounded-lg text-xs font-bold accent-bg">
                  Ekle
                </button>
              </div>
            </form>

            {sortedMeasurements.length > 0 && (
              <div className="space-y-1.5">
                {sortedMeasurements.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-zinc-200">{formatTrDate(m.date)}</p>
                      <p className="text-zinc-400 mt-0.5 tabular-nums">
                        {[
                          m.waistCm ? `Bel ${m.waistCm}` : null,
                          m.chestCm ? `Göğüs ${m.chestCm}` : null,
                          m.armCm ? `Kol ${m.armCm}` : null,
                          m.hipCm ? `Kalça ${m.hipCm}` : null,
                          m.thighCm ? `Bacak ${m.thighCm}` : null,
                        ]
                          .filter(Boolean)
                          .join(' • ')}{' '}
                        cm
                      </p>
                      {m.note && <p className="text-[11px] text-zinc-500 italic">{m.note}</p>}
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteMeasurement(m.id)}
                      className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Weight History List */}
      <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-4 space-y-3">
        <h3 className="text-sm font-bold text-zinc-100">
          Kilo Geçmişi ({reversedWeights.length})
        </h3>

        {reversedWeights.length === 0 ? (
          <p className="text-xs text-zinc-500 text-center py-4">Henüz kilo kaydı yok.</p>
        ) : (
          <div className="space-y-2">
            {reversedWeights.map((entry, idx) => {
              const prevEntry = reversedWeights[idx + 1];
              const diff = prevEntry
                ? Math.round((entry.weightKg - prevEntry.weightKg) * 10) / 10
                : null;
              return (
                <div
                  key={entry.id}
                  className="flex items-center justify-between gap-2 p-3 rounded-xl bg-zinc-950 border border-zinc-800/80"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-zinc-100 tabular-nums">
                        {entry.weightKg} kg
                      </span>
                      {diff !== null && (
                        <span
                          className={`text-[11px] font-semibold tabular-nums ${
                            diff < 0
                              ? 'accent-text'
                              : diff > 0
                              ? 'text-amber-400'
                              : 'text-zinc-500'
                          }`}
                        >
                          {diff > 0 ? `+${diff}` : diff} kg
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      {formatTrDate(entry.date)}
                      {entry.note ? ` • ${entry.note}` : ''}
                    </p>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleStartEdit(entry)}
                      className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-zinc-100"
                      title="Düzenle"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteWeight(entry.id)}
                      className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-500 hover:text-rose-400"
                      title="Sil"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
