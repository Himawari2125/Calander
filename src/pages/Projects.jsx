
import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import {
  Plus,
  Search,
  FolderKanban,
  CalendarDays,
  Clock,
  Pencil,
  Trash2,
  X,
  CheckCircle2,
  Circle,
  Flag,
  LayoutGrid,
  List,
  ArrowUpRight,
} from "lucide-react";

import { ITEM_COLORS } from "../utils/itemColors";

const STORAGE_KEY = "calander_projects";

const CATEGORIES = [
  "Personal",
  "Study",
  "Work",
  "Development",
  "Learning",
  "Other",
];

const PRIORITIES = ["Low", "Medium", "High", "Urgent"];

const STATUSES = [
  "Planning",
  "In Progress",
  "On Hold",
  "Completed",
];

const PROJECT_COLOR = ITEM_COLORS.project;

const emptyForm = {
  name: "",
  description: "",
  category: "Personal",
  priority: "Medium",
  status: "Planning",
  progress: 0,
  startDate: "",
  deadline: "",
};

const clampProgress = (value) => {
  const number = Number(value);

  if (!Number.isFinite(number)) return 0;

  return Math.min(100, Math.max(0, number));
};

const createId = () => {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }

  return `project-${Date.now()}-${Math.random().toString(36).slice(2)}`;
};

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
  if (!isValidDate(value)) return "Not set";

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function sanitizeProject(project) {
  if (
    !project ||
    typeof project !== "object" ||
    Array.isArray(project)
  ) {
    return null;
  }

  const name =
    typeof project.name === "string" ? project.name.trim() : "";

  if (!name) return null;

  let progress = clampProgress(project.progress);

  const status = STATUSES.includes(project.status)
    ? project.status
    : "Planning";

  if (progress === 100 || status === "Completed") {
    progress = 100;
  }

  return {
    id:
      typeof project.id === "string" && project.id
        ? project.id
        : createId(),
    name: name.slice(0, 100),
    description:
      typeof project.description === "string"
        ? project.description.slice(0, 2000)
        : "",
    category: CATEGORIES.includes(project.category)
      ? project.category
      : "Personal",
    priority: PRIORITIES.includes(project.priority)
      ? project.priority
      : "Medium",
    status:
      progress === 100
        ? "Completed"
        : status === "Completed"
          ? "Completed"
          : status,
    progress,
    startDate: isValidDate(project.startDate)
      ? project.startDate
      : "",
    deadline: isValidDate(project.deadline)
      ? project.deadline
      : "",
  };
}

function loadProjects() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return [];

    const parsed = JSON.parse(saved);

    if (!Array.isArray(parsed)) return [];

    return parsed.map(sanitizeProject).filter(Boolean);
  } catch (error) {
    console.error("Unable to read projects:", error);
    return [];
  }
}

