import express from 'express';
import { generateReport } from '../controllers/reportController.js';

const router = express.Router();

// GET /api/report/:sessionId - Generate PDF report
router.get('/:sessionId', generateReport);

export default router;
