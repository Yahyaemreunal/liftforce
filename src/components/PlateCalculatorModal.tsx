import React, { useMemo, useState } from 'react';
import { Calculator, Minus, Plus, X } from 'lucide-react';
import { calculateBarbellPlates } from '../utils/calculations';

interface PlateCalculatorModalProps {
  open: boolean;
  initialTargetKg?: number;
  defaultBarKg: number;
  onClose: () => void;
  onApplyWeight?: (kg: number) => void;
  onChangeDefaultBar?: (barKg: number) => void;
}

const PLATE_COLORS: Record<number, string> = {
  25: 'bg-rose-600 h-20 w-4 border-rose-400',
  20: 'bg-blue-600 h-18 w-3.5 border-blue-400',
  15: 'bg-amber-500 h-16 w-3.5 border-amber-300',
  10: 'bg-emerald-600 h-14 w-3 border-emerald-400',
  5: 'bg-zinc-200 h-11 w-2.5 border-white text-zinc-950',
  2.5: 'bg-zinc-500 h-9 w-2 border-zinc-300',
  1.25: 'bg-zinc-600 h-7 w-1.5 border-zinc-400',
};

export const PlateCalculatorModal: React.FC<PlateCalculatorModalProps> = ({
  open,
  initialTargetKg = 60,
  defaultBarKg,
  onClose,
  onApplyWeight,
  onChangeDefaultBar,
}) => {
  const [targetKg, setTargetKg] = useState<number>(initialTargetKg);
  const [barKg, setBarKg] = useState<number>(defaultBarKg);

  React.useEffect(() => {
    if (open) {
      setTargetKg(initialTargetKg > 0 ? initialTargetKg : 60);
      setBarKg(defaultBarKg);
    }
  }, [open, initialTargetKg, defaultBarKg]);

  const result = useMemo(() => calculateBarbellPlates(targetKg, barKg), [targetKg, barKg]);

  if (!open) return null;

  const flatPlates: number[] = [];
  result.perSide.forEach((item) => {
    for (let i = 0; i < item.count; i++) flatPlates.push(item.weight);
  });

  return (
    <div className="fixed top-0 inset-x-0 h-[var(--app-height)] z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-0 sm:p-4 pt-safe">
      <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-t-3xl sm:rounded-2xl max-h-[calc(100dvh-env(safe-area-inset-top)-1rem)] overflow-y-auto shadow-2xl pb-safe">
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-zinc-800">
          <div className="flex items-center gap-2">
            <Calculator className="w-5 h-5 accent-text" />
            <h3 className="font-semibold text-base text-zinc-100">Barbell Plaka Hesaplayıcı</h3>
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

        <div className="p-4 space-y-4">
          {/* Target Weight */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-400">Hedef Toplam Ağırlık (Bar Dahil)</label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setTargetKg((v) => Math.max(0, Math.round((v - 2.5) * 100) / 100))}
                className="h-12 w-12 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-center text-zinc-200 active:scale-95"
              >
                <Minus className="w-5 h-5" />
              </button>
              <div className="flex-1 relative">
                <input
                  type="number"
                  step="1.25"
                  min="0"
                  value={targetKg}
                  onChange={(e) => setTargetKg(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full h-12 bg-zinc-950 border border-zinc-800 rounded-xl text-center text-xl font-bold tabular-nums text-zinc-100 focus:outline-none focus:border-zinc-600"
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-zinc-500 font-medium">
                  kg
                </span>
              </div>
              <button
                type="button"
                onClick={() => setTargetKg((v) => Math.round((v + 2.5) * 100) / 100)}
                className="h-12 w-12 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-center text-zinc-200 active:scale-95"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>
            <div className="flex gap-1.5 pt-1">
              {[40, 60, 80, 100, 120].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setTargetKg(preset)}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-medium border ${
                    targetKg === preset
                      ? 'accent-soft-bg accent-text'
                      : 'bg-zinc-950 border-zinc-800 text-zinc-400'
                  }`}
                >
                  {preset}kg
                </button>
              ))}
            </div>
          </div>

          {/* Bar Weight */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-400">Bar Ağırlığı</label>
            <div className="grid grid-cols-4 gap-2">
              {[20, 15, 10, 0].map((bw) => (
                <button
                  key={bw}
                  type="button"
                  onClick={() => {
                    setBarKg(bw);
                    onChangeDefaultBar?.(bw);
                  }}
                  className={`py-2 rounded-xl text-xs font-semibold border transition-colors ${
                    barKg === bw
                      ? 'accent-soft-bg accent-text'
                      : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {bw === 0 ? 'Sadece Plaka' : `${bw} kg Bar`}
                </button>
              ))}
            </div>
          </div>

          {/* Visual Barbell Preview */}
          <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-3">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>Tek Taraf Plaka Dizilimi</span>
              <span className="font-semibold text-zinc-200 tabular-nums">
                Toplam: {result.achievableKg} kg
              </span>
            </div>

            <div className="h-24 flex items-center justify-center px-2">
              {/* Bar shaft left */}
              <div className="w-14 h-2.5 bg-zinc-500 rounded-l-full" />
              {/* Collar */}
              <div className="w-2 h-6 bg-zinc-400 rounded-sm" />
              {/* Plates */}
              <div className="flex items-center gap-1 px-1">
                {flatPlates.length === 0 ? (
                  <span className="text-xs text-zinc-500 px-3">Plaka yok</span>
                ) : (
                  flatPlates.map((w, i) => (
                    <div
                      key={`${w}-${i}`}
                      className={`rounded-sm border flex items-center justify-center ${
                        PLATE_COLORS[w] ?? 'bg-zinc-600 h-10 w-3 border-zinc-400'
                      }`}
                      title={`${w} kg`}
                    />
                  ))
                )}
              </div>
              {/* Sleeve end */}
              <div className="w-8 h-2 bg-zinc-600 rounded-r-full" />
            </div>

            {result.perSide.length > 0 ? (
              <div className="flex flex-wrap gap-1.5 justify-center">
                {result.perSide.map((p) => (
                  <span
                    key={p.weight}
                    className="px-2.5 py-1 rounded-lg bg-zinc-900 border border-zinc-800 text-xs font-semibold text-zinc-100 tabular-nums"
                  >
                    {p.count} × {p.weight} kg
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-center text-xs text-zinc-500">
                Hedef ağırlık bar ağırlığından büyük olduğunda plakalar gösterilir.
              </p>
            )}

            {result.remainderPerSide > 0 && (
              <p className="text-center text-[11px] text-amber-400">
                En yakın standart dizilim {result.achievableKg} kg (taraf başı {result.remainderPerSide} kg fark).
              </p>
            )}
          </div>

          {onApplyWeight && (
            <button
              type="button"
              onClick={() => {
                onApplyWeight(result.achievableKg);
                onClose();
              }}
              className="w-full py-3 rounded-xl font-semibold text-sm accent-bg"
            >
              Sete {result.achievableKg} kg Olarak Uygula
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
