import mongoose from 'mongoose';
const { Schema } = mongoose;

const itemOptions = new Schema({
  name: { type: String, required: true },
  sources: [String]
}, { _id: false });

const meal = new Schema({
  meal: { type: String, required: true },
  components: [String]
}, { _id: false });

const day = new Schema({
  day: { type: Number, required: true, min: 1, max: 7 },
  focus: String,
  activities: [String]
}, { _id: false });

const structuredFoodItem = new Schema({
  foodKey: String,
  foodName: { type: String, required: true },
  portionAmount: { type: Number, required: true, min: 0 },
  unit: { type: String, enum: ['g', 'ml'], default: 'g' },
  measurementState: { type: String, enum: ['raw', 'cooked'], default: 'cooked' },
  calories: { type: Number, default: 0 },
  carbsG: { type: Number, default: 0 },
  proteinG: { type: Number, default: 0 },
  fatG: { type: Number, default: 0 },
  fibreG: { type: Number, default: 0 },
  vitaminsAndMinerals: { type: String, default: '' },
  alternatives: [String]
}, { _id: false });

const mealSlot = new Schema({
  slot: { type: String, required: true },
  suggestedTime: { type: String, required: true },
  items: [structuredFoodItem]
}, { _id: false });

const exerciseRecord = new Schema({
  name: { type: String, required: true },
  category: { type: String, enum: ['strength', 'cardio', 'mobility', 'core', 'recovery'], default: 'strength' },
  targetMuscle: { type: String, default: '' },
  sets: { type: Number, default: 0 },
  reps: { type: String, default: '' },
  durationMin: { type: Number, default: 0 },
  restSeconds: { type: Number, default: 0 },
  equipment: { type: String, default: 'Bodyweight' },
  instructions: { type: String, default: '' },
  imageUrl: { type: String, default: '' },
  alternatives: [String],
  completed: { type: Boolean, default: false },
  completedAt: { type: Date, default: null }
}, { _id: true });

const cycleDay = new Schema({
  cycleDay: { type: Number, required: true, min: 1 },
  dayType: { type: String, enum: ['gym_workout_a', 'gym_workout_b', 'rest_recovery'], required: true },
  title: { type: String, required: true },
  warmupMin: { type: Number, default: 0 },
  strengthMin: { type: Number, default: 0 },
  cardioMin: { type: Number, default: 0 },
  restPeriodsMin: { type: Number, default: 0 },
  cooldownMin: { type: Number, default: 0 },
  totalDurationMin: { type: Number, default: 0 },
  exercises: [exerciseRecord]
}, { _id: false });

const schema = new Schema({
  client: { type: Schema.Types.ObjectId, ref: 'Client', required: true },
  measurement: { type: Schema.Types.ObjectId, ref: 'BMIRecord', required: true },
  goal: { type: Schema.Types.ObjectId, ref: 'FitnessGoal', required: true },
  generatedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  templateVersion: { type: String, default: '3.0' },
  goalType: { type: String, enum: ['weight_gain', 'weight_loss', 'maintain_weight'], required: true },
  goalConfirmation: { type: String, enum: ['provisional', 'confirmed'], required: true },
  bmi: { type: Number, required: true },
  bmiCategory: { type: String, required: true },
  intakeSnapshot: {
    dietPattern: String, foodAllergyStatus: String, healthScreenStatus: String, activityExperience: String
  },
  status: { type: String, enum: ['current', 'superseded', 'closed'], default: 'current' },
  reviewStatus: { type: String, enum: ['awaiting_screening', 'professional_review_required', 'draft_for_review', 'approved'], required: true },
  reviewReasons: [String],
  nutritionAssessment: {
    status: { type: String, enum: ['nutrition_assessment_required', 'template_matched', 'dietitian_approved'], default: 'template_matched' },
    note: { type: String, default: '' },
    reviewedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    reviewedAt: { type: Date, default: null }
  },
  dietTemplate: { type: Schema.Types.ObjectId, ref: 'DietTemplate', default: null },
  exerciseTemplate: { type: Schema.Types.ObjectId, ref: 'ExerciseTemplate', default: null },
  dietPlan: {
    status: { type: String, enum: ['nutrition_assessment_required', 'education_only', 'meal_ideas_draft', 'approved'], required: true },
    category: { type: String, enum: ['weight_gain', 'weight_maintenance', 'weight_management'], default: 'weight_maintenance' },
    nutrientGroups: [itemOptions],
    mealSchedule: [mealSlot],
    dailySummary: {
      totalFoodGrams: { type: Number, default: 0 },
      totalLiquidMl: { type: Number, default: 0 },
      totalCalories: { type: Number, default: 0 },
      totalCarbsG: { type: Number, default: 0 },
      totalProteinG: { type: Number, default: 0 },
      totalFatG: { type: Number, default: 0 },
      totalFibreG: { type: Number, default: 0 }
    },
    meals: [meal],
    weeklyMenu: [new Schema({ day: { type: Number, min: 1, max: 7, required: true }, meals: [meal] }, { _id: false })],
    dietitianReview: {
      reviewedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
      reviewedAt: { type: Date, default: null },
      note: { type: String, default: '' },
      approved: { type: Boolean, default: false }
    },
    note: String
  },
  exercisePlan: {
    status: { type: String, enum: ['assessment_required', 'education_only', 'activity_draft', 'approved'], required: true },
    pattern: { type: String, default: '2_gym_1_rest_repeating' },
    cycleStartDate: { type: Date, default: Date.now },
    focus: String,
    activityCategories: [String],
    cycleDays: [cycleDay],
    weeklySchedule: [day],
    note: String
  },
  exerciseReview: {
    reviewedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    reviewedAt: { type: Date, default: null },
    note: { type: String, default: '' }
  },
  endedAt: { type: Date, default: null }
}, { timestamps: true });

schema.index({ client: 1 }, { unique: true, partialFilterExpression: { status: 'current' } });
schema.index({ client: 1, createdAt: -1 });
export default mongoose.model('FitnessPlan', schema);
