import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import api from '../api/client.js';
import LoadingSkeleton from '../components/LoadingSkeleton.jsx';
import StatsCard from '../components/StatsCard.jsx';

const GOLD = '#D4AF37';
const SOFT_GOLD = '#F2D77A';
const INK = '#0B0B0B';

const AnalyticsPage = () => {
  const [analytics, setAnalytics] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setIsLoading(true);
        const { data } = await api.get('/analytics/overview');
        setAnalytics(data);
      } catch (error) {
        toast.error(error?.response?.data?.message || 'Unable to fetch analytics data.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  const summary = analytics?.summary;

  const pieData = useMemo(() => {
    if (!summary) {
      return [];
    }

    return [
      { name: 'Completed', value: summary.completedTasks },
      { name: 'Pending', value: summary.pendingTasks },
    ];
  }, [summary]);

  if (isLoading) {
    return <LoadingSkeleton lines={6} cardHeight={180} />;
  }

  if (!analytics) {
    return <p className="empty-state">Analytics data is currently unavailable.</p>;
  }

  return (
    <section className="analytics-page">
      <header className="page-header compact">
        <div>
          <p className="kicker">Performance Intelligence</p>
          <h2>Analytics Dashboard</h2>
          <p className="page-subtext">Measure consistency, completion momentum, and streak resilience over time.</p>
        </div>
      </header>

      <div className="stats-grid">
        <StatsCard title="Total Tasks" value={summary.totalTasks} subtitle="All tracked tasks" icon="📊" />
        <StatsCard
          title="Daily Completion Rate"
          value={`${summary.dailyCompletionRate}%`}
          subtitle={`${summary.completedToday} tasks completed today`}
          icon="🎯"
        />
        <StatsCard
          title="Longest Streak"
          value={analytics.streakInsights.longestStreak}
          subtitle="Best daily run"
          icon="🏆"
        />
        <StatsCard
          title="Current Streak"
          value={analytics.streakInsights.currentStreak}
          subtitle="Current active streak"
          icon="🔥"
        />
      </div>

      <div className="analytics-grid">
        <section className="glass-card chart-card">
          <header className="section-header">
            <h3>Task Completion Over Time</h3>
            <p>One-time + daily completions for the last 14 days</p>
          </header>

          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={analytics.charts.completionOverTime}>
                <defs>
                  <linearGradient id="goldGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={SOFT_GOLD} stopOpacity={0.75} />
                    <stop offset="95%" stopColor={SOFT_GOLD} stopOpacity={0.08} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(212, 175, 55, 0.2)" />
                <XAxis dataKey="date" stroke={GOLD} tickLine={false} />
                <YAxis stroke={GOLD} tickLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: INK,
                    border: `1px solid ${GOLD}`,
                    color: '#f8ebc5',
                  }}
                />
                <Area type="monotone" dataKey="completedTasks" stroke={SOFT_GOLD} fill="url(#goldGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="glass-card chart-card">
          <header className="section-header">
            <h3>Daily Productivity Trend</h3>
            <p>Percentage of daily tasks completed each day</p>
          </header>

          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={analytics.charts.productivityTrend}>
                <CartesianGrid strokeDasharray="4 4" stroke="rgba(212, 175, 55, 0.2)" />
                <XAxis dataKey="date" stroke={GOLD} tickLine={false} />
                <YAxis stroke={GOLD} tickLine={false} unit="%" domain={[0, 100]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: INK,
                    border: `1px solid ${GOLD}`,
                    color: '#f8ebc5',
                  }}
                />
                <Line type="monotone" dataKey="completionRate" stroke={SOFT_GOLD} strokeWidth={3} dot={{ r: 2 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="glass-card chart-card pie-card">
          <header className="section-header">
            <h3>Completed vs Pending</h3>
            <p>One-time task distribution</p>
          </header>

          <div className="chart-wrap pie-wrap">
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={62} outerRadius={95} dataKey="value" label>
                  {pieData.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={entry.name === 'Completed' ? SOFT_GOLD : 'rgba(212, 175, 55, 0.25)'}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: INK,
                    border: `1px solid ${GOLD}`,
                    color: '#f8ebc5',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </section>
  );
};

export default AnalyticsPage;
