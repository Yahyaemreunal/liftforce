import {
  AppState,
  BodyMeasurementEntry,
  ProgramDay,
  WeightEntry,
  WorkoutExerciseLog,
  WorkoutSession,
} from '../types';

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function formatDateISO(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

function addDays(base: Date, delta: number): Date {
  const copy = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  copy.setDate(copy.getDate() + delta);
  return copy;
}

function calcWorkingVolume(exercises: WorkoutExerciseLog[]): number {
  return exercises.reduce((sum, ex) => {
    return (
      sum +
      ex.sets.reduce((s, set) => {
        if (set.completed && set.setType === 'working') {
          return s + set.weightKg * set.reps;
        }
        return s;
      }, 0)
    );
  }, 0);
}

export function createSeedState(referenceDate = new Date()): AppState {
  const today = new Date(referenceDate.getFullYear(), referenceDate.getMonth(), referenceDate.getDate());

  const programs: ProgramDay[] = [
    {
      id: 'prog-tue-chest',
      weekday: 'tue',
      name: 'Göğüs / Ön Kol',
      color: 'emerald',
      exercises: [
        {
          id: 'pe-1',
          name: 'Bench Press',
          muscleGroup: 'Göğüs',
          targetSets: 3,
          targetReps: '8-10',
          defaultRestSeconds: 90,
          note: 'Kürek kemiklerini sehpaya kilitle',
        },
        {
          id: 'pe-2',
          name: 'Incline Dumbbell Press',
          muscleGroup: 'Göğüs',
          targetSets: 3,
          targetReps: '8-12',
          defaultRestSeconds: 90,
          note: 'Sehpa 30° eğimde',
        },
        {
          id: 'pe-3',
          name: 'Cable Fly / Crossover',
          muscleGroup: 'Göğüs',
          targetSets: 3,
          targetReps: '12-15',
          defaultRestSeconds: 60,
          note: 'Tepe noktada 1 sn sıkıştır',
        },
        {
          id: 'pe-4',
          name: 'Barbell Biceps Curl',
          muscleGroup: 'Ön Kol',
          targetSets: 3,
          targetReps: '8-12',
          defaultRestSeconds: 60,
          note: 'Dirsekleri vücuda sabitle',
        },
        {
          id: 'pe-5',
          name: 'Hammer Curl',
          muscleGroup: 'Ön Kol',
          targetSets: 3,
          targetReps: '10-12',
          defaultRestSeconds: 60,
          note: 'Kontrollü iniş',
        },
      ],
      cardio: {
        enabled: true,
        activity: 'Eğimli Yürüyüş',
        durationMin: 30,
        speedKmh: 4.0,
        inclinePct: 15,
      },
    },
    {
      id: 'prog-fri-back',
      weekday: 'fri',
      name: 'Sırt / Arka Kol',
      color: 'sky',
      exercises: [
        {
          id: 'pe-6',
          name: 'Lat Pulldown',
          muscleGroup: 'Sırt',
          targetSets: 3,
          targetReps: '8-12',
          defaultRestSeconds: 90,
          note: 'Koltuk 3. kademe, omuzları aşağı bas',
        },
        {
          id: 'pe-7',
          name: 'Seated Cable Row',
          muscleGroup: 'Sırt',
          targetSets: 3,
          targetReps: '10-12',
          defaultRestSeconds: 90,
          note: 'Gövdeyi aşırı sallama',
        },
        {
          id: 'pe-8',
          name: 'Face Pull',
          muscleGroup: 'Omuz',
          targetSets: 3,
          targetReps: '12-15',
          defaultRestSeconds: 60,
          note: 'Alna doğru çek, dış rotasyon',
        },
        {
          id: 'pe-9',
          name: 'Triceps Rope Pushdown',
          muscleGroup: 'Arka Kol',
          targetSets: 3,
          targetReps: '10-15',
          defaultRestSeconds: 60,
          note: 'Altta halatı iki yana aç',
        },
      ],
      cardio: {
        enabled: true,
        activity: 'Eğimli Yürüyüş',
        durationMin: 30,
        speedKmh: 4.0,
        inclinePct: 20,
      },
    },
    {
      id: 'prog-sun-legs',
      weekday: 'sun',
      name: 'Bacak & Omuz',
      color: 'amber',
      exercises: [
        {
          id: 'pe-10',
          name: 'Barbell Squat',
          muscleGroup: 'Bacak',
          targetSets: 3,
          targetReps: '6-10',
          defaultRestSeconds: 120,
          note: 'Isınma sonrası çalışma setleri',
        },
        {
          id: 'pe-11',
          name: 'Leg Press',
          muscleGroup: 'Bacak',
          targetSets: 3,
          targetReps: '10-12',
          defaultRestSeconds: 90,
          note: 'Dizleri tam kilitleme',
        },
        {
          id: 'pe-12',
          name: 'Leg Curl (Seated / Lying)',
          muscleGroup: 'Bacak',
          targetSets: 3,
          targetReps: '10-12',
          defaultRestSeconds: 60,
          note: 'Ped ayarı 4. delik',
        },
        {
          id: 'pe-13',
          name: 'Dumbbell Shoulder Press',
          muscleGroup: 'Omuz',
          targetSets: 3,
          targetReps: '8-12',
          defaultRestSeconds: 90,
        },
        {
          id: 'pe-14',
          name: 'Lateral Raise',
          muscleGroup: 'Omuz',
          targetSets: 3,
          targetReps: '12-15',
          defaultRestSeconds: 60,
          note: 'Serçe parmak hafif yukarı',
        },
      ],
      cardio: {
        enabled: false,
        activity: 'Eğimli Yürüyüş',
        durationMin: 20,
        speedKmh: 4.0,
        inclinePct: 12,
      },
    },
  ];

  // Build 5 weeks of realistic workouts strictly BEFORE today, anchored to recent Tue (2), Fri (5), Sun (0)
  const targetWeekdays = [2, 5, 0]; // Tue, Fri, Sun (JS getDay)
  const pastDates: { date: Date; kind: 'chest' | 'back' | 'legs' }[] = [];

  for (let offset = 36; offset >= 1; offset--) {
    const d = addDays(today, -offset);
    const wd = d.getDay();
    if (wd === targetWeekdays[0]) pastDates.push({ date: d, kind: 'chest' });
    else if (wd === targetWeekdays[1]) pastDates.push({ date: d, kind: 'back' });
    else if (wd === targetWeekdays[2]) pastDates.push({ date: d, kind: 'legs' });
  }

  let chestIdx = 0;
  let backIdx = 0;
  let legsIdx = 0;

  const workouts: WorkoutSession[] = pastDates.map((item, idx) => {
    const dateStr = formatDateISO(item.date);
    const started = new Date(item.date.getFullYear(), item.date.getMonth(), item.date.getDate(), 19, 10, 0);
    const durationSeconds = 3240 + (idx % 4) * 270;
    const completed = new Date(started.getTime() + durationSeconds * 1000);

    let exercises: WorkoutExerciseLog[] = [];
    let dayName = '';
    let programDayId = '';
    let cardio = null;

    if (item.kind === 'chest') {
      const p = chestIdx++;
      const benchW = 65 + Math.min(p, 4) * 2.5;
      const incW = 20 + Math.floor(p / 2) * 2.5;
      const curlW = 27.5 + Math.floor(p / 2) * 2.5;
      dayName = 'Göğüs / Ön Kol';
      programDayId = 'prog-tue-chest';
      exercises = [
        {
          id: `we-${idx}-1`,
          exerciseName: 'Bench Press',
          muscleGroup: 'Göğüs',
          targetSets: 3,
          targetReps: '8-10',
          note: 'Kürek kemiklerini sehpaya kilitle',
          sets: [
            { id: `s-${idx}-1w`, setType: 'warmup', weightKg: 40, reps: 10, completed: true },
            { id: `s-${idx}-1`, setType: 'working', weightKg: benchW, reps: 10, completed: true },
            { id: `s-${idx}-2`, setType: 'working', weightKg: benchW, reps: 9, completed: true },
            { id: `s-${idx}-3`, setType: 'working', weightKg: benchW, reps: 8, completed: true },
          ],
        },
        {
          id: `we-${idx}-2`,
          exerciseName: 'Incline Dumbbell Press',
          muscleGroup: 'Göğüs',
          targetSets: 3,
          targetReps: '8-12',
          note: 'Sehpa 30° eğimde',
          sets: [
            { id: `s-${idx}-4`, setType: 'working', weightKg: incW, reps: 11, completed: true },
            { id: `s-${idx}-5`, setType: 'working', weightKg: incW, reps: 10, completed: true },
            { id: `s-${idx}-6`, setType: 'working', weightKg: incW, reps: 9, completed: true },
          ],
        },
        {
          id: `we-${idx}-3`,
          exerciseName: 'Cable Fly / Crossover',
          muscleGroup: 'Göğüs',
          targetSets: 3,
          targetReps: '12-15',
          note: '',
          sets: [
            { id: `s-${idx}-7`, setType: 'working', weightKg: 15, reps: 14, completed: true },
            { id: `s-${idx}-8`, setType: 'working', weightKg: 15, reps: 13, completed: true },
            { id: `s-${idx}-9`, setType: 'working', weightKg: 15, reps: 12, completed: true },
          ],
        },
        {
          id: `we-${idx}-4`,
          exerciseName: 'Barbell Biceps Curl',
          muscleGroup: 'Ön Kol',
          targetSets: 3,
          targetReps: '8-12',
          note: 'Form temiz',
          sets: [
            { id: `s-${idx}-10`, setType: 'working', weightKg: curlW, reps: 10, completed: true },
            { id: `s-${idx}-11`, setType: 'working', weightKg: curlW, reps: 10, completed: true },
            { id: `s-${idx}-12`, setType: 'working', weightKg: curlW, reps: 9, completed: true },
          ],
        },
      ];
      cardio = {
        enabled: true,
        activity: 'Eğimli Yürüyüş',
        durationMin: 30,
        speedKmh: 4.0,
        inclinePct: 15,
        completed: true,
      };
    } else if (item.kind === 'back') {
      const p = backIdx++;
      const latW = 55 + Math.min(p, 4) * 2.5;
      const rowW = 50 + Math.floor(p / 2) * 5;
      dayName = 'Sırt / Arka Kol';
      programDayId = 'prog-fri-back';
      exercises = [
        {
          id: `we-${idx}-1`,
          exerciseName: 'Lat Pulldown',
          muscleGroup: 'Sırt',
          targetSets: 3,
          targetReps: '8-12',
          note: 'Koltuk 3. kademe',
          sets: [
            { id: `s-${idx}-1w`, setType: 'warmup', weightKg: 35, reps: 12, completed: true },
            { id: `s-${idx}-1`, setType: 'working', weightKg: latW, reps: 11, completed: true },
            { id: `s-${idx}-2`, setType: 'working', weightKg: latW, reps: 10, completed: true },
            { id: `s-${idx}-3`, setType: 'working', weightKg: latW, reps: 9, completed: true },
          ],
        },
        {
          id: `we-${idx}-2`,
          exerciseName: 'Seated Cable Row',
          muscleGroup: 'Sırt',
          targetSets: 3,
          targetReps: '10-12',
          note: '',
          sets: [
            { id: `s-${idx}-4`, setType: 'working', weightKg: rowW, reps: 12, completed: true },
            { id: `s-${idx}-5`, setType: 'working', weightKg: rowW, reps: 11, completed: true },
            { id: `s-${idx}-6`, setType: 'working', weightKg: rowW, reps: 10, completed: true },
          ],
        },
        {
          id: `we-${idx}-3`,
          exerciseName: 'Triceps Rope Pushdown',
          muscleGroup: 'Arka Kol',
          targetSets: 3,
          targetReps: '10-15',
          note: '',
          sets: [
            { id: `s-${idx}-7`, setType: 'working', weightKg: 25 + Math.floor(p / 2) * 2.5, reps: 12, completed: true },
            { id: `s-${idx}-8`, setType: 'working', weightKg: 25 + Math.floor(p / 2) * 2.5, reps: 12, completed: true },
            { id: `s-${idx}-9`, setType: 'working', weightKg: 25 + Math.floor(p / 2) * 2.5, reps: 11, completed: true },
          ],
        },
      ];
      cardio = {
        enabled: true,
        activity: 'Eğimli Yürüyüş',
        durationMin: 30,
        speedKmh: 4.0,
        inclinePct: 20,
        completed: true,
      };
    } else {
      const p = legsIdx++;
      const squatW = 80 + Math.min(p, 4) * 5;
      const pressW = 130 + Math.floor(p / 2) * 10;
      dayName = 'Bacak & Omuz';
      programDayId = 'prog-sun-legs';
      exercises = [
        {
          id: `we-${idx}-1`,
          exerciseName: 'Barbell Squat',
          muscleGroup: 'Bacak',
          targetSets: 3,
          targetReps: '6-10',
          note: 'Kemer son sette takıldı',
          sets: [
            { id: `s-${idx}-1w`, setType: 'warmup', weightKg: 50, reps: 8, completed: true },
            { id: `s-${idx}-1`, setType: 'working', weightKg: squatW, reps: 8, completed: true },
            { id: `s-${idx}-2`, setType: 'working', weightKg: squatW, reps: 8, completed: true },
            { id: `s-${idx}-3`, setType: 'working', weightKg: squatW, reps: 7, completed: true },
          ],
        },
        {
          id: `we-${idx}-2`,
          exerciseName: 'Leg Press',
          muscleGroup: 'Bacak',
          targetSets: 3,
          targetReps: '10-12',
          note: '',
          sets: [
            { id: `s-${idx}-4`, setType: 'working', weightKg: pressW, reps: 12, completed: true },
            { id: `s-${idx}-5`, setType: 'working', weightKg: pressW, reps: 11, completed: true },
            { id: `s-${idx}-6`, setType: 'working', weightKg: pressW, reps: 10, completed: true },
          ],
        },
        {
          id: `we-${idx}-3`,
          exerciseName: 'Dumbbell Shoulder Press',
          muscleGroup: 'Omuz',
          targetSets: 3,
          targetReps: '8-12',
          note: '',
          sets: [
            { id: `s-${idx}-7`, setType: 'working', weightKg: 17.5 + Math.floor(p / 3) * 2.5, reps: 10, completed: true },
            { id: `s-${idx}-8`, setType: 'working', weightKg: 17.5 + Math.floor(p / 3) * 2.5, reps: 10, completed: true },
            { id: `s-${idx}-9`, setType: 'working', weightKg: 17.5 + Math.floor(p / 3) * 2.5, reps: 9, completed: true },
          ],
        },
        {
          id: `we-${idx}-4`,
          exerciseName: 'Lateral Raise',
          muscleGroup: 'Omuz',
          targetSets: 3,
          targetReps: '12-15',
          note: '',
          sets: [
            { id: `s-${idx}-10`, setType: 'working', weightKg: 10, reps: 15, completed: true },
            { id: `s-${idx}-11`, setType: 'working', weightKg: 10, reps: 14, completed: true },
            { id: `s-${idx}-12`, setType: 'working', weightKg: 10, reps: 13, completed: true },
          ],
        },
      ];
    }

    return {
      id: `workout-seed-${idx}`,
      programDayId,
      dayName,
      date: dateStr,
      startedAt: started.toISOString(),
      completedAt: completed.toISOString(),
      durationSeconds,
      exercises,
      cardio,
      totalVolumeKg: calcWorkingVolume(exercises),
      prCount: idx > 3 && idx % 3 === 0 ? 1 : 0,
    };
  });

  // 6 weeks of body weight entries trending smoothly from ~82.4 -> ~79.2 kg
  const weightOffsets = [
    { daysAgo: 40, weight: 82.4, note: 'Başlangıç ölçümü' },
    { daysAgo: 36, weight: 82.1 },
    { daysAgo: 32, weight: 81.8 },
    { daysAgo: 28, weight: 81.5, note: 'Su tutumu biraz azaldı' },
    { daysAgo: 24, weight: 81.1 },
    { daysAgo: 20, weight: 80.9 },
    { daysAgo: 16, weight: 80.5 },
    { daysAgo: 12, weight: 80.2 },
    { daysAgo: 8, weight: 79.8, note: 'Sabah aç karnına' },
    { daysAgo: 4, weight: 79.5 },
    { daysAgo: 1, weight: 79.2, note: 'Sabah tartımı' },
  ];

  const weights: WeightEntry[] = weightOffsets.map((entry, idx) => ({
    id: `w-seed-${idx}`,
    date: formatDateISO(addDays(today, -entry.daysAgo)),
    weightKg: entry.weight,
    note: entry.note,
  }));

  const measurements: BodyMeasurementEntry[] = [
    {
      id: 'meas-seed-1',
      date: formatDateISO(addDays(today, -35)),
      waistCm: 91.5,
      chestCm: 103.0,
      armCm: 36.5,
      hipCm: 100.0,
      note: 'İlk çevre ölçümü',
    },
    {
      id: 'meas-seed-2',
      date: formatDateISO(addDays(today, -15)),
      waistCm: 89.5,
      chestCm: 103.5,
      armCm: 37.0,
      hipCm: 99.0,
    },
    {
      id: 'meas-seed-3',
      date: formatDateISO(addDays(today, -2)),
      waistCm: 88.0,
      chestCm: 104.0,
      armCm: 37.2,
      hipCm: 98.5,
      note: 'Bel -3.5 cm inceldi',
    },
  ];

  return {
    version: 1,
    settings: {
      accentColor: 'emerald',
      weightStep: 2.5,
      defaultRestSeconds: 90,
      soundEnabled: true,
      vibrationEnabled: true,
      wakeLockEnabled: true,
      targetWeightKg: 76.0,
      startingWeightKg: 82.4,
      barbellWeightKg: 20,
    },
    programs,
    activeDraft: null,
    workouts,
    weights,
    measurements,
    customExercises: [],
  };
}
