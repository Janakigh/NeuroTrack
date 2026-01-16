import express from 'express';
import {
  submitQuestionnaire,
  getQuestionnaire
} from '../controllers/questionnaireController.js';

const router = express.Router();

// POST /api/questionnaire - Submit questionnaire
router.post('/', submitQuestionnaire);

// GET /api/questionnaire/:sessionId - Get questionnaire for a session
router.get('/:sessionId', getQuestionnaire);

export default router;
