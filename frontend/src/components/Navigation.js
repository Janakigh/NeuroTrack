import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import './Navigation.css';

function Navigation() {
  const location = useLocation();
  
  return (
    <nav className="navigation">
      <div className="nav-container">
        <div className="nav-title">Tremor Screening PWA</div>
        <div className="nav-links">
          <Link 
            to="/" 
            className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}
          >
            Dashboard
          </Link>
          <Link 
            to="/guided-measurement" 
            className={`nav-link ${location.pathname === '/guided-measurement' || location.pathname === '/data-reception' ? 'active' : ''}`}
          >
            Guided Measurement
          </Link>
        </div>
      </div>
    </nav>
  );
}

export default Navigation;
