import {Router} from 'express';
import {authenticate,allow} from '../middleware/auth.js';
import * as c from '../controllers/dashboard.js';
const router=Router();
router.use(authenticate);
router.get('/admin',allow('admin'),c.admin);
router.get('/client',allow('client'),c.client);
router.get('/instructor',allow('instructor'),c.instructor);
export default router;
