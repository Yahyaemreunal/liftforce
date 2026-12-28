import { ExerciseLibraryItem, MuscleGroup } from '../types';

export const MUSCLE_GROUPS: MuscleGroup[] = [
  'Göğüs',
  'Sırt',
  'Omuz',
  'Bacak',
  'Ön Kol',
  'Arka Kol',
  'Karın',
  'Kardiyo',
  'Diğer',
];

export const BUILTIN_EXERCISES: ExerciseLibraryItem[] = [
  // Göğüs
  { id: 'ex-bench-press', name: 'Bench Press', aliases: ['göğüs press', 'barbell bench'], muscleGroup: 'Göğüs', equipment: 'Barbell' },
  { id: 'ex-incline-db-press', name: 'Incline Dumbbell Press', aliases: ['üst göğüs dambıl'], muscleGroup: 'Göğüs', equipment: 'Dumbbell' },
  { id: 'ex-incline-barbell', name: 'Incline Barbell Press', aliases: ['üst göğüs bar'], muscleGroup: 'Göğüs', equipment: 'Barbell' },
  { id: 'ex-cable-fly', name: 'Cable Fly / Crossover', aliases: ['kablo açış', 'pec fly'], muscleGroup: 'Göğüs', equipment: 'Kablo' },
  { id: 'ex-pec-deck', name: 'Pec Deck Machine', aliases: ['kelebek', 'butterfly'], muscleGroup: 'Göğüs', equipment: 'Makine' },
  { id: 'ex-chest-press-machine', name: 'Chest Press Machine', aliases: ['göğüs makine'], muscleGroup: 'Göğüs', equipment: 'Makine' },
  { id: 'ex-dips-chest', name: 'Chest Dips', aliases: ['dips'], muscleGroup: 'Göğüs', equipment: 'Vücut Ağırlığı' },
  { id: 'ex-pushup', name: 'Şınav (Push-Up)', aliases: ['push up', 'şınav'], muscleGroup: 'Göğüs', equipment: 'Vücut Ağırlığı' },

  // Sırt
  { id: 'ex-lat-pulldown', name: 'Lat Pulldown', aliases: ['öne çekiş', 'sırt çekiş'], muscleGroup: 'Sırt', equipment: 'Kablo' },
  { id: 'ex-barbell-row', name: 'Barbell Row', aliases: ['bent over row', 'bar sırt'], muscleGroup: 'Sırt', equipment: 'Barbell' },
  { id: 'ex-seated-cable-row', name: 'Seated Cable Row', aliases: ['oturarak çekiş', 'karnına çekiş'], muscleGroup: 'Sırt', equipment: 'Kablo' },
  { id: 'ex-one-arm-db-row', name: 'One-Arm Dumbbell Row', aliases: ['tek kol dambıl row'], muscleGroup: 'Sırt', equipment: 'Dumbbell' },
  { id: 'ex-pull-up', name: 'Barfiks (Pull-Up)', aliases: ['pull up', 'chin up', 'barfiks'], muscleGroup: 'Sırt', equipment: 'Vücut Ağırlığı' },
  { id: 'ex-t-bar-row', name: 'T-Bar Row', aliases: ['t bar'], muscleGroup: 'Sırt', equipment: 'Makine' },
  { id: 'ex-straight-arm-pulldown', name: 'Straight-Arm Pulldown', aliases: ['düz kol çekiş'], muscleGroup: 'Sırt', equipment: 'Kablo' },
  { id: 'ex-face-pull', name: 'Face Pull', aliases: ['arka omuz kablo'], muscleGroup: 'Sırt', equipment: 'Kablo' },

  // Omuz
  { id: 'ex-ohp', name: 'Overhead Press (Barbell)', aliases: ['askeri press', 'shoulder press'], muscleGroup: 'Omuz', equipment: 'Barbell' },
  { id: 'ex-db-shoulder-press', name: 'Dumbbell Shoulder Press', aliases: ['dambıl omuz press'], muscleGroup: 'Omuz', equipment: 'Dumbbell' },
  { id: 'ex-lateral-raise', name: 'Lateral Raise', aliases: ['yana açış', 'yan omuz'], muscleGroup: 'Omuz', equipment: 'Dumbbell' },
  { id: 'ex-cable-lateral-raise', name: 'Cable Lateral Raise', aliases: ['kablo yana açış'], muscleGroup: 'Omuz', equipment: 'Kablo' },
  { id: 'ex-rear-delt-fly', name: 'Rear Delt Fly', aliases: ['arka omuz açış', 'reverse pec deck'], muscleGroup: 'Omuz', equipment: 'Makine' },
  { id: 'ex-front-raise', name: 'Front Raise', aliases: ['öne açış'], muscleGroup: 'Omuz', equipment: 'Dumbbell' },

  // Bacak
  { id: 'ex-squat', name: 'Barbell Squat', aliases: ['squat', 'çömelme'], muscleGroup: 'Bacak', equipment: 'Barbell' },
  { id: 'ex-leg-press', name: 'Leg Press', aliases: ['bacak itiş'], muscleGroup: 'Bacak', equipment: 'Makine' },
  { id: 'ex-rdl', name: 'Romanian Deadlift (RDL)', aliases: ['romanian deadlift', 'arka bacak'], muscleGroup: 'Bacak', equipment: 'Barbell' },
  { id: 'ex-deadlift', name: 'Deadlift', aliases: ['yerden kaldırma'], muscleGroup: 'Bacak', equipment: 'Barbell' },
  { id: 'ex-leg-extension', name: 'Leg Extension', aliases: ['ön bacak makine'], muscleGroup: 'Bacak', equipment: 'Makine' },
  { id: 'ex-leg-curl', name: 'Leg Curl (Seated / Lying)', aliases: ['hamstring curl', 'arka bacak makine'], muscleGroup: 'Bacak', equipment: 'Makine' },
  { id: 'ex-bulgarian-split', name: 'Bulgarian Split Squat', aliases: ['tek bacak squat'], muscleGroup: 'Bacak', equipment: 'Dumbbell' },
  { id: 'ex-calf-raise', name: 'Standing Calf Raise', aliases: ['kalf', 'baldır'], muscleGroup: 'Bacak', equipment: 'Makine' },
  { id: 'ex-hip-thrust', name: 'Hip Thrust', aliases: ['kalça itiş'], muscleGroup: 'Bacak', equipment: 'Barbell' },

  // Ön Kol (Biceps)
  { id: 'ex-barbell-curl', name: 'Barbell Biceps Curl', aliases: ['z bar curl', 'ez bar curl', 'ön kol bar'], muscleGroup: 'Ön Kol', equipment: 'Barbell' },
  { id: 'ex-db-curl', name: 'Dumbbell Curl', aliases: ['dambıl ön kol'], muscleGroup: 'Ön Kol', equipment: 'Dumbbell' },
  { id: 'ex-hammer-curl', name: 'Hammer Curl', aliases: ['çekiç curl'], muscleGroup: 'Ön Kol', equipment: 'Dumbbell' },
  { id: 'ex-incline-db-curl', name: 'Incline Dumbbell Curl', aliases: ['eğimli ön kol'], muscleGroup: 'Ön Kol', equipment: 'Dumbbell' },
  { id: 'ex-preacher-curl', name: 'Preacher Curl', aliases: ['scott curl', 'sehpa ön kol'], muscleGroup: 'Ön Kol', equipment: 'Makine' },
  { id: 'ex-cable-curl', name: 'Cable Biceps Curl', aliases: ['kablo ön kol'], muscleGroup: 'Ön Kol', equipment: 'Kablo' },

  // Arka Kol (Triceps)
  { id: 'ex-triceps-pushdown', name: 'Triceps Rope Pushdown', aliases: ['halat pushdown', 'arka kol kablo'], muscleGroup: 'Arka Kol', equipment: 'Kablo' },
  { id: 'ex-skull-crusher', name: 'Skull Crusher (EZ Bar)', aliases: ['lying triceps extension', 'alna indiriş'], muscleGroup: 'Arka Kol', equipment: 'Barbell' },
  { id: 'ex-overhead-triceps', name: 'Overhead Cable Triceps Ext.', aliases: ['baş üstü arka kol'], muscleGroup: 'Arka Kol', equipment: 'Kablo' },
  { id: 'ex-triceps-dip-machine', name: 'Triceps Dip Machine', aliases: ['arka kol makine'], muscleGroup: 'Arka Kol', equipment: 'Makine' },

  // Karın
  { id: 'ex-cable-crunch', name: 'Cable Crunch', aliases: ['kablo mekik'], muscleGroup: 'Karın', equipment: 'Kablo' },
  { id: 'ex-hanging-leg-raise', name: 'Hanging Leg Raise', aliases: ['asılı bacak kaldırma'], muscleGroup: 'Karın', equipment: 'Vücut Ağırlığı' },
  { id: 'ex-plank', name: 'Plank', aliases: ['karın statik'], muscleGroup: 'Karın', equipment: 'Vücut Ağırlığı' },
];

