import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  Database,
  Download,
  Palette,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Trash2,
  Upload,
  Volume2,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { AppSettings, AppState } from '../types';
import { exportAppDataJson, parseImportedAppData } from '../utils/storage';

interface SettingsModalProps {
  open: boolean;
  state: AppState;
  isOnline: boolean;
  canInstallPWA: boolean;
  onPromptInstallPWA: () => Promise<void>;
  onClose: () => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onImportState: (imported: AppState) => void;
  onLoadSeedData: () => void;
  onResetAllData: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  state,
  isOnline,
  canInstallPWA,
  onPromptInstallPWA,
  onClose,
  onUpdateSettings,
  onImportState,
  onLoadSeedData,
  onResetAllData,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importPreview, setImportPreview] = useState<AppState | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<'seed' | 'reset' | null>(null);

  if (!open) return null;

  const { settings } = state;

  const handleExport = () => {
    const json = exportAppDataJson(state);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const today = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `liftforce-yedek-${today}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMessage('JSON yedek dosyası indirildi.');
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setImportError(null);
    setStatusMessage(null);
    try {
      const text = await file.text();
      const parsed = parseImportedAppData(text);
      setImportPreview(parsed);
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'Dosya okunamadı.');
    }
  };

  const wakeLockSupported =
    typeof navigator !== 'undefined' && 'wakeLock' in navigator;

  return (
    <div className="fixed top-0 inset-x-0 h-[var(--app-height)] z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-0 sm:p-4 pt-safe">
      <div className="w-full max-w-lg bg-zinc-900 border border-zinc-800 rounded-t-3xl sm:rounded-2xl max-h-[calc(100dvh-env(safe-area-inset-top)-1rem)] flex flex-col overflow-hidden shadow-2xl pb-safe">
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-zinc-800">
          <h3 className="font-semibold text-base text-zinc-100">Ayarlar & Yedekleme</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-5">
          {statusMessage && (
            <div className="px-3.5 py-2.5 rounded-xl accent-soft-bg border text-xs font-medium accent-text">
              {statusMessage}
            </div>
          )}

          {/* Theme Accent */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
              <Palette className="w-4 h-4 accent-text" />
              Tema Vurgusu
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onUpdateSettings({ accentColor: 'emerald' })}
                className={`p-3 rounded-xl border flex items-center gap-2.5 text-xs font-semibold ${
                  settings.accentColor === 'emerald'
                    ? 'bg-emerald-500/15 border-emerald-500 text-emerald-300'
                    : 'bg-zinc-950 border-zinc-800 text-zinc-400'
                }`}
              >
                <span className="w-4 h-4 rounded-full bg-emerald-500 shrink-0" />
                Zümrüt Yeşili
              </button>
              <button
                type="button"
                onClick={() => onUpdateSettings({ accentColor: 'amber' })}
                className={`p-3 rounded-xl border flex items-center gap-2.5 text-xs font-semibold ${
                  settings.accentColor === 'amber'
                    ? 'bg-amber-500/15 border-amber-500 text-amber-300'
                    : 'bg-zinc-950 border-zinc-800 text-zinc-400'
                }`}
              >
                <span className="w-4 h-4 rounded-full bg-amber-500 shrink-0" />
                Kehribar Turuncu
              </button>
            </div>
          </div>

          {/* Workout Preferences */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
              <Volume2 className="w-4 h-4 accent-text" />
              Antrenman Tercihleri
            </div>

            <div className="p-3.5 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-3">
              <div>
                <label className="text-xs text-zinc-400 block mb-1.5">
                  Ağırlık + / - Artış Adımı
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {[1, 1.25, 2.5, 5].map((step) => (
                    <button
                      key={step}
                      type="button"
                      onClick={() => onUpdateSettings({ weightStep: step })}
                      className={`py-2 rounded-lg text-xs font-semibold border ${
                        settings.weightStep === step
                          ? 'accent-bg border-transparent'
                          : 'bg-zinc-900 border-zinc-800 text-zinc-300'
                      }`}
                    >
                      ±{step} kg
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs text-zinc-400 block mb-1.5">
                  Varsayılan Dinlenme Süresi
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {[60, 90, 120].map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => onUpdateSettings({ defaultRestSeconds: sec })}
                      className={`py-2 rounded-lg text-xs font-semibold border ${
                        settings.defaultRestSeconds === sec
                          ? 'accent-bg border-transparent'
                          : 'bg-zinc-900 border-zinc-800 text-zinc-300'
                      }`}
                    >
                      {sec} saniye
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <label className="flex items-center justify-between text-xs text-zinc-200 cursor-pointer">
                  <span>Dinlenme bitince sesli uyarı çal</span>
                  <input
                    type="checkbox"
                    checked={settings.soundEnabled}
                    onChange={(e) => onUpdateSettings({ soundEnabled: e.target.checked })}
                    className="w-4 h-4"
                    style={{ accentColor: 'var(--accent)' }}
                  />
                </label>
                <label className="flex items-center justify-between text-xs text-zinc-200 cursor-pointer">
                  <span>Dinlenme bitince titreşim (Vibration)</span>
                  <input
                    type="checkbox"
                    checked={settings.vibrationEnabled}
                    onChange={(e) => onUpdateSettings({ vibrationEnabled: e.target.checked })}
                    className="w-4 h-4"
                    style={{ accentColor: 'var(--accent)' }}
                  />
                </label>
                <label className="flex items-center justify-between text-xs text-zinc-200 cursor-pointer">
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 accent-text" />
                    Antrenmanda ekranı açık tut
                    {!wakeLockSupported && (
                      <span className="text-[10px] text-zinc-500">(Tarayıcı desteklemiyor)</span>
                    )}
                  </span>
                  <input
                    type="checkbox"
                    checked={settings.wakeLockEnabled}
                    onChange={(e) => onUpdateSettings({ wakeLockEnabled: e.target.checked })}
                    className="w-4 h-4"
                    style={{ accentColor: 'var(--accent)' }}
                  />
                </label>
              </div>
            </div>
          </div>

          {/* PWA & Offline Guide */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
              <Smartphone className="w-4 h-4 accent-text" />
              PWA & Çevrimdışı Kullanım
            </div>

            <div className="p-3.5 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Bağlantı Durumu:</span>
                <span
                  className={`inline-flex items-center gap-1.5 font-semibold ${
                    isOnline ? 'accent-text' : 'text-amber-300'
                  }`}
                >
                  {isOnline ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
                  {isOnline ? 'Çevrimiçi (Yerel Kayıt Aktif)' : 'Çevrimdışı Mod (LocalStorage Aktif)'}
                </span>
              </div>

              {canInstallPWA && (
                <button
                  type="button"
                  onClick={() => void onPromptInstallPWA()}
                  className="w-full py-2.5 rounded-xl font-bold accent-bg flex items-center justify-center gap-1.5"
                >
                  <Smartphone className="w-4 h-4" />
                  Uygulamayı Ana Ekrana Ekle
                </button>
              )}

              <div className="text-[11px] text-zinc-400 space-y-1 leading-relaxed pt-1">
                <p>
                  <strong className="text-zinc-200">iOS (Safari):</strong> Alt kısımdaki{' '}
                  <em>Paylaş</em> ikonuna dokunup <em>"Ana Ekrana Ekle"</em> seçeneğini seç.
                </p>
                <p>
                  <strong className="text-zinc-200">Android (Chrome):</strong> Sağ üst{' '}
                  <em>⋮ Menü</em> &gt; <em>"Ana ekrana ekle / Uygulamayı yükle"</em> adımlarını izle.
                </p>
              </div>
            </div>
          </div>

          {/* Backup & Data */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
              <Database className="w-4 h-4 accent-text" />
              Yedekleme & Veri Yönetimi
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleExport}
                className="py-3 px-3 rounded-xl bg-zinc-950 border border-zinc-800 hover:border-zinc-700 text-xs font-semibold text-zinc-100 flex items-center justify-center gap-1.5"
              >
                <Download className="w-4 h-4 accent-text" />
                JSON Dışa Aktar
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="py-3 px-3 rounded-xl bg-zinc-950 border border-zinc-800 hover:border-zinc-700 text-xs font-semibold text-zinc-100 flex items-center justify-center gap-1.5"
              >
                <Upload className="w-4 h-4 text-sky-400" />
                JSON İçe Aktar
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>

            {importError && (
              <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/30 text-xs text-rose-300">
                {importError}
              </div>
            )}

            {importPreview && (
              <div className="p-3.5 rounded-xl bg-zinc-950 border border-sky-500/40 space-y-2 text-xs">
                <p className="font-semibold text-sky-300">Yedek Dosyası Hazır:</p>
                <p className="text-zinc-300">
                  {importPreview.programs.length} program günü • {importPreview.workouts.length}{' '}
                  antrenman • {importPreview.weights.length} kilo kaydı
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setImportPreview(null)}
                    className="flex-1 py-2 rounded-lg bg-zinc-900 text-zinc-300"
                  >
                    İptal
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onImportState(importPreview);
                      setImportPreview(null);
                      setStatusMessage('Yedek başarıyla geri yüklendi.');
                    }}
                    className="flex-1 py-2 rounded-lg bg-sky-500 text-zinc-950 font-bold"
                  >
                    Onayla ve Yükle
                  </button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => setConfirmAction('seed')}
                className="py-2.5 px-3 rounded-xl bg-zinc-950 border border-zinc-800 text-xs font-medium text-zinc-300 hover:text-white flex items-center justify-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Örnek Veri Yükle
              </button>
              <button
                type="button"
                onClick={() => setConfirmAction('reset')}
                className="py-2.5 px-3 rounded-xl bg-zinc-950 border border-rose-500/30 text-xs font-medium text-rose-300 hover:bg-rose-950/30 flex items-center justify-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Verileri Sıfırla
              </button>
            </div>

            {confirmAction && (
              <div className="p-3.5 rounded-xl bg-amber-950/40 border border-amber-500/30 space-y-2 text-xs">
                <div className="flex items-center gap-2 text-amber-200 font-semibold">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>
                    {confirmAction === 'seed'
                      ? 'Mevcut veriler örnek başlangıç verileriyle değiştirilsin mi?'
                      : 'Tüm program, antrenman ve kilo verilerin kalıcı olarak silinsin mi?'}
                  </span>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmAction(null)}
                    className="flex-1 py-2 rounded-lg bg-zinc-900 text-zinc-300"
                  >
                    Vazgeç
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (confirmAction === 'seed') {
                        onLoadSeedData();
                        setStatusMessage('Örnek veriler yüklendi.');
                      } else {
                        onResetAllData();
                        setStatusMessage('Tüm veriler sıfırlandı.');
                      }
                      setConfirmAction(null);
                    }}
                    className="flex-1 py-2 rounded-lg bg-rose-600 text-white font-bold"
                  >
                    Evet, Uygula
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
