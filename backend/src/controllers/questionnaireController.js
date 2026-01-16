/**
 * Questionnaire Controller
 * Handles questionnaire submission and scoring
 */

import { saveQuestionnaire, getQuestionnaireBySessionId } from '../services/dataStorage.js';
import { getSessionsBySessionId } from '../services/dataStorage.js';
import { classifyTremor, adjustConfidenceWithQuestionnaire } from '../services/tremorClassification.js';

/**
 * Submit questionnaire data
 */
export async function submitQuestionnaire(req, res) {
  try {
    const { session_id, ...questionnaireData } = req.body;
    
    if (!session_id) {
      return res.status(400).json({
        error: 'session_id is required'
      });
    }
    
    // Validate questionnaire data structure
    const requiredFields = [
      'age', 'symptomDuration', 'medication',
      'lossOfSmell', 'sleepDisorder', 'constipation', 'anxietyDepression',
      'slownessOfMovement', 'muscleStiffness', 'balanceIssues', 'handwritingDifficulty'
    ];
    
    const missingFields = requiredFields.filter(field => 
      questionnaireData[field] === undefined || questionnaireData[field] === null
    );
    
    if (missingFields.length > 0) {
      return res.status(400).json({
        error: 'Missing required fields',
        missing_fields: missingFields
      });
    }
    
    // Save questionnaire
    const savedQuestionnaire = await saveQuestionnaire({
      session_id,
      ...questionnaireData
    });
    
    // Get tremor sessions for this patient
    const sessions = await getSessionsBySessionId(session_id);
    
    // Perform classification
    let classification = classifyTremor(sessions);
    
    // Adjust confidence based on questionnaire
    classification = adjustConfidenceWithQuestionnaire(classification, questionnaireData);
    
    res.status(201).json({
      message: 'Questionnaire submitted successfully',
      questionnaire: savedQuestionnaire,
      classification: classification
    });
  } catch (error) {
    console.error('Error submitting questionnaire:', error);
    res.status(500).json({
      error: 'Failed to submit questionnaire',
      message: error.message
    });
  }
}

/**
 * Get questionnaire for a session
 */
export async function getQuestionnaire(req, res) {
  try {
    const { sessionId } = req.params;
    const questionnaire = await getQuestionnaireBySessionId(sessionId);
    
    if (!questionnaire) {
      return res.status(404).json({
        error: 'Questionnaire not found',
        session_id: sessionId
      });
    }
    
    res.json(questionnaire);
  } catch (error) {
    console.error('Error fetching questionnaire:', error);
    res.status(500).json({
      error: 'Failed to fetch questionnaire',
      message: error.message
    });
  }
}
