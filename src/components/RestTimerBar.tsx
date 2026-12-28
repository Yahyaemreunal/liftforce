import React from 'react';
import { BellRing, Minus, Plus, Timer, X } from 'lucide-react';
import { formatDuration } from '../utils/device';

interface RestTimerBarProps {
  remainingSeconds: number;
  totalSeconds: number;
  isActive: boolean;
  justFinished: boolean;
  onSelectPreset: (seconds: number) => void;
  onAdjust: (deltaSeconds: number) => void;
  onDismiss: () => void;
}

export const RestTimerBar: React.FC<RestTimerBarProps> = ({
  remainingSeconds,
  totalSeconds,
  isActive,
  justFinished,
  onSelectPreset,
  onAdjust,
  onDismiss,
}) => {
  if (!isActive && !justFinished) return null;

  const progressPct =
    totalSeconds > 0 ? Math.max(0, Math.min(100, (remainingSeconds / totalSeconds) * 100)) : 0;

  return (
    <div className="absolute bottom-[calc(4.25rem+env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 w-[calc(100%-1.5rem)] max-w-lg z-40">
      <div
        className={`rounded-2xl border shadow-2xl backdrop-blur-md p-3 transition-all ${
          justFinished
            ? 'bg-zinc-900/95 border-[var(--accent)] ring-1 ring-[var(--accent)]'
            : 'bg-zinc-900/95 border-zinc-700/80'
        }`}
      >
        {/* Thin Progress Line */}
        {!justFinished && (
          <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden mb-2.5">
            <div
              className="h-full accent-bg transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        )}

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                justFinished ? 'accent-bg animate-pulse' : 'accent-soft-bg accent-text'
              }`}
            >
              {justFinished ? <BellRing className="w-5 h-5" /> : <Timer className="w-5 h-5" />}
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-zinc-400 font-medium">
                {justFinished ? 'Dinlenme Bitti!' : 'Dinlenme Sayacı'}
              </p>
              <p className="text-lg font-bold tabular-nums leading-tight text-zinc-50">
                {justFinished ? 'Sıradaki Sete Hazır' : formatDuration(remainingSeconds)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {!justFinished && (
              <>
                <button
                  type="button"
                  onClick={() => onAdjust(-15)}
                  className="px-2 py-1.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs font-semibold text-zinc-300 hover:text-white flex items-center gap-0.5 active:scale-95"
                >
                  <Minus className="w-3 h-3" />15s
                </button>
                <button
                  type="button"
                  onClick={() => onAdjust(15)}
                  className="px-2 py-1.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs font-semibold text-zinc-300 hover:text-white flex items-center gap-0.5 active:scale-95"
                >
                  <Plus className="w-3 h-3" />15s
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onDismiss}
              className="p-2 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-400 hover:text-zinc-100"
              aria-label="Sayacı Kapat"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Quick presets 60 / 90 / 120 */}
        <div className="flex items-center gap-1.5 mt-2.5">
          {[60, 90, 120].map((sec) => {
            const active = totalSeconds === sec && isActive;
            return (
              <button
                key={sec}
                type="button"
                onClick={() => onSelectPreset(sec)}
                className={`flex-1 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                  active
                    ? 'accent-soft-bg accent-text'
                    : 'bg-zinc-950/90 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {sec}s
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
