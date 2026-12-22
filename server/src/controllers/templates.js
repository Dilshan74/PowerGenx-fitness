import { DietTemplate, ExerciseTemplate } from '../models/index.js';
import { ensureDefaultTemplates, calculateSessionDurations } from '../services/templates.js';
import { SRI_LANKAN_FOODS, computeFoodItemNutrients, computeDailyNutritionSummary } from '../utils/sriLankanFoods.js';
import { assert } from '../utils/errors.js';

function normalizeMealSchedule(mealSchedule = []) {
  return mealSchedule.map((slot) => ({
    slot: slot.slot,
    suggestedTime: slot.suggestedTime,
    items: (slot.items || []).map((item) =>
      computeFoodItemNutrients({
        foodKey: item.foodKey,
        portionAmount: item.portionAmount,
        unit: item.unit,
        measurementState: item.measurementState,
        alternatives: item.alternatives
      })
    )
  }));
}

function normalizeCycleDays(cycleDays = []) {
  return cycleDays.map((d, idx) => {
    const exercises = (d.exercises || []).map((e) => ({
      name: e.name,
      category: e.category || 'strength',
      targetMuscle: e.targetMuscle || 'General',
      sets: Number(e.sets ?? 3),
      reps: String(e.reps ?? '10–12'),
      durationMin: Number(e.durationMin ?? 5),
      restSeconds: Number(e.restSeconds ?? 60),
      equipment: e.equipment || 'Bodyweight',
      instructions: e.instructions || '',
      imageUrl: e.imageUrl || '',
      alternatives: Array.isArray(e.alternatives) ? e.alternatives : []
    }));
    const durations = calculateSessionDurations({
      warmupMin: d.warmupMin ?? 0,
      cooldownMin: d.cooldownMin ?? 0,
      exercises
    });
    return {
      cycleDay: Number(d.cycleDay ?? idx + 1),
      dayType: d.dayType || 'gym_workout_a',
      title: d.title || `Day ${idx + 1}`,
      ...durations,
      exercises
    };
  });
}

export async function listFoods(req, res) {
  const foods = Object.entries(SRI_LANKAN_FOODS).map(([key, val]) => ({ key, ...val }));
  res.json({ items: foods });
}

export async function listDietTemplates(req, res) {
  await ensureDefaultTemplates();
  const filter = { active: true };
  if (req.query.goalType) filter.goalType = req.query.goalType;
  const items = await DietTemplate.find(filter).sort({ approved: -1, updatedAt: -1 }).lean();
  res.json({ items });
}

export async function createDietTemplate(req, res) {
  const mealSchedule = normalizeMealSchedule(req.body.mealSchedule || []);
  const dailySummary = computeDailyNutritionSummary(mealSchedule);
  const goalMap = { weight_gain: 'weight_gain', weight_maintenance: 'maintain_weight', weight_management: 'weight_loss' };
  const category = req.body.category || 'weight_maintenance';
  const doc = await DietTemplate.create({
    name: req.body.name,
    category,
    goalType: req.body.goalType || goalMap[category] || 'maintain_weight',
    dietPattern: req.body.dietPattern || 'omnivore',
    description: req.body.description || '',
    mealSchedule,
    dailySummary,
    approved: false,
    createdBy: req.user._id
  });
  res.status(201).json(doc);
}

export async function updateDietTemplate(req, res) {
  const doc = await DietTemplate.findById(req.params.id);
  assert(doc, 404, 'Diet template not found');
  if (req.body.name !== undefined) doc.name = req.body.name;
  if (req.body.description !== undefined) doc.description = req.body.description;
  if (req.body.dietPattern !== undefined) doc.dietPattern = req.body.dietPattern;
  if (req.body.mealSchedule !== undefined) {
    doc.mealSchedule = normalizeMealSchedule(req.body.mealSchedule);
    doc.dailySummary = computeDailyNutritionSummary(doc.mealSchedule);
    doc.approved = false;
    doc.approvedBy = null;
    doc.approvedAt = null;
  }
  await doc.save();
  res.json(doc);
}

export async function approveDietTemplate(req, res) {
  const doc = await DietTemplate.findById(req.params.id);
  assert(doc, 404, 'Diet template not found');
  doc.approved = Boolean(req.body.approved ?? true);
  doc.approvedBy = doc.approved ? req.user._id : null;
  doc.approvedAt = doc.approved ? new Date() : null;
  doc.reviewNote = req.body.reviewNote ?? doc.reviewNote;
  await doc.save();
  res.json(doc);
}

export async function listExerciseTemplates(req, res) {
  await ensureDefaultTemplates();
  const filter = { active: true };
  if (req.query.goalType) filter.goalType = req.query.goalType;
  const items = await ExerciseTemplate.find(filter).sort({ approved: -1, updatedAt: -1 }).lean();
  res.json({ items });
}

export async function createExerciseTemplate(req, res) {
  const cycleDays = normalizeCycleDays(req.body.cycleDays || []);
  const doc = await ExerciseTemplate.create({
    name: req.body.name,
    goalType: req.body.goalType || 'maintain_weight',
    experienceLevel: req.body.experienceLevel || 'any',
    description: req.body.description || '',
    cycleDays,
    approved: true,
    approvedBy: req.user._id,
    approvedAt: new Date(),
    createdBy: req.user._id
  });
  res.status(201).json(doc);
}

export async function updateExerciseTemplate(req, res) {
  const doc = await ExerciseTemplate.findById(req.params.id);
  assert(doc, 404, 'Exercise template not found');
  if (req.body.name !== undefined) doc.name = req.body.name;
  if (req.body.description !== undefined) doc.description = req.body.description;
  if (req.body.experienceLevel !== undefined) doc.experienceLevel = req.body.experienceLevel;
  if (req.body.cycleDays !== undefined) doc.cycleDays = normalizeCycleDays(req.body.cycleDays);
  await doc.save();
  res.json(doc);
}
