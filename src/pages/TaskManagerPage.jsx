import { useMemo, useState } from 'react';
import {
  closestCenter,
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

import LoadingSkeleton from '../components/LoadingSkeleton.jsx';
import ProgressTracker from '../components/ProgressTracker.jsx';
import TaskCard from '../components/TaskCard.jsx';
import { useTasks } from '../context/TaskContext.jsx';

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'completed', label: 'Completed' },
  { value: 'pending', label: 'Pending' },
  { value: 'daily', label: 'Daily' },
];

const SortableTaskItem = ({ task, onComplete, onUncomplete, onDelete, onStartEdit, dragEnabled }) => {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: task._id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const dragHandleProps = dragEnabled ? { ...attributes, ...listeners } : undefined;

  return (
    <div ref={setNodeRef} style={style}>
      <TaskCard
        task={task}
        onComplete={onComplete}
        onUncomplete={onUncomplete}
        onDelete={onDelete}
        onStartEdit={onStartEdit}
        dragHandleProps={dragHandleProps}
      />
    </div>
  );
};

const TaskManagerPage = () => {
  const {
    tasks,
    history,
    filter,
    isLoading,
    isHistoryLoading,
    dailyTasks,
    dailyProgress,
    setFilter,
    createTask,
    updateTask,
    deleteTask,
    completeTask,
    uncompleteTask,
    reorderTasks,
  } = useTasks();

  const [form, setForm] = useState({
    title: '',
    type: 'one-time',
  });
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 6,
      },
    })
  );

  const canReorder = filter === 'all' && tasks.length > 1;

  const submitLabel = useMemo(() => {
    if (isSubmitting) {
      return editingTaskId ? 'Saving...' : 'Adding...';
    }

    return editingTaskId ? 'Save Changes' : 'Add Task';
  }, [editingTaskId, isSubmitting]);

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setForm({ title: '', type: 'one-time' });
    setEditingTaskId(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.title.trim()) {
      toast.error('Task title cannot be empty.');
      return;
    }

    setIsSubmitting(true);

    try {
      if (editingTaskId) {
        await updateTask(editingTaskId, {
          title: form.title,
          type: form.type,
        });
      } else {
        await createTask(form);
      }

      resetForm();
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Unable to save task.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStartEdit = (task) => {
    setEditingTaskId(task._id);
    setForm({ title: task.title, type: task.type });
  };

  const handleDelete = async (taskId) => {
    try {
      await deleteTask(taskId);
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Unable to delete task.');
    }
  };

  const handleComplete = async (task) => {
    try {
      await completeTask(task);
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Unable to complete task.');
    }
  };

  const handleUncomplete = async (task) => {
    try {
      await uncompleteTask(task);
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Unable to unmark task.');
    }
  };

  const handleDragEnd = async (event) => {
    if (!canReorder) {
      return;
    }

    const { active, over } = event;

    if (!over || active.id === over.id) {
      return;
    }

    const oldIndex = tasks.findIndex((task) => task._id === active.id);
    const newIndex = tasks.findIndex((task) => task._id === over.id);

    if (oldIndex < 0 || newIndex < 0) {
      return;
    }

    const nextTasks = arrayMove(tasks, oldIndex, newIndex);
    await reorderTasks(nextTasks);
  };

  return (
    <section className="tasks-page">
      <header className="page-header compact">
        <div>
          <p className="kicker">Task Command Center</p>
          <h2>Manage Daily & One-Time Tasks</h2>
          <p className="page-subtext">One-time tasks disappear from active view once completed. Daily tasks fuel streak growth.</p>
        </div>
      </header>

      <div className="tasks-layout">
        <section className="glass-card task-form-card">
          <h3>{editingTaskId ? 'Edit Task' : 'Add New Task'}</h3>

          <form className="task-form" onSubmit={handleSubmit}>
            <label htmlFor="title">Task Title</label>
            <input
              id="title"
              name="title"
              type="text"
              value={form.title}
              onChange={handleInputChange}
              placeholder="e.g. Deep work block"
              required
            />

            <label htmlFor="type">Task Type</label>
            <select id="type" name="type" value={form.type} onChange={handleInputChange}>
              <option value="one-time">One-Time</option>
              <option value="daily">Daily</option>
            </select>

            <div className="form-row">
              <button type="submit" className="btn gold" disabled={isSubmitting}>
                {submitLabel}
              </button>

              {editingTaskId ? (
                <button type="button" className="btn ghost" onClick={resetForm}>
                  Cancel
                </button>
              ) : null}
            </div>
          </form>

          <ProgressTracker
            dailyTasks={dailyTasks}
            completionRate={dailyProgress.completionRate}
            completedDaily={dailyProgress.completedDaily}
            totalDaily={dailyProgress.totalDaily}
          />
        </section>

        <section className="glass-card task-list-card">
          <div className="task-list-header">
            <h3>Tasks</h3>
            <div className="filters">
              {FILTERS.map((tab) => (
                <button
                  key={tab.value}
                  type="button"
                  className={`filter-chip ${filter === tab.value ? 'active' : ''}`}
                  onClick={() => setFilter(tab.value)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {canReorder ? <p className="drag-hint">Drag and drop enabled in All filter.</p> : null}

          {isLoading ? (
            <LoadingSkeleton lines={4} cardHeight={100} />
          ) : tasks.length === 0 ? (
            <p className="empty-state">No tasks in this view. Add one or switch filters.</p>
          ) : (
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
              <SortableContext items={tasks.map((task) => task._id)} strategy={verticalListSortingStrategy}>
                <AnimatePresence>
                  <div className="task-list">
                    {tasks.map((task) => (
                      <SortableTaskItem
                        key={task._id}
                        task={task}
                        onComplete={handleComplete}
                        onUncomplete={handleUncomplete}
                        onDelete={handleDelete}
                        onStartEdit={handleStartEdit}
                        dragEnabled={canReorder}
                      />
                    ))}
                  </div>
                </AnimatePresence>
              </SortableContext>
            </DndContext>
          )}
        </section>
      </div>

      <section className="glass-card history-card">
        <header className="section-header">
          <h3>Completed History (One-Time Tasks)</h3>
          <p>Completed one-time tasks are archived here.</p>
        </header>

        {isHistoryLoading ? (
          <LoadingSkeleton lines={3} cardHeight={90} />
        ) : history.length === 0 ? (
          <p className="empty-state">No completed one-time tasks yet.</p>
        ) : (
          <div className="task-list history-list">
            {history.map((task) => (
              <TaskCard
                key={task._id}
                task={task}
                onUncomplete={handleUncomplete}
                onDelete={handleDelete}
                isHistory
              />
            ))}
          </div>
        )}
      </section>
    </section>
  );
};

export default TaskManagerPage;
