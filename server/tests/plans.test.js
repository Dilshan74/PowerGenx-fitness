import test from 'node:test';
import assert from 'node:assert/strict';
import { bmiRouting } from '../src/utils/assessment.js';
import { generatePlanDraft } from '../src/services/planGenerator.js';
import { calculateSessionDurations } from '../src/services/templates.js';
import { computeFoodItemNutrients, computeDailyNutritionSummary } from '../src/utils/sriLankanFoods.js';
import { createClientSchema } from '../src/utils/schemas.js';
import { clientAge } from '../src/utils/bmi.js';

const goal = { type: 'weight_gain', confirmationStatus: 'provisional' };
const measurement = { bmi: 17.9, category: 'underweight' };
const clear = { dietPattern: 'omnivore', foodAllergyStatus: 'none_reported', healthScreenStatus: 'no_reported_concerns', activityExperience: 'beginner' };

test('all adult categories route automatically for consultation only', () => {
  for (const [category, type] of Object.entries({
    underweight: 'weight_gain',
    healthy_weight: 'maintain_weight',
    overweight: 'weight_loss',
    obesity_class_1: 'weight_loss',
    obesity_class_2: 'weight_loss',
    obesity_class_3: 'weight_loss'
  })) {
    assert.equal(bmiRouting(category).routingSuggestion, type);
    assert.equal(bmiRouting(category).requiresConfirmation, true);
  }
});

test('missing approved diet template displays Nutrition assessment required', () => {
  const p = generatePlanDraft({ measurement, goal, intake: clear, dietTemplate: null });
  assert.equal(p.dietPlan.status, 'nutrition_assessment_required');
  assert.equal(p.nutritionAssessment.status, 'nutrition_assessment_required');
  assert.equal(p.dietPlan.note, 'Nutrition assessment required');
  assert.equal(p.dietPlan.mealSchedule.length, 0);
});

test('reported allergy or health concerns blocks meal/activity suggestions', () => {
  for (const intake of [{ ...clear, foodAllergyStatus: 'reported' }, { ...clear, healthScreenStatus: 'requires_review' }]) {
    const p = generatePlanDraft({ measurement, goal, intake });
    assert.equal(p.reviewStatus, 'professional_review_required');
    assert.equal(p.dietPlan.status, 'nutrition_assessment_required');
    assert.equal(p.exercisePlan.cycleDays.length, 0);
  }
});

test('Sri Lankan diet plan computes deterministic nutrients and 7 meal slots', () => {
  const p = generatePlanDraft({ measurement, goal, intake: clear });
  assert.equal(p.dietPlan.status, 'meal_ideas_draft');
  assert.equal(p.dietPlan.mealSchedule.length, 7);
  const slots = p.dietPlan.mealSchedule.map((s) => s.slot);
  assert.deepEqual(slots, ['Breakfast', 'Morning snack', 'Lunch', 'Pre-workout meal', 'Post-workout meal', 'Dinner', 'Optional evening snack']);
  const item = computeFoodItemNutrients({ foodKey: 'red_rice', portionAmount: 200 });
  assert.equal(item.calories, 222);
  assert.equal(item.carbsG, 46);
  const summary = computeDailyNutritionSummary(p.dietPlan.mealSchedule);
  assert.deepEqual(p.dietPlan.dailySummary, summary);
  assert.ok(summary.totalCalories > 0 && summary.totalFoodGrams > 0);
});

test('repeating 2-gym / 1-rest exercise schedule calculates duration without double-counting rest', () => {
  const p = generatePlanDraft({ measurement, goal, intake: clear });
  assert.equal(p.exercisePlan.pattern, '2_gym_1_rest_repeating');
  assert.equal(p.exercisePlan.cycleDays.length, 6);
  assert.deepEqual(
    p.exercisePlan.cycleDays.map((d) => d.dayType),
    ['gym_workout_a', 'gym_workout_b', 'rest_recovery', 'gym_workout_a', 'gym_workout_b', 'rest_recovery']
  );
  const calc = calculateSessionDurations({
    warmupMin: 8,
    cooldownMin: 7,
    exercises: [
      { category: 'strength', sets: 3, durationMin: 8, restSeconds: 90 }, // 2 rests * 90s = 180s = 3 min
      { category: 'cardio', sets: 1, durationMin: 15, restSeconds: 0 }
    ]
  });
  assert.equal(calc.strengthMin, 8);
  assert.equal(calc.cardioMin, 15);
  assert.equal(calc.restPeriodsMin, 3);
  assert.equal(calc.totalDurationMin, 8 + 8 + 15 + 3 + 7);
});

test('client supports either DOB or age, never guesses birthday', () => {
  const d = { name: 'Test Name', email: 'example@example.com', password: 'Example-Password-123!', weightKg: 70, heightCm: 175 };
  assert.equal(createClientSchema.safeParse({ ...d, age: 24 }).success, true);
  assert.equal(createClientSchema.safeParse({ ...d, age: 19 }).success, false);
  assert.equal(createClientSchema.safeParse({ ...d, age: 24, dateOfBirth: '1999-01-01' }).success, false);
  assert.equal(clientAge({ dateOfBirth: null, reportedAge: 24 }), 24);
});
