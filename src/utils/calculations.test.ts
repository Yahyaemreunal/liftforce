import { describe, expect, it } from 'vitest';
import { createSeedState } from '../data/seedData';
import { WorkoutExerciseLog, WorkoutSession } from '../types';
import {
  calcEpley1RM,
  calcSessionVolume,
  calculateBarbellPlates,
  calculateWeeklyStreak,
  evaluateExerciseSetPRs,
  getMonthlyStats,
  getWeightAnalytics,
} from './calculations';
import { exportAppDataJson, parseImportedAppData } from './storage';

describe('calculations & gym analytics', () => {
  it('calculates Epley 1RM accurately', () => {
    expect(calcEpley1RM(100, 1)).toBe(100);
    expect(calcEpley1RM(100, 10)).toBe(133.3);
    expect(calcEpley1RM(0, 10)).toBe(0);
    expect(calcEpley1RM(80, 0)).toBe(0);
  });

  it('excludes warmup and uncompleted sets from working volume', () => {
    const exercises: WorkoutExerciseLog[] = [
      {
        id: 'e1',
        exerciseName: 'Bench Press',
        muscleGroup: 'Göğüs',
        targetSets: 3,
        targetReps: '8-10',
        note: '',
        sets: [
          { id: 's0', setType: 'warmup', weightKg: 40, reps: 10, completed: true },
          { id: 's1', setType: 'working', weightKg: 80, reps: 10, completed: true },
          { id: 's2', setType: 'working', weightKg: 80, reps: 8, completed: false },
        ],
      },
    ];
    expect(calcSessionVolume(exercises)).toBe(800);
  });

  it('detects PRs only on completed working sets beating prior history', () => {
    const priorWorkouts: WorkoutSession[] = [
      {
        id: 'w1',
        programDayId: null,
        dayName: 'Göğüs',
        date: '2026-12-01',
        startedAt: '2026-12-01T18:00:00Z',
        completedAt: '2026-12-01T19:00:00Z',
        durationSeconds: 3600,
        totalVolumeKg: 1400,
        prCount: 0,
        cardio: null,
        exercises: [
          {
            id: 'e-old',
            exerciseName: 'Bench Press',
            muscleGroup: 'Göğüs',
            targetSets: 2,
            targetReps: '8-10',
            note: '',
            sets: [
              { id: 'old1', setType: 'working', weightKg: 70, reps: 10, completed: true },
              { id: 'old2', setType: 'working', weightKg: 75, reps: 8, completed: true },
            ],
          },
        ],
      },
    ];

    const currentExercise: WorkoutExerciseLog = {
      id: 'e-now',
      exerciseName: 'bench press',
      muscleGroup: 'Göğüs',
      targetSets: 3,
      targetReps: '8-10',
      note: '',
      sets: [
        // Warmup with huge weight shouldn't trigger PR
        { id: 'w-up', setType: 'warmup', weightKg: 90, reps: 5, completed: true },
        // Beats max weight 75 -> PR
        { id: 's1', setType: 'working', weightKg: 80, reps: 8, completed: true },
        // Same weight 80x8 -> NOT a new PR since s1 already reached 80 and 640 vol
        { id: 's2', setType: 'working', weightKg: 80, reps: 8, completed: true },
        // Same weight 80 but 9 reps -> beats max volume (720 > 700) -> PR
        { id: 's3', setType: 'working', weightKg: 80, reps: 9, completed: true },
      ],
    };

    const res = evaluateExerciseSetPRs(currentExercise, priorWorkouts);
    expect(res['w-up'].isAnyPR).toBe(false);
    expect(res['s1'].isPRWeight).toBe(true);
    expect(res['s2'].isAnyPR).toBe(false);
    expect(res['s3'].isPRVolume).toBe(true);
  });

  it('computes barbell plate breakdown accurately', () => {
    const res = calculateBarbellPlates(102.5, 20);
    expect(res.achievableKg).toBe(102.5);
    expect(res.remainderPerSide).toBe(0);
    expect(res.perSide).toEqual([
      { weight: 25, count: 1 },
      { weight: 15, count: 1 },
      { weight: 1.25, count: 1 },
    ]);
  });

  it('computes weight analytics and progress percentage toward goal', () => {
    const analytics = getWeightAnalytics(
      [
        { id: '1', date: '2026-12-01', weightKg: 80 },
        { id: '2', date: '2026-12-08', weightKg: 78 },
      ],
      76,
      80
    );
    expect(analytics.totalChangeKg).toBe(-2);
    expect(analytics.remainingToTargetKg).toBe(-2);
    expect(analytics.progressPercent).toBe(50);
    expect(analytics.weeklyDiffKg).toBe(-2);
  });

  it('builds seed data with realistic streak and monthly stats', () => {
    const ref = new Date(2026, 11, 28);
    const seed = createSeedState(ref);
    expect(seed.programs.length).toBe(3);
    expect(seed.workouts.length).toBeGreaterThan(10);
    expect(calculateWeeklyStreak(seed.workouts, ref)).toBeGreaterThanOrEqual(4);
    const stats = getMonthlyStats(seed.workouts, 2026, 11, ref);
    expect(stats.totalWorkouts).toBeGreaterThan(5);
    expect(stats.totalVolumeKg).toBeGreaterThan(10000);
  });

  it('exports and imports JSON backup cleanly', () => {
    const seed = createSeedState(new Date(2026, 11, 28));
    const json = exportAppDataJson(seed);
    const parsed = parseImportedAppData(json);
    expect(parsed.programs.length).toBe(seed.programs.length);
    expect(parsed.workouts.length).toBe(seed.workouts.length);
    expect(parsed.weights.length).toBe(seed.weights.length);
  });
});
