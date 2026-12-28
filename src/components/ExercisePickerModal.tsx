import React, { useMemo, useState } from 'react';
import { Dumbbell, Plus, Search, X } from 'lucide-react';
import { BUILTIN_EXERCISES, MUSCLE_GROUPS } from '../data/exerciseLibrary';
import { ExerciseLibraryItem, MuscleGroup } from '../types';

interface ExercisePickerModalProps {
  open: boolean;
  customExercises: ExerciseLibraryItem[];
  onClose: () => void;
  onSelect: (exercise: { name: string; muscleGroup: MuscleGroup }) => void;
  onCreateCustomExercise: (item: ExerciseLibraryItem) => void;
  title?: string;
}

export const ExercisePickerModal: React.FC<ExercisePickerModalProps> = ({
  open,
  customExercises,
  onClose,
  onSelect,
  onCreateCustomExercise,
  title = 'Hareket Seç veya Ekle',
}) => {
  const [query, setQuery] = useState('');
  const [selectedMuscle, setSelectedMuscle] = useState<MuscleGroup | 'Tümü'>('Tümü');
  const [customMuscle, setCustomMuscle] = useState<MuscleGroup>('Göğüs');

  const allExercises = useMemo(
    () => [...customExercises, ...BUILTIN_EXERCISES],
    [customExercises]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allExercises.filter((item) => {
      if (selectedMuscle !== 'Tümü' && item.muscleGroup !== selectedMuscle) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.muscleGroup.toLowerCase().includes(q) ||
        item.aliases?.some((a) => a.toLowerCase().includes(q))
      );
    });
  }, [allExercises, query, selectedMuscle]);

  const exactMatchExists = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return allExercises.some((item) => item.name.toLowerCase() === q);
  }, [allExercises, query]);

  if (!open) return null;

  const handleAddCustom = () => {
    const cleanName = query.trim();
    if (!cleanName) return;
    const mg = selectedMuscle !== 'Tümü' ? selectedMuscle : customMuscle;
    const newItem: ExerciseLibraryItem = {
      id: `custom-${Date.now().toString(36)}`,
      name: cleanName,
      muscleGroup: mg,
      equipment: 'Diğer',
    };
    onCreateCustomExercise(newItem);
    onSelect({ name: cleanName, muscleGroup: mg });
    setQuery('');
    onClose();
  };

  return (
    <div className="fixed top-0 inset-x-0 h-[var(--app-height)] z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-0 sm:p-4 pt-safe">
      <div className="w-full max-w-lg bg-zinc-900 border border-zinc-800 rounded-t-3xl sm:rounded-2xl max-h-[calc(100dvh-env(safe-area-inset-top)-1rem)] flex flex-col overflow-hidden shadow-2xl pb-safe">
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-zinc-800">
          <div className="flex items-center gap-2">
            <Dumbbell className="w-5 h-5 accent-text" />
            <h3 className="font-semibold text-base text-zinc-100">{title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800"
            aria-label="Kapat"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-3 space-y-2.5 border-b border-zinc-800/80 bg-zinc-900/95">
          <div className="relative">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Hareket ara (örn. Bench, Sırt, Curl)..."
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-10 pr-9 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-zinc-600"
              autoFocus
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-zinc-500 hover:text-zinc-200"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {(['Tümü', ...MUSCLE_GROUPS.filter((m) => m !== 'Kardiyo')] as const).map((mg) => {
              const active = selectedMuscle === mg;
              return (
                <button
                  key={mg}
                  type="button"
                  onClick={() => setSelectedMuscle(mg)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors border ${
                    active
                      ? 'accent-soft-bg accent-text'
                      : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {mg}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {!exactMatchExists && query.trim().length >= 2 && (
            <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs text-zinc-400">Listede yok mu? Özel hareket ekle:</p>
                  <p className="text-sm font-semibold text-zinc-100">"{query.trim()}"</p>
                </div>
                <select
                  value={selectedMuscle !== 'Tümü' ? selectedMuscle : customMuscle}
                  onChange={(e) => setCustomMuscle(e.target.value as MuscleGroup)}
                  className="bg-zinc-900 border border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs text-zinc-200"
                >
                  {MUSCLE_GROUPS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={handleAddCustom}
                className="w-full py-2.5 rounded-xl font-semibold text-sm accent-bg flex items-center justify-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                Özel Hareket Olarak Ekle
              </button>
            </div>
          )}

          {filtered.length === 0 ? (
            <div className="py-10 text-center text-sm text-zinc-500">
              Eşleşen hareket bulunamadı. Yukarıdan özel hareket ekleyebilirsin.
            </div>
          ) : (
            filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelect({ name: item.name, muscleGroup: item.muscleGroup });
                  setQuery('');
                  onClose();
                }}
                className="w-full text-left px-3.5 py-3 rounded-xl bg-zinc-950/70 hover:bg-zinc-800/80 border border-zinc-800/80 flex items-center justify-between gap-3 transition-colors"
              >
                <div>
                  <p className="text-sm font-medium text-zinc-100">{item.name}</p>
                  <p className="text-xs text-zinc-500 mt-0.5">{item.equipment}</p>
                </div>
                <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-300">
                  {item.muscleGroup}
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
