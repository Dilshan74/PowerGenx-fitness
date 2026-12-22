import mongoose from 'mongoose';
const { Schema } = mongoose;

const exerciseItemSchema = new Schema({
  name: { type: String, required: true, trim: true },
  category: { type: String, enum: ['strength', 'cardio', 'mobility', 'core', 'recovery'], required: true },
  targetMuscle: { type: String, required: true, trim: true },
  sets: { type: Number, required: true, min: 0, max: 20 },
  reps: { type: String, required: true, trim: true },
  durationMin: { type: Number, required: true, min: 0, max: 180 },
  restSeconds: { type: Number, required: true, min: 0, max: 600 },
  equipment: { type: String, default: 'Bodyweight' },
  instructions: { type: String, default: '' },
  imageUrl: { type: String, default: '' },
  alternatives: [String]
}, { _id: true });

const cycleDaySchema = new Schema({
  cycleDay: { type: Number, required: true, min: 1 },
  dayType: { type: String, enum: ['gym_workout_a', 'gym_workout_b', 'rest_recovery'], required: true },
  title: { type: String, required: true },
  warmupMin: { type: Number, default: 0, min: 0 },
  strengthMin: { type: Number, default: 0, min: 0 },
  cardioMin: { type: Number, default: 0, min: 0 },
  restPeriodsMin: { type: Number, default: 0, min: 0 },
  cooldownMin: { type: Number, default: 0, min: 0 },
  totalDurationMin: { type: Number, default: 0, min: 0 },
  exercises: [exerciseItemSchema]
}, { _id: false });

const schema = new Schema({
  name: { type: String, required: true, trim: true },
  goalType: { type: String, enum: ['weight_gain', 'maintain_weight', 'weight_loss'], required: true },
  experienceLevel: { type: String, enum: ['beginner', 'regular', 'any'], default: 'any' },
  description: { type: String, default: '' },
  cycleDays: [cycleDaySchema],
  approved: { type: Boolean, default: true },
  approvedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  approvedAt: { type: Date, default: null },
  active: { type: Boolean, default: true },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User', default: null }
}, { timestamps: true });

schema.index({ goalType: 1, experienceLevel: 1, approved: 1, active: 1 });
export default mongoose.model('ExerciseTemplate', schema);
