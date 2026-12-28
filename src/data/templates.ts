import { ProgramDay } from '../types';

export interface ProgramTemplate {
  id: string;
  title: string;
  subtitle: string;
  frequency: string;
  level: string;
  buildDays: () => ProgramDay[];
}

function uid(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}-${Date.now().toString(36)}`;
}

export const PROGRAM_TEMPLATES: ProgramTemplate[] = [
  {
    id: 'tpl-classic-split',
    title: '3 Günlük Klasik Split',
    subtitle: 'Göğüs/Ön Kol • Sırt/Arka Kol • Bacak + Eğimli Yürüyüş',
    frequency: '3 Gün / Hafta',
    level: 'Başlangıç & Orta',
    buildDays: () => [
      {
        id: uid('day'),
        weekday: 'tue',
        name: 'Göğüs / Ön Kol',
        color: 'emerald',
        exercises: [
          { id: uid('ex'), name: 'Bench Press', muscleGroup: 'Göğüs', targetSets: 3, targetReps: '8-10', defaultRestSeconds: 90, note: 'Kürek kemiklerini geride sabitle' },
          { id: uid('ex'), name: 'Incline Dumbbell Press', muscleGroup: 'Göğüs', targetSets: 3, targetReps: '8-12', defaultRestSeconds: 90, note: 'Sehpa açısı 30 derece' },
          { id: uid('ex'), name: 'Cable Fly / Crossover', muscleGroup: 'Göğüs', targetSets: 3, targetReps: '12-15', defaultRestSeconds: 60 },
          { id: uid('ex'), name: 'Barbell Biceps Curl', muscleGroup: 'Ön Kol', targetSets: 3, targetReps: '8-12', defaultRestSeconds: 60 },
          { id: uid('ex'), name: 'Hammer Curl', muscleGroup: 'Ön Kol', targetSets: 3, targetReps: '10-12', defaultRestSeconds: 60 },
        ],
        cardio: { enabled: true, activity: 'Eğimli Yürüyüş', durationMin: 25, speedKmh: 4.5, inclinePct: 12 },
      },
      {
        id: uid('day'),
        weekday: 'fri',
        name: 'Sırt / Arka Kol',
        color: 'sky',
        exercises: [
          { id: uid('ex'), name: 'Lat Pulldown', muscleGroup: 'Sırt', targetSets: 3, targetReps: '8-12', defaultRestSeconds: 90, note: 'Koltuk 3. kademe, göğse çek' },
          { id: uid('ex'), name: 'Seated Cable Row', muscleGroup: 'Sırt', targetSets: 3, targetReps: '10-12', defaultRestSeconds: 90 },
          { id: uid('ex'), name: 'One-Arm Dumbbell Row', muscleGroup: 'Sırt', targetSets: 3, targetReps: '10-12', defaultRestSeconds: 60 },
          { id: uid('ex'), name: 'Triceps Rope Pushdown', muscleGroup: 'Arka Kol', targetSets: 3, targetReps: '10-15', defaultRestSeconds: 60 },
          { id: uid('ex'), name: 'Overhead Cable Triceps Ext.', muscleGroup: 'Arka Kol', targetSets: 3, targetReps: '10-12', defaultRestSeconds: 60 },
        ],
        cardio: { enabled: true, activity: 'Eğimli Yürüyüş', durationMin: 30, speedKmh: 4.0, inclinePct: 15 },
      },
      {
        id: uid('day'),
        weekday: 'sun',
        name: 'Bacak & Omuz',
        color: 'amber',
        exercises: [
          { id: uid('ex'), name: 'Barbell Squat', muscleGroup: 'Bacak', targetSets: 3, targetReps: '6-10', defaultRestSeconds: 120, note: 'Derinlik paralel altı' },
          { id: uid('ex'), name: 'Leg Press', muscleGroup: 'Bacak', targetSets: 3, targetReps: '10-12', defaultRestSeconds: 90 },
          { id: uid('ex'), name: 'Leg Curl (Seated / Lying)', muscleGroup: 'Bacak', targetSets: 3, targetReps: '10-12', defaultRestSeconds: 60 },
          { id: uid('ex'), name: 'Dumbbell Shoulder Press', muscleGroup: 'Omuz', targetSets: 3, targetReps: '8-12', defaultRestSeconds: 90 },
          { id: uid('ex'), name: 'Lateral Raise', muscleGroup: 'Omuz', targetSets: 3, targetReps: '12-15', defaultRestSeconds: 60 },
        ],
        cardio: { enabled: false, activity: 'Eğimli Yürüyüş', durationMin: 20, speedKmh: 4.0, inclinePct: 10 },
      },
    ],
  },
  {
    id: 'tpl-ppl',
    title: 'Push / Pull / Legs (PPL)',
    subtitle: 'İtiş • Çekiş • Bacak dengeli hipertrofi düzeni',
    frequency: '3 Gün / Hafta',
    level: 'Orta & İleri',
    buildDays: () => [
      {
        id: uid('day'),
        weekday: 'mon',
        name: 'Push (İtiş)',
        color: 'emerald',
        exercises: [
          { id: uid('ex'), name: 'Bench Press', muscleGroup: 'Göğüs', targetSets: 4, targetReps: '6-8', defaultRestSeconds: 120 },
          { id: uid('ex'), name: 'Incline Dumbbell Press', muscleGroup: 'Göğüs', targetSets: 3, targetReps: '8-12', defaultRestSeconds: 90 },
          { id: uid('ex'), name: 'Dumbbell Shoulder Press', muscleGroup: 'Omuz', targetSets: 3, targetReps: '8-12', defaultRestSeconds: 90 },
          { id: uid('ex'), name: 'Lateral Raise', muscleGroup: 'Omuz', targetSets: 4, targetReps: '12-15', defaultRestSeconds: 60 },
          { id: uid('ex'), name: 'Triceps Rope Pushdown', muscleGroup: 'Arka Kol', targetSets: 3, targetReps: '10-15', defaultRestSeconds: 60 },
        ],
        cardio: { enabled: true, activity: 'Yürüyüş', durationMin: 20, speedKmh: 4.5, inclinePct: 10 },
      },
      {
        id: uid('day'),
        weekday: 'wed',
        name: 'Pull (Çekiş)',
        color: 'sky',
        exercises: [
          { id: uid('ex'), name: 'Lat Pulldown', muscleGroup: 'Sırt', targetSets: 4, targetReps: '8-12', defaultRestSeconds: 90 },
          { id: uid('ex'), name: 'Barbell Row', muscleGroup: 'Sırt', targetSets: 3, targetReps: '8-10', defaultRestSeconds: 90 },
          { id: uid('ex'), name: 'Seated Cable Row', muscleGroup: 'Sırt', targetSets: 3, targetReps: '10-12', defaultRestSeconds: 90 },
          { id: uid('ex'), name: 'Face Pull', muscleGroup: 'Omuz', targetSets: 3, targetReps: '12-15', defaultRestSeconds: 60 },
          { id: uid('ex'), name: 'Hammer Curl', muscleGroup: 'Ön Kol', targetSets: 3, targetReps: '10-12', defaultRestSeconds: 60 },
        ],
        cardio: { enabled: true, activity: 'Yürüyüş', durationMin: 20, speedKmh: 4.5, inclinePct: 10 },
      },
      {
        id: uid('day'),
        weekday: 'fri',
        name: 'Legs (Bacak)',
        color: 'amber',
        exercises: [
          { id: uid('ex'), name: 'Barbell Squat', muscleGroup: 'Bacak', targetSets: 4, targetReps: '6-8', defaultRestSeconds: 120 },
          { id: uid('ex'), name: 'Romanian Deadlift (RDL)', muscleGroup: 'Bacak', targetSets: 3, targetReps: '8-10', defaultRestSeconds: 90 },
          { id: uid('ex'), name: 'Leg Extension', muscleGroup: 'Bacak', targetSets: 3, targetReps: '12-15', defaultRestSeconds: 60 },
          { id: uid('ex'), name: 'Leg Curl (Seated / Lying)', muscleGroup: 'Bacak', targetSets: 3, targetReps: '10-12', defaultRestSeconds: 60 },
          { id: uid('ex'), name: 'Standing Calf Raise', muscleGroup: 'Bacak', targetSets: 3, targetReps: '12-15', defaultRestSeconds: 60 },
        ],
        cardio: { enabled: false, activity: 'Eğimli Yürüyüş', durationMin: 15, speedKmh: 4.0, inclinePct: 8 },
      },
    ],
  },
  {
    id: 'tpl-upper-lower',
    title: 'Upper / Lower (Üst / Alt)',
    subtitle: 'Haftada 4 gün yüksek frekans kuvvet ve kas gelişimi',
    frequency: '4 Gün / Hafta',
    level: 'Orta Seviye',
    buildDays: () => [
      {
        id: uid('day'),
        weekday: 'mon',
        name: 'Üst Vücut A (Kuvvet)',
        color: 'emerald',
        exercises: [
          { id: uid('ex'), name: 'Bench Press', muscleGroup: 'Göğüs', targetSets: 4, targetReps: '6-8', defaultRestSeconds: 120 },
          { id: uid('ex'), name: 'Barbell Row', muscleGroup: 'Sırt', targetSets: 4, targetReps: '6-8', defaultRestSeconds: 120 },
          { id: uid('ex'), name: 'Overhead Press (Barbell)', muscleGroup: 'Omuz', targetSets: 3, targetReps: '8-10', defaultRestSeconds: 90 },
          { id: uid('ex'), name: 'Barbell Biceps Curl', muscleGroup: 'Ön Kol', targetSets: 3, targetReps: '8-12', defaultRestSeconds: 60 },
        ],
        cardio: { enabled: false, activity: 'Yürüyüş', durationMin: 20, speedKmh: 4.5, inclinePct: 8 },
      },
      {
        id: uid('day'),
        weekday: 'tue',
        name: 'Alt Vücut A',
        color: 'amber',
        exercises: [
          { id: uid('ex'), name: 'Barbell Squat', muscleGroup: 'Bacak', targetSets: 4, targetReps: '6-8', defaultRestSeconds: 120 },
          { id: uid('ex'), name: 'Romanian Deadlift (RDL)', muscleGroup: 'Bacak', targetSets: 3, targetReps: '8-10', defaultRestSeconds: 90 },
          { id: uid('ex'), name: 'Leg Extension', muscleGroup: 'Bacak', targetSets: 3, targetReps: '10-12', defaultRestSeconds: 60 },
          { id: uid('ex'), name: 'Cable Crunch', muscleGroup: 'Karın', targetSets: 3, targetReps: '12-15', defaultRestSeconds: 60 },
        ],
        cardio: { enabled: false, activity: 'Yürüyüş', durationMin: 20, speedKmh: 4.0, inclinePct: 10 },
      },
      {
        id: uid('day'),
        weekday: 'thu',
        name: 'Üst Vücut B (Hipertrofi)',
        color: 'sky',
        exercises: [
          { id: uid('ex'), name: 'Incline Dumbbell Press', muscleGroup: 'Göğüs', targetSets: 3, targetReps: '8-12', defaultRestSeconds: 90 },
          { id: uid('ex'), name: 'Lat Pulldown', muscleGroup: 'Sırt', targetSets: 3, targetReps: '10-12', defaultRestSeconds: 90 },
          { id: uid('ex'), name: 'Lateral Raise', muscleGroup: 'Omuz', targetSets: 4, targetReps: '12-15', defaultRestSeconds: 60 },
          { id: uid('ex'), name: 'Triceps Rope Pushdown', muscleGroup: 'Arka Kol', targetSets: 3, targetReps: '10-15', defaultRestSeconds: 60 },
        ],
        cardio: { enabled: true, activity: 'Eğimli Yürüyüş', durationMin: 25, speedKmh: 4.5, inclinePct: 12 },
      },
      {
        id: uid('day'),
        weekday: 'sat',
        name: 'Alt Vücut B',
        color: 'violet',
        exercises: [
          { id: uid('ex'), name: 'Leg Press', muscleGroup: 'Bacak', targetSets: 4, targetReps: '10-12', defaultRestSeconds: 90 },
          { id: uid('ex'), name: 'Leg Curl (Seated / Lying)', muscleGroup: 'Bacak', targetSets: 3, targetReps: '10-12', defaultRestSeconds: 60 },
          { id: uid('ex'), name: 'Hip Thrust', muscleGroup: 'Bacak', targetSets: 3, targetReps: '8-12', defaultRestSeconds: 90 },
          { id: uid('ex'), name: 'Standing Calf Raise', muscleGroup: 'Bacak', targetSets: 3, targetReps: '12-15', defaultRestSeconds: 60 },
        ],
        cardio: { enabled: true, activity: 'Eğimli Yürüyüş', durationMin: 20, speedKmh: 4.5, inclinePct: 10 },
      },
    ],
  },
  {
    id: 'tpl-full-body',
    title: 'Full Body (Tüm Vücut)',
    subtitle: 'Yoğun takvimler için 3 günde tüm kas grupları',
    frequency: '3 Gün / Hafta',
    level: 'Tüm Seviyeler',
    buildDays: () => [
      {
        id: uid('day'),
        weekday: 'mon',
        name: 'Full Body A',
        color: 'emerald',
        exercises: [
          { id: uid('ex'), name: 'Barbell Squat', muscleGroup: 'Bacak', targetSets: 3, targetReps: '6-10', defaultRestSeconds: 120 },
          { id: uid('ex'), name: 'Bench Press', muscleGroup: 'Göğüs', targetSets: 3, targetReps: '8-10', defaultRestSeconds: 90 },
          { id: uid('ex'), name: 'Lat Pulldown', muscleGroup: 'Sırt', targetSets: 3, targetReps: '8-12', defaultRestSeconds: 90 },
          { id: uid('ex'), name: 'Lateral Raise', muscleGroup: 'Omuz', targetSets: 3, targetReps: '12-15', defaultRestSeconds: 60 },
        ],
        cardio: { enabled: true, activity: 'Yürüyüş', durationMin: 25, speedKmh: 4.5, inclinePct: 10 },
      },
      {
        id: uid('day'),
        weekday: 'wed',
        name: 'Full Body B',
        color: 'sky',
        exercises: [
          { id: uid('ex'), name: 'Romanian Deadlift (RDL)', muscleGroup: 'Bacak', targetSets: 3, targetReps: '8-10', defaultRestSeconds: 90 },
          { id: uid('ex'), name: 'Dumbbell Shoulder Press', muscleGroup: 'Omuz', targetSets: 3, targetReps: '8-12', defaultRestSeconds: 90 },
          { id: uid('ex'), name: 'Seated Cable Row', muscleGroup: 'Sırt', targetSets: 3, targetReps: '10-12', defaultRestSeconds: 90 },
          { id: uid('ex'), name: 'Hammer Curl', muscleGroup: 'Ön Kol', targetSets: 3, targetReps: '10-12', defaultRestSeconds: 60 },
        ],
        cardio: { enabled: true, activity: 'Yürüyüş', durationMin: 25, speedKmh: 4.5, inclinePct: 10 },
      },
      {
        id: uid('day'),
        weekday: 'fri',
        name: 'Full Body C',
        color: 'amber',
        exercises: [
          { id: uid('ex'), name: 'Leg Press', muscleGroup: 'Bacak', targetSets: 3, targetReps: '10-12', defaultRestSeconds: 90 },
          { id: uid('ex'), name: 'Incline Dumbbell Press', muscleGroup: 'Göğüs', targetSets: 3, targetReps: '8-12', defaultRestSeconds: 90 },
          { id: uid('ex'), name: 'One-Arm Dumbbell Row', muscleGroup: 'Sırt', targetSets: 3, targetReps: '10-12', defaultRestSeconds: 60 },
          { id: uid('ex'), name: 'Triceps Rope Pushdown', muscleGroup: 'Arka Kol', targetSets: 3, targetReps: '10-15', defaultRestSeconds: 60 },
        ],
        cardio: { enabled: true, activity: 'Eğimli Yürüyüş', durationMin: 30, speedKmh: 4.0, inclinePct: 12 },
      },
    ],
  },
];
