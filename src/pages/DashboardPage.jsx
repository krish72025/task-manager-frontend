import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

import api from '../api/client.js';
import LoadingSkeleton from '../components/LoadingSkeleton.jsx';
import ProgressTracker from '../components/ProgressTracker.jsx';
import StatsCard from '../components/StatsCard.jsx';
import TaskCard from '../components/TaskCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useTasks } from '../context/TaskContext.jsx';

const DashboardPage = () => {
  const { user } = useAuth();
  const {
    tasks,
    history,
    dailyTasks,
    dailyProgress,
    isLoading,
    isHistoryLoading,
    setFilter,
    completeTask,
    uncompleteTask,
  } = useTasks();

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

  const allDashboardTasks = useMemo(() => {
    const mergedTasks = [...tasks, ...history];
    const dedupedTasks = Array.from(new Map(mergedTasks.map((task) => [task._id, task])).values());

    return dedupedTasks.sort((firstTask, secondTask) => {
      if (firstTask.completedToday !== secondTask.completedToday) {
        return firstTask.completedToday ? 1 : -1;
      }

      const firstOrder = Number.isFinite(firstTask.order) ? firstTask.order : Number.MAX_SAFE_INTEGER;
      const secondOrder = Number.isFinite(secondTask.order) ? secondTask.order : Number.MAX_SAFE_INTEGER;

      if (firstOrder !== secondOrder) {
        return firstOrder - secondOrder;
      }

      return new Date(secondTask.createdAt).getTime() - new Date(firstTask.createdAt).getTime();
    });
  }, [history, tasks]);

  const handleComplete = async (task) => {
    try {
      await completeTask(task);
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Unable to mark task as done.');
    }
  };

  const handleUncomplete = async (task) => {
    try {
      await uncompleteTask(task);
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Unable to unmark task.');
    }
  };

  if (isLoading && isAnalyticsLoading) {
    return <LoadingSkeleton lines={5} cardHeight={150} />;
  }

  const summary = analytics?.summary || {
    totalTasks: allDashboardTasks.length,
    completedTasks: allDashboardTasks.filter((task) => task.completedToday).length,
    pendingTasks: allDashboardTasks.filter((task) => !task.completedToday).length,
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

      <div className="dashboard-stack">
        <section className="glass-card dashboard-task-list-card">
          <header className="section-header">
            <h3>All Tasks</h3>
            <p>Use Mark as Done and Unmark directly from your dashboard.</p>
          </header>

          {isLoading || isHistoryLoading ? (
            <LoadingSkeleton lines={4} cardHeight={110} />
          ) : allDashboardTasks.length === 0 ? (
            <p className="empty-state">No tasks yet. Add one from the task manager to get started.</p>
          ) : (
            <div className="task-list dashboard-task-list">
              {allDashboardTasks.map((task) => (
                <TaskCard
                  key={task._id}
                  task={task}
                  onComplete={handleComplete}
                  onUncomplete={handleUncomplete}
                  showEditAction={false}
                  showDeleteAction={false}
                />
              ))}
            </div>
          )}
        </section>

        <ProgressTracker
          dailyTasks={dailyTasks}
          completionRate={dailyProgress.completionRate}
          completedDaily={dailyProgress.completedDaily}
          totalDaily={dailyProgress.totalDaily}
        />
      </div>
    </section>
  );
};

export default DashboardPage;
