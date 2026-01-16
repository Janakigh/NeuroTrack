import express from 'express';
import {
  receiveTremorData,
  getSessions,
  getAllSessionsData
} from '../controllers/tremorController.js';

const router = express.Router();

// POST /api/tremor - Receive tremor data from ESP32
router.post('/', receiveTremorData);

// GET /api/tremor/:sessionId - Get all sessions for a session_id
router.get('/:sessionId', getSessions);

// GET /api/tremor - Get all sessions (dashboard)
router.get('/', getAllSessionsData);

export default router;
