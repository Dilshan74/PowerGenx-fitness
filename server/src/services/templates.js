import { DietTemplate, ExerciseTemplate } from '../models/index.js';
import { computeFoodItemNutrients, computeDailyNutritionSummary } from '../utils/sriLankanFoods.js';

function buildMealSlot(slot, suggestedTime, items) {
  return {
    slot,
    suggestedTime,
    items: items.map((i) => computeFoodItemNutrients(i))
  };
}

export function calculateSessionDurations({ warmupMin = 0, cooldownMin = 0, exercises = [] }) {
  let strengthMin = 0;
  let cardioMin = 0;
  let restSecondsTotal = 0;

  for (const ex of exercises) {
    const dur = Number(ex.durationMin || 0);
    if (ex.category === 'cardio') cardioMin += dur;
    else if (ex.category === 'strength' || ex.category === 'core') strengthMin += dur;
    // Rest periods only between sets (sets - 1) so rest is never double-counted
    const sets = Number(ex.sets || 0);
    const restSec = Number(ex.restSeconds || 0);
    if (sets > 1 && restSec > 0) restSecondsTotal += (sets - 1) * restSec;
  }

  const restPeriodsMin = Math.round(restSecondsTotal / 60);
  const totalDurationMin = Math.round(Number(warmupMin) + strengthMin + cardioMin + restPeriodsMin + Number(cooldownMin));

  return {
    warmupMin: Number(warmupMin),
    strengthMin: Math.round(strengthMin),
    cardioMin: Math.round(cardioMin),
    restPeriodsMin,
    cooldownMin: Number(cooldownMin),
    totalDurationMin
  };
}

function buildCycleDay({ cycleDay, dayType, title, warmupMin, cooldownMin, exercises }) {
  const durations = calculateSessionDurations({ warmupMin, cooldownMin, exercises });
  return { cycleDay, dayType, title, ...durations, exercises };
}

function ex(name, category, targetMuscle, sets, reps, durationMin, restSeconds, equipment, instructions, alternatives = []) {
  return { name, category, targetMuscle, sets, reps, durationMin, restSeconds, equipment, instructions, imageUrl: '', alternatives };
}

