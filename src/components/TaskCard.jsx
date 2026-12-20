
import { useState } from "react";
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
}) {
  const [isCompleted, setIsCompleted] = useState(completed);

  const handleComplete = () => {
    const newStatus = !isCompleted;

    setIsCompleted(newStatus);

    if (onComplete) {
      onComplete(newStatus);
    }
  };

  const priorityClass = priority.toLowerCase();

  return (
    <div
      className={`task-card ${isCompleted ? "task-completed" : ""}`}
    >
      <div className="task-card-main">

        <button
          className="task-checkbox"
          onClick={handleComplete}
          aria-label={
            isCompleted ? "Mark task incomplete" : "Mark task complete"
          }
        >
          {isCompleted ? (
            <Check size={18} />
          ) : (
            <Circle size={18} />
          )}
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
          className="task-menu-button"
          aria-label="More task options"
          type="button"
        >
          <MoreVertical size={19} />
        </button>

      </div>
    </div>
  );
}

export default TaskCard;
