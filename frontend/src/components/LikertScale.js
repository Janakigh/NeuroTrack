import React from 'react';
import './LikertScale.css';

function LikertScale({ name, value, onChange, min = 0, max = 5 }) {
  const options = [];
  for (let i = min; i <= max; i++) {
    options.push(i);
  }

  return (
    <div className="likert-scale">
      {options.map(option => (
        <label key={option} className="likert-option">
          <input
            type="radio"
            name={name}
            value={option}
            checked={value === option}
            onChange={() => onChange(name, option)}
          />
          <span className="likert-label">{option}</span>
        </label>
      ))}
    </div>
  );
}

export default LikertScale;
