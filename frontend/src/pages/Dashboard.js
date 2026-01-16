import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { tremorAPI } from '../services/api';
import './Dashboard.css';

function Dashboard() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadSessions();
  }, []);

  const loadSessions = async () => {
    try {
      setLoading(true);
      const response = await tremorAPI.getAllSessions();
      setSessions(response.data.sessions || []);
      setError(null);
    } catch (err) {
      setError('Failed to load sessions');
      console.error('Error loading sessions:', err);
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
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="dashboard">
      <div className="page-header">
        <h1 className="page-title">Session Overview Dashboard</h1>
        <p className="page-subtitle">View all tremor screening sessions</p>
      </div>

      {error && <div className="error">{error}</div>}

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{sessions.length}</div>
          <div className="stat-label">Total Sessions</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">
            {new Set(sessions.map(s => s.session_id)).size}
          </div>
          <div className="stat-label">Unique Patients</div>
        </div>
      </div>

      <div className="card">
        <h2>Recent Sessions</h2>
        {sessions.length === 0 ? (
          <p style={{ color: '#666', textAlign: 'center', padding: '40px' }}>
            No sessions found. Start by connecting to ESP32 device for guided measurement.
          </p>
        ) : (
          <div className="session-list">
            {sessions.map((session) => (
              <div key={session.session_id} className="session-item">
                <div className="session-info">
                  <div className="session-id">Session: {session.session_id}</div>
                  <div className="session-meta">
                    {session.session_count} measurement(s) • 
                    Classification: {session.classification?.type || 'Pending'} • 
                    Confidence: <span className={getConfidenceClass(session.classification?.confidence)}>
                      {session.classification?.confidence || 'N/A'}
                    </span>
                  </div>
                </div>
                <div className="session-actions">
                  <Link 
                    to={`/analysis/${session.session_id}`}
                    className="btn btn-primary"
                  >
                    View Analysis
                  </Link>
                  <Link 
                    to={`/questionnaire/${session.session_id}`}
                    className="btn btn-secondary"
                  >
                    Questionnaire
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
