import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import GuidedMeasurement from './pages/GuidedMeasurement';
import Questionnaire from './pages/Questionnaire';
import Analysis from './pages/Analysis';
import Report from './pages/Report';
import Navigation from './components/Navigation';
import './App.css';

function App() {
  return (
    <Router>
      <div className="App">
        <Navigation />
        <div className="container">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/guided-measurement" element={<GuidedMeasurement />} />
            <Route path="/questionnaire/:sessionId" element={<Questionnaire />} />
            <Route path="/analysis/:sessionId" element={<Analysis />} />
            <Route path="/report/:sessionId" element={<Report />} />
            {/* Redirect old data-reception route to new guided-measurement */}
            <Route path="/data-reception" element={<Navigate to="/guided-measurement" replace />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;
