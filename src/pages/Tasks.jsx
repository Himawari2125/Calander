
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Plus,
  Search,
  CheckCircle2,
  Circle,
  CalendarDays,
  Flag,
  Trash2,
  Edit3,
  X,
  ListTodo,
  Clock,
} from "lucide-react";
import { ITEM_COLORS } from "../utils/itemColors";

const STORAGE_KEY = "calander_tasks";
const TASK_COLOR = ITEM_COLORS.task;

const emptyForm = {
  title: "",
  description: "",
  category: "Study",
  priority: "Medium",
  deadline: "",
};

const VALID_PRIORITIES = ["Low", "Medium", "High"];
const VALID_CATEGORIES = ["Study", "Work", "Project", "Personal"];

function createId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function isValidDate(value) {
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
}

function formatDate(value) {
  if (!isValidDate(value)) return "No deadline";

  const [year, month, day] = value.split("-").map(Number);

  return new Date(year, month - 1, day).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function sanitizeTask(task) {
  if (!task || typeof task !== "object" || Array.isArray(task)) {
    return null;
  }

  const title = String(task.title || "").trim();

  if (!title) return null;

  const deadline = String(task.deadline || task.dueDate || "");

  return {
    id:
      typeof task.id === "string" || typeof task.id === "number"
        ? String(task.id)
        : createId(),
    title: title.slice(0, 150),
    description: String(task.description || "").slice(0, 1000),
    category: VALID_CATEGORIES.includes(task.category)
      ? task.category
      : "Study",
    priority: VALID_PRIORITIES.includes(task.priority)
      ? task.priority
      : "Medium",
    deadline: isValidDate(deadline) ? deadline : "",
    completed: Boolean(task.completed),
    createdAt:
      typeof task.createdAt === "string" ? task.createdAt : "",
  };
}

function loadTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return [];

    const parsed = JSON.parse(saved);

    if (!Array.isArray(parsed)) return [];

    return parsed.map(sanitizeTask).filter(Boolean);
  } catch (error) {
    console.error("Unable to load tasks:", error);
    return [];
  }
}

