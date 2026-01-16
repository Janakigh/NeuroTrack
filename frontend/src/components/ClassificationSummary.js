import React from 'react';
import './ClassificationSummary.css';

function ClassificationSummary({ classification, getConfidenceClass }) {
  if (!classification) return null;

  return (
    <div className="card classification-summary">
      <h2 className="section-title">Classification Summary</h2>
      
      <div className="classification-details">
        <div className="classification-item">
          <span className="classification-label">Tremor Type:</span>
          <span className="classification-value">{classification.type}</span>
        </div>
        
        <div className="classification-item">
          <span className="classification-label">Confidence:</span>
          <span className={`classification-value ${getConfidenceClass(classification.confidence)}`}>
            {classification.confidence}
          </span>
        </div>
      </div>

      {classification.reasoning && (
        <div className="classification-reasoning">
          <strong>Reasoning:</strong>
          <p>{classification.reasoning}</p>
        </div>
      )}

      {classification.metrics && (
        <div className="classification-metrics">
          <h3>Key Metrics</h3>
          <div className="metrics-grid">
            <div className="metric-item">
              <span className="metric-label">Avg Frequency</span>
              <span className="metric-value">
                {classification.metrics.averageFrequency?.toFixed(2)} Hz
              </span>
            </div>
            <div className="metric-item">
              <span className="metric-label">Avg Amplitude</span>
              <span className="metric-value">
                {classification.metrics.averageAmplitude?.toFixed(4)}
              </span>
            </div>
            <div className="metric-item">
              <span className="metric-label">Dominant Phase</span>
              <span className="metric-value">
                {classification.metrics.dominantPhase || 'N/A'}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ClassificationSummary;
