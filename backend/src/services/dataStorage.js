/**
 * Data Storage Service
 * Handles storage of tremor sessions and questionnaire data
 * Supports both MongoDB and local file storage
 */

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Local storage paths
const DATA_DIR = path.join(__dirname, '../../data');
const SESSIONS_FILE = path.join(DATA_DIR, 'sessions.json');
const QUESTIONNAIRES_FILE = path.join(DATA_DIR, 'questionnaires.json');

// MongoDB schemas (if using MongoDB)
const TremorSessionSchema = new mongoose.Schema({
  session_id: { type: String, required: true, unique: true },
  timestamp: { type: Date, required: true },
  phase: { type: String, enum: ['rest', 'postural', 'action'], required: true },
  dominant_frequency_hz: { type: Number, required: true },
  peak_amplitude: { type: Number, required: true },
  power_spectral_density: { type: Number, required: true },
  session_day: { type: Number, required: true },
  sampling_duration_sec: { type: Number, default: 30 }
}, { timestamps: true });

const QuestionnaireSchema = new mongoose.Schema({
  session_id: { type: String, required: true },
  // Demographics
  age: { type: Number },
  symptomDuration: { type: Number },
  medication: { type: Boolean },
  // Non-motor symptoms
  lossOfSmell: { type: Number },
  sleepDisorder: { type: Number },
  constipation: { type: Number },
  anxietyDepression: { type: Number },
  // Motor symptoms
  slownessOfMovement: { type: Number },
  muscleStiffness: { type: Number },
  balanceIssues: { type: Number },
  handwritingDifficulty: { type: Number }
}, { timestamps: true });

let useMongoDB = false;
let TremorSessionModel, QuestionnaireModel;

/**
 * Initialize storage (MongoDB or local file)
 */
export async function initializeStorage() {
  if (process.env.MONGODB_URI && process.env.MONGODB_URI.trim() !== '') {
    try {
      await mongoose.connect(process.env.MONGODB_URI);
      useMongoDB = true;
      TremorSessionModel = mongoose.model('TremorSession', TremorSessionSchema);
      QuestionnaireModel = mongoose.model('Questionnaire', QuestionnaireSchema);
      console.log('✅ Connected to MongoDB');
    } catch (error) {
      console.warn('⚠️  MongoDB connection failed, using local file storage:', error.message);
      await initializeLocalStorage();
    }
  } else {
    await initializeLocalStorage();
  }
}

/**
 * Initialize local file storage
 */
async function initializeLocalStorage() {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    
    // Initialize empty files if they don't exist
    try {
      await fs.access(SESSIONS_FILE);
    } catch {
      await fs.writeFile(SESSIONS_FILE, JSON.stringify([], null, 2));
    }
    
    try {
      await fs.access(QUESTIONNAIRES_FILE);
    } catch {
      await fs.writeFile(QUESTIONNAIRES_FILE, JSON.stringify([], null, 2));
    }
    
    console.log('✅ Using local file storage');
  } catch (error) {
    console.error('❌ Failed to initialize local storage:', error);
    throw error;
  }
}

/**
 * Save tremor session
 */
export async function saveTremorSession(sessionData) {
  if (useMongoDB) {
    const session = new TremorSessionModel(sessionData);
    return await session.save();
  } else {
    const sessions = JSON.parse(await fs.readFile(SESSIONS_FILE, 'utf-8'));
    sessions.push(sessionData);
    await fs.writeFile(SESSIONS_FILE, JSON.stringify(sessions, null, 2));
    return sessionData;
  }
}

/**
 * Get all sessions for a session_id
 */
export async function getSessionsBySessionId(sessionId) {
  if (useMongoDB) {
    return await TremorSessionModel.find({ session_id: sessionId }).sort({ timestamp: 1 });
  } else {
    const sessions = JSON.parse(await fs.readFile(SESSIONS_FILE, 'utf-8'));
    return sessions.filter(s => s.session_id === sessionId);
  }
}

/**
 * Get all sessions
 */
export async function getAllSessions() {
  if (useMongoDB) {
    return await TremorSessionModel.find().sort({ timestamp: -1 });
  } else {
    const sessions = JSON.parse(await fs.readFile(SESSIONS_FILE, 'utf-8'));
    return sessions;
  }
}

/**
 * Save questionnaire data
 */
export async function saveQuestionnaire(questionnaireData) {
  if (useMongoDB) {
    const questionnaire = new QuestionnaireModel(questionnaireData);
    return await questionnaire.save();
  } else {
    const questionnaires = JSON.parse(await fs.readFile(QUESTIONNAIRES_FILE, 'utf-8'));
    questionnaires.push(questionnaireData);
    await fs.writeFile(QUESTIONNAIRES_FILE, JSON.stringify(questionnaires, null, 2));
    return questionnaireData;
  }
}

/**
 * Get questionnaire by session_id
 */
export async function getQuestionnaireBySessionId(sessionId) {
  if (useMongoDB) {
    return await QuestionnaireModel.findOne({ session_id: sessionId });
  } else {
    const questionnaires = JSON.parse(await fs.readFile(QUESTIONNAIRES_FILE, 'utf-8'));
    return questionnaires.find(q => q.session_id === sessionId) || null;
  }
}

/**
 * Get all questionnaires
 */
export async function getAllQuestionnaires() {
  if (useMongoDB) {
    return await QuestionnaireModel.find().sort({ createdAt: -1 });
  } else {
    const questionnaires = JSON.parse(await fs.readFile(QUESTIONNAIRES_FILE, 'utf-8'));
    return questionnaires;
  }
}