function Tasks({ createRequest = 0 }) {
  const [tasks, setTasks] = useState(loadTasks);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");

  const [showEditor, setShowEditor] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [form, setForm] = useState({ ...emptyForm });

  const modalRef = useRef(null);
  const previousFocusRef = useRef(null);

  // Save tasks whenever the task list changes.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (error) {
      console.error("Unable to save tasks:", error);
    }
  }, [tasks]);

  const closeEditor = useCallback(() => {
    setShowEditor(false);
    setEditingTaskId(null);
    setForm({ ...emptyForm });
  }, []);

  const openNewTask = useCallback(() => {
    previousFocusRef.current = document.activeElement;
    setEditingTaskId(null);
    setForm({ ...emptyForm });
    setShowEditor(true);
  }, []);

  const openEditTask = (task) => {
    previousFocusRef.current = document.activeElement;

    setEditingTaskId(task.id);
    setForm({
      title: task.title,
      description: task.description,
      category: task.category,
      priority: task.priority,
      deadline: task.deadline,
    });

    setShowEditor(true);
  };

  // Handle Escape, trap keyboard focus, and restore focus on close.
  useEffect(() => {
    if (!showEditor) return undefined;

    const modal = modalRef.current;

    const focusableSelector = [
      "button:not([disabled])",
      "input:not([disabled])",
      "select:not([disabled])",
      "textarea:not([disabled])",
      '[tabindex]:not([tabindex="-1"])',
    ].join(",");

    const focusFirstElement = () => {
      const elements = modal?.querySelectorAll(focusableSelector);
      elements?.[0]?.focus();
    };

    focusFirstElement();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        closeEditor();
        return;
      }

      if (event.key !== "Tab" || !modal) return;

      const elements = Array.from(
        modal.querySelectorAll(focusableSelector)
      );

      if (elements.length === 0) return;

      const first = elements[0];
      const last = elements[elements.length - 1];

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
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      previousFocusRef.current?.focus?.();
      previousFocusRef.current = null;
    };
  }, [showEditor, closeEditor]);

  // Open the task editor when Navbar requests a new task.
  useEffect(() => {
    if (createRequest > 0) {
      openNewTask();
    }
  }, [createRequest, openNewTask]);

  const totalTasks = tasks.length;

  const completedTasks = tasks.filter(
    (task) => task.completed
  ).length;

  const pendingTasks = totalTasks - completedTasks;

  const completionPercentage =
    totalTasks === 0
      ? 0
      : Math.round((completedTasks / totalTasks) * 100);

  const filteredTasks = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return tasks.filter((task) => {
      const matchesSearch =
        task.title.toLowerCase().includes(searchText) ||
        task.description.toLowerCase().includes(searchText) ||
        task.category.toLowerCase().includes(searchText);

      const matchesFilter =
        activeFilter === "All" ||
        (activeFilter === "Pending" && !task.completed) ||
        (activeFilter === "Completed" && task.completed) ||
        task.priority === activeFilter;

      return matchesSearch && matchesFilter;
    });
  }, [tasks, search, activeFilter]);

  const updateForm = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const saveTask = (event) => {
    event.preventDefault();

    const trimmedTitle = form.title.trim();

    if (!trimmedTitle) return;

    const updatedTask = {
      title: trimmedTitle.slice(0, 150),
      description: form.description.trim().slice(0, 1000),
      category: VALID_CATEGORIES.includes(form.category)
        ? form.category
        : "Study",
      priority: VALID_PRIORITIES.includes(form.priority)
        ? form.priority
        : "Medium",
      deadline: isValidDate(form.deadline) ? form.deadline : "",
    };

    if (editingTaskId !== null) {
      setTasks((previousTasks) =>
        previousTasks.map((task) =>
          task.id === editingTaskId
            ? { ...task, ...updatedTask }
            : task
        )
      );
    } else {
      const newTask = {
        id: createId(),
        ...updatedTask,
        completed: false,
        createdAt: new Date().toISOString(),
      };

      setTasks((previousTasks) => [
        newTask,
        ...previousTasks,
      ]);
    }

    closeEditor();
  };

  const toggleTask = (id) => {
    setTasks((previousTasks) =>
      previousTasks.map((task) =>
        task.id === id
          ? { ...task, completed: !task.completed }
          : task
      )
    );
  };

  const deleteTask = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this task?"
    );

    if (!confirmed) return;

    setTasks((previousTasks) =>
      previousTasks.filter((task) => task.id !== id)
    );
  };

  return (
    <div className="tasks-page">
      <div className="page-header">
        <div>
          <h1>My Tasks</h1>
          <p>
            Organize your work, manage priorities and track your progress.
          </p>
        </div>

        <button
          type="button"
          className="primary-button"
          onClick={openNewTask}
        >
          <Plus size={18} />
          Add Task
        </button>
      </div>

      <div className="tasks-stats">
        <div className="stat-card">
          <div
            className="stat-icon"
            style={{
              color: TASK_COLOR.color,
              background: TASK_COLOR.background,
            }}
          >
            <ListTodo size={22} />
          </div>
          <div>
            <p>Total Tasks</p>
            <h2>{totalTasks}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div
            className="stat-icon"
            style={{
              color: TASK_COLOR.color,
              background: TASK_COLOR.background,
            }}
          >
            <Clock size={22} />
          </div>
          <div>
            <p>Pending Tasks</p>
            <h2>{pendingTasks}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div
            className="stat-icon"
            style={{
              color: TASK_COLOR.color,
              background: TASK_COLOR.background,
            }}
          >
            <CheckCircle2 size={22} />
          </div>
          <div>
            <p>Completed Tasks</p>
            <h2>{completedTasks}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div
            className="stat-icon"
            style={{
              color: TASK_COLOR.color,
              background: TASK_COLOR.background,
            }}
          >
            <Flag size={22} />
          </div>
          <div>
            <p>Completion Rate</p>
            <h2>{completionPercentage}%</h2>
          </div>
        </div>
      </div>

      <div className="tasks-toolbar">
        <div className="tasks-search">
          <Search size={19} />

          <input
            type="search"
            placeholder="Search tasks..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Search tasks"
          />
        </div>

        <div className="tasks-filters">
          {[
            "All",
            "Pending",
            "Completed",
            "High",
            "Medium",
            "Low",
          ].map((filter) => (
            <button
              type="button"
              key={filter}
              className={
                activeFilter === filter
                  ? "task-filter active"
                  : "task-filter"
              }
              onClick={() => setActiveFilter(filter)}
              aria-pressed={activeFilter === filter}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      <div className="tasks-list">
        {filteredTasks.map((task) => (
          <div
            className={`task-list-card ${
              task.completed ? "completed" : ""
            }`}
            key={task.id}
          >
            <button
              type="button"
              className="task-status-button"
              onClick={() => toggleTask(task.id)}
              aria-label={
                task.completed
                  ? `Mark ${task.title} as pending`
                  : `Complete ${task.title}`
              }
              aria-pressed={task.completed}
            >
              {task.completed ? (
                <CheckCircle2 size={23} />
              ) : (
                <Circle size={23} />
              )}
            </button>

            <div className="task-list-content">
              <h3>{task.title}</h3>
              <p>{task.description || "No description added."}</p>

              <div className="task-list-meta">
                <span className="task-category">
                  {task.category}
                </span>

                <span
                  className={`task-priority ${task.priority.toLowerCase()}`}
                >
                  <Flag size={14} />
                  {task.priority}
                </span>

                <span className="task-deadline">
                  <CalendarDays size={14} />
                  {formatDate(task.deadline)}
                </span>
              </div>
            </div>

            <div className="task-list-actions">
              <button
                type="button"
                onClick={() => openEditTask(task)}
                aria-label={`Edit ${task.title}`}
                title="Edit task"
              >
                <Edit3 size={17} />
              </button>

              <button
                type="button"
                onClick={() => deleteTask(task.id)}
                aria-label={`Delete ${task.title}`}
                title="Delete task"
              >
                <Trash2 size={17} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredTasks.length === 0 && (
        <div className="empty-tasks">
          <ListTodo size={40} />

          <h3>
            {tasks.length === 0
              ? "No tasks yet"
              : "No tasks found"}
          </h3>

          <p>
            {tasks.length === 0
              ? "Your task list is empty. Create your first task to get started."
              : "Try another filter or search for something else."}
          </p>

          {tasks.length === 0 && (
            <button
              type="button"
              className="primary-button"
              onClick={openNewTask}
            >
              <Plus size={17} />
              Create Your First Task
            </button>
          )}
        </div>
      )}

      {showEditor && (
        <div
          className="task-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeEditor();
            }
          }}
        >
          <div
            className="task-modal"
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="task-modal-title"
          >
            <div className="task-modal-header">
              <h2 id="task-modal-title">
                {editingTaskId !== null
                  ? "Edit Task"
                  : "Create New Task"}
              </h2>

              <button
                type="button"
                onClick={closeEditor}
                aria-label="Close task editor"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={saveTask}>
              <label htmlFor="task-title">
                Task Title
              </label>

              <input
                id="task-title"
                type="text"
                placeholder="Enter task title"
                maxLength={150}
                value={form.title}
                onChange={(event) =>
                  updateForm("title", event.target.value)
                }
                required
              />

              <label htmlFor="task-description">
                Description
              </label>

              <textarea
                id="task-description"
                rows="3"
                placeholder="Describe your task"
                maxLength={1000}
                value={form.description}
                onChange={(event) =>
                  updateForm("description", event.target.value)
                }
              />

              <label htmlFor="task-category">
                Category
              </label>

              <select
                id="task-category"
                value={form.category}
                onChange={(event) =>
                  updateForm("category", event.target.value)
                }
              >
                <option value="Study">Study</option>
                <option value="Work">Work</option>
                <option value="Project">Project</option>
                <option value="Personal">Personal</option>
              </select>

              <label htmlFor="task-priority">
                Priority
              </label>

              <select
                id="task-priority"
                value={form.priority}
                onChange={(event) =>
                  updateForm("priority", event.target.value)
                }
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>

              <label htmlFor="task-deadline">
                Deadline
              </label>

              <input
                id="task-deadline"
                type="date"
                value={form.deadline}
                onChange={(event) =>
                  updateForm("deadline", event.target.value)
                }
              />

              <div className="task-modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={closeEditor}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                >
                  {editingTaskId !== null
                    ? "Update Task"
                    : "Save Task"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Tasks;
