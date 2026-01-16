/**
 * Report Controller
 * Generates PDF reports with embedded graphs
 */

import { getSessionsBySessionId } from '../services/dataStorage.js';
import { getQuestionnaireBySessionId } from '../services/dataStorage.js';
import { classifyTremor, adjustConfidenceWithQuestionnaire } from '../services/tremorClassification.js';
import { generatePDFReport } from '../utils/pdfGenerator.js';

/**
 * Generate PDF report for a session
 */
export async function generateReport(req, res) {
  try {
    const { sessionId } = req.params;
    
    // Fetch all data
    const sessions = await getSessionsBySessionId(sessionId);
    const questionnaire = await getQuestionnaireBySessionId(sessionId);
    
    if (sessions.length === 0) {
      return res.status(404).json({
        error: 'No sessions found',
        session_id: sessionId
      });
    }
    
    // Perform classification
    let classification = classifyTremor(sessions);
    if (questionnaire) {
      classification = adjustConfidenceWithQuestionnaire(classification, questionnaire);
    }
    
    // Generate PDF
    const pdfBuffer = await generatePDFReport({
      sessionId,
      sessions,
      questionnaire,
      classification
    });
    
    // Set response headers
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="tremor_report_${sessionId}.pdf"`);
    res.setHeader('Content-Length', pdfBuffer.length);
    
    res.send(pdfBuffer);
  } catch (error) {
    console.error('Error generating report:', error);
    res.status(500).json({
      error: 'Failed to generate report',
      message: error.message
    });
  }
}
