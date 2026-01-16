import React, { useState } from 'react';
import { tremorAPI } from '../services/api';
import './DataReception.css';

function DataReception() {
  const [formData, setFormData] = useState({
    session_id: '',
    timestamp: new Date().toISOString(),
    phase: 'rest',
    dominant_frequency_hz: '',
    peak_amplitude: '',
    power_spectral_density: '',
    session_day: 1,
    sampling_duration_sec: 30
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'phase' ? value : 
               name === 'session_day' || name === 'sampling_duration_sec' ? parseInt(value) || 0 :
               name === 'dominant_frequency_hz' || name === 'peak_amplitude' || name === 'power_spectral_density' ? parseFloat(value) || 0 :
               value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await tremorAPI.submitTremorData(formData);
      setResult(response.data);
      
      // Reset form for next entry
      setFormData(prev => ({
        ...prev,
        dominant_frequency_hz: '',
        peak_amplitude: '',
        power_spectral_density: '',
        session_day: prev.session_day + 1
      }));
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to submit tremor data');
      console.error('Error submitting data:', err);
    } finally {
      setLoading(false);
    }
  };

  const generateUUID = () => {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  };

  const handleGenerateSessionId = () => {
    setFormData(prev => ({ ...prev, session_id: generateUUID() }));
  };

  return (
    <div className="data-reception">
      <div className="page-header">
        <h1 className="page-title">Device Data Reception</h1>
        <p className="page-subtitle">Receive tremor feature data from ESP32 IMU</p>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">
              Session ID (UUID)
              <button 
                type="button" 
                onClick={handleGenerateSessionId}
                className="btn btn-secondary"
                style={{ marginLeft: '10px', padding: '5px 10px', fontSize: '12px' }}
              >
                Generate UUID
              </button>
            </label>
            <input
              type="text"
              name="session_id"
              value={formData.session_id}
              onChange={handleChange}
              className="form-input"
              required
              placeholder="e.g., 550e8400-e29b-41d4-a716-446655440000"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Timestamp (ISO-8601)</label>
            <input
              type="datetime-local"
              name="timestamp"
              value={formData.timestamp.slice(0, 16)}
              onChange={(e) => setFormData(prev => ({ ...prev, timestamp: new Date(e.target.value).toISOString() }))}
              className="form-input"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Phase</label>
            <select
              name="phase"
              value={formData.phase}
              onChange={handleChange}
              className="form-select"
              required
            >
              <option value="rest">Rest</option>
              <option value="postural">Postural</option>
              <option value="action">Action</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Dominant Frequency (Hz)</label>
            <input
              type="number"
              name="dominant_frequency_hz"
              value={formData.dominant_frequency_hz}
              onChange={handleChange}
              className="form-input"
              required
              step="0.01"
              min="0"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Peak Amplitude</label>
            <input
              type="number"
              name="peak_amplitude"
              value={formData.peak_amplitude}
              onChange={handleChange}
              className="form-input"
              required
              step="0.0001"
              min="0"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Power Spectral Density</label>
            <input
              type="number"
              name="power_spectral_density"
              value={formData.power_spectral_density}
              onChange={handleChange}
              className="form-input"
              required
              step="0.0001"
              min="0"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Session Day</label>
            <input
              type="number"
              name="session_day"
              value={formData.session_day}
              onChange={handleChange}
              className="form-input"
              required
              min="1"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Sampling Duration (seconds)</label>
            <input
              type="number"
              name="sampling_duration_sec"
              value={formData.sampling_duration_sec}
              onChange={handleChange}
              className="form-input"
              required
              min="1"
            />
          </div>

          {error && <div className="error">{error}</div>}
          {result && (
            <div className="success">
              ✓ Data received successfully! 
              Classification: {result.classification?.type} 
              (Confidence: {result.classification?.confidence})
            </div>
          )}

          <button 
            type="submit" 
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? 'Submitting...' : 'Submit Tremor Data'}
          </button>
        </form>
      </div>

      {result && (
        <div className="card">
          <h3>Classification Result</h3>
          <p><strong>Type:</strong> {result.classification?.type}</p>
          <p><strong>Confidence:</strong> {result.classification?.confidence}</p>
          <p><strong>Reasoning:</strong> {result.classification?.reasoning}</p>
          <p><strong>Total Sessions:</strong> {result.total_sessions}</p>
        </div>
      )}
    </div>
  );
}

export default DataReception;
