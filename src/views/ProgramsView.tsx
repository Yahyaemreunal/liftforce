import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Edit3,
  Footprints,
  LayoutTemplate,
  Play,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { ExercisePickerModal } from '../components/ExercisePickerModal';
import { PROGRAM_TEMPLATES, ProgramTemplate } from '../data/templates';
import {
  AccentColor,
  ExerciseLibraryItem,
  MuscleGroup,
  ProgramDay,
  ProgramExercise,
  WeekdayKey,
} from '../types';
import { getWeekdayLabel, getWeekdayShort, WEEKDAYS } from '../utils/calculations';

interface ProgramsViewProps {
  programs: ProgramDay[];
  customExercises: ExerciseLibraryItem[];
  onSaveProgramDay: (day: ProgramDay) => void;
  onDeleteProgramDay: (dayId: string) => void;
  onReorderProgramDays: (nextPrograms: ProgramDay[]) => void;
  onStartProgramDay: (day: ProgramDay) => void;
  onApplyTemplate: (days: ProgramDay[], mode: 'append' | 'replace') => void;
  onCreateCustomExercise: (item: ExerciseLibraryItem) => void;
}

const COLOR_DOT: Record<ProgramDay['color'], string> = {
  emerald: 'bg-emerald-500',
  amber: 'bg-amber-500',
  sky: 'bg-sky-500',
  rose: 'bg-rose-500',
  violet: 'bg-violet-500',
};

const COLOR_OPTIONS: { key: ProgramDay['color']; label: string }[] = [
  { key: 'emerald', label: 'Zümrüt' },
  { key: 'sky', label: 'Mavi' },
  { key: 'amber', label: 'Turuncu' },
  { key: 'rose', label: 'Kırmızı' },
  { key: 'violet', label: 'Mor' },
];

