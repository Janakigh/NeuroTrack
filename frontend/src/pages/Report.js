import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { reportAPI } from '../services/api';
import './Report.css';

function Report() {
  const { sessionId } = useParams();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleGenerateReport = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await reportAPI.generateReport(sessionId);
      
      // Create blob and download
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `tremor_report_${sessionId}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to generate report');
      console.error('Error generating report:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="report">
      <div className="page-header">
        <h1 className="page-title">Generate PDF Report</h1>
        <p className="page-subtitle">Session ID: {sessionId}</p>
      </div>

      <div className="card">
        <h2>Report Generation</h2>
        <p style={{ marginBottom: '20px', color: '#666' }}>
          Generate a comprehensive PDF report containing:
        </p>
        <ul style={{ marginBottom: '20px', paddingLeft: '20px', color: '#666' }}>
          <li>Patient overview and demographics</li>
          <li>Data acquisition summary</li>
          <li>Sensor-based tremor analysis</li>
          <li>Questionnaire results</li>
          <li>Integrated screening conclusion</li>
          <li>Embedded graphs and visualizations</li>
          <li>Medical disclaimer</li>
        </ul>

        {error && <div className="error">{error}</div>}

        <button 
          onClick={handleGenerateReport}
          className="btn btn-primary"
          disabled={loading}
          style={{ width: '100%', padding: '12px' }}
        >
          {loading ? 'Generating Report...' : 'Generate & Download PDF Report'}
        </button>
      </div>

      <div className="card">
        <Link to={`/analysis/${sessionId}`} className="btn btn-secondary">
          ← Back to Analysis
        </Link>
      </div>
    </div>
  );
}

export default Report;
