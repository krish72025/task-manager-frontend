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
  onUncomplete,
  onDelete,
  onStartEdit,
  dragHandleProps,
  showActions = true,
  isHistory = false,
  showEditAction = !isHistory,
  showDeleteAction = true,
  showCompleteAction = true,
}) => {
  const dailyMarkers = task.type === 'daily' ? buildDailyMarkers(task.completionDates) : [];
  const canMarkDone = showCompleteAction && typeof onComplete === 'function';
  const canMarkUndone = showCompleteAction && typeof onUncomplete === 'function';
  const showInlineTaskActions = showActions && showCompleteAction && (canMarkDone || canMarkUndone);
  const markDoneDisabled = task.completedToday || !canMarkDone;
  const markUndoneDisabled = !task.completedToday || !canMarkUndone;
  const hasSecondaryActions =
    (showEditAction && typeof onStartEdit === 'function') ||
    (showDeleteAction && typeof onDelete === 'function');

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
          <div className="task-title-row">
            <h4>{task.title}</h4>

            {showInlineTaskActions ? (
              <div className="task-inline-actions">
                <button
                  type="button"
                  className="btn gold small"
                  onClick={canMarkDone ? () => onComplete(task) : undefined}
                  disabled={markDoneDisabled}
                >
                  Mark as Done
                </button>

                <button
                  type="button"
                  className="btn ghost small"
                  onClick={canMarkUndone ? () => onUncomplete(task) : undefined}
                  disabled={markUndoneDisabled}
                >
                  Mark as Undone
                </button>
              </div>
            ) : null}
          </div>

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

      {showActions && hasSecondaryActions ? (
        <div className="task-actions">
          {showEditAction && typeof onStartEdit === 'function' ? (
            <button type="button" className="btn ghost small" onClick={() => onStartEdit(task)}>
              Edit
            </button>
          ) : null}

          {showDeleteAction && typeof onDelete === 'function' ? (
            <button type="button" className="btn danger small" onClick={() => onDelete(task._id)}>
              Delete
            </button>
          ) : null}
        </div>
      ) : null}
    </motion.article>
  );
};

export default TaskCard;
