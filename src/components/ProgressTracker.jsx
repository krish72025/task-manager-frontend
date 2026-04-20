import { format, subDays } from 'date-fns';

const ProgressTracker = ({ dailyTasks, completionRate, completedDaily, totalDaily }) => {
  const today = new Date();

  const recentDays = Array.from({ length: 7 }).map((_, index) => {
    const date = subDays(today, 6 - index);
    return {
      key: date.toISOString().slice(0, 10),
      label: format(date, 'EEE'),
    };
  });

  const completionMap = dailyTasks.reduce((map, task) => {
    task.completionDates.forEach((completionDate) => {
      const key = new Date(completionDate).toISOString().slice(0, 10);
      map.set(key, (map.get(key) || 0) + 1);
    });
    return map;
  }, new Map());

  return (
    <section className="glass-card progress-card">
      <header className="section-header">
        <h3>Daily Progress Tracker</h3>
        <p>
          {completedDaily}/{totalDaily} completed today
        </p>
      </header>

      <div className="progress-bar-wrap" role="progressbar" aria-valuenow={completionRate} aria-valuemin={0} aria-valuemax={100}>
        <div className="progress-bar-fill" style={{ width: `${completionRate}%` }} />
      </div>

      <p className="progress-rate">{completionRate}% completion today</p>

      <div className="calendar-dots" aria-label="Last 7 days activity">
        {recentDays.map((day) => {
          const completedCount = completionMap.get(day.key) || 0;
          const intensity = totalDaily > 0 ? Math.min(completedCount / totalDaily, 1) : 0;

          return (
            <div key={day.key} className="dot-wrap" title={`${day.label}: ${completedCount} completions`}>
              <span
                className="calendar-dot"
                style={{
                  opacity: 0.25 + intensity * 0.75,
                  transform: `scale(${0.88 + intensity * 0.12})`,
                }}
              />
              <small>{day.label}</small>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default ProgressTracker;
