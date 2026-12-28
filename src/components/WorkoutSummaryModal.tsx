import React from 'react';
import { Award, CheckCircle2, Clock, Dumbbell, Flame, Footprints, X } from 'lucide-react';
import { WorkoutSession } from '../types';
import { formatDuration, formatNumberTR } from '../utils/device';

interface WorkoutSummaryModalProps {
  mode: 'confirm' | 'saved' | null;
  draftSummary: {
    dayName: string;
    durationSeconds: number;
    completedWorkingSets: number;
    totalWorkingSets: number;
    totalVolumeKg: number;
    prCount: number;
    prExercises: string[];
    cardioCompleted: boolean;
    cardioDurationMin: number;
  } | null;
  savedSession: WorkoutSession | null;
  onClose: () => void;
  onConfirmSave: () => void;
}

export const WorkoutSummaryModal: React.FC<WorkoutSummaryModalProps> = ({
  mode,
  draftSummary,
  savedSession,
  onClose,
  onConfirmSave,
}) => {
  if (!mode) return null;

  if (mode === 'confirm' && draftSummary) {
    const hasUnchecked = draftSummary.completedWorkingSets < draftSummary.totalWorkingSets;
    return (
      <div className="fixed top-0 inset-x-0 h-[var(--app-height)] z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-0 sm:p-4 pt-safe">
        <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-t-3xl sm:rounded-2xl overflow-hidden shadow-2xl pb-safe">
          <div className="flex items-center justify-between px-4 py-3.5 border-b border-zinc-800">
            <h3 className="font-semibold text-base text-zinc-100">Antrenmanı Bitir</h3>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="p-4 space-y-4">
            <div className="p-3.5 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-3">
              <p className="text-sm font-semibold text-zinc-100">{draftSummary.dayName}</p>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2.5 rounded-xl bg-zinc-900 border border-zinc-800">
                  <p className="text-[11px] text-zinc-400">Süre</p>
                  <p className="text-sm font-bold text-zinc-100 tabular-nums mt-0.5">
                    {formatDuration(draftSummary.durationSeconds)}
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-zinc-900 border border-zinc-800">
                  <p className="text-[11px] text-zinc-400">Setler</p>
                  <p className="text-sm font-bold text-zinc-100 tabular-nums mt-0.5">
                    {draftSummary.completedWorkingSets}/{draftSummary.totalWorkingSets}
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-zinc-900 border border-zinc-800">
                  <p className="text-[11px] text-zinc-400">Hacim</p>
                  <p className="text-sm font-bold text-zinc-100 tabular-nums mt-0.5">
                    {formatNumberTR(draftSummary.totalVolumeKg, 0)} kg
                  </p>
                </div>
              </div>
              {draftSummary.prCount > 0 && (
                <div className="flex items-center gap-2 text-xs text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-xl px-3 py-2">
                  <Award className="w-4 h-4 shrink-0" />
                  <span>
                    Bu antrenmanda <strong>{draftSummary.prCount} yeni rekor (PR)</strong> kırdın!
                  </span>
                </div>
              )}
            </div>

            {hasUnchecked && (
              <p className="text-xs text-zinc-400 bg-zinc-950/80 border border-zinc-800 rounded-xl px-3 py-2.5">
                Not: Yalnızca tamamlandı (tik) olarak işaretlenen çalışma setleri hacim ve ilerleme grafiklerine kaydedilir.
              </p>
            )}

            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-3 rounded-xl bg-zinc-950 border border-zinc-800 text-sm font-semibold text-zinc-300"
              >
                Antrenmana Dön
              </button>
              <button
                type="button"
                onClick={onConfirmSave}
                className="flex-1 py-3 rounded-xl text-sm font-semibold accent-bg"
              >
                Kaydet ve Bitir
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'saved' && savedSession) {
    const workingSets = savedSession.exercises.reduce(
      (sum, ex) => sum + ex.sets.filter((s) => s.completed && s.setType === 'working').length,
      0
    );

    return (
      <div className="fixed top-0 inset-x-0 h-[var(--app-height)] z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 pt-safe pb-safe">
        <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden shadow-2xl p-5 space-y-5">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl accent-soft-bg border mx-auto flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8 accent-text" />
            </div>
            <h3 className="text-xl font-bold text-zinc-50">Antrenman Tamamlandı!</h3>
            <p className="text-sm text-zinc-400">{savedSession.dayName} kaydedildi.</p>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="p-3.5 rounded-2xl bg-zinc-950 border border-zinc-800 flex items-center gap-3">
              <Clock className="w-5 h-5 accent-text shrink-0" />
              <div>
                <p className="text-[11px] text-zinc-400">Toplam Süre</p>
                <p className="text-base font-bold text-zinc-100 tabular-nums">
                  {formatDuration(savedSession.durationSeconds)}
                </p>
              </div>
            </div>
            <div className="p-3.5 rounded-2xl bg-zinc-950 border border-zinc-800 flex items-center gap-3">
              <Flame className="w-5 h-5 text-amber-400 shrink-0" />
              <div>
                <p className="text-[11px] text-zinc-400">Toplam Tonaj</p>
                <p className="text-base font-bold text-zinc-100 tabular-nums">
                  {formatNumberTR(savedSession.totalVolumeKg, 0)} kg
                </p>
              </div>
            </div>
            <div className="p-3.5 rounded-2xl bg-zinc-950 border border-zinc-800 flex items-center gap-3">
              <Dumbbell className="w-5 h-5 text-sky-400 shrink-0" />
              <div>
                <p className="text-[11px] text-zinc-400">Çalışma Seti</p>
                <p className="text-base font-bold text-zinc-100 tabular-nums">{workingSets} Set</p>
              </div>
            </div>
            <div className="p-3.5 rounded-2xl bg-zinc-950 border border-zinc-800 flex items-center gap-3">
              <Award className="w-5 h-5 text-amber-400 shrink-0" />
              <div>
                <p className="text-[11px] text-zinc-400">Yeni Rekor (PR)</p>
                <p className="text-base font-bold text-zinc-100 tabular-nums">{savedSession.prCount} PR</p>
              </div>
            </div>
          </div>

          {savedSession.cardio?.enabled && savedSession.cardio.completed && (
            <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-300">
              <span className="flex items-center gap-2">
                <Footprints className="w-4 h-4 accent-text" />
                {savedSession.cardio.activity}
              </span>
              <span className="font-semibold tabular-nums">
                {savedSession.cardio.durationMin} dk • Hız {savedSession.cardio.speedKmh} • Eğim %{savedSession.cardio.inclinePct}
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            className="w-full py-3.5 rounded-xl font-semibold text-sm accent-bg"
          >
            Harika, Kapat
          </button>
        </div>
      </div>
    );
  }

  return null;
};
