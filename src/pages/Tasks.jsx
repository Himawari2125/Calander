
import { useEffect, useMemo, useState } from "react";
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

const STORAGE_KEY = "calander_tasks";

const initialTasks = [
  {
    id: "sample-1",
    title: "Complete Machine Learning assignment",
    description: "Finish the clustering practical.",
    category: "Study",
    priority: "High",
    deadline: "2026-12-21",
    completed: false,
  },
  {
    id: "sample-2",
    title: "Review project progress",
    description: "Check development tasks and milestones.",
    category: "Project",
    priority: "Medium",
    deadline: "2026-12-22",
    completed: false,
  },
  {
    id: "sample-3",
    title: "Organize weekly schedule",
    description: "Plan activities for the coming week.",
    category: "Personal",
    priority: "Low",
    deadline: "2026-12-23",
    completed: true,
  },
];

const emptyForm = {
  title: "",
  description: "",
  category: "Study",
  priority: "Medium",
  deadline: "",
};

function loadTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return initialTasks;

    const parsed = JSON.parse(saved);

    if (!Array.isArray(parsed)) return initialTasks;

    return parsed.map((task) => ({
      ...task,
      title: task.title || "",
      description: task.description || "",
      category: task.category || "Study",
      priority: task.priority || "Medium",
      deadline: task.deadline || "",
      completed: Boolean(task.completed),
    }));
  } catch {
    return initialTasks;
  }
}

function formatDate(date) {
  if (!date) return "No deadline";

  const parsedDate = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsedDate.getTime())) {
    return "No deadline";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function Tasks() {
  const [tasks, setTasks] = useState(loadTasks);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");

  const [showEditor, setShowEditor] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState(null);

  const [form, setForm] = useState({ ...emptyForm });

  // Save tasks automatically whenever they change.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (error) {
      console.error("Unable to save tasks:", error);
    }
  }, [tasks]);

  // Calculate task statistics.
  const totalTasks = tasks.length;

  const completedTasks = tasks.filter(
    (task) => task.completed
  ).length;

  const pendingTasks = totalTasks - completedTasks;

  const completionPercentage = totalTasks === 0
    ? 0
    : Math.round((completedTasks / totalTasks) * 100);

  // Search and filter tasks.
  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const searchText = search.toLowerCase();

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

  // Close editor and reset form.
  const closeEditor = () => {
    setShowEditor(false);
    setEditingTaskId(null);
    setForm({ ...emptyForm });
  };

  // Open new task form.
  const openNewTask = () => {
    setEditingTaskId(null);
    setForm({ ...emptyForm });
    setShowEditor(true);
  };

  // Open existing task for editing.
  const openEditTask = (task) => {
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

  // Update form fields.
  const updateForm = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  // Create or update task.
  const saveTask = (event) => {
    event.preventDefault();

    const trimmedTitle = form.title.trim();

    if (!trimmedTitle) return;

    const updatedTask = {
      ...form,
      title: trimmedTitle,
      description: form.description.trim(),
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
        id: crypto.randomUUID(),
        ...updatedTask,
        completed: false,
      };

      setTasks((previousTasks) => [
        newTask,
        ...previousTasks,
      ]);
    }

    closeEditor();
  };

  // Complete or reopen task.
  const toggleTask = (id) => {
    setTasks((previousTasks) =>
      previousTasks.map((task) =>
        task.id === id
          ? { ...task, completed: !task.completed }
          : task
      )
    );
  };

  // Delete task.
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

      {/* Header */}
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

      {/* Statistics */}
      <div className="tasks-stats">

        <div className="stat-card">
          <div className="stat-icon blue">
            <ListTodo size={22} />
          </div>
          <div>
            <p>Total Tasks</p>
            <h2>{totalTasks}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon orange">
            <Clock size={22} />
          </div>
          <div>
            <p>Pending Tasks</p>
            <h2>{pendingTasks}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon green">
            <CheckCircle2 size={22} />
          </div>
          <div>
            <p>Completed Tasks</p>
            <h2>{completedTasks}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon purple">
            <Flag size={22} />
          </div>
          <div>
            <p>Completion Rate</p>
            <h2>{completionPercentage}%</h2>
          </div>
        </div>

      </div>

      {/* Search and Filters */}
      <div className="tasks-toolbar">

        <div className="tasks-search">
          <Search size={19} />

          <input
            type="search"
            placeholder="Search tasks..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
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

      {/* Task List */}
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
                  ? "Mark task as pending"
                  : "Complete task"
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

              <p>{task.description}</p>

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
          <h3>No tasks found</h3>
          <p>Try another filter or create a new task.</p>

          <button
            type="button"
            className="primary-button"
            onClick={openNewTask}
          >
            <Plus size={17} />
            Add Task
          </button>
        </div>
      )}

      {/* Task Editor Modal */}
      {showEditor && (
        <div
          className="task-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeEditor();
            }
          }}
        >

          <div className="task-modal">

            <div className="task-modal-header">
              <h2>
                {editingTaskId !== null
                  ? "Edit Task"
                  : "Create New Task"}
              </h2>

              <button
                type="button"
                onClick={closeEditor}
                aria-label="Close"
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
