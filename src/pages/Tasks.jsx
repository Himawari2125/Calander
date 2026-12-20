
import { useState } from "react";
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

const initialTasks = [
  {
    id: 1,
    title: "Complete Machine Learning assignment",
    description: "Finish the clustering practical.",
    category: "Study",
    priority: "High",
    deadline: "2026-12-21",
    completed: false,
  },
  {
    id: 2,
    title: "Review project progress",
    description: "Check development tasks and milestones.",
    category: "Project",
    priority: "Medium",
    deadline: "2026-12-22",
    completed: false,
  },
  {
    id: 3,
    title: "Organize weekly schedule",
    description: "Plan activities for the coming week.",
    category: "Personal",
    priority: "Low",
    deadline: "2026-12-23",
    completed: true,
  },
];

function Tasks() {
  const [tasks, setTasks] = useState(initialTasks);

  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");

  const [showEditor, setShowEditor] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Study");
  const [priority, setPriority] = useState("Medium");
  const [deadline, setDeadline] = useState("");

  // Calculate task statistics
  const totalTasks = tasks.length;

  const completedTasks = tasks.filter(
    (task) => task.completed
  ).length;

  const pendingTasks = totalTasks - completedTasks;

  const completionPercentage =
    totalTasks === 0
      ? 0
      : Math.round((completedTasks / totalTasks) * 100);

  // Filter and search tasks
  const filteredTasks = tasks.filter((task) => {
    const matchesSearch =
      task.title.toLowerCase().includes(search.toLowerCase()) ||
      task.description.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      activeFilter === "All" ||
      (activeFilter === "Pending" && !task.completed) ||
      (activeFilter === "Completed" && task.completed) ||
      task.priority === activeFilter;

    return matchesSearch && matchesFilter;
  });

  // Open new task form
  const openNewTask = () => {
    setEditingTask(null);
    setTitle("");
    setDescription("");
    setCategory("Study");
    setPriority("Medium");
    setDeadline("");
    setShowEditor(true);
  };

  // Open existing task for editing
  const openEditTask = (task) => {
    setEditingTask(task);
    setTitle(task.title);
    setDescription(task.description);
    setCategory(task.category);
    setPriority(task.priority);
    setDeadline(task.deadline);
    setShowEditor(true);
  };

  // Save or update task
  const saveTask = (event) => {
    event.preventDefault();

    if (!title.trim()) return;

    if (editingTask) {
      setTasks((previousTasks) =>
        previousTasks.map((task) =>
          task.id === editingTask.id
            ? {
                ...task,
                title,
                description,
                category,
                priority,
                deadline,
              }
            : task
        )
      );
    } else {
      const newTask = {
        id: Date.now(),
        title,
        description,
        category,
        priority,
        deadline,
        completed: false,
      };

      setTasks((previousTasks) => [
        ...previousTasks,
        newTask,
      ]);
    }

    setShowEditor(false);
  };

  // Complete or reopen task
  const toggleTask = (id) => {
    setTasks((previousTasks) =>
      previousTasks.map((task) =>
        task.id === id
          ? { ...task, completed: !task.completed }
          : task
      )
    );
  };

  // Delete task
  const deleteTask = (id) => {
    setTasks((previousTasks) =>
      previousTasks.filter((task) => task.id !== id)
    );
  };

  // Format deadline for display
  const formatDate = (date) => {
    if (!date) return "No deadline";

    return new Date(`${date}T00:00:00`).toLocaleDateString(
      "en-IN",
      {
        day: "numeric",
        month: "short",
        year: "numeric",
      }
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
            type="text"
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
              key={filter}
              className={
                activeFilter === filter
                  ? "task-filter active"
                  : "task-filter"
              }
              onClick={() => setActiveFilter(filter)}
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
              className="task-status-button"
              onClick={() => toggleTask(task.id)}
              aria-label={
                task.completed
                  ? "Mark task as pending"
                  : "Complete task"
              }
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

                <span className={`task-priority ${task.priority.toLowerCase()}`}>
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
                onClick={() => openEditTask(task)}
                aria-label="Edit task"
                title="Edit task"
              >
                <Edit3 size={17} />
              </button>

              <button
                onClick={() => deleteTask(task.id)}
                aria-label="Delete task"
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
        </div>
      )}

      {/* Task Editor Modal */}
      {showEditor && (
        <div className="task-modal-overlay">

          <div className="task-modal">

            <div className="task-modal-header">
              <h2>
                {editingTask ? "Edit Task" : "Create New Task"}
              </h2>

              <button
                type="button"
                onClick={() => setShowEditor(false)}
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
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                required
              />

              <label htmlFor="task-description">
                Description
              </label>

              <textarea
                id="task-description"
                rows="3"
                placeholder="Describe your task"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
              />

              <label htmlFor="task-category">
                Category
              </label>

              <select
                id="task-category"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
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
                value={priority}
                onChange={(event) => setPriority(event.target.value)}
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
                value={deadline}
                onChange={(event) => setDeadline(event.target.value)}
              />

              <div className="task-modal-actions">

                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setShowEditor(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                >
                  {editingTask ? "Update Task" : "Save Task"}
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
