
import { useEffect, useMemo, useState } from "react";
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

const STORAGE_KEY = "calander_goals";

const emptyForm = {
  title: "",
  description: "",
  category: "Personal",
  priority: "Medium",
  targetDate: "",
  progress: 0,
};

const clampProgress = (value) =>
  Math.min(100, Math.max(0, Number(value) || 0));

const readGoals = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return [];

    const parsed = JSON.parse(saved);

    if (!Array.isArray(parsed)) return [];

    return parsed.map((goal) => {
      const progress = clampProgress(goal.progress);

      return {
        ...goal,
        title: goal.title || "",
        description: goal.description || "",
        category: goal.category || "Personal",
        priority: goal.priority || "Medium",
        targetDate: goal.targetDate || "",
        progress,
        completed: Boolean(goal.completed) || progress === 100,
      };
    });
  } catch {
    return [];
  }
};

function Goals() {
  const [goals, setGoals] = useState(readGoals);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ ...emptyForm });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(goals));
    } catch (error) {
      console.error("Unable to save goals:", error);
    }
  }, [goals]);

  const completedGoals = goals.filter((goal) => goal.completed).length;
  const activeGoals = goals.length - completedGoals;

  const averageProgress = goals.length
    ? Math.round(
        goals.reduce((total, goal) => total + goal.progress, 0) /
          goals.length
      )
    : 0;

  const filteredGoals = useMemo(() => {
    return goals.filter((goal) => {
      const searchText = search.toLowerCase();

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
      title: goal.title || "",
      description: goal.description || "",
      category: goal.category || "Personal",
      priority: goal.priority || "Medium",
      targetDate: goal.targetDate || "",
      progress: goal.progress ?? 0,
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

    if (!title) return;

    const progress = clampProgress(form.progress);

    const updatedGoal = {
      ...form,
      title,
      description: form.description.trim(),
      progress,
      completed: progress === 100,
    };

    if (editingId !== null) {
      setGoals((previous) =>
        previous.map((goal) =>
          goal.id === editingId
            ? { ...goal, ...updatedGoal }
            : goal
        )
      );
    } else {
      setGoals((previous) => [
        {
          id: crypto.randomUUID(),
          ...updatedGoal,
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

  const formatDate = (date) => {
    if (!date) return "No target date";

    const parsedDate = new Date(`${date}T00:00:00`);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Invalid date";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getDeadlineStatus = (date, completed) => {
    if (completed) return "Completed";
    if (!date) return "No deadline";

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const target = new Date(`${date}T00:00:00`);

    if (Number.isNaN(target.getTime())) return "No deadline";
    if (target < today) return "Overdue";
    if (target.getTime() === today.getTime()) return "Due today";

    return "Upcoming";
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

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon purple">
            <Target size={22} />
          </div>
          <div>
            <p>Total Goals</p>
            <h2>{goals.length}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon blue">
            <TrendingUp size={22} />
          </div>
          <div>
            <p>Active Goals</p>
            <h2>{activeGoals}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon green">
            <Trophy size={22} />
          </div>
          <div>
            <p>Completed Goals</p>
            <h2>{completedGoals}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon orange">
            <Flag size={22} />
          </div>
          <div>
            <p>Average Progress</p>
            <h2>{averageProgress}%</h2>
          </div>
        </div>
      </div>

      <div className="goals-toolbar">
        <div className="goals-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search goals..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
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
                    style={{ width: `${goal.progress}%` }}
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

      {showModal && (
        <div
          className="modal-overlay"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              closeModal();
            }
          }}
        >
          <div className="modal-content goal-modal">

            <div className="modal-header">
              <div>
                <h2>
                  {editingId !== null
                    ? "Edit Goal"
                    : "Create New Goal"}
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
                <label>Goal Title *</label>

                <input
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
                <label>Description</label>

                <textarea
                  placeholder="Describe what you want to achieve..."
                  rows="3"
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
                  <label>Category</label>

                  <select
                    value={form.category}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        category: event.target.value,
                      })
                    }
                  >
                    <option>Personal</option>
                    <option>Academic</option>
                    <option>Career</option>
                    <option>Fitness</option>
                    <option>Learning</option>
                    <option>Project</option>
                    <option>Financial</option>
                    <option>Other</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Priority</label>

                  <select
                    value={form.priority}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        priority: event.target.value,
                      })
                    }
                  >
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Target Date</label>

                  <input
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
                  <label>Progress (%)</label>

                  <input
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
                  {editingId !== null
                    ? "Save Changes"
                    : "Create Goal"}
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
