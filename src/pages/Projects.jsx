
import { useEffect, useMemo, useState } from "react";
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

const STORAGE_KEY = "calander_projects";

const initialProjects = [
  {
    id: "sample-1",
    name: "CALANDER Productivity Platform",
    description:
      "Build an all-in-one calendar and productivity management platform.",
    category: "Personal",
    priority: "High",
    status: "In Progress",
    progress: 35,
    startDate: "2026-12-01",
    deadline: "2027-02-28",
  },
  {
    id: "sample-2",
    name: "AI Fitness System",
    description:
      "Develop an AI-powered fitness application using exercise animation data.",
    category: "Development",
    priority: "High",
    status: "Planning",
    progress: 10,
    startDate: "2026-12-15",
    deadline: "2027-04-30",
  },
  {
    id: "sample-3",
    name: "Learning Roadmap",
    description:
      "Improve programming, React and machine learning skills.",
    category: "Learning",
    priority: "Medium",
    status: "In Progress",
    progress: 55,
    startDate: "2026-11-01",
    deadline: "2027-03-31",
  },
];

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

const clampProgress = (value) =>
  Math.min(100, Math.max(0, Number(value) || 0));

function loadProjects() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return initialProjects;

    const parsed = JSON.parse(saved);

    if (!Array.isArray(parsed)) return initialProjects;

    return parsed.map((project) => {
      const progress = clampProgress(project.progress);

      return {
        ...project,
        progress,
        status: progress === 100 ? "Completed" : (
          project.status === "Completed" ? "In Progress" : project.status
        ),
      };
    });
  } catch {
    return initialProjects;
  }
}

function formatDate(date) {
  if (!date) return "Not set";

  const parsedDate = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not set";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function Projects() {
  const [projects, setProjects] = useState(loadProjects);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [view, setView] = useState("grid");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ ...emptyForm });

  // Save projects whenever they change.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
    } catch (error) {
      console.error("Unable to save projects:", error);
    }
  }, [projects]);

  // Calculate project statistics.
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
            (total, project) => total + clampProgress(project.progress),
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

  // Search and filter projects.
  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        (project.name || "").toLowerCase().includes(searchText) ||
        (project.description || "").toLowerCase().includes(searchText);

      const matchesFilter =
        filter === "All" || project.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [projects, search, filter]);

  // Reset and close modal.
  const closeModal = () => {
    setShowModal(false);
    setEditingId(null);
    setForm({ ...emptyForm });
  };

  // Open create modal.
  const openCreateModal = () => {
    setEditingId(null);
    setForm({ ...emptyForm });
    setShowModal(true);
  };

  // Open edit modal.
  const openEditModal = (project) => {
    setEditingId(project.id);

    setForm({
      name: project.name || "",
      description: project.description || "",
      category: project.category || "Personal",
      priority: project.priority || "Medium",
      status: project.status || "Planning",
      progress: project.progress ?? 0,
      startDate: project.startDate || "",
      deadline: project.deadline || "",
    });

    setShowModal(true);
  };

  // Create or update project.
  const handleSubmit = (event) => {
    event.preventDefault();

    const name = form.name.trim();

    if (!name) return;

    const progress = clampProgress(form.progress);

    if (
      form.startDate &&
      form.deadline &&
      form.deadline < form.startDate
    ) {
      alert("Deadline cannot be earlier than the start date.");
      return;
    }

    const updatedProject = {
      ...form,
      name,
      description: form.description.trim(),
      progress,
      status: progress === 100 ? "Completed" : (
        form.status === "Completed" ? "In Progress" : form.status
      ),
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
          id: crypto.randomUUID(),
          ...updatedProject,
        },
        ...previous,
      ]);
    }

    closeModal();
  };

  // Delete project.
  const deleteProject = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this project?"
    );

    if (!confirmed) return;

    setProjects((previous) =>
      previous.filter((project) => project.id !== id)
    );
  };

  // Update project progress.
  const updateProgress = (id, value) => {
    const progress = clampProgress(value);

    setProjects((previous) =>
      previous.map((project) =>
        project.id === id
          ? {
              ...project,
              progress,
              status:
                progress === 100
                  ? "Completed"
                  : project.status === "Completed"
                    ? "In Progress"
                    : project.status,
            }
          : project
      )
    );
  };

  const statusClass = (status = "Planning") =>
    status.toLowerCase().replace(/\s+/g, "-");

  const priorityClass = (priority = "Medium") =>
    priority.toLowerCase();

  return (
    <div className="projects-page">
      {/* Header */}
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

      {/* Statistics */}
      <div className="projects-stats">
        <div className="project-stat-card">
          <div className="project-stat-icon purple">
            <FolderKanban size={21} />
          </div>
          <div>
            <span>Total Projects</span>
            <h2>{stats.total}</h2>
          </div>
        </div>

        <div className="project-stat-card">
          <div className="project-stat-icon blue">
            <Clock size={21} />
          </div>
          <div>
            <span>In Progress</span>
            <h2>{stats.active}</h2>
          </div>
        </div>

        <div className="project-stat-card">
          <div className="project-stat-icon green">
            <CheckCircle2 size={21} />
          </div>
          <div>
            <span>Completed</span>
            <h2>{stats.completed}</h2>
          </div>
        </div>

        <div className="project-stat-card">
          <div className="project-stat-icon orange">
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
            <option value="Planning">Planning</option>
            <option value="In Progress">In Progress</option>
            <option value="On Hold">On Hold</option>
            <option value="Completed">Completed</option>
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

      {/* Projects */}
      {filteredProjects.length === 0 ? (
        <div className="projects-empty">
          <FolderKanban size={42} />
          <h3>No projects found</h3>
          <p>Try changing your search or create a new project.</p>

          <button
            type="button"
            onClick={openCreateModal}
          >
            <Plus size={17} />
            Create Project
          </button>
        </div>
      ) : (
        <div className={`projects-list ${view}`}>
          {filteredProjects.map((project) => (
            <article className="project-card" key={project.id}>
              <div className="project-card-top">
                <div className="project-category-icon">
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
                    style={{ width: `${project.progress}%` }}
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

      {/* Create / Edit Modal */}
      {showModal && (
        <div
          className="project-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeModal();
            }
          }}
        >
          <form className="project-modal" onSubmit={handleSubmit}>
            <div className="project-modal-header">
              <div>
                <span className="projects-eyebrow">
                  PROJECT MANAGEMENT
                </span>

                <h2>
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
                  <option>Personal</option>
                  <option>Study</option>
                  <option>Work</option>
                  <option>Development</option>
                  <option>Learning</option>
                  <option>Other</option>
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
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                  <option>Urgent</option>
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
                  <option>Planning</option>
                  <option>In Progress</option>
                  <option>On Hold</option>
                  <option>Completed</option>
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
