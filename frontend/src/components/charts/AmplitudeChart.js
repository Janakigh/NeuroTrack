import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

function AmplitudeChart({ sessions }) {
  // Calculate average amplitude per phase
  const phaseData = {
    rest: [],
    postural: [],
    action: []
  };

  sessions.forEach(session => {
    if (phaseData[session.phase]) {
      phaseData[session.phase].push(session.peak_amplitude);
    }
  });

  const chartData = [
    {
      phase: 'Rest',
      amplitude: phaseData.rest.length > 0
        ? phaseData.rest.reduce((a, b) => a + b, 0) / phaseData.rest.length
        : 0
    },
    {
      phase: 'Postural',
      amplitude: phaseData.postural.length > 0
        ? phaseData.postural.reduce((a, b) => a + b, 0) / phaseData.postural.length
        : 0
    },
    {
      phase: 'Action',
      amplitude: phaseData.action.length > 0
        ? phaseData.action.reduce((a, b) => a + b, 0) / phaseData.action.length
        : 0
    }
  ];

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="phase" />
        <YAxis 
          label={{ value: 'Amplitude', angle: -90, position: 'insideLeft' }}
        />
        <Tooltip />
        <Legend />
        <Bar 
          dataKey="amplitude" 
          fill="#1976d2"
          name="Average Amplitude"
        />
      </BarChart>
    </ResponsiveContainer>
  );
}

export default AmplitudeChart;
