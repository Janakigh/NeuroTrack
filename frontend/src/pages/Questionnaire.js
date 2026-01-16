import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { questionnaireAPI } from '../services/api';
import LikertScale from '../components/LikertScale';
import './Questionnaire.css';

function Questionnaire() {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    session_id: sessionId,
    // Demographics
    age: '',
    symptomDuration: '',
    medication: false,
    // Non-motor symptoms
    lossOfSmell: 0,
    sleepDisorder: 0,
    constipation: 0,
    anxietyDepression: 0,
    // Motor symptoms
    slownessOfMovement: 0,
    muscleStiffness: 0,
    balanceIssues: 0,
    handwritingDifficulty: 0
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    loadExistingQuestionnaire();
  }, [sessionId]);

  const loadExistingQuestionnaire = async () => {
    try {
      const response = await questionnaireAPI.getQuestionnaire(sessionId);
      if (response.data) {
        setFormData(response.data);
      }
    } catch (err) {
      // Questionnaire doesn't exist yet, that's okay
      console.log('No existing questionnaire found');
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : 
               type === 'number' ? parseInt(value) || 0 : value
    }));
  };

  const handleLikertChange = (name, value) => {
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      await questionnaireAPI.submitQuestionnaire(formData);
      setSuccess(true);
      setTimeout(() => {
        navigate(`/analysis/${sessionId}`);
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to submit questionnaire');
      console.error('Error submitting questionnaire:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="questionnaire">
      <div className="page-header">
        <h1 className="page-title">Clinical Questionnaire</h1>
        <p className="page-subtitle">Session ID: {sessionId}</p>
      </div>

      {success && (
        <div className="card" style={{ backgroundColor: '#e8f5e9', border: '1px solid #4caf50' }}>
          <div className="success">
            ✓ Questionnaire submitted successfully! Redirecting to analysis...
          </div>
        </div>
      )}

      {error && <div className="error">{error}</div>}

      <form onSubmit={handleSubmit}>
        {/* Basic Demographics */}
        <div className="card questionnaire-section">
          <h2 className="section-title">Basic Demographics</h2>
          <p className="section-description">
            Please provide basic demographic information
          </p>

          <div className="form-group">
            <label className="form-label">Age (years)</label>
            <input
              type="number"
              name="age"
              value={formData.age}
              onChange={handleChange}
              className="form-input"
              required
              min="1"
              max="120"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Symptom Duration (months)</label>
            <input
              type="number"
              name="symptomDuration"
              value={formData.symptomDuration}
              onChange={handleChange}
              className="form-input"
              required
              min="0"
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              <input
                type="checkbox"
                name="medication"
                checked={formData.medication}
                onChange={handleChange}
                style={{ marginRight: '8px' }}
              />
              Currently taking medication for tremor-related symptoms
            </label>
          </div>
        </div>

        {/* Non-Motor Symptoms */}
        <div className="card questionnaire-section">
          <h2 className="section-title">Non-Motor Symptoms</h2>
          <p className="section-description">
            Rate the severity of each symptom (0 = None, 5 = Severe)
          </p>

          <div className="question-group">
            <label className="question-label">Loss of Smell</label>
            <LikertScale
              name="lossOfSmell"
              value={formData.lossOfSmell}
              onChange={handleLikertChange}
              min={0}
              max={5}
            />
          </div>

          <div className="question-group">
            <label className="question-label">Sleep Disorder</label>
            <LikertScale
              name="sleepDisorder"
              value={formData.sleepDisorder}
              onChange={handleLikertChange}
              min={0}
              max={5}
            />
          </div>

          <div className="question-group">
            <label className="question-label">Constipation</label>
            <LikertScale
              name="constipation"
              value={formData.constipation}
              onChange={handleLikertChange}
              min={0}
              max={5}
            />
          </div>

          <div className="question-group">
            <label className="question-label">Anxiety / Depression</label>
            <LikertScale
              name="anxietyDepression"
              value={formData.anxietyDepression}
              onChange={handleLikertChange}
              min={0}
              max={5}
            />
          </div>
        </div>

        {/* Motor Symptoms */}
        <div className="card questionnaire-section">
          <h2 className="section-title">Motor Symptoms</h2>
          <p className="section-description">
            Rate the severity of each motor symptom (0 = None, 5 = Severe)
          </p>

          <div className="question-group">
            <label className="question-label">Slowness of Movement</label>
            <LikertScale
              name="slownessOfMovement"
              value={formData.slownessOfMovement}
              onChange={handleLikertChange}
              min={0}
              max={5}
            />
          </div>

          <div className="question-group">
            <label className="question-label">Muscle Stiffness (Rigidity)</label>
            <LikertScale
              name="muscleStiffness"
              value={formData.muscleStiffness}
              onChange={handleLikertChange}
              min={0}
              max={5}
            />
          </div>

          <div className="question-group">
            <label className="question-label">Balance Issues</label>
            <LikertScale
              name="balanceIssues"
              value={formData.balanceIssues}
              onChange={handleLikertChange}
              min={0}
              max={5}
            />
          </div>

          <div className="question-group">
            <label className="question-label">Handwriting Difficulty</label>
            <LikertScale
              name="handwritingDifficulty"
              value={formData.handwritingDifficulty}
              onChange={handleLikertChange}
              min={0}
              max={5}
            />
          </div>
        </div>

        <div className="card">
          <button 
            type="submit" 
            className="btn btn-primary"
            disabled={loading}
            style={{ width: '100%', padding: '12px' }}
          >
            {loading ? 'Submitting...' : 'Submit Questionnaire'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default Questionnaire;
