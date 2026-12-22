import { normalizeIntake } from '../utils/assessment.js';
import { computeDailyNutritionSummary } from '../utils/sriLankanFoods.js';
import { defaultDietTemplatesData, defaultExerciseTemplatesData, calculateSessionDurations } from './templates.js';

const neutralNutrients = [
  { name: 'Carbohydrates', sources: ['Red rice', 'White rice', 'String hoppers', 'Oats'] },
  { name: 'Protein', sources: ['Fish', 'Chicken', 'Eggs', 'Dhal', 'Chickpeas', 'Milk', 'Yoghurt', 'Curd'] },
  { name: 'Fats', sources: ['Nuts and seeds', 'Fish', 'Unsaturated cooking oils'] },
  { name: 'Vitamins (e.g. vitamin A, C, B12, folate)', sources: ['Green leafy vegetables', 'Mixed vegetables', 'Local fruits (banana/papaya)'] },
  { name: 'Minerals', sources: ['Iron: dhal & green leafy vegetables', 'Calcium: milk, curd & yoghurt', 'Potassium: banana & papaya'] },
  { name: 'Fiber', sources: ['Red rice', 'Oats', 'Dhal', 'Chickpeas', 'Vegetables', 'Fruits'] },
  { name: 'Hydration', sources: ['Water, adjusted to individual needs'] }
];

const categoryByGoal = {
  weight_gain: 'weight_gain',
  maintain_weight: 'weight_maintenance',
  weight_loss: 'weight_management'
};

const focusByGoal = {
  weight_gain: 'Strength, muscle recovery, and progressive resistance consultation',
  weight_loss: 'Sustainable cardio, joint-friendly strength, and active recovery consultation',
  maintain_weight: 'Balanced strength, cardiovascular fitness, and mobility consultation'
};

const generalActivities = [
  'Gym Workout A (Upper / Push / Cardio)',
  'Gym Workout B (Lower / Pull / Core)',
  'Rest and Recovery (2 days gym, 1 day rest)'
];

function toSummaryMeals(mealSchedule = []) {
  return mealSchedule.map((slot) => ({
    meal: `${slot.slot} (${slot.suggestedTime})`,
    components: (slot.items || []).map(
      (i) => `${i.foodName} — ${i.portionAmount} ${i.unit} (${i.measurementState}) · ${i.calories} kcal (P ${i.proteinG}g, C ${i.carbsG}g, F ${i.fatG}g)`
    )
  }));
}

function toWeeklyMenu(mealSchedule = []) {
  const meals = toSummaryMeals(mealSchedule);
  return Array.from({ length: 7 }, (_, i) => ({ day: i + 1, meals }));
}

function toWeeklySchedule(cycleDays = []) {
  if (!cycleDays.length) return [];
  return Array.from({ length: 7 }, (_, i) => {
    const c = cycleDays[i % cycleDays.length];
    return {
      day: i + 1,
      focus: `${c.title} (${c.totalDurationMin} min)`,
      activities: (c.exercises || []).map((e) =>
        e.sets > 0
          ? `${e.name} — ${e.sets}×${e.reps}, ${e.durationMin} min (rest ${e.restSeconds}s)`
          : `${e.name} — ${e.durationMin} min`
      )
    };
  });
}

