import { FitnessPlan, DietTemplate, ExerciseTemplate } from '../models/index.js';
import { generatePlanDraft } from './planGenerator.js';
import { ensureDefaultTemplates } from './templates.js';
import { assert } from '../utils/errors.js';

export async function closePlan(client, session, status = 'superseded') {
  if (client.currentPlan) {
    await FitnessPlan.updateOne(
      { _id: client.currentPlan, client: client._id, status: 'current' },
      { $set: { status, endedAt: new Date() } },
      { session }
    );
  }
  client.currentPlan = null;
}

export async function generateAndSavePlan(client, measurement, goal, actorId, session, overrides = {}) {
  assert(measurement && goal, 409, 'Measurement and routing/goal are required');
  await ensureDefaultTemplates(session);
  await closePlan(client, session);

  const dietPattern = client.intake?.dietPattern && client.intake.dietPattern !== 'not_specified'
    ? client.intake.dietPattern
    : 'omnivore';

  let dietTemplate = overrides.dietTemplate;
  if (dietTemplate === undefined) {
    dietTemplate = await DietTemplate.findOne({
      goalType: goal.type,
      dietPattern,
      approved: true,
      active: true
    }).sort({ updatedAt: -1 }).session(session);
  }

  let exerciseTemplate = overrides.exerciseTemplate;
  if (exerciseTemplate === undefined) {
    exerciseTemplate = await ExerciseTemplate.findOne({
      goalType: goal.type,
      approved: true,
      active: true
    }).sort({ updatedAt: -1 }).session(session);
  }

  const draft = generatePlanDraft({
    measurement,
    goal,
    intake: client.intake,
    dietTemplate,
    exerciseTemplate
  });

  const [plan] = await FitnessPlan.create([{
    client: client._id,
    measurement: measurement._id,
    goal: goal._id,
    generatedBy: actorId,
    ...draft
  }], { session });

  client.currentPlan = plan._id;
  await client.save({ session });
  return plan;
}
