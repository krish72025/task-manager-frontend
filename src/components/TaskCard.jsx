import { format, subDays } from 'date-fns';
import { motion } from 'framer-motion';

const buildDailyMarkers = (completionDates = []) => {
  const completedSet = new Set(completionDates.map((date) => new Date(date).toISOString().slice(0, 10)));

  return Array.from({ length: 7 }).map((_, index) => {
    const date = subDays(new Date(), 6 - index);
    const key = date.toISOString().slice(0, 10);
    return {
      key,
      label: format(date, 'EEE'),
      completed: completedSet.has(key),
    };
  });
};

const TaskCard = ({
  task,
  onComplete,
  onDelete,
  onStartEdit,
  dragHandleProps,
  showActions = true,
  isHistory = false,
}) => {
  const dailyMarkers = task.type === 'daily' ? buildDailyMarkers(task.completionDates) : [];

  return (
    <motion.article
      layout
      className={`task-card glass-card ${task.completedToday ? 'is-completed' : ''}`}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.25 }}
    >
      <div className="task-head">
        <div className="task-heading">
          <h4>{task.title}</h4>
          <div className="task-meta-row">
            <span className={`type-pill ${task.type}`}>{task.type === 'daily' ? 'Daily' : 'One-Time'}</span>
            {task.type === 'daily' ? <span className="streak-pill">🔥 {task.streak} streak</span> : null}
            {task.completedToday ? <span className="status-pill">Completed</span> : null}
          </div>
        </div>

        {dragHandleProps ? (
          <button type="button" className="drag-handle" aria-label="Drag task" {...dragHandleProps}>
            ⋮⋮
          </button>
        ) : null}
      </div>

      {task.type === 'daily' ? (
        <div className="daily-mini-calendar" aria-label="Daily completion history">
          {dailyMarkers.map((day) => (
            <span key={day.key} title={day.label} className={`mini-dot ${day.completed ? 'filled' : ''}`} />
          ))}
        </div>
      ) : null}

      {showActions ? (
        <div className="task-actions">
          {!isHistory ? (
            <button
              type="button"
              className="btn gold small"
              onClick={() => onComplete(task)}
              disabled={task.completedToday}
            >
              {task.completedToday ? 'Done Today' : task.type === 'daily' ? 'Complete Today' : 'Complete'}
            </button>
          ) : null}

          {!isHistory ? (
            <button type="button" className="btn ghost small" onClick={() => onStartEdit(task)}>
              Edit
            </button>
          ) : null}

          <button type="button" className="btn danger small" onClick={() => onDelete(task._id)}>
            Delete
          </button>
        </div>
      ) : null}
    </motion.article>
  );
};

export default TaskCard;
