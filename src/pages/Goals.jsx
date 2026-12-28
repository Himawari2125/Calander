
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Target,
  Plus,
  Search,
  Pencil,
  Trash2,
  CalendarDays,
  Flag,
  CheckCircle2,
  Circle,
  X,
  Trophy,
  TrendingUp,
} from "lucide-react";

import { ITEM_COLORS } from "../utils/itemColors";

const STORAGE_KEY = "calander_goals";

const CATEGORIES = [
  "Personal",
  "Academic",
  "Career",
  "Fitness",
  "Learning",
  "Project",
  "Financial",
  "Other",
];

const PRIORITIES = ["Low", "Medium", "High"];

const emptyForm = {
  title: "",
  description: "",
  category: "Personal",
  priority: "Medium",
  targetDate: "",
  progress: 0,
};

const GOAL_COLOR = ITEM_COLORS.goal;

const clampProgress = (value) => {
  const number = Number(value);

  if (!Number.isFinite(number)) return 0;

  return Math.min(100, Math.max(0, number));
};

const isValidDate = (value) => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);

  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
};

const getTodayString = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const createId = () => {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }

  return `goal-${Date.now()}-${Math.random().toString(36).slice(2)}`;
};

const sanitizeGoal = (goal) => {
  if (!goal || typeof goal !== "object" || Array.isArray(goal)) {
    return null;
  }

  const title =
    typeof goal.title === "string" ? goal.title.trim() : "";

  if (!title) return null;

  const progress = clampProgress(goal.progress);

  const category = CATEGORIES.includes(goal.category)
    ? goal.category
    : "Personal";

  const priority = PRIORITIES.includes(goal.priority)
    ? goal.priority
    : "Medium";

  const targetDate = isValidDate(goal.targetDate)
    ? goal.targetDate
    : "";

  return {
    id:
      typeof goal.id === "string" && goal.id
        ? goal.id
        : createId(),
    title: title.slice(0, 100),
    description:
      typeof goal.description === "string"
        ? goal.description.slice(0, 2000)
        : "",
    category,
    priority,
    targetDate,
    progress,
    completed: Boolean(goal.completed) || progress === 100,
  };
};

const readGoals = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return [];

    const parsed = JSON.parse(saved);

    if (!Array.isArray(parsed)) return [];

    return parsed.map(sanitizeGoal).filter(Boolean);
  } catch (error) {
    console.error("Unable to read goals:", error);
    return [];
  }
};

