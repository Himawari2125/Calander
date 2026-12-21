
import {
  CalendarDays,
  Check,
  Circle,
  Flag,
  MoreVertical,
} from "lucide-react";

function TaskCard({
  title = "Complete assignment",
  description = "Finish the pending work and review the final submission.",
  category = "Study",
  priority = "Medium",
  deadline = "Today",
  completed = false,
  onComplete,
  onMenuClick,
}) {
  const priorityClass = String(priority).toLowerCase();

  const handleComplete = () => {
    if (onComplete) {
      onComplete(!completed);
    }
  };

  return (
    <div className={`task-card ${completed ? "task-completed" : ""}`}>
      <div className="task-card-main">

        <button
          type="button"
          className="task-checkbox"
          onClick={handleComplete}
          aria-label={
            completed ? "Mark task incomplete" : "Mark task complete"
          }
          aria-pressed={completed}
        >
          {completed ? <Check size={18} /> : <Circle size={18} />}
        </button>

        <div className="task-content">
          <h3>{title}</h3>

          <p>{description}</p>

          <div className="task-details">
            <span className="task-category">
              {category}
            </span>

            <span className="task-deadline">
              <CalendarDays size={14} />
              {deadline}
            </span>

            <span className={`task-priority ${priorityClass}`}>
              <Flag size={14} />
              {priority}
            </span>
          </div>
        </div>

        <button
          type="button"
          className="task-menu-button"
          aria-label="More task options"
          onClick={onMenuClick}
          disabled={!onMenuClick}
        >
          <MoreVertical size={19} />
        </button>

      </div>
    </div>
  );
}

export default TaskCard;