function Projects() {
  const [projects, setProjects] = useState(loadProjects);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [view, setView] = useState("grid");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ ...emptyForm });

  const modalRef = useRef(null);
  const previousFocusRef = useRef(null);

  // Save projects.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
    } catch (error) {
      console.error("Unable to save projects:", error);
    }
  }, [projects]);

  // Refresh projects when another tab changes them.
  useEffect(() => {
    const refreshProjects = () => {
      setProjects(loadProjects());
    };

    window.addEventListener("storage", refreshProjects);
    window.addEventListener("focus", refreshProjects);

    return () => {
      window.removeEventListener("storage", refreshProjects);
      window.removeEventListener("focus", refreshProjects);
    };
  }, []);

  const stats = useMemo(() => {
    const completed = projects.filter(
      (project) => project.status === "Completed"
    ).length;

    const active = projects.filter(
      (project) => project.status === "In Progress"
    ).length;

    const average = projects.length
      ? Math.round(
          projects.reduce(
            (total, project) =>
              total + clampProgress(project.progress),
            0
          ) / projects.length
        )
      : 0;

    return {
      total: projects.length,
      active,
      completed,
      average,
    };
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return projects.filter((project) => {
      const matchesSearch =
        project.name.toLowerCase().includes(searchText) ||
        project.description.toLowerCase().includes(searchText);

      const matchesFilter =
        filter === "All" || project.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [projects, search, filter]);

  const closeModal = useCallback(() => {
    setShowModal(false);
    setEditingId(null);
    setForm({ ...emptyForm });
  }, []);

  // Modal keyboard and focus handling.
  useEffect(() => {
    if (!showModal) return;

    previousFocusRef.current = document.activeElement;

    const modal = modalRef.current;

    const firstInput = modal?.querySelector(
      "input, textarea, select, button"
    );

    firstInput?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        closeModal();
        return;
      }

      if (event.key === "Tab" && modal) {
        const focusable = modal.querySelectorAll(
          'input:not([disabled]), textarea:not([disabled]), select:not([disabled]), button:not([disabled])'
        );

        if (!focusable.length) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (
          event.shiftKey &&
          document.activeElement === first
        ) {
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
  }, [showModal, closeModal]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm({ ...emptyForm });
    setShowModal(true);
  };

  const openEditModal = (project) => {
    setEditingId(project.id);

    setForm({
      name: project.name,
      description: project.description,
      category: project.category,
      priority: project.priority,
      status: project.status,
      progress: project.progress,
      startDate: project.startDate,
      deadline: project.deadline,
    });

    setShowModal(true);
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const name = form.name.trim();
    const description = form.description.trim();

    if (!name) {
      alert("Please enter a project name.");
      return;
    }

    if (name.length > 100 || description.length > 2000) {
      alert("The project details exceed the allowed length.");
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

    if (!STATUSES.includes(form.status)) {
      alert("Please select a valid status.");
      return;
    }

    const progressNumber = Number(form.progress);

    if (
      !Number.isFinite(progressNumber) ||
      progressNumber < 0 ||
      progressNumber > 100
    ) {
      alert("Progress must be between 0 and 100.");
      return;
    }

    if (form.startDate && !isValidDate(form.startDate)) {
      alert("Please enter a valid start date.");
      return;
    }

    if (form.deadline && !isValidDate(form.deadline)) {
      alert("Please enter a valid deadline.");
      return;
    }

    if (
      form.startDate &&
      form.deadline &&
      form.deadline < form.startDate
    ) {
      alert("Deadline cannot be earlier than the start date.");
      return;
    }

    const progress = clampProgress(progressNumber);

    const updatedProject = {
      ...form,
      name,
      description,
      progress:
        form.status === "Completed" ? 100 : progress,
      status:
        form.status === "Completed" || progress === 100
          ? "Completed"
          : form.status,
    };

    if (editingId !== null) {
      setProjects((previous) =>
        previous.map((project) =>
          project.id === editingId
            ? { ...project, ...updatedProject }
            : project
        )
      );
    } else {
      setProjects((previous) => [
        {
          id: createId(),
          ...updatedProject,
        },
        ...previous,
      ]);
    }

    closeModal();
  };

  const deleteProject = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this project?"
    );

    if (!confirmed) return;

    setProjects((previous) =>
      previous.filter((project) => project.id !== id)
    );
  };

  const updateProgress = (id, value) => {
    const progress = clampProgress(value);

    setProjects((previous) =>
      previous.map((project) => {
        if (project.id !== id) return project;

        return {
          ...project,
          progress,
          status:
            progress === 100
              ? "Completed"
              : project.status === "Completed"
                ? "In Progress"
                : project.status,
        };
      })
    );
  };

  const statusClass = (status = "Planning") =>
    status.toLowerCase().replace(/\s+/g, "-");

  const priorityClass = (priority = "Medium") =>
    priority.toLowerCase();

  return (
    <div className="projects-page">
      <div className="projects-header">
        <div>
          <span className="projects-eyebrow">
            WORKSPACE MANAGEMENT
          </span>

          <h1>Projects</h1>

          <p>
            Plan your work, manage milestones and track project progress.
          </p>
        </div>

        <button
          type="button"
          className="projects-primary-button"
          onClick={openCreateModal}
        >
          <Plus size={18} />
          New Project
        </button>
      </div>

      {/* Project Statistics */}
      <div className="projects-stats">
        <div className="project-stat-card">
          <div
            className="project-stat-icon"
            style={{
              color: PROJECT_COLOR.color,
              backgroundColor: PROJECT_COLOR.background,
            }}
          >
            <FolderKanban size={21} />
          </div>

          <div>
            <span>Total Projects</span>
            <h2>{stats.total}</h2>
          </div>
        </div>

        <div className="project-stat-card">
          <div
            className="project-stat-icon"
            style={{
              color: PROJECT_COLOR.color,
              backgroundColor: PROJECT_COLOR.background,
            }}
          >
            <Clock size={21} />
          </div>

          <div>
            <span>In Progress</span>
            <h2>{stats.active}</h2>
          </div>
        </div>

        <div className="project-stat-card">
          <div
            className="project-stat-icon"
            style={{
              color: PROJECT_COLOR.color,
              backgroundColor: PROJECT_COLOR.background,
            }}
          >
            <CheckCircle2 size={21} />
          </div>

          <div>
            <span>Completed</span>
            <h2>{stats.completed}</h2>
          </div>
        </div>

        <div className="project-stat-card">
          <div
            className="project-stat-icon"
            style={{
              color: PROJECT_COLOR.color,
              backgroundColor: PROJECT_COLOR.background,
            }}
          >
            <ArrowUpRight size={21} />
          </div>

          <div>
            <span>Average Progress</span>
            <h2>{stats.average}%</h2>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="projects-toolbar">
        <div className="projects-search">
          <Search size={18} />

          <input
            type="search"
            placeholder="Search projects..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Search projects"
          />
        </div>

        <div className="projects-toolbar-right">
          <select
            className="projects-filter"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            aria-label="Filter projects"
          >
            <option value="All">All Projects</option>

            {STATUSES.map((status) => (
              <option value={status} key={status}>
                {status}
              </option>
            ))}
          </select>

          <div className="projects-view-switch">
            <button
              type="button"
              className={view === "grid" ? "active" : ""}
              onClick={() => setView("grid")}
              aria-label="Grid view"
              aria-pressed={view === "grid"}
            >
              <LayoutGrid size={18} />
            </button>

            <button
              type="button"
              className={view === "list" ? "active" : ""}
              onClick={() => setView("list")}
              aria-label="List view"
              aria-pressed={view === "list"}
            >
              <List size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Project Cards */}
      {filteredProjects.length === 0 ? (
        <div className="projects-empty">
          <FolderKanban size={42} />

          <h3>
            {projects.length === 0
              ? "Your workspace is empty"
              : "No projects found"}
          </h3>

          <p>
            {projects.length === 0
              ? "Create your first project to start tracking your work."
              : "Try changing your search or project filter."}
          </p>

          {projects.length === 0 && (
            <button
              type="button"
              onClick={openCreateModal}
            >
              <Plus size={17} />
              Create Your First Project
            </button>
          )}
        </div>
      ) : (
        <div className={`projects-list ${view}`}>
          {filteredProjects.map((project) => (
            <article className="project-card" key={project.id}>
              <div className="project-card-top">
                <div
                  className="project-category-icon"
                  style={{
                    color: PROJECT_COLOR.color,
                    backgroundColor: PROJECT_COLOR.background,
                  }}
                >
                  <FolderKanban size={21} />
                </div>

                <div className="project-card-actions">
                  <button
                    type="button"
                    onClick={() => openEditModal(project)}
                    title="Edit project"
                    aria-label={`Edit ${project.name}`}
                  >
                    <Pencil size={16} />
                  </button>

                  <button
                    type="button"
                    onClick={() => deleteProject(project.id)}
                    title="Delete project"
                    aria-label={`Delete ${project.name}`}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <div className="project-card-heading">
                <h3>{project.name}</h3>

                <p>
                  {project.description || "No description provided."}
                </p>
              </div>

              <div className="project-badges">
                <span
                  className={`project-status ${statusClass(project.status)}`}
                >
                  {project.status}
                </span>

                <span
                  className={`project-priority ${priorityClass(project.priority)}`}
                >
                  <Flag size={12} />
                  {project.priority}
                </span>

                <span className="project-category-label">
                  {project.category}
                </span>
              </div>

              <div className="project-progress-section">
                <div className="project-progress-heading">
                  <span>Project progress</span>
                  <strong>{project.progress}%</strong>
                </div>

                <div className="project-progress-track">
                  <div
                    className="project-progress-fill"
                    style={{
                      width: `${project.progress}%`,
                      backgroundColor: PROJECT_COLOR.color,
                    }}
                  />
                </div>

                <div className="project-progress-control">
                  <label htmlFor={`progress-${project.id}`}>
                    Update progress
                  </label>

                  <input
                    id={`progress-${project.id}`}
                    type="range"
                    min="0"
                    max="100"
                    step="5"
                    value={project.progress}
                    onChange={(event) =>
                      updateProgress(project.id, event.target.value)
                    }
                    aria-label={`Progress for ${project.name}`}
                  />
                </div>
              </div>

              <div className="project-card-footer">
                <span>
                  <CalendarDays size={14} />
                  {formatDate(project.deadline)}
                </span>

                <span>
                  {project.status === "Completed" ? (
                    <CheckCircle2 size={15} />
                  ) : (
                    <Circle size={15} />
                  )}

                  {project.status === "Completed"
                    ? "Finished"
                    : "Deadline"}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Create / Edit Project Modal */}
      {showModal && (
        <div
          className="project-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeModal();
            }
          }}
        >
          <form
            ref={modalRef}
            className="project-modal"
            onSubmit={handleSubmit}
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
          >
            <div className="project-modal-header">
              <div>
                <span className="projects-eyebrow">
                  PROJECT MANAGEMENT
                </span>

                <h2 id="project-modal-title">
                  {editingId !== null
                    ? "Edit Project"
                    : "Create Project"}
                </h2>
              </div>

              <button
                type="button"
                className="project-modal-close"
                onClick={closeModal}
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            <label>
              Project name *
              <input
                required
                maxLength={100}
                placeholder="Enter project name"
                value={form.name}
                onChange={(event) =>
                  setForm({ ...form, name: event.target.value })
                }
              />
            </label>

            <label>
              Description
              <textarea
                rows="3"
                maxLength={2000}
                placeholder="What is this project about?"
                value={form.description}
                onChange={(event) =>
                  setForm({
                    ...form,
                    description: event.target.value,
                  })
                }
              />
            </label>

            <div className="project-form-row">
              <label>
                Category
                <select
                  value={form.category}
                  onChange={(event) =>
                    setForm({ ...form, category: event.target.value })
                  }
                >
                  {CATEGORIES.map((item) => (
                    <option value={item} key={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Priority
                <select
                  value={form.priority}
                  onChange={(event) =>
                    setForm({ ...form, priority: event.target.value })
                  }
                >
                  {PRIORITIES.map((item) => (
                    <option value={item} key={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="project-form-row">
              <label>
                Status
                <select
                  value={form.status}
                  onChange={(event) =>
                    setForm({ ...form, status: event.target.value })
                  }
                >
                  {STATUSES.map((item) => (
                    <option value={item} key={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Progress (%)
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={form.progress}
                  onChange={(event) =>
                    setForm({ ...form, progress: event.target.value })
                  }
                />
              </label>
            </div>

            <div className="project-form-row">
              <label>
                Start date
                <input
                  type="date"
                  value={form.startDate}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      startDate: event.target.value,
                    })
                  }
                />
              </label>

              <label>
                Deadline
                <input
                  type="date"
                  value={form.deadline}
                  min={form.startDate || undefined}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      deadline: event.target.value,
                    })
                  }
                />
              </label>
            </div>

            <div className="project-modal-actions">
              <button
                type="button"
                className="project-cancel-button"
                onClick={closeModal}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="projects-primary-button"
              >
                {editingId !== null
                  ? "Save Changes"
                  : "Create Project"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default Projects;
