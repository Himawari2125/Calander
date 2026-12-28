
import {
  CalendarDays,
  Check,
  Circle,
  Flag,
  MoreVertical,
} from "lucide-react";

import { ITEM_COLORS } from "../utils/itemColors";

function formatDeadline(deadline) {
  if (!deadline) return "No deadline";

  // Preserve the existing fallback labels.
  if (deadline === "Today" || deadline === "Tomorrow") {
    return deadline;
  }

  // Format YYYY-MM-DD using local date components.
  if (/^\d{4}-\d{2}-\d{2}$/.test(deadline)) {
    const [year, month, day] = deadline.split("-").map(Number);
    const date = new Date(year, month - 1, day);

    if (
      date.getFullYear() !== year ||
      date.getMonth() !== month - 1 ||
      date.getDate() !== day
    ) {
      return deadline;
    }

    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  return deadline;
}

function TaskCard({
  title = "Untitled task",
  description = "",
  category = "Study",
  priority = "Medium",
  deadline,
  completed = false,
  onComplete,
  onMenuClick,
}) {
  const priorityClass = ["low", "medium", "high"].includes(
    String(priority).toLowerCase()
  )
    ? String(priority).toLowerCase()
    : "medium";

  const handleComplete = () => {
    if (typeof onComplete === "function") {
      onComplete(!completed);
    }
  };

  return (
    <div
      className={`task-card ${completed ? "task-completed" : ""}`}
      style={{
        borderLeft: `3px solid ${ITEM_COLORS.task.color}`,
      }}
    >
      <div className="task-card-main">
        <button
          type="button"
          className="task-checkbox"
          onClick={handleComplete}
          aria-label={
            completed ? "Mark task incomplete" : "Mark task complete"
          }
          aria-pressed={completed}
          disabled={!onComplete}
          style={{
            color: completed ? ITEM_COLORS.task.color : undefined,
          }}
        >
          {completed ? <Check size={18} /> : <Circle size={18} />}
        </button>

        <div className="task-content">
          <h3>{title || "Untitled task"}</h3>

          {description && <p>{description}</p>}

          <div className="task-details">
            {category && (
              <span
                className="task-category"
                style={{
                  backgroundColor: ITEM_COLORS.task.background,
                  color: ITEM_COLORS.task.color,
                }}
              >
                {category}
              </span>
            )}

            <span className="task-deadline">
              <CalendarDays size={14} />
              {formatDeadline(deadline)}
            </span>

            <span className={`task-priority ${priorityClass}`}>
              <Flag size={14} />
              {priority}
            </span>
          </div>
        </div>

        {onMenuClick && (
          <button
            type="button"
            className="task-menu-button"
            aria-label={`More options for ${title || "task"}`}
            onClick={onMenuClick}
          >
            <MoreVertical size={19} />
          </button>
        )}
      </div>
    </div>
  );
}

export default TaskCard;
