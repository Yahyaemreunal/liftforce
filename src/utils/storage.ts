import { createSeedState } from '../data/seedData';
import { AppSettings, AppState } from '../types';

export const STORAGE_KEY = 'liftforce_gym_pwa_v1';
const LEGACY_STORAGE_KEY = 'demirtakip_gym_pwa_v1';

export const DEFAULT_SETTINGS: AppSettings = {
  accentColor: 'emerald',
  weightStep: 2.5,
  defaultRestSeconds: 90,
  soundEnabled: true,
  vibrationEnabled: true,
  wakeLockEnabled: true,
  targetWeightKg: 76,
  startingWeightKg: null,
  barbellWeightKg: 20,
};

export function loadAppState(): AppState {
  try {
    let raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const legacy = window.localStorage.getItem(LEGACY_STORAGE_KEY);
      if (legacy) {
        const migrated = normalizeAppState(JSON.parse(legacy));
        saveAppState(migrated);
        return migrated;
      }
      const seeded = createSeedState();
      saveAppState(seeded);
      return seeded;
    }
    const parsed = JSON.parse(raw);
    return normalizeAppState(parsed);
  } catch {
    return createSeedState();
  }
}

export function saveAppState(state: AppState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // LocalStorage quota exceeded or unavailable
  }
}

export function normalizeAppState(raw: unknown): AppState {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Geçersiz veri yapısı.');
  }
  const candidate = raw as Partial<AppState> & { data?: Partial<AppState> };
  const source = candidate.data && typeof candidate.data === 'object' ? candidate.data : candidate;

  if (!Array.isArray(source.programs) || !Array.isArray(source.workouts) || !Array.isArray(source.weights)) {
    throw new Error('Yedek dosyasında programs, workouts veya weights alanları eksik.');
  }

  return {
    version: typeof source.version === 'number' ? source.version : 1,
    settings: {
      ...DEFAULT_SETTINGS,
      ...(source.settings ?? {}),
      accentColor: source.settings?.accentColor === 'amber' ? 'amber' : 'emerald',
      weightStep: typeof source.settings?.weightStep === 'number' && source.settings.weightStep > 0
        ? source.settings.weightStep
        : 2.5,
      defaultRestSeconds: typeof source.settings?.defaultRestSeconds === 'number'
        ? source.settings.defaultRestSeconds
        : 90,
      barbellWeightKg: typeof source.settings?.barbellWeightKg === 'number'
        ? source.settings.barbellWeightKg
        : 20,
    },
    programs: source.programs,
    activeDraft: source.activeDraft ?? null,
    workouts: source.workouts,
    weights: source.weights,
    measurements: Array.isArray(source.measurements) ? source.measurements : [],
    customExercises: Array.isArray(source.customExercises) ? source.customExercises : [],
  };
}

export function exportAppDataJson(state: AppState): string {
  return JSON.stringify(
    {
      app: 'LiftForce PWA',
      exportedAt: new Date().toISOString(),
      version: state.version,
      data: state,
    },
    null,
    2
  );
}

export function parseImportedAppData(rawJson: string): AppState {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    throw new Error('Dosya geçerli bir JSON formatında değil.');
  }
  return normalizeAppState(parsed);
}

export function createEmptyState(): AppState {
  return {
    version: 1,
    settings: { ...DEFAULT_SETTINGS, targetWeightKg: null, startingWeightKg: null },
    programs: [],
    activeDraft: null,
    workouts: [],
    weights: [],
    measurements: [],
    customExercises: [],
  };
}
