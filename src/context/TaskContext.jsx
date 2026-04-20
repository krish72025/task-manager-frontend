import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';

import api from '../api/client.js';
import { useAuth } from './AuthContext.jsx';

const TaskContext = createContext(null);

const getErrorMessage = (error, fallbackMessage) =>
  error?.response?.data?.message || error?.message || fallbackMessage;

const TaskProvider = ({ children }) => {
  const { token } = useAuth();

  const [tasks, setTasks] = useState([]);
  const [dailyTasks, setDailyTasks] = useState([]);
  const [history, setHistory] = useState([]);
  const [filter, setFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(false);
  const [isHistoryLoading, setIsHistoryLoading] = useState(false);

  const resetTaskState = useCallback(() => {
    setTasks([]);
    setDailyTasks([]);
    setHistory([]);
    setFilter('all');
    setIsLoading(false);
    setIsHistoryLoading(false);
  }, []);

  const fetchTasks = useCallback(
    async (selectedFilter = filter, { silent = false } = {}) => {
      if (!token) {
        return;
      }

      if (!silent) {
        setIsLoading(true);
      }

      try {
        const [filteredResponse, dailyResponse] = await Promise.all([
          api.get('/tasks', { params: { filter: selectedFilter } }),
          api.get('/tasks', { params: { filter: 'daily' } }),
        ]);

        setTasks(filteredResponse.data.tasks || []);
        setDailyTasks(dailyResponse.data.tasks || []);
      } catch (error) {
        toast.error(getErrorMessage(error, 'Unable to fetch tasks.'));
      } finally {
        if (!silent) {
          setIsLoading(false);
        }
      }
    },
    [filter, token]
  );

  const fetchHistory = useCallback(async () => {
    if (!token) {
      return;
    }

    setIsHistoryLoading(true);

    try {
      const { data } = await api.get('/tasks/completed-history');
      setHistory(data.history || []);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Unable to fetch completed history.'));
    } finally {
      setIsHistoryLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (!token) {
      resetTaskState();
      return;
    }

    fetchTasks(filter);
    fetchHistory();
  }, [filter, fetchHistory, fetchTasks, resetTaskState, token]);

  const createTask = async (payload) => {
    const { data } = await api.post('/tasks', payload);
    toast.success(data.message || 'Task added.');
    await Promise.all([fetchTasks(filter), fetchHistory()]);
  };

  const updateTask = async (taskId, payload) => {
    const { data } = await api.put(`/tasks/${taskId}`, payload);
    toast.success(data.message || 'Task updated.');
    await fetchTasks(filter);
  };

  const deleteTask = async (taskId) => {
    const { data } = await api.delete(`/tasks/${taskId}`);
    toast.success(data.message || 'Task removed.');
    await Promise.all([fetchTasks(filter), fetchHistory()]);
  };

  const completeTask = async (task) => {
    const endpoint = task.type === 'daily' ? `/tasks/${task._id}/daily-complete` : `/tasks/${task._id}/complete`;

    const { data } = await api.patch(endpoint);
    toast.success(data.message || 'Task updated.');

    if (task.type === 'one-time') {
      await Promise.all([fetchTasks(filter), fetchHistory()]);
      return;
    }

    await fetchTasks(filter);
  };

  const uncompleteTask = async (task) => {
    const endpoint = task.type === 'daily' ? `/tasks/${task._id}/daily-undone` : `/tasks/${task._id}/undone`;

    const { data } = await api.patch(endpoint);
    toast.success(data.message || 'Task updated.');

    if (task.type === 'one-time') {
      await Promise.all([fetchTasks(filter), fetchHistory()]);
      return;
    }

    await fetchTasks(filter);
  };

  const reorderTasks = async (nextTasks) => {
    setTasks(nextTasks);

    try {
      await api.patch('/tasks/reorder', { taskIds: nextTasks.map((task) => task._id) });
      await fetchTasks(filter, { silent: true });
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to reorder tasks.'));
      await fetchTasks(filter);
    }
  };

  const dailyProgress = useMemo(() => {
    const totalDaily = dailyTasks.length;
    const completedDaily = dailyTasks.filter((task) => task.completedToday).length;
    const completionRate = totalDaily > 0 ? Math.round((completedDaily / totalDaily) * 100) : 0;

    return {
      totalDaily,
      completedDaily,
      completionRate,
    };
  }, [dailyTasks]);

  const value = useMemo(
    () => ({
      tasks,
      dailyTasks,
      history,
      filter,
      isLoading,
      isHistoryLoading,
      dailyProgress,
      setFilter,
      fetchTasks,
      fetchHistory,
      createTask,
      updateTask,
      deleteTask,
      completeTask,
      uncompleteTask,
      reorderTasks,
    }),
    [
      tasks,
      dailyTasks,
      history,
      filter,
      isLoading,
      isHistoryLoading,
      dailyProgress,
      fetchTasks,
      fetchHistory,
      createTask,
      updateTask,
      deleteTask,
      completeTask,
      uncompleteTask,
      reorderTasks,
    ]
  );

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
};

const useTasks = () => {
  const context = useContext(TaskContext);

  if (!context) {
    throw new Error('useTasks must be used within TaskProvider.');
  }

  return context;
};

export { TaskProvider, useTasks };
