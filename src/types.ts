export type AccentColor = 'emerald' | 'amber';

export type WeekdayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export type MuscleGroup =
  | 'Göğüs'
  | 'Sırt'
  | 'Omuz'
  | 'Bacak'
  | 'Ön Kol'
  | 'Arka Kol'
  | 'Karın'
  | 'Kardiyo'
  | 'Diğer';

export type SetType = 'working' | 'warmup';

export interface ExerciseLibraryItem {
  id: string;
  name: string;
  aliases?: string[];
  muscleGroup: MuscleGroup;
  equipment: 'Barbell' | 'Dumbbell' | 'Makine' | 'Kablo' | 'Vücut Ağırlığı' | 'Diğer';
}

export interface ProgramExercise {
  id: string;
  name: string;
  muscleGroup: MuscleGroup;
  targetSets: number;
  targetReps: string;
  defaultRestSeconds?: number;
  note?: string;
}

export interface ProgramCardio {
  enabled: boolean;
  activity: string;
  durationMin: number;
  speedKmh: number;
  inclinePct: number;
}

export interface ProgramDay {
  id: string;
  weekday: WeekdayKey;
  name: string;
  color: AccentColor | 'sky' | 'rose' | 'violet';
  exercises: ProgramExercise[];
  cardio: ProgramCardio;
}

export interface WorkoutSet {
  id: string;
  setType: SetType;
  weightKg: number;
  reps: number;
  completed: boolean;
  completedAt?: string;
}

export interface WorkoutExerciseLog {
  id: string;
  exerciseName: string;
  muscleGroup: MuscleGroup;
  targetSets: number;
  targetReps: string;
  note: string;
  sets: WorkoutSet[];
}

export interface CardioLog {
  enabled: boolean;
  activity: string;
  durationMin: number;
  speedKmh: number;
  inclinePct: number;
  completed: boolean;
}

export interface ActiveWorkoutDraft {
  id: string;
  programDayId: string | null;
  dayName: string;
  weekday: WeekdayKey;
  date: string; // YYYY-MM-DD
  startedAt: string; // ISO
  elapsedBaseSeconds: number;
  runningSinceMs: number | null;
  exercises: WorkoutExerciseLog[];
  cardio: CardioLog;
}

export interface WorkoutSession {
  id: string;
  programDayId: string | null;
  dayName: string;
  date: string; // YYYY-MM-DD
  startedAt: string;
  completedAt: string;
  durationSeconds: number;
  exercises: WorkoutExerciseLog[];
  cardio: CardioLog | null;
  totalVolumeKg: number;
  prCount: number;
}

export interface WeightEntry {
  id: string;
  date: string; // YYYY-MM-DD
  weightKg: number;
  note?: string;
}

export interface BodyMeasurementEntry {
  id: string;
  date: string; // YYYY-MM-DD
  waistCm?: number;
  chestCm?: number;
  armCm?: number;
  hipCm?: number;
  thighCm?: number;
  note?: string;
}

export interface AppSettings {
  accentColor: AccentColor;
  weightStep: number;
  defaultRestSeconds: number;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  wakeLockEnabled: boolean;
  targetWeightKg: number | null;
  startingWeightKg: number | null;
  barbellWeightKg: number;
}

export interface AppState {
  version: number;
  settings: AppSettings;
  programs: ProgramDay[];
  activeDraft: ActiveWorkoutDraft | null;
  workouts: WorkoutSession[];
  weights: WeightEntry[];
  measurements: BodyMeasurementEntry[];
  customExercises: ExerciseLibraryItem[];
}

export type NavTab = 'workout' | 'programs' | 'progress' | 'weight';
