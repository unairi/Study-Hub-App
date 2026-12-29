import React from 'react';
import { useProgressStats } from './useProgressStats';
import { jsx } from 'react/jsx-runtime';

export default function ProgressDashboard() {
  const { totalCards, completedSessions, streak, completionPct } = useProgressStats();

  // Simple chart data: sessions per week (placeholder static data)
  const chartData = {
    labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
    datasets: [
      {
        label: 'Sessions Completed',
        data: [3, 5, 2, 4], // placeholder
        backgroundColor: 'rgba(53, 162, 235, 0.5)',
        borderColor: 'rgba(53, 162, 235, 1)',
        borderWidth: 1,
      },
    ],
  };

  const chartOptions = {
    scales: {
      y: { beginAtZero: true },
    },
    plugins: {
      legend: { display: false },
    },
  };

  return (
    <div style={{ border: '1px solid #ccc', padding: '8px', marginTop: '8px' }}>
      <h4>Progress</h4>
      <div style={{ marginBottom: '8px' }}>
        <p>Total flashcards: {totalCards}</p>
        <p>Completed study sessions: {completedSessions}</p>
        <p>Current streak: {streak} days</p>
        <p>Overall completion: {completionPct.toFixed(1)}%</p>
      </div>
      <canvas id="progressChart" width="400" height="200" style={{ marginTop: '8px' }} />
      <script
        src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"
        crossOrigin="anonymous"
      ></script>
      <script>
        // @ts-ignore
        const ctx = document.getElementById('progressChart').getContext('2d');
        // @ts-ignore
        new Chart(ctx, { data: chartData, options: chartOptions });
      </script>
    </div>
  );
}