export function generatePlanDraft({ measurement, goal, intake, dietTemplate, exerciseTemplate }) {
  const data = normalizeIntake(intake);
  const flagged = data.healthScreenStatus === 'requires_review' || data.foodAllergyStatus === 'reported';
  const pattern = data.dietPattern === 'not_specified' ? 'omnivore' : data.dietPattern;

  // Undefined means caller didn't pass a DB template (e.g. unit test); explicit null means no approved template exists.
  const resolvedDietTemplate =
    dietTemplate === undefined
      ? defaultDietTemplatesData().find((t) => t.goalType === goal.type) || null
      : dietTemplate;

  const resolvedExerciseTemplate =
    exerciseTemplate === undefined
      ? defaultExerciseTemplatesData().find((t) => t.goalType === goal.type) || null
      : exerciseTemplate;

  const dietApproved = !flagged && Boolean(resolvedDietTemplate?.approved);
  const exerciseReady = !flagged && Boolean(resolvedExerciseTemplate);

  const reasons = [];
  if (data.healthScreenStatus === 'requires_review') {
    reasons.push('A qualified health professional must assess reported health concerns.');
  }
  if (data.foodAllergyStatus === 'reported') {
    reasons.push('Food allergy or intolerance reported: individual meal advice requires qualified review.');
  }
  if (!dietApproved) {
    reasons.push('Nutrition assessment required: no matching dietitian-approved template is active.');
  }
  if (goal.confirmationStatus === 'provisional') {
    reasons.push('BMI-based routing is provisional; confirm an appropriate goal after assessment.');
  }
  reasons.push('Exercise intensity and individual nutrition adjustments should be reviewed by qualified staff.');

  const mealSchedule = dietApproved ? (resolvedDietTemplate.mealSchedule || []) : [];
  const dailySummary = dietApproved
    ? computeDailyNutritionSummary(mealSchedule)
    : { totalFoodGrams: 0, totalLiquidMl: 0, totalCalories: 0, totalCarbsG: 0, totalProteinG: 0, totalFatG: 0, totalFibreG: 0 };

  const cycleDays = exerciseReady
    ? (resolvedExerciseTemplate.cycleDays || []).map((d) => {
        const durations = calculateSessionDurations({ warmupMin: d.warmupMin, cooldownMin: d.cooldownMin, exercises: d.exercises });
        return {
          cycleDay: d.cycleDay,
          dayType: d.dayType,
          title: d.title,
          ...durations,
          exercises: (d.exercises || []).map((e) => ({
            name: e.name,
            category: e.category,
            targetMuscle: e.targetMuscle,
            sets: e.sets,
            reps: e.reps,
            durationMin: e.durationMin,
            restSeconds: e.restSeconds,
            equipment: e.equipment,
            instructions: e.instructions,
            imageUrl: e.imageUrl || '',
            alternatives: e.alternatives || [],
            completed: false,
            completedAt: null
          }))
        };
      })
    : [];

  return {
    goalType: goal.type,
    goalConfirmation: goal.confirmationStatus ?? 'confirmed',
    bmi: measurement.bmi,
    bmiCategory: measurement.category,
    intakeSnapshot: { ...data, dietPattern: pattern },
    reviewStatus: flagged
      ? 'professional_review_required'
      : !dietApproved || !exerciseReady
        ? 'awaiting_screening'
        : 'draft_for_review',
    reviewReasons: reasons,
    nutritionAssessment: {
      status: dietApproved ? 'dietitian_approved' : 'nutrition_assessment_required',
      note: dietApproved
        ? resolvedDietTemplate.reviewNote || 'Populated from verified Sri Lankan food composition data and dietitian-approved template.'
        : 'Nutrition assessment required',
      reviewedBy: resolvedDietTemplate?.approvedBy || null,
      reviewedAt: resolvedDietTemplate?.approvedAt || null
    },
    dietTemplate: resolvedDietTemplate?._id || null,
    exerciseTemplate: resolvedExerciseTemplate?._id || null,
    dietPlan: {
      status: dietApproved ? 'meal_ideas_draft' : 'nutrition_assessment_required',
      category: categoryByGoal[goal.type] || 'weight_maintenance',
      nutrientGroups: neutralNutrients,
      mealSchedule,
      dailySummary,
      weeklyMenu: dietApproved ? toWeeklyMenu(mealSchedule) : [],
      meals: dietApproved
        ? toSummaryMeals(mealSchedule)
        : [{ meal: 'Nutrition assessment required', components: ['Nutrition assessment required before assigning verified food portions.'] }],
      dietitianReview: {
        reviewedBy: resolvedDietTemplate?.approvedBy || null,
        reviewedAt: resolvedDietTemplate?.approvedAt || null,
        note: resolvedDietTemplate?.reviewNote || '',
        approved: dietApproved
      },
      note: dietApproved
        ? resolvedDietTemplate.description || 'Structured from dietitian-approved Sri Lankan food template and verified composition data.'
        : 'Nutrition assessment required'
    },
    exercisePlan: {
      status: exerciseReady ? 'activity_draft' : 'education_only',
      pattern: '2_gym_1_rest_repeating',
      cycleStartDate: new Date(),
      focus: focusByGoal[goal.type],
      activityCategories: generalActivities,
      cycleDays,
      weeklySchedule: exerciseReady ? toWeeklySchedule(cycleDays) : [],
      note: 'Repeating 2-gym-days, 1-rest-day schedule from instructor-approved template. Instructors may substitute exercises or add rest days as needed.'
    }
  };
}