export function inferMuscleGroup(name: string, customList: ExerciseLibraryItem[] = []): MuscleGroup {
  const lower = name.trim().toLowerCase();
  const all = [...customList, ...BUILTIN_EXERCISES];
  const exact = all.find((item) => item.name.toLowerCase() === lower);
  if (exact) return exact.muscleGroup;

  const partial = all.find(
    (item) =>
      item.name.toLowerCase().includes(lower) ||
      lower.includes(item.name.toLowerCase()) ||
      item.aliases?.some((a) => lower.includes(a.toLowerCase()))
  );
  if (partial) return partial.muscleGroup;

  if (lower.includes('bench') || lower.includes('chest') || lower.includes('göğüs') || lower.includes('fly')) return 'Göğüs';
  if (lower.includes('row') || lower.includes('pulldown') || lower.includes('pull-up') || lower.includes('sırt') || lower.includes('lat')) return 'Sırt';
  if (lower.includes('shoulder') || lower.includes('lateral') || lower.includes('omuz') || lower.includes('delt')) return 'Omuz';
  if (lower.includes('squat') || lower.includes('leg') || lower.includes('deadlift') || lower.includes('bacak') || lower.includes('calf')) return 'Bacak';
  if (lower.includes('bicep') || lower.includes('curl') || lower.includes('ön kol')) return 'Ön Kol';
  if (lower.includes('tricep') || lower.includes('pushdown') || lower.includes('arka kol')) return 'Arka Kol';
  if (lower.includes('crunch') || lower.includes('plank') || lower.includes('karın') || lower.includes('ab')) return 'Karın';
  return 'Diğer';
}
