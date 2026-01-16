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

function QuestionnaireChart({ questionnaire }) {
  if (!questionnaire) return null;

  const chartData = [
    {
      category: 'Non-Motor',
      'Loss of Smell': questionnaire.lossOfSmell || 0,
      'Sleep Disorder': questionnaire.sleepDisorder || 0,
      'Constipation': questionnaire.constipation || 0,
      'Anxiety/Depression': questionnaire.anxietyDepression || 0
    },
    {
      category: 'Motor',
      'Slowness': questionnaire.slownessOfMovement || 0,
      'Stiffness': questionnaire.muscleStiffness || 0,
      'Balance': questionnaire.balanceIssues || 0,
      'Handwriting': questionnaire.handwritingDifficulty || 0
    }
  ];

  return (
    <ResponsiveContainer width="100%" height={400}>
      <BarChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="category" />
        <YAxis 
          label={{ value: 'Score (0-5)', angle: -90, position: 'insideLeft' }}
          domain={[0, 5]}
        />
        <Tooltip />
        <Legend />
        <Bar dataKey="Loss of Smell" fill="#ff6384" />
        <Bar dataKey="Sleep Disorder" fill="#36a2eb" />
        <Bar dataKey="Constipation" fill="#ffce56" />
        <Bar dataKey="Anxiety/Depression" fill="#4bc0c0" />
        <Bar dataKey="Slowness" fill="#9966ff" />
        <Bar dataKey="Stiffness" fill="#ff9f40" />
        <Bar dataKey="Balance" fill="#ff6384" />
        <Bar dataKey="Handwriting" fill="#c9cbcf" />
      </BarChart>
    </ResponsiveContainer>
  );
}

export default QuestionnaireChart;