export function defaultDietTemplatesData() {
  const weightGainSchedule = [
    buildMealSlot('Breakfast', '07:30 AM', [
      { foodKey: 'oats', portionAmount: 60 },
      { foodKey: 'milk', portionAmount: 250 },
      { foodKey: 'eggs', portionAmount: 100 },
      { foodKey: 'fruits', portionAmount: 120 }
    ]),
    buildMealSlot('Morning snack', '10:30 AM', [
      { foodKey: 'nuts_and_seeds', portionAmount: 30 },
      { foodKey: 'yoghurt', portionAmount: 150 }
    ]),
    buildMealSlot('Lunch', '01:00 PM', [
      { foodKey: 'rice', portionAmount: 250 },
      { foodKey: 'chicken', portionAmount: 150 },
      { foodKey: 'dhal', portionAmount: 120 },
      { foodKey: 'green_leafy_vegetables', portionAmount: 80 },
      { foodKey: 'vegetables', portionAmount: 120 }
    ]),
    buildMealSlot('Pre-workout meal', '04:30 PM', [
      { foodKey: 'fruits', portionAmount: 120 },
      { foodKey: 'oats', portionAmount: 40 }
    ]),
    buildMealSlot('Post-workout meal', '06:30 PM', [
      { foodKey: 'eggs', portionAmount: 100 },
      { foodKey: 'chickpeas', portionAmount: 100 },
      { foodKey: 'milk', portionAmount: 200 }
    ]),
    buildMealSlot('Dinner', '08:30 PM', [
      { foodKey: 'string_hoppers', portionAmount: 200 },
      { foodKey: 'fish', portionAmount: 150 },
      { foodKey: 'vegetables', portionAmount: 150 }
    ]),
    buildMealSlot('Optional evening snack', '09:45 PM', [
      { foodKey: 'curd', portionAmount: 150 },
      { foodKey: 'nuts_and_seeds', portionAmount: 20 }
    ])
  ];

  const weightMaintenanceSchedule = [
    buildMealSlot('Breakfast', '07:30 AM', [
      { foodKey: 'string_hoppers', portionAmount: 150 },
      { foodKey: 'eggs', portionAmount: 100 },
      { foodKey: 'dhal', portionAmount: 100 }
    ]),
    buildMealSlot('Morning snack', '10:30 AM', [
      { foodKey: 'fruits', portionAmount: 120 },
      { foodKey: 'nuts_and_seeds', portionAmount: 20 }
    ]),
    buildMealSlot('Lunch', '01:00 PM', [
      { foodKey: 'red_rice', portionAmount: 200 },
      { foodKey: 'fish', portionAmount: 130 },
      { foodKey: 'green_leafy_vegetables', portionAmount: 100 },
      { foodKey: 'vegetables', portionAmount: 150 }
    ]),
    buildMealSlot('Pre-workout meal', '04:30 PM', [
      { foodKey: 'fruits', portionAmount: 100 },
      { foodKey: 'yoghurt', portionAmount: 120 }
    ]),
    buildMealSlot('Post-workout meal', '06:30 PM', [
      { foodKey: 'chickpeas', portionAmount: 100 },
      { foodKey: 'milk', portionAmount: 200 }
    ]),
    buildMealSlot('Dinner', '08:15 PM', [
      { foodKey: 'red_rice', portionAmount: 160 },
      { foodKey: 'chicken', portionAmount: 120 },
      { foodKey: 'vegetables', portionAmount: 150 }
    ]),
    buildMealSlot('Optional evening snack', '09:30 PM', [
      { foodKey: 'curd', portionAmount: 120 }
    ])
  ];

  const weightManagementSchedule = [
    buildMealSlot('Breakfast', '07:30 AM', [
      { foodKey: 'oats', portionAmount: 45 },
      { foodKey: 'eggs', portionAmount: 100 },
      { foodKey: 'green_leafy_vegetables', portionAmount: 80 }
    ]),
    buildMealSlot('Morning snack', '10:30 AM', [
      { foodKey: 'fruits', portionAmount: 120 },
      { foodKey: 'yoghurt', portionAmount: 100 }
    ]),
    buildMealSlot('Lunch', '01:00 PM', [
      { foodKey: 'red_rice', portionAmount: 150 },
      { foodKey: 'chicken', portionAmount: 130 },
      { foodKey: 'dhal', portionAmount: 100 },
      { foodKey: 'green_leafy_vegetables', portionAmount: 120 },
      { foodKey: 'vegetables', portionAmount: 180 }
    ]),
    buildMealSlot('Pre-workout meal', '04:30 PM', [
      { foodKey: 'fruits', portionAmount: 100 },
      { foodKey: 'nuts_and_seeds', portionAmount: 15 }
    ]),
    buildMealSlot('Post-workout meal', '06:30 PM', [
      { foodKey: 'chickpeas', portionAmount: 90 },
      { foodKey: 'curd', portionAmount: 120 }
    ]),
    buildMealSlot('Dinner', '08:00 PM', [
      { foodKey: 'string_hoppers', portionAmount: 120 },
      { foodKey: 'fish', portionAmount: 130 },
      { foodKey: 'vegetables', portionAmount: 200 }
    ]),
    buildMealSlot('Optional evening snack', '09:15 PM', [
      { foodKey: 'milk', portionAmount: 150 }
    ])
  ];

  return [
    {
      name: 'Sri Lankan Weight Gain Plan',
      category: 'weight_gain',
      goalType: 'weight_gain',
      dietPattern: 'omnivore',
      description: 'Focus on adequate nutrition, balanced meals, nourishing snacks, protein sources and muscle recovery.',
      mealSchedule: weightGainSchedule,
      dailySummary: computeDailyNutritionSummary(weightGainSchedule),
      approved: true,
      approvedAt: new Date(),
      reviewNote: 'Default Sri Lankan dietitian-structured template for Weight Gain.'
    },
    {
      name: 'Sri Lankan Weight Maintenance Plan',
      category: 'weight_maintenance',
      goalType: 'maintain_weight',
      dietPattern: 'omnivore',
      description: 'Focus on balanced nutrition, adequate energy, muscle maintenance and general fitness.',
      mealSchedule: weightMaintenanceSchedule,
      dailySummary: computeDailyNutritionSummary(weightMaintenanceSchedule),
      approved: true,
      approvedAt: new Date(),
      reviewNote: 'Default Sri Lankan dietitian-structured template for Weight Maintenance.'
    },
    {
      name: 'Sri Lankan Weight Management Plan',
      category: 'weight_management',
      goalType: 'weight_loss',
      dietPattern: 'omnivore',
      description: 'Focus on sustainable healthy eating habits, balanced meals, vegetables, fibre and adequate protein.',
      mealSchedule: weightManagementSchedule,
      dailySummary: computeDailyNutritionSummary(weightManagementSchedule),
      approved: true,
      approvedAt: new Date(),
      reviewNote: 'Default Sri Lankan dietitian-structured template for Weight Management.'
    }
  ];
}

