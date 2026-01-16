import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { tremorAPI, questionnaireAPI } from '../services/api';
import FrequencyChart from '../components/charts/FrequencyChart';
import AmplitudeChart from '../components/charts/AmplitudeChart';
import QuestionnaireChart from '../components/charts/QuestionnaireChart';
import ClassificationSummary from '../components/ClassificationSummary';
import './Analysis.css';

function Analysis() {
  const { sessionId } = useParams();
  const [sessions, setSessions] = useState([]);
  const [questionnaire, setQuestionnaire] = useState(null);
  const [classification, setClassification] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadData();
  }, [sessionId]);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Load sessions
      const sessionsResponse = await tremorAPI.getSessions(sessionId);
      setSessions(sessionsResponse.data.sessions || []);
      setClassification(sessionsResponse.data.classification);
      
      // Load questionnaire if available
      try {
        const questionnaireResponse = await questionnaireAPI.getQuestionnaire(sessionId);
        setQuestionnaire(questionnaireResponse.data);
      } catch (err) {
        // Questionnaire not found, that's okay
        console.log('Questionnaire not found');
      }
      
      setError(null);
    } catch (err) {
      setError('Failed to load analysis data');
      console.error('Error loading data:', err);
    } finally {
      setLoading(false);
    }
  };

  const getConfidenceClass = (confidence) => {
    if (confidence === 'High') return 'confidence-high';
    if (confidence === 'Medium') return 'confidence-medium';
    return 'confidence-low';
  };

  if (loading) {
    return <div className="loading">Loading analysis...</div>;
  }

  if (error) {
    return <div className="error">{error}</div>;
  }

  if (sessions.length === 0) {
    return (
      <div className="card">
        <p>No sessions found for this session ID.</p>
        <Link to="/guided-measurement" className="btn btn-primary">Start Measurement</Link>
      </div>
    );
  }

  return (
    <div className="analysis">
      <div className="page-header">
        <h1 className="page-title">Analysis & Visualization</h1>
        <p className="page-subtitle">Session ID: {sessionId}</p>
      </div>

      {/* Classification Summary */}
      {classification && (
        <ClassificationSummary 
          classification={classification}
          getConfidenceClass={getConfidenceClass}
        />
      )}

      {/* Frequency Trend Chart */}
      <div className="chart-container">
        <h3 className="chart-title">Dominant Frequency Trend Over Days</h3>
        <FrequencyChart sessions={sessions} />
      </div>

      {/* Amplitude Comparison Chart */}
      <div className="chart-container">
        <h3 className="chart-title">Amplitude Comparison Across Phases</h3>
        <AmplitudeChart sessions={sessions} />
      </div>

      {/* Questionnaire Results Chart */}
      {questionnaire && (
        <div className="chart-container">
          <h3 className="chart-title">Questionnaire Score Breakdown</h3>
          <QuestionnaireChart questionnaire={questionnaire} />
        </div>
      )}

      {/* Actions */}
      <div className="card">
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
          {!questionnaire && (
            <Link 
              to={`/questionnaire/${sessionId}`}
              className="btn btn-primary"
            >
              Complete Questionnaire
            </Link>
          )}
          <Link 
            to={`/report/${sessionId}`}
            className="btn btn-secondary"
          >
            Generate PDF Report
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Analysis;
