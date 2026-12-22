import { Router } from 'express';
import { authenticate, allow } from '../middleware/auth.js';
import { validateId } from '../middleware/validate.js';
import * as c from '../controllers/templates.js';

const router = Router();
router.use(authenticate);

router.get('/foods', allow('admin', 'instructor'), c.listFoods);
router.get('/diet', allow('admin', 'instructor'), c.listDietTemplates);
router.post('/diet', allow('admin'), c.createDietTemplate);
router.patch('/diet/:id', allow('admin'), validateId, c.updateDietTemplate);
router.patch('/diet/:id/approve', allow('admin'), validateId, c.approveDietTemplate);

router.get('/exercise', allow('admin', 'instructor'), c.listExerciseTemplates);
router.post('/exercise', allow('admin', 'instructor'), c.createExerciseTemplate);
router.patch('/exercise/:id', allow('admin', 'instructor'), validateId, c.updateExerciseTemplate);

export default router;
