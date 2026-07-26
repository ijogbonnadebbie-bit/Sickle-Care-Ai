import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { TrendingUp, Calendar, BarChart3 } from 'lucide-react';

const weeklyData = [
  { label: 'Mon', score: 82, pain: 1, water: 3.2 },
  { label: 'Tue', score: 85, pain: 0, water: 3.5 },
  { label: 'Wed', score: 78, pain: 3, water: 2.8 },
  { label: 'Thu', score: 88, pain: 1, water: 3.6 },
  { label: 'Fri', score: 90, pain: 0, water: 3.8 },
  { label: 'Sat', score: 84, pain: 2, water: 3.1 },
  { label: 'Sun', score: 88, pain: 0, water: 3.5 },
];

const monthlyData = [
  { label: 'W1 Jul', score: 80, pain: 2, water: 3.0 },
  { label: 'W2 Jul', score: 84, pain: 1, water: 3.3 },
  { label: 'W3 Jul', score: 86, pain: 1, water: 3.4 },
  { label: 'W4 Jul', score: 88, pain: 0, water: 3.5 },
];

export const ProgressChartsWidget: React.FC = () => {
  const { darkMode } = useApp();
  const [timeframe, setTimeframe] = useState<'weekly' | 'monthly'>('weekly');
  const [metric, setMetric] = useState<'score' | 'water' | 'pain'>('score');

  const chartData = timeframe === 'weekly' ? weeklyData : monthlyData;

  const getMetricDetails = () => {
    if (metric === 'score') return { name: 'Health Score', color: '#10b981', unit: '/100' };
    if (metric === 'water') return { name: 'Water Intake', color: '#3b82f6', unit: 'L' };
    return { name: 'Pain Level', color: '#f43f5e', unit: '/10' };
  };

  const currentMetric = getMetricDetails();

  return (
    <div id="widget-progress-charts" className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col justify-between">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Health Trends & Analytics</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Weekly & Monthly Vaso-Occlusive History</p>
          </div>
        </div>

        {/* Timeframe & Metric Toggles */}
        <div className="flex items-center gap-1 flex-wrap">
          <div className="bg-slate-100 dark:bg-slate-800 p-0.5 rounded-xl flex items-center">
            <button
              onClick={() => setTimeframe('weekly')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                timeframe === 'weekly'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500'
              }`}
            >
              Weekly
            </button>
            <button
              onClick={() => setTimeframe('monthly')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                timeframe === 'monthly'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500'
              }`}
            >
              Monthly
            </button>
          </div>

          <div className="bg-slate-100 dark:bg-slate-800 p-0.5 rounded-xl flex items-center">
            <button
              onClick={() => setMetric('score')}
              className={`px-2 py-1 rounded-lg text-xs font-bold transition-all ${
                metric === 'score' ? 'bg-emerald-600 text-white' : 'text-slate-500'
              }`}
            >
              Score
            </button>
            <button
              onClick={() => setMetric('water')}
              className={`px-2 py-1 rounded-lg text-xs font-bold transition-all ${
                metric === 'water' ? 'bg-blue-600 text-white' : 'text-slate-500'
              }`}
            >
              Water
            </button>
            <button
              onClick={() => setMetric('pain')}
              className={`px-2 py-1 rounded-lg text-xs font-bold transition-all ${
                metric === 'pain' ? 'bg-rose-600 text-white' : 'text-slate-500'
              }`}
            >
              Pain
            </button>
          </div>
        </div>
      </div>

      {/* Recharts Area Chart */}
      <div className="w-full h-48 my-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="chartColor" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={currentMetric.color} stopOpacity={0.4} />
                <stop offset="95%" stopColor={currentMetric.color} stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={darkMode ? '#334155' : '#f1f5f9'} />
            <XAxis
              dataKey="label"
              stroke={darkMode ? '#94a3b8' : '#64748b'}
              fontSize={11}
              tickLine={false}
            />
            <YAxis stroke={darkMode ? '#94a3b8' : '#64748b'} fontSize={11} tickLine={false} />
            <Tooltip
              contentStyle={{
                backgroundColor: darkMode ? '#0f172a' : '#ffffff',
                borderColor: darkMode ? '#334155' : '#e2e8f0',
                borderRadius: '0.75rem',
                fontSize: '12px',
                color: darkMode ? '#ffffff' : '#0f172a',
              }}
            />
            <Area
              type="monotone"
              dataKey={metric}
              stroke={currentMetric.color}
              strokeWidth={3}
              fillOpacity={1}
              fill="url(#chartColor)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-100 dark:border-slate-800">
        <span className="flex items-center gap-1 font-medium">
          <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
          Showing {currentMetric.name} ({timeframe})
        </span>
        <span className="font-semibold text-slate-800 dark:text-slate-200">
          Target: Stable Baseline
        </span>
      </div>
    </div>
  );
};
