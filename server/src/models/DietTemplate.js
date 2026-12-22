import mongoose from 'mongoose';
const { Schema } = mongoose;

const foodItemSchema = new Schema({
  foodKey: { type: String, required: true },
  foodName: { type: String, required: true },
  portionAmount: { type: Number, required: true, min: 1 },
  unit: { type: String, enum: ['g', 'ml'], default: 'g' },
  measurementState: { type: String, enum: ['raw', 'cooked'], default: 'cooked' },
  calories: { type: Number, required: true, min: 0 },
  carbsG: { type: Number, required: true, min: 0 },
  proteinG: { type: Number, required: true, min: 0 },
  fatG: { type: Number, required: true, min: 0 },
  fibreG: { type: Number, required: true, min: 0 },
  vitaminsAndMinerals: { type: String, default: '' },
  alternatives: [String]
}, { _id: false });

const mealSlotSchema = new Schema({
  slot: {
    type: String,
    enum: ['Breakfast', 'Morning snack', 'Lunch', 'Pre-workout meal', 'Post-workout meal', 'Dinner', 'Optional evening snack'],
    required: true
  },
  suggestedTime: { type: String, required: true },
  items: [foodItemSchema]
}, { _id: false });

const schema = new Schema({
  name: { type: String, required: true, trim: true },
  category: { type: String, enum: ['weight_gain', 'weight_maintenance', 'weight_management'], required: true },
  goalType: { type: String, enum: ['weight_gain', 'maintain_weight', 'weight_loss'], required: true },
  dietPattern: { type: String, enum: ['omnivore', 'vegetarian', 'vegan'], default: 'omnivore' },
  description: { type: String, default: '' },
  mealSchedule: [mealSlotSchema],
  dailySummary: {
    totalFoodGrams: { type: Number, default: 0 },
    totalLiquidMl: { type: Number, default: 0 },
    totalCalories: { type: Number, default: 0 },
    totalCarbsG: { type: Number, default: 0 },
    totalProteinG: { type: Number, default: 0 },
    totalFatG: { type: Number, default: 0 },
    totalFibreG: { type: Number, default: 0 }
  },
  approved: { type: Boolean, default: false },
  approvedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  approvedAt: { type: Date, default: null },
  reviewNote: { type: String, default: '' },
  active: { type: Boolean, default: true },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User', default: null }
}, { timestamps: true });

schema.index({ goalType: 1, dietPattern: 1, approved: 1, active: 1 });
export default mongoose.model('DietTemplate', schema);