const formatDate = (date) => {
  if (!isValidDate(date)) return "No target date";

  const [year, month, day] = date.split("-").map(Number);

  return new Date(year, month - 1, day).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const getDeadlineStatus = (date, completed) => {
  if (completed) return "Completed";
  if (!date) return "No deadline";

  if (!isValidDate(date)) return "No deadline";

  const today = getTodayString();

  if (date < today) return "Overdue";
  if (date === today) return "Due today";

  return "Upcoming";
};

function Goals() {
  const [goals, setGoals] = useState(readGoals);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ ...emptyForm });

  const modalRef = useRef(null);
  const previousFocusRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(goals));
    } catch (error) {
      console.error("Unable to save goals:", error);
    }
  }, [goals]);

  // Refresh when another browser tab changes the goals.
  useEffect(() => {
    const refreshGoals = () => {
      setGoals(readGoals());
    };

    window.addEventListener("storage", refreshGoals);
    window.addEventListener("focus", refreshGoals);

    return () => {
      window.removeEventListener("storage", refreshGoals);
      window.removeEventListener("focus", refreshGoals);
    };
  }, []);

  // Modal keyboard and focus handling.
  useEffect(() => {
    if (!showModal) return;

    previousFocusRef.current = document.activeElement;

    const modal = modalRef.current;
    const firstInput = modal?.querySelector(
      "input:not([type='hidden']), textarea, select, button"
    );

    firstInput?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        closeModal();
      }

      if (event.key === "Tab" && modal) {
        const focusable = modal.querySelectorAll(
          "input:not([disabled]), textarea:not([disabled]), select:not([disabled]), button:not([disabled])"
        );

        if (!focusable.length) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (
          !event.shiftKey &&
          document.activeElement === last
        ) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previousFocusRef.current?.focus?.();
    };
  }, [showModal]);

  const completedGoals = useMemo(
    () => goals.filter((goal) => goal.completed).length,
    [goals]
  );

  const activeGoals = goals.length - completedGoals;

  const averageProgress = goals.length
    ? Math.round(
        goals.reduce((total, goal) => total + goal.progress, 0) /
          goals.length
      )
    : 0;

  const filteredGoals = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return goals.filter((goal) => {
      const matchesSearch =
        goal.title.toLowerCase().includes(searchText) ||
        goal.description.toLowerCase().includes(searchText);

      const matchesFilter =
        filter === "All" ||
        (filter === "Active" && !goal.completed) ||
        (filter === "Completed" && goal.completed) ||
        goal.priority === filter;

      return matchesSearch && matchesFilter;
    });
  }, [goals, search, filter]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm({ ...emptyForm });
    setShowModal(true);
  };

  const openEditModal = (goal) => {
    setEditingId(goal.id);

    setForm({
      title: goal.title,
      description: goal.description,
      category: goal.category,
      priority: goal.priority,
      targetDate: goal.targetDate,
      progress: goal.progress,
    });

    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingId(null);
    setForm({ ...emptyForm });
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const title = form.title.trim();

    if (!title) {
      alert("Please enter a goal title.");
      return;
    }

    if (
      form.targetDate &&
      !isValidDate(form.targetDate)
    ) {
      alert("Please enter a valid target date.");
      return;
    }

    if (!CATEGORIES.includes(form.category)) {
      alert("Please select a valid category.");
      return;
    }

    if (!PRIORITIES.includes(form.priority)) {
      alert("Please select a valid priority.");
      return;
    }

    const progress = clampProgress(form.progress);

    const updatedGoal = sanitizeGoal({
      ...form,
      title,
      description: form.description.trim(),
      progress,
      completed: progress === 100,
    });

    if (!updatedGoal) {
      alert("Unable to save this goal. Please check the details.");
      return;
    }

    if (editingId !== null) {
      setGoals((previous) =>
        previous.map((goal) =>
          goal.id === editingId
            ? {
                ...goal,
                ...updatedGoal,
                id: editingId,
              }
            : goal
        )
      );
    } else {
      setGoals((previous) => [
        {
          ...updatedGoal,
          id: createId(),
        },
        ...previous,
      ]);
    }

    closeModal();
  };

  const updateProgress = (id, value) => {
    const progress = clampProgress(value);

    setGoals((previous) =>
      previous.map((goal) =>
        goal.id === id
          ? {
              ...goal,
              progress,
              completed: progress === 100,
            }
          : goal
      )
    );
  };

  const toggleCompleted = (id) => {
    setGoals((previous) =>
      previous.map((goal) =>
        goal.id === id
          ? {
              ...goal,
              completed: !goal.completed,
              progress: goal.completed
                ? Math.min(goal.progress, 95)
                : 100,
            }
          : goal
      )
    );
  };

  const deleteGoal = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this goal?"
    );

    if (!confirmed) return;

    setGoals((previous) =>
      previous.filter((goal) => goal.id !== id)
    );
  };

  return (
    <div className="goals-page">
      <div className="page-header">
        <div>
          <h1>Goals</h1>
          <p>Set meaningful goals and track your progress.</p>
        </div>

        <button
          type="button"
          className="primary-button"
          onClick={openCreateModal}
        >
          <Plus size={18} />
          Create Goal
        </button>
      </div>

      {/* Statistics */}
      <div className="stats-grid">
        <div className="stat-card">
          <div
            className="stat-icon"
            style={{
              color: GOAL_COLOR.color,
              backgroundColor: GOAL_COLOR.background,
            }}
          >
            <Target size={22} />
          </div>

          <div>
            <p>Total Goals</p>
            <h2>{goals.length}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div
            className="stat-icon"
            style={{
              color: GOAL_COLOR.color,
              backgroundColor: GOAL_COLOR.background,
            }}
          >
            <TrendingUp size={22} />
          </div>

          <div>
            <p>Active Goals</p>
            <h2>{activeGoals}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div
            className="stat-icon"
            style={{
              color: GOAL_COLOR.color,
              backgroundColor: GOAL_COLOR.background,
            }}
          >
            <Trophy size={22} />
          </div>

          <div>
            <p>Completed Goals</p>
            <h2>{completedGoals}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div
            className="stat-icon"
            style={{
              color: GOAL_COLOR.color,
              backgroundColor: GOAL_COLOR.background,
            }}
          >
            <Flag size={22} />
          </div>

          <div>
            <p>Average Progress</p>
            <h2>{averageProgress}%</h2>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="goals-toolbar">
        <div className="goals-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search goals..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Search goals"
          />
        </div>

        <select
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          aria-label="Filter goals"
        >
          <option value="All">All Goals</option>
          <option value="Active">Active</option>
          <option value="Completed">Completed</option>
          <option value="High">High Priority</option>
          <option value="Medium">Medium Priority</option>
          <option value="Low">Low Priority</option>
        </select>
      </div>

      <div className="goals-list-header">
        <h2>My Goals</h2>
        <span>{filteredGoals.length} goals</span>
      </div>

      {filteredGoals.length === 0 ? (
        <div className="empty-state">
          <Target size={42} />

          <h3>
            {goals.length === 0
              ? "Your goals list is empty"
              : "No goals found"}
          </h3>

          <p>
            {goals.length === 0
              ? "Create your first goal and start tracking your progress."
              : "Try changing your search or filters."}
          </p>

          {goals.length === 0 && (
            <button
              type="button"
              className="primary-button"
              onClick={openCreateModal}
            >
              <Plus size={17} />
              Create Your First Goal
            </button>
          )}
        </div>
      ) : (
        <div className="goals-grid">
          {filteredGoals.map((goal) => {
            const deadlineStatus = getDeadlineStatus(
              goal.targetDate,
              goal.completed
            );

            return (
              <div
                className={`goal-card ${
                  goal.completed ? "goal-completed" : ""
                }`}
                key={goal.id}
              >
                <div className="goal-card-top">
                  <span className="goal-category">
                    {goal.category}
                  </span>

                  <div className="goal-actions">
                    <button
                      type="button"
                      title="Edit goal"
                      aria-label={`Edit ${goal.title}`}
                      onClick={() => openEditModal(goal)}
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      type="button"
                      title="Delete goal"
                      aria-label={`Delete ${goal.title}`}
                      onClick={() => deleteGoal(goal.id)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <h3>{goal.title}</h3>

                <p className="goal-description">
                  {goal.description}
                </p>

                <div className="goal-progress-heading">
                  <span>Progress</span>
                  <strong>{goal.progress}%</strong>
                </div>

                <div className="goal-progress-track">
                  <div
                    className="goal-progress-fill"
                    style={{
                      width: `${goal.progress}%`,
                      backgroundColor: GOAL_COLOR.color,
                    }}
                  />
                </div>

                <div className="goal-progress-control">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="5"
                    value={goal.progress}
                    disabled={goal.completed}
                    aria-label={`Progress for ${goal.title}`}
                    onChange={(event) =>
                      updateProgress(goal.id, event.target.value)
                    }
                  />
                </div>

                <div className="goal-card-footer">
                  <span
                    className={`goal-priority ${goal.priority.toLowerCase()}`}
                  >
                    <Flag size={14} />
                    {goal.priority}
                  </span>

                  <span className="goal-date">
                    <CalendarDays size={14} />
                    {formatDate(goal.targetDate)}
                  </span>
                </div>

                <div className="goal-card-bottom">
                  <span
                    className={`goal-deadline-status ${deadlineStatus
                      .toLowerCase()
                      .replace(/\s+/g, "-")}`}
                  >
                    {deadlineStatus}
                  </span>

                  <button
                    type="button"
                    className="goal-complete-button"
                    onClick={() => toggleCompleted(goal.id)}
                  >
                    {goal.completed ? (
                      <>
                        <CheckCircle2 size={16} />
                        Reopen
                      </>
                    ) : (
                      <>
                        <Circle size={16} />
                        Complete
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      {showModal && (
        <div
          className="modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeModal();
            }
          }}
        >
          <div
            ref={modalRef}
            className="modal-content goal-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="goal-modal-title"
          >
            <div className="modal-header">
              <div>
                <h2 id="goal-modal-title">
                  {editingId !== null ? "Edit Goal" : "Create New Goal"}
                </h2>
                <p>Define your goal and track your progress.</p>
              </div>

              <button
                type="button"
                className="modal-close"
                onClick={closeModal}
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="goal-title">Goal Title *</label>

                <input
                  id="goal-title"
                  type="text"
                  placeholder="Enter your goal"
                  value={form.title}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      title: event.target.value,
                    })
                  }
                  maxLength={100}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="goal-description">Description</label>

                <textarea
                  id="goal-description"
                  placeholder="Describe what you want to achieve..."
                  rows="3"
                  maxLength={2000}
                  value={form.description}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      description: event.target.value,
                    })
                  }
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="goal-category">Category</label>

                  <select
                    id="goal-category"
                    value={form.category}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        category: event.target.value,
                      })
                    }
                  >
                    {CATEGORIES.map((category) => (
                      <option key={category}>{category}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="goal-priority">Priority</label>

                  <select
                    id="goal-priority"
                    value={form.priority}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        priority: event.target.value,
                      })
                    }
                  >
                    {PRIORITIES.map((priority) => (
                      <option key={priority}>{priority}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="goal-date">Target Date</label>

                  <input
                    id="goal-date"
                    type="date"
                    value={form.targetDate}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        targetDate: event.target.value,
                      })
                    }
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="goal-progress">Progress (%)</label>

                  <input
                    id="goal-progress"
                    type="number"
                    min="0"
                    max="100"
                    value={form.progress}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        progress: event.target.value,
                      })
                    }
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={closeModal}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                >
                  {editingId !== null ? "Save Changes" : "Create Goal"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Goals;
