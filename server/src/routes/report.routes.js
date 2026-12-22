import {Router} from 'express';
import {authenticate,allow} from '../middleware/auth.js';
import * as c from '../controllers/dashboard.js';
const router=Router();
router.use(authenticate,allow('admin'));
router.get('/summary',c.admin);
router.get('/clients.csv',c.exportClients);
export default router;