function createBlankDay(weekday: WeekdayKey = 'mon'): ProgramDay {
  return {
    id: `prog-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    weekday,
    name: '',
    color: 'emerald' as AccentColor,
    exercises: [],
    cardio: {
      enabled: false,
      activity: 'Eğimli Yürüyüş',
      durationMin: 30,
      speedKmh: 4.0,
      inclinePct: 15,
    },
  };
}

export const ProgramsView: React.FC<ProgramsViewProps> = ({
  programs,
  customExercises,
  onSaveProgramDay,
  onDeleteProgramDay,
  onReorderProgramDays,
  onStartProgramDay,
  onApplyTemplate,
  onCreateCustomExercise,
}) => {
  const [editingDay, setEditingDay] = useState<ProgramDay | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [templatesOpen, setTemplatesOpen] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const moveDay = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= programs.length) return;
    const copy = [...programs];
    const [removed] = copy.splice(idx, 1);
    copy.splice(target, 0, removed);
    onReorderProgramDays(copy);
  };

  const duplicateDay = (day: ProgramDay) => {
    const copy: ProgramDay = {
      ...day,
      id: `prog-${Date.now().toString(36)}`,
      name: `${day.name} (Kopya)`,
      exercises: day.exercises.map((ex, i) => ({
        ...ex,
        id: `pe-${Date.now().toString(36)}-${i}`,
      })),
      cardio: { ...day.cardio },
    };
    onSaveProgramDay(copy);
  };

  const handleSaveEditor = () => {
    if (!editingDay) return;
    const trimmedName = editingDay.name.trim() || `${getWeekdayLabel(editingDay.weekday)} Antrenmanı`;
    onSaveProgramDay({ ...editingDay, name: trimmedName });
    setEditingDay(null);
  };

  const handleAddExerciseToEditing = ({
    name,
    muscleGroup,
  }: {
    name: string;
    muscleGroup: MuscleGroup;
  }) => {
    if (!editingDay) return;
    const newEx: ProgramExercise = {
      id: `pe-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      name,
      muscleGroup,
      targetSets: 3,
      targetReps: '8-12',
      defaultRestSeconds: 90,
      note: '',
    };
    setEditingDay({ ...editingDay, exercises: [...editingDay.exercises, newEx] });
  };

  const moveEditingExercise = (idx: number, dir: -1 | 1) => {
    if (!editingDay) return;
    const target = idx + dir;
    if (target < 0 || target >= editingDay.exercises.length) return;
    const copy = [...editingDay.exercises];
    const [removed] = copy.splice(idx, 1);
    copy.splice(target, 0, removed);
    setEditingDay({ ...editingDay, exercises: copy });
  };

  const applyTemplateChoice = (tpl: ProgramTemplate, mode: 'append' | 'replace') => {
    onApplyTemplate(tpl.buildDays(), mode);
    setTemplatesOpen(false);
  };

  return (
    <div className="space-y-4 pt-3.5 pb-6">
      {/* Header Actions */}
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-zinc-50">Haftalık Program</h2>
          <p className="text-xs text-zinc-400">
            İstediğin günleri seç, sınırsız gün & hareket düzenle.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setTemplatesOpen(true)}
            className="px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-semibold text-zinc-200 hover:bg-zinc-800 flex items-center gap-1.5"
          >
            <LayoutTemplate className="w-4 h-4 accent-text" />
            Şablonlar
          </button>
          <button
            type="button"
            onClick={() => setEditingDay(createBlankDay('mon'))}
            className="px-3 py-2 rounded-xl text-xs font-bold accent-bg flex items-center gap-1"
          >
            <Plus className="w-4 h-4" />
            Gün Ekle
          </button>
        </div>
      </div>

      {/* Weekly Strip Overview */}
      <div className="grid grid-cols-7 gap-1.5 p-2.5 rounded-2xl bg-zinc-900 border border-zinc-800">
        {WEEKDAYS.map((wd) => {
          const dayItems = programs.filter((p) => p.weekday === wd.key);
          return (
            <button
              key={wd.key}
              type="button"
              onClick={() => {
                if (dayItems.length === 1) {
                  setEditingDay({ ...dayItems[0], exercises: [...dayItems[0].exercises], cardio: { ...dayItems[0].cardio } });
                } else {
                  setEditingDay(createBlankDay(wd.key));
                }
              }}
              className={`py-2 rounded-xl flex flex-col items-center gap-1.5 border transition-colors ${
                dayItems.length > 0
                  ? 'bg-zinc-950 border-zinc-700/80 text-zinc-100'
                  : 'bg-zinc-950/40 border-zinc-800/50 text-zinc-500 hover:text-zinc-300'
              }`}
            >
              <span className="text-[11px] font-semibold">{wd.short}</span>
              <div className="flex items-center gap-1 h-2">
                {dayItems.length > 0 ? (
                  dayItems.slice(0, 3).map((d) => (
                    <span
                      key={d.id}
                      className={`w-1.5 h-1.5 rounded-full ${COLOR_DOT[d.color] ?? 'bg-emerald-500'}`}
                    />
                  ))
                ) : (
                  <span className="w-1 h-1 rounded-full bg-zinc-700" />
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Program Day Cards */}
      {programs.length === 0 ? (
        <div className="rounded-2xl bg-zinc-900 border border-zinc-800 p-6 text-center space-y-3">
          <p className="text-sm font-semibold text-zinc-200">Henüz program günü oluşturmadın.</p>
          <p className="text-xs text-zinc-400">
            İstersen sıfırdan gün ekle veya hazır şablonlardan (PPL, Upper/Lower, Full Body) birini tek tıkla yükle.
          </p>
          <div className="flex justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => setTemplatesOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-xs font-semibold text-zinc-200"
            >
              Hazır Şablon Seç
            </button>
            <button
              type="button"
              onClick={() => setEditingDay(createBlankDay('tue'))}
              className="px-4 py-2.5 rounded-xl text-xs font-bold accent-bg"
            >
              + İlk Günü Oluştur
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {programs.map((day, index) => (
            <div
              key={day.id}
              className="rounded-2xl bg-zinc-900 border border-zinc-800 p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                        COLOR_DOT[day.color] ?? 'bg-emerald-500'
                      }`}
                    />
                    <span className="text-xs font-semibold text-zinc-400">
                      {getWeekdayLabel(day.weekday)}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-zinc-50 mt-0.5 truncate">{day.name}</h3>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => moveDay(index, -1)}
                    className="p-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-400 disabled:opacity-30"
                    title="Yukarı Taşı"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={index === programs.length - 1}
                    onClick={() => moveDay(index, 1)}
                    className="p-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-400 disabled:opacity-30"
                    title="Aşağı Taşı"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => duplicateDay(day)}
                    className="p-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-400 hover:text-zinc-200"
                    title="Kopyala"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingDay({
                        ...day,
                        exercises: day.exercises.map((e) => ({ ...e })),
                        cardio: { ...day.cardio },
                      })
                    }
                    className="p-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-300 hover:text-white"
                    title="Düzenle"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteConfirmId(day.id)}
                    className="p-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-500 hover:text-rose-400"
                    title="Sil"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {deleteConfirmId === day.id && (
                <div className="p-2.5 rounded-xl bg-rose-950/40 border border-rose-500/30 flex items-center justify-between gap-2 text-xs">
                  <span className="text-rose-200">Bu program günü silinsin mi?</span>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => setDeleteConfirmId(null)}
                      className="px-2.5 py-1 rounded-lg bg-zinc-900 text-zinc-300"
                    >
                      İptal
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteProgramDay(day.id);
                        setDeleteConfirmId(null);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-rose-600 font-semibold text-white"
                    >
                      Sil
                    </button>
                  </div>
                </div>
              )}

              {/* Exercises Preview */}
              <div className="space-y-1.5">
                {day.exercises.length === 0 ? (
                  <p className="text-xs text-zinc-500 italic">Henüz hareket eklenmemiş.</p>
                ) : (
                  day.exercises.map((ex, i) => (
                    <div
                      key={ex.id}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-zinc-950/80 border border-zinc-800/70 text-xs"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-zinc-500 font-mono w-4">{i + 1}.</span>
                        <span className="font-medium text-zinc-200 truncate">{ex.name}</span>
                      </div>
                      <span className="text-zinc-400 font-semibold tabular-nums shrink-0">
                        {ex.targetSets} × {ex.targetReps}
                      </span>
                    </div>
                  ))
                )}
              </div>

              {day.cardio.enabled && (
                <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-zinc-950/60 border border-zinc-800/60 text-xs text-zinc-300">
                  <span className="flex items-center gap-1.5">
                    <Footprints className="w-3.5 h-3.5 accent-text" />
                    {day.cardio.activity}
                  </span>
                  <span className="tabular-nums text-zinc-400">
                    {day.cardio.durationMin} dk • Hız {day.cardio.speedKmh} • Eğim %{day.cardio.inclinePct}
                  </span>
                </div>
              )}

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    setEditingDay({
                      ...day,
                      exercises: day.exercises.map((e) => ({ ...e })),
                      cardio: { ...day.cardio },
                    })
                  }
                  className="flex-1 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs font-semibold text-zinc-200 hover:bg-zinc-800"
                >
                  Hareketleri Düzenle
                </button>
                <button
                  type="button"
                  onClick={() => onStartProgramDay(day)}
                  className="flex-1 py-2.5 rounded-xl text-xs font-bold accent-bg flex items-center justify-center gap-1.5"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Başlat
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Program Day Editor Modal */}
      {editingDay && (
        <div className="fixed top-0 inset-x-0 h-[var(--app-height)] z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-0 sm:p-4 pt-safe">
          <div className="w-full max-w-lg bg-zinc-900 border border-zinc-800 rounded-t-3xl sm:rounded-2xl max-h-[calc(100dvh-env(safe-area-inset-top)-1rem)] flex flex-col overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-4 py-3.5 border-b border-zinc-800">
              <h3 className="font-semibold text-base text-zinc-100">Program Gününü Düzenle</h3>
              <button
                type="button"
                onClick={() => setEditingDay(null)}
                className="p-2 rounded-xl text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {/* Weekday Selector */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-zinc-400">Haftanın Günü</label>
                <div className="grid grid-cols-7 gap-1.5">
                  {WEEKDAYS.map((wd) => (
                    <button
                      key={wd.key}
                      type="button"
                      onClick={() => setEditingDay({ ...editingDay, weekday: wd.key })}
                      className={`py-2 rounded-xl text-xs font-semibold border transition-colors ${
                        editingDay.weekday === wd.key
                          ? 'accent-bg border-transparent'
                          : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {wd.short}
                    </button>
                  ))}
                </div>
              </div>

              {/* Day Name & Color */}
              <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-zinc-400">
                    Antrenman Başlığı (örn. Göğüs / Ön Kol)
                  </label>
                  <input
                    type="text"
                    value={editingDay.name}
                    onChange={(e) => setEditingDay({ ...editingDay, name: e.target.value })}
                    placeholder={`${getWeekdayLabel(editingDay.weekday)} - Göğüs / Ön Kol`}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-600"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-zinc-400">Takvim Rengi</label>
                  <div className="flex items-center gap-2 h-[42px]">
                    {COLOR_OPTIONS.map((c) => (
                      <button
                        key={c.key}
                        type="button"
                        onClick={() => setEditingDay({ ...editingDay, color: c.key })}
                        title={c.label}
                        className={`w-7 h-7 rounded-full ${COLOR_DOT[c.key]} transition-transform ${
                          editingDay.color === c.key
                            ? 'ring-2 ring-white ring-offset-2 ring-offset-zinc-900 scale-110'
                            : 'opacity-60 hover:opacity-100'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Exercises List */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-zinc-400">
                    Hareketler ({editingDay.exercises.length})
                  </label>
                  <button
                    type="button"
                    onClick={() => setPickerOpen(true)}
                    className="text-xs font-semibold accent-text flex items-center gap-1"
                  >
                    <Plus className="w-4 h-4" />
                    Hareket Ekle
                  </button>
                </div>

                {editingDay.exercises.length === 0 ? (
                  <button
                    type="button"
                    onClick={() => setPickerOpen(true)}
                    className="w-full py-5 rounded-xl bg-zinc-950 border border-dashed border-zinc-800 text-xs text-zinc-400 hover:text-zinc-200"
                  >
                    + İlk hareketi seç veya özel ekle
                  </button>
                ) : (
                  <div className="space-y-2">
                    {editingDay.exercises.map((ex, idx) => (
                      <div
                        key={ex.id}
                        className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 space-y-2.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-zinc-100 truncate">
                              {idx + 1}. {ex.name}
                            </p>
                            <p className="text-[11px] text-zinc-500">{ex.muscleGroup}</p>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => moveEditingExercise(idx, -1)}
                              className="p-1.5 rounded-lg bg-zinc-900 text-zinc-400 disabled:opacity-30"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === editingDay.exercises.length - 1}
                              onClick={() => moveEditingExercise(idx, 1)}
                              className="p-1.5 rounded-lg bg-zinc-900 text-zinc-400 disabled:opacity-30"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setEditingDay({
                                  ...editingDay,
                                  exercises: editingDay.exercises.filter((e) => e.id !== ex.id),
                                })
                              }
                              className="p-1.5 rounded-lg bg-zinc-900 text-zinc-500 hover:text-rose-400"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-[10px] text-zinc-500 block mb-1">Hedef Set</label>
                            <input
                              type="number"
                              min="1"
                              max="15"
                              value={ex.targetSets}
                              onChange={(e) => {
                                const val = Math.max(1, Math.min(15, Number(e.target.value) || 1));
                                setEditingDay({
                                  ...editingDay,
                                  exercises: editingDay.exercises.map((item) =>
                                    item.id === ex.id ? { ...item, targetSets: val } : item
                                  ),
                                });
                              }}
                              className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-zinc-100"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] text-zinc-500 block mb-1">
                              Tekrar Aralığı (örn. 8-12)
                            </label>
                            <input
                              type="text"
                              value={ex.targetReps}
                              onChange={(e) =>
                                setEditingDay({
                                  ...editingDay,
                                  exercises: editingDay.exercises.map((item) =>
                                    item.id === ex.id ? { ...item, targetReps: e.target.value } : item
                                  ),
                                })
                              }
                              className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-zinc-100"
                            />
                          </div>
                        </div>

                        <input
                          type="text"
                          value={ex.note ?? ''}
                          onChange={(e) =>
                            setEditingDay({
                              ...editingDay,
                              exercises: editingDay.exercises.map((item) =>
                                item.id === ex.id ? { ...item, note: e.target.value } : item
                              ),
                            })
                          }
                          placeholder="Varsayılan hareket notu (isteğe bağlı)..."
                          className="w-full bg-zinc-900/70 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-zinc-300 placeholder:text-zinc-600"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Optional Cardio Section */}
              <div className="p-3.5 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Footprints className="w-4 h-4 accent-text" />
                    <span className="text-sm font-semibold text-zinc-100">
                      Kardiyo / Yürüyüş Bölümü
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingDay({
                        ...editingDay,
                        cardio: { ...editingDay.cardio, enabled: !editingDay.cardio.enabled },
                      })
                    }
                    className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                      editingDay.cardio.enabled
                        ? 'accent-bg border-transparent'
                        : 'bg-zinc-900 border-zinc-700 text-zinc-400'
                    }`}
                  >
                    {editingDay.cardio.enabled ? 'Açık' : 'Kapalı'}
                  </button>
                </div>

                {editingDay.cardio.enabled && (
                  <div className="space-y-2.5">
                    <input
                      type="text"
                      value={editingDay.cardio.activity}
                      onChange={(e) =>
                        setEditingDay({
                          ...editingDay,
                          cardio: { ...editingDay.cardio, activity: e.target.value },
                        })
                      }
                      placeholder="Kardiyo türü (örn. Eğimli Yürüyüş)"
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-100"
                    />
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="text-[10px] text-zinc-500 block mb-1">Süre (dk)</label>
                        <input
                          type="number"
                          min="1"
                          value={editingDay.cardio.durationMin}
                          onChange={(e) =>
                            setEditingDay({
                              ...editingDay,
                              cardio: {
                                ...editingDay.cardio,
                                durationMin: Math.max(1, Number(e.target.value) || 0),
                              },
                            })
                          }
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-zinc-100"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-zinc-500 block mb-1">Hız (km/s)</label>
                        <input
                          type="number"
                          step="0.5"
                          min="0.5"
                          value={editingDay.cardio.speedKmh}
                          onChange={(e) =>
                            setEditingDay({
                              ...editingDay,
                              cardio: {
                                ...editingDay.cardio,
                                speedKmh: Math.max(0.5, Number(e.target.value) || 0),
                              },
                            })
                          }
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-zinc-100"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-zinc-500 block mb-1">Eğim (%)</label>
                        <input
                          type="number"
                          min="0"
                          value={editingDay.cardio.inclinePct}
                          onChange={(e) =>
                            setEditingDay({
                              ...editingDay,
                              cardio: {
                                ...editingDay.cardio,
                                inclinePct: Math.max(0, Number(e.target.value) || 0),
                              },
                            })
                          }
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-zinc-100"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 pb-safe border-t border-zinc-800 flex gap-2.5 bg-zinc-900">
              <button
                type="button"
                onClick={() => setEditingDay(null)}
                className="flex-1 py-3 rounded-xl bg-zinc-950 border border-zinc-800 text-sm font-semibold text-zinc-300"
              >
                İptal
              </button>
              <button
                type="button"
                onClick={handleSaveEditor}
                className="flex-1 py-3 rounded-xl text-sm font-bold accent-bg"
              >
                Programı Kaydet
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Templates Modal */}
      {templatesOpen && (
        <div className="fixed top-0 inset-x-0 h-[var(--app-height)] z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-0 sm:p-4 pt-safe">
          <div className="w-full max-w-lg bg-zinc-900 border border-zinc-800 rounded-t-3xl sm:rounded-2xl max-h-[calc(100dvh-env(safe-area-inset-top)-1rem)] flex flex-col overflow-hidden shadow-2xl pb-safe">
            <div className="flex items-center justify-between px-4 py-3.5 border-b border-zinc-800">
              <div className="flex items-center gap-2">
                <LayoutTemplate className="w-5 h-5 accent-text" />
                <h3 className="font-semibold text-base text-zinc-100">Hazır Program Şablonları</h3>
              </div>
              <button
                type="button"
                onClick={() => setTemplatesOpen(false)}
                className="p-2 rounded-xl text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {PROGRAM_TEMPLATES.map((tpl) => (
                <div
                  key={tpl.id}
                  className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-bold text-sm text-zinc-100">{tpl.title}</h4>
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-300">
                        {tpl.frequency}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400 mt-1">{tpl.subtitle}</p>
                    <p className="text-[11px] text-zinc-500 mt-1">Seviye: {tpl.level}</p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => applyTemplateChoice(tpl, 'append')}
                      className="flex-1 py-2 rounded-xl bg-zinc-900 border border-zinc-700 text-xs font-semibold text-zinc-200 hover:bg-zinc-800"
                    >
                      Mevcutlara Ekle
                    </button>
                    <button
                      type="button"
                      onClick={() => applyTemplateChoice(tpl, 'replace')}
                      className="flex-1 py-2 rounded-xl text-xs font-bold accent-bg"
                    >
                      Programı Değiştir
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <ExercisePickerModal
        open={pickerOpen}
        customExercises={customExercises}
        onClose={() => setPickerOpen(false)}
        onSelect={handleAddExerciseToEditing}
        onCreateCustomExercise={onCreateCustomExercise}
        title="Programa Hareket Ekle"
      />
    </div>
  );
};
