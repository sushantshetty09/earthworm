import { Router } from 'express';
import { getStats, statsQuerySchema } from '../controllers/dashboard.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();
router.get('/stats', requireAuth, validate(statsQuerySchema, 'query'), getStats);
export default router;
