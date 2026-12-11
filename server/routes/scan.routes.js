import { Router } from 'express';
import { createScan, listScans, getScan, deleteScan, listQuerySchema, idParamSchema } from '../controllers/scan.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { singleImage } from '../middleware/upload.js';
import { scanLimiter } from '../middleware/rateLimit.js';

const router = Router();
router.use(requireAuth);
router.post('/', scanLimiter, singleImage, createScan);
router.get('/', validate(listQuerySchema, 'query'), listScans);
router.get('/:id', validate(idParamSchema, 'params', 404), getScan);
router.delete('/:id', validate(idParamSchema, 'params', 404), deleteScan);
export default router;
