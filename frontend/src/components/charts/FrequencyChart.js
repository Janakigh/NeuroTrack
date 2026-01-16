import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

function FrequencyChart({ sessions }) {
  // Group by session_day and calculate average frequency per day
  const dayData = {};
  sessions.forEach(session => {
    const day = session.session_day;
    if (!dayData[day]) {
      dayData[day] = { frequencies: [], day };
    }
    dayData[day].frequencies.push(session.dominant_frequency_hz);
  });

  const chartData = Object.values(dayData).map(item => ({
    day: item.day,
    frequency: item.frequencies.reduce((a, b) => a + b, 0) / item.frequencies.length
  })).sort((a, b) => a.day - b.day);

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis 
          dataKey="day" 
          label={{ value: 'Session Day', position: 'insideBottom', offset: -5 }}
        />
        <YAxis 
          label={{ value: 'Frequency (Hz)', angle: -90, position: 'insideLeft' }}
        />
        <Tooltip />
        <Legend />
        <Line 
          type="monotone" 
          dataKey="frequency" 
          stroke="#1976d2" 
          strokeWidth={2}
          name="Dominant Frequency"
          dot={{ r: 4 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

export default FrequencyChart;