export function defaultExerciseTemplatesData() {
  const gainWorkoutA = [
    ex('Chest press', 'strength', 'Chest & anterior deltoids', 3, '8–10', 8, 90, 'Chest press machine or barbell', 'Lower with control and press smoothly without locking elbows.', ['Push-ups']),
    ex('Incline dumbbell press', 'strength', 'Upper chest', 3, '8–10', 8, 90, 'Incline bench & dumbbells', 'Keep shoulder blades retracted on the bench.', ['Incline chest press machine']),
    ex('Shoulder press', 'strength', 'Shoulders & triceps', 3, '8–10', 7, 90, 'Dumbbells or shoulder press machine', 'Press overhead without arching the lower back.', ['Seated dumbbell press']),
    ex('Lateral raise', 'strength', 'Lateral deltoids', 3, '12–15', 5, 60, 'Light dumbbells', 'Raise arms to shoulder height with soft elbows.', ['Cable lateral raise']),
    ex('Triceps pushdown', 'strength', 'Triceps', 3, '10–12', 5, 60, 'Cable machine', 'Keep elbows tucked close to your sides.', ['Overhead dumbbell extension'])
  ];
  const gainWorkoutB = [
    ex('Lat pulldown', 'strength', 'Upper back & lats', 3, '8–10', 8, 90, 'Lat pulldown machine', 'Pull bar to upper chest while keeping torso upright.', ['Assisted pull-up']),
    ex('Seated cable row', 'strength', 'Mid back', 3, '8–10', 8, 90, 'Seated row machine', 'Squeeze shoulder blades together at the end of each rep.', ['Dumbbell row']),
    ex('Leg press', 'strength', 'Quadriceps & glutes', 3, '10–12', 9, 90, 'Leg press machine', 'Keep feet flat and avoid locking knees at the top.', ['Goblet squat']),
    ex('Leg curl', 'strength', 'Hamstrings', 3, '10–12', 6, 60, 'Leg curl machine', 'Control both the curl and return phase.', ['Romanian deadlift']),
    ex('Biceps curl', 'strength', 'Biceps', 3, '10–12', 5, 60, 'Dumbbells or EZ bar', 'Avoid swinging the torso.', ['Hammer curl']),
    ex('Calf raise', 'strength', 'Calves', 3, '12–15', 5, 45, 'Standing or seated calf machine', 'Pause briefly at the top and bottom of each rep.', ['Bodyweight step calf raise'])
  ];
  const restRecovery = [
    ex('Gentle outdoor walk', 'recovery', 'Full body & circulation', 1, 'Continuous', 20, 0, 'None', 'Walk at an easy, conversational pace to support recovery.', ['Light mobility flow']),
    ex('Full-body stretching', 'mobility', 'Hips, back & shoulders', 1, '30 sec holds', 10, 0, 'Mat', 'Focus on relaxed breathing, hydration and sleep recovery.')
  ];

  const maintainWorkoutA = [
    ex('Chest press', 'strength', 'Chest', 3, '10–12', 7, 60, 'Chest press machine', 'Controlled tempo on each repetition.', ['Push-ups']),
    ex('Lat pulldown', 'strength', 'Upper back', 3, '10–12', 7, 60, 'Lat pulldown machine', 'Pull smoothly to upper chest.', ['Seated row']),
    ex('Seated row', 'strength', 'Mid back', 3, '10–12', 7, 60, 'Seated cable row', 'Keep spine neutral and pull elbows back.', ['Dumbbell row']),
    ex('Shoulder press', 'strength', 'Shoulders', 3, '10–12', 6, 60, 'Dumbbells or machine', 'Press smoothly overhead.', ['Lateral raise']),
    ex('Biceps curl', 'strength', 'Biceps', 2, '12', 4, 45, 'Dumbbells', 'Controlled elbow flexion.', ['Cable curl']),
    ex('Triceps pushdown', 'strength', 'Triceps', 2, '12', 4, 45, 'Cable machine', 'Extend elbows fully without swinging.', ['Bench dip'])
  ];
  const maintainWorkoutB = [
    ex('Stationary cycling', 'cardio', 'Cardiovascular & legs', 1, 'Steady pace', 15, 0, 'Stationary bike', 'Maintain comfortable moderate cadence.', ['Treadmill walk']),
    ex('Leg press', 'strength', 'Quads & glutes', 3, '10–12', 7, 60, 'Leg press machine', 'Keep knees aligned with toes.', ['Supported squats']),
    ex('Supported squats', 'strength', 'Lower body', 3, '10–12', 6, 60, 'TRX or bench support', 'Sit back smoothly to comfortable depth.', ['Leg press']),
    ex('Leg curl', 'strength', 'Hamstrings', 3, '10–12', 5, 60, 'Leg curl machine', 'Smooth controlled reps.', ['Glute bridge']),
    ex('Calf raise', 'strength', 'Calves', 3, '12–15', 4, 45, 'Bodyweight or machine', 'Full ankle range of motion.', ['Seated calf raise']),
    ex('Core stability exercises', 'core', 'Abdominals & lower back', 3, '30 sec', 6, 45, 'Exercise mat', 'Plank and bird-dog with steady breathing.', ['Dead bug'])
  ];

  const manageWorkoutA = [
    ex('Comfortable treadmill walking', 'cardio', 'Cardiovascular', 1, 'Steady pace', 15, 0, 'Treadmill', 'Walk at a comfortable pace where you can still speak in sentences.', ['Stationary cycling']),
    ex('Chest press', 'strength', 'Chest', 2, '12', 6, 60, 'Chest press machine', 'Use comfortable resistance with smooth breathing.', ['Wall push-up']),
    ex('Seated cable row', 'strength', 'Mid back', 2, '12', 6, 60, 'Seated row machine', 'Sit tall and pull elbows back.', ['Resistance band row']),
    ex('Lat pulldown', 'strength', 'Upper back', 2, '12', 6, 60, 'Lat pulldown machine', 'Light-to-moderate weight with upright posture.', ['Seated row']),
    ex('Seated shoulder press', 'strength', 'Shoulders', 2, '12', 5, 60, 'Machine or light dumbbells', 'Press within comfortable shoulder range.', ['Front raise'])
  ];
  const manageWorkoutB = [
    ex('Stationary cycling', 'cardio', 'Cardiovascular & legs', 1, 'Steady pace', 15, 0, 'Stationary bike', 'Low-impact cycling at a comfortable cadence.', ['Elliptical']),
    ex('Sit-to-stand', 'strength', 'Quads & glutes', 3, '10–12', 6, 60, 'Sturdy bench/chair', 'Stand smoothly from seated position without rushing.', ['Supported leg press']),
    ex('Supported leg press', 'strength', 'Lower body', 2, '12', 6, 60, 'Leg press machine', 'Use comfortable range of motion.', ['Sit-to-stand']),
    ex('Seated leg curl', 'strength', 'Hamstrings', 2, '12', 5, 60, 'Seated leg curl machine', 'Controlled tempo.', ['Glute bridge']),
    ex('Calf raise', 'strength', 'Calves', 2, '12–15', 4, 45, 'Support rail', 'Hold rail for balance.', ['Ankle pumps']),
    ex('Gentle core exercises', 'core', 'Core & posture', 2, '20–30 sec', 5, 45, 'Mat', 'Modified plank or seated knee marches.', ['Bird-dog'])
  ];

  const make6DayCycle = (wA, wB) => [
    buildCycleDay({ cycleDay: 1, dayType: 'gym_workout_a', title: 'Gym Workout A', warmupMin: 8, cooldownMin: 7, exercises: wA }),
    buildCycleDay({ cycleDay: 2, dayType: 'gym_workout_b', title: 'Gym Workout B', warmupMin: 8, cooldownMin: 7, exercises: wB }),
    buildCycleDay({ cycleDay: 3, dayType: 'rest_recovery', title: 'Rest and Recovery', warmupMin: 0, cooldownMin: 0, exercises: restRecovery }),
    buildCycleDay({ cycleDay: 4, dayType: 'gym_workout_a', title: 'Repeat Workout A', warmupMin: 8, cooldownMin: 7, exercises: wA }),
    buildCycleDay({ cycleDay: 5, dayType: 'gym_workout_b', title: 'Repeat Workout B', warmupMin: 8, cooldownMin: 7, exercises: wB }),
    buildCycleDay({ cycleDay: 6, dayType: 'rest_recovery', title: 'Rest and Recovery', warmupMin: 0, cooldownMin: 0, exercises: restRecovery })
  ];

  return [
    {
      name: 'Weight Gain — Repeating 2-On / 1-Off Template',
      goalType: 'weight_gain',
      experienceLevel: 'any',
      description: 'Upper/lower & push/pull strength split following a repeating 2-gym-days, 1-rest-day cycle.',
      cycleDays: make6DayCycle(gainWorkoutA, gainWorkoutB),
      approved: true,
      approvedAt: new Date()
    },
    {
      name: 'Weight Maintenance — Repeating 2-On / 1-Off Template',
      goalType: 'maintain_weight',
      experienceLevel: 'any',
      description: 'Balanced strength, cardio, and core template following a repeating 2-gym-days, 1-rest-day cycle.',
      cycleDays: make6DayCycle(maintainWorkoutA, maintainWorkoutB),
      approved: true,
      approvedAt: new Date()
    },
    {
      name: 'Weight Management — Repeating 2-On / 1-Off Template',
      goalType: 'weight_loss',
      experienceLevel: 'any',
      description: 'Low-impact cardio and joint-friendly strength template following a repeating 2-gym-days, 1-rest-day cycle.',
      cycleDays: make6DayCycle(manageWorkoutA, manageWorkoutB),
      approved: true,
      approvedAt: new Date()
    }
  ];
}

export async function ensureDefaultTemplates(session = null) {
  const dietCount = await DietTemplate.countDocuments({ active: true }).session(session);
  if (dietCount === 0) {
    await DietTemplate.insertMany(defaultDietTemplatesData(), { session });
  }
  const exCount = await ExerciseTemplate.countDocuments({ active: true }).session(session);
  if (exCount === 0) {
    await ExerciseTemplate.insertMany(defaultExerciseTemplatesData(), { session });
  }
}
