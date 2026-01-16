/**
 * Tremor Data Controller
 * Handles incoming tremor feature data from ESP32
 */

import { TremorSession } from '../models/TremorSession.js';
import { saveTremorSession, getSessionsBySessionId, getAllSessions } from '../services/dataStorage.js';
import { classifyTremor } from '../services/tremorClassification.js';

/**
 * Receive and store tremor session data
 */
export async function receiveTremorData(req, res) {
  try {
    const session = new TremorSession(req.body);
    const validation = session.validate();
    
    if (!validation.valid) {
      return res.status(400).json({
        error: 'Validation failed',
        details: validation.errors
      });
    }
    
    // Save session
    await saveTremorSession(session.toJSON());
    
    // Get all sessions for this session_id to perform classification
    const allSessions = await getSessionsBySessionId(session.session_id);
    const classification = classifyTremor(allSessions);
    
    res.status(201).json({
      message: 'Tremor data received and stored',
      session_id: session.session_id,
      classification: classification,
      total_sessions: allSessions.length
    });
  } catch (error) {
    console.error('Error receiving tremor data:', error);
    res.status(500).json({
      error: 'Failed to process tremor data',
      message: error.message
    });
  }
}

/**
 * Get all sessions for a specific session_id
 */
export async function getSessions(req, res) {
  try {
    const { sessionId } = req.params;
    const sessions = await getSessionsBySessionId(sessionId);
    
    if (sessions.length === 0) {
      return res.status(404).json({
        error: 'No sessions found',
        session_id: sessionId
      });
    }
    
    // Perform classification
    const classification = classifyTremor(sessions);
    
    res.json({
      session_id: sessionId,
      sessions: sessions,
      classification: classification,
      total_sessions: sessions.length
    });
  } catch (error) {
    console.error('Error fetching sessions:', error);
    res.status(500).json({
      error: 'Failed to fetch sessions',
      message: error.message
    });
  }
}

/**
 * Get all sessions (for dashboard)
 */
export async function getAllSessionsData(req, res) {
  try {
    const sessions = await getAllSessions();
    
    // Group by session_id
    const grouped = {};
    sessions.forEach(session => {
      if (!grouped[session.session_id]) {
        grouped[session.session_id] = [];
      }
      grouped[session.session_id].push(session);
    });
    
    // Classify each group
    const results = Object.entries(grouped).map(([sessionId, sessionList]) => {
      const classification = classifyTremor(sessionList);
      return {
        session_id: sessionId,
        session_count: sessionList.length,
        classification: classification,
        latest_timestamp: sessionList[sessionList.length - 1].timestamp
      };
    });
    
    res.json({
      total_sessions: sessions.length,
      unique_patients: Object.keys(grouped).length,
      sessions: results
    });
  } catch (error) {
    console.error('Error fetching all sessions:', error);
    res.status(500).json({
      error: 'Failed to fetch sessions',
      message: error.message
    });
  }
}
