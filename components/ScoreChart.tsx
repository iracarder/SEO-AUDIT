import React from 'react';
import { RadialBarChart, RadialBar, PolarAngleAxis, ResponsiveContainer } from 'recharts';

interface ScoreChartProps {
  score: number;
}

const ScoreChart: React.FC<ScoreChartProps> = ({ score }) => {
  const data = [{ name: 'Score', value: score, fill: score > 70 ? '#22d3ee' : score > 40 ? '#facc15' : '#ef4444' }];

  return (
    <div className="relative w-48 h-48 mx-auto flex items-center justify-center">
      <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
        <span className="text-4xl font-bold text-slate-100">{score}</span>
        <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Общий балл</span>
      </div>
      <ResponsiveContainer width="100%" height="100%">
        <RadialBarChart 
          innerRadius="70%" 
          outerRadius="100%" 
          barSize={10} 
          data={data} 
          startAngle={90} 
          endAngle={-270}
        >
          <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
          <RadialBar
            background={{ fill: '#334155' }}
            dataKey="value"
            cornerRadius={50} 
          />
        </RadialBarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default ScoreChart;