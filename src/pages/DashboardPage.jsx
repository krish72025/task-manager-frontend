import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

import api from '../api/client.js';
import LoadingSkeleton from '../components/LoadingSkeleton.jsx';
import ProgressTracker from '../components/ProgressTracker.jsx';
import StatsCard from '../components/StatsCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useTasks } from '../context/TaskContext.jsx';

const DashboardPage = () => {
  const { user } = useAuth();
  const { tasks, dailyTasks, dailyProgress, isLoading, setFilter } = useTasks();

  const [analytics, setAnalytics] = useState(null);
  const [isAnalyticsLoading, setIsAnalyticsLoading] = useState(true);

  useEffect(() => {
    setFilter('all');
  }, [setFilter]);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setIsAnalyticsLoading(true);
        const { data } = await api.get('/analytics/overview');
        setAnalytics(data);
      } catch (error) {
        toast.error(error?.response?.data?.message || 'Unable to load dashboard analytics.');
      } finally {
        setIsAnalyticsLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  const focusTasks = useMemo(() => tasks.filter((task) => !task.completedToday).slice(0, 5), [tasks]);

  if (isLoading && isAnalyticsLoading) {
    return <LoadingSkeleton lines={5} cardHeight={150} />;
  }

  const summary = analytics?.summary || {
    totalTasks: tasks.length,
    completedTasks: 0,
    pendingTasks: tasks.length,
    completedToday: dailyProgress.completedDaily,
    dailyCompletionRate: dailyProgress.completionRate,
  };

  const streakInsights = analytics?.streakInsights || { longestStreak: 0, currentStreak: 0 };

  return (
    <section className="dashboard-page">
      <header className="page-header">
        <div>
          <p className="kicker">Executive Overview</p>
          <h2>Welcome back, {user?.name}</h2>
          <p className="page-subtext">Your momentum compounds when daily execution is non-negotiable.</p>
        </div>

        <div className="quick-actions">
          <Link className="btn ghost" to="/tasks">
            Manage Tasks
          </Link>
          <Link className="btn gold" to="/analytics">
            View Analytics
          </Link>
        </div>
      </header>

      <div className="stats-grid">
        <StatsCard title="Total Tasks" value={summary.totalTasks} subtitle="Across all task types" icon="📌" />
        <StatsCard
          title="Completed vs Pending"
          value={`${summary.completedTasks} / ${summary.pendingTasks}`}
          subtitle="One-time task status"
          icon="✅"
        />
        <StatsCard
          title="Completion Today"
          value={summary.completedToday}
          subtitle={`${summary.dailyCompletionRate}% daily completion rate`}
          icon="⚡"
        />
        <StatsCard
          title="Streak Insights"
          value={`${streakInsights.currentStreak} current`}
          subtitle={`Longest streak: ${streakInsights.longestStreak}`}
          icon="🔥"
        />
      </div>

      <div className="dashboard-grid">
        <ProgressTracker
          dailyTasks={dailyTasks}
          completionRate={dailyProgress.completionRate}
          completedDaily={dailyProgress.completedDaily}
          totalDaily={dailyProgress.totalDaily}
        />

        <section className="glass-card focus-list">
          <header className="section-header">
            <h3>Active Focus List</h3>
            <p>Top pending priorities right now</p>
          </header>

          {focusTasks.length === 0 ? (
            <p className="empty-state">Everything is complete. Add new goals to keep momentum going.</p>
          ) : (
            <ul>
              {focusTasks.map((task) => (
                <li key={task._id}>
                  <div>
                    <strong>{task.title}</strong>
                    <small>{task.type === 'daily' ? `Daily · 🔥 ${task.streak}` : 'One-Time'}</small>
                  </div>
                  <span className="status-tag">Pending</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </section>
  );
};

export default DashboardPage;
