
import { useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  Target,
  FolderKanban,
  CheckCircle2,
  TrendingUp,
  Clock,
  CalendarDays,
  Activity,
  Award,
  AlertCircle,
  BookOpen,
} from "lucide-react";

import { ITEM_COLORS } from "../utils/itemColors";

const STORAGE_KEYS = {
  goals: "calander_goals",
  projects: "calander_projects",
  tasks: "calander_tasks",
  academics: "calander_academics",
};

const readStorage = (key, fallback = []) => {
  try {
    const saved = localStorage.getItem(key);
    const parsed = saved ? JSON.parse(saved) : fallback;

    return Array.isArray(parsed) ? parsed : fallback;
  } catch (error) {
    console.error(`Unable to read ${key}:`, error);
    return fallback;
  }
};

const safeProgress = (value) => {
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

const formatDate = (dateString) => {
  if (!isValidDate(dateString)) return "Date not set";

  const [year, month, day] = dateString.split("-").map(Number);

  return new Date(year, month - 1, day).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

function Analytics() {
  const [goals, setGoals] = useState(() =>
    readStorage(STORAGE_KEYS.goals)
  );

  const [projects, setProjects] = useState(() =>
    readStorage(STORAGE_KEYS.projects)
  );

  const [tasks, setTasks] = useState(() =>
    readStorage(STORAGE_KEYS.tasks)
  );

  const [subjects, setSubjects] = useState(() =>
    readStorage(STORAGE_KEYS.academics)
  );

  // Refresh when data changes in another tab or when returning to this tab.
  useEffect(() => {
    const refreshAnalytics = () => {
      setGoals(readStorage(STORAGE_KEYS.goals));
      setProjects(readStorage(STORAGE_KEYS.projects));
      setTasks(readStorage(STORAGE_KEYS.tasks));
      setSubjects(readStorage(STORAGE_KEYS.academics));
    };

    window.addEventListener("focus", refreshAnalytics);
    window.addEventListener("storage", refreshAnalytics);

    return () => {
      window.removeEventListener("focus", refreshAnalytics);
      window.removeEventListener("storage", refreshAnalytics);
    };
  }, []);

  // Validate records before calculations.
  const validGoals = useMemo(
    () =>
      goals.filter(
        (goal) => goal && typeof goal === "object" && !Array.isArray(goal)
      ),
    [goals]
  );

  const validProjects = useMemo(
    () =>
      projects.filter(
        (project) =>
          project && typeof project === "object" && !Array.isArray(project)
      ),
    [projects]
  );

  const validTasks = useMemo(
    () =>
      tasks.filter(
        (task) => task && typeof task === "object" && !Array.isArray(task)
      ),
    [tasks]
  );

  const validSubjects = useMemo(
    () =>
      subjects.filter(
        (subject) =>
          subject && typeof subject === "object" && !Array.isArray(subject)
      ),
    [subjects]
  );

  // Goal statistics.
  const goalStats = useMemo(() => {
    const total = validGoals.length;

    const completed = validGoals.filter(
      (goal) => goal.completed === true || safeProgress(goal.progress) >= 100
    ).length;

    const active = total - completed;

    const progress = total
      ? Math.round(
          validGoals.reduce(
            (sum, goal) => sum + safeProgress(goal.progress),
            0
          ) / total
        )
      : 0;

    return { total, completed, active, progress };
  }, [validGoals]);

  // Project statistics.
  const projectStats = useMemo(() => {
    const total = validProjects.length;

    const completed = validProjects.filter(
      (project) =>
        project.status === "Completed" ||
        safeProgress(project.progress) >= 100
    ).length;

    const active = validProjects.filter(
      (project) =>
        project.status === "In Progress" &&
        safeProgress(project.progress) < 100
    ).length;

    const progress = total
      ? Math.round(
          validProjects.reduce(
            (sum, project) => sum + safeProgress(project.progress),
            0
          ) / total
        )
      : 0;

    return { total, completed, active, progress };
  }, [validProjects]);

  // Task statistics.
  const taskStats = useMemo(() => {
    const total = validTasks.length;

    const completed = validTasks.filter(
      (task) =>
        task.completed === true || task.status === "Completed"
    ).length;

    const pending = total - completed;

    return {
      total,
      completed,
      pending,
      progress: total ? Math.round((completed / total) * 100) : 0,
    };
  }, [validTasks]);

  // Academic statistics.
  const academicStats = useMemo(() => {
    const assessments = validSubjects.flatMap((subject) =>
      Array.isArray(subject.assessments)
        ? subject.assessments.filter(
            (assessment) =>
              assessment &&
              typeof assessment === "object" &&
              !Array.isArray(assessment)
          )
        : []
    );

    const validAssessments = assessments.filter((assessment) => {
      const marks = Number(assessment.marks);
      const total = Number(assessment.total);

      return (
        assessment.marks !== "" &&
        assessment.total !== "" &&
        Number.isFinite(marks) &&
        Number.isFinite(total) &&
        marks >= 0 &&
        total > 0 &&
        marks <= total
      );
    });

    const marksObtained = validAssessments.reduce(
      (sum, assessment) => sum + Number(assessment.marks),
      0
    );

    const maximumMarks = validAssessments.reduce(
      (sum, assessment) => sum + Number(assessment.total),
      0
    );

    const average =
      maximumMarks > 0
        ? (marksObtained / maximumMarks) * 100
        : 0;

    return {
      totalSubjects: validSubjects.length,
      totalAssessments: validAssessments.length,
      marksObtained,
      maximumMarks,
      average,
    };
  }, [validSubjects]);

  // Equal-weight average across all goal and project records.
  const overallProgress = useMemo(() => {
    const records = [
      ...validGoals.map((goal) => safeProgress(goal.progress)),
      ...validProjects.map((project) =>
        safeProgress(project.progress)
      ),
    ];

    if (records.length === 0) return 0;

    return Math.round(
      records.reduce((sum, progress) => sum + progress, 0) /
        records.length
    );
  }, [validGoals, validProjects]);

  // Goal category distribution.
  const categoryStats = useMemo(() => {
    const categories = {};

    validGoals.forEach((goal) => {
      const category =
        typeof goal.category === "string" && goal.category.trim()
          ? goal.category.trim()
          : "Other";

      categories[category] = (categories[category] || 0) + 1;
    });

    return Object.entries(categories)
      .map(([name, count]) => ({
        name,
        count,
        percentage: validGoals.length
          ? Math.round((count / validGoals.length) * 100)
          : 0,
      }))
      .sort((a, b) => b.count - a.count);
  }, [validGoals]);

  // Upcoming goal deadlines.
  const upcomingDeadlines = useMemo(() => {
    const today = getTodayString();

    return validGoals
      .filter(
        (goal) =>
          isValidDate(goal.targetDate) &&
          goal.completed !== true &&
          safeProgress(goal.progress) < 100
      )
      .map((goal) => ({
        ...goal,
        date: goal.targetDate,
      }))
      .filter((goal) => goal.date >= today)
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(0, 5);
  }, [validGoals]);

  const hasProductivityData =
    validGoals.length > 0 || validProjects.length > 0;

  const hasAnyData =
    hasProductivityData ||
    validTasks.length > 0 ||
    validSubjects.length > 0;

  const taskColor = ITEM_COLORS.task;
  const goalColor = ITEM_COLORS.goal;
  const projectColor = ITEM_COLORS.project;
  const academicColor = ITEM_COLORS.academic;

  return (
    <div className="analytics-page">
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1>Analytics</h1>
          <p>
            Understand your productivity and track your performance.
          </p>
        </div>
      </div>

      {!hasAnyData && (
        <div className="analytics-notice">
          <AlertCircle size={18} />
          <p>
            No saved records found yet. Add goals, projects, tasks or
            academic assessments to see your analytics.
          </p>
        </div>
      )}

      {/* Overall Progress */}
      <div className="analytics-overview">
        <div className="analytics-overview-content">
          <div className="analytics-overview-icon">
            <Activity size={23} />
          </div>

          <div>
            <p>Goals and Projects Progress</p>
            <h2>{overallProgress}%</h2>
            <span>
              Equal-weight average progress across saved goals and projects
            </span>
          </div>
        </div>

        <div className="analytics-overview-chart">
          <div
            className="analytics-circle"
            style={{
              "--progress": `${overallProgress}%`,
              "--analytics-color": projectColor.color,
            }}
          >
            <div>
              <strong>{overallProgress}%</strong>
              <span>Progress</span>
            </div>
          </div>
        </div>
      </div>

      {/* Productivity Statistics */}
      <div className="analytics-stats-grid">
        <div className="analytics-stat-card">
          <div
            className="analytics-stat-icon"
            style={{
              color: goalColor.color,
              backgroundColor: goalColor.background,
            }}
          >
            <Target size={21} />
          </div>
          <div>
            <span>Total Goals</span>
            <h3>{goalStats.total}</h3>
            <small>{goalStats.completed} completed</small>
          </div>
        </div>

        <div className="analytics-stat-card">
          <div
            className="analytics-stat-icon"
            style={{
              color: projectColor.color,
              backgroundColor: projectColor.background,
            }}
          >
            <FolderKanban size={21} />
          </div>
          <div>
            <span>Total Projects</span>
            <h3>{projectStats.total}</h3>
            <small>{projectStats.active} in progress</small>
          </div>
        </div>

        <div className="analytics-stat-card">
          <div
            className="analytics-stat-icon"
            style={{
              color: taskColor.color,
              backgroundColor: taskColor.background,
            }}
          >
            <CheckCircle2 size={21} />
          </div>
          <div>
            <span>Completed Tasks</span>
            <h3>{taskStats.completed}</h3>
            <small>{taskStats.pending} pending</small>
          </div>
        </div>

        <div className="analytics-stat-card">
          <div
            className="analytics-stat-icon"
            style={{
              color: projectColor.color,
              backgroundColor: projectColor.background,
            }}
          >
            <TrendingUp size={21} />
          </div>
          <div>
            <span>Task Completion</span>
            <h3>{taskStats.progress}%</h3>
            <small>
              {taskStats.total
                ? `${taskStats.completed} of ${taskStats.total} tasks`
                : "No saved task records"}
            </small>
          </div>
        </div>
      </div>

      {/* Academic Statistics */}
      <section className="analytics-panel analytics-academic-panel">
        <div className="analytics-panel-header">
          <div>
            <h2>Academic Performance</h2>
            <p>Your saved subjects and assessment results</p>
          </div>

          <BookOpen
            size={20}
            style={{ color: academicColor.color }}
          />
        </div>

        <div className="analytics-academic-stats">
          <div>
            <span>Total Subjects</span>
            <h3>{academicStats.totalSubjects}</h3>
          </div>

          <div>
            <span>Assessments</span>
            <h3>{academicStats.totalAssessments}</h3>
          </div>

          <div>
            <span>Marks Obtained</span>
            <h3>
              {academicStats.marksObtained}/
              {academicStats.maximumMarks}
            </h3>
          </div>

          <div>
            <span>Overall Marks</span>
            <h3>{academicStats.average.toFixed(1)}%</h3>
          </div>
        </div>

        {academicStats.totalSubjects === 0 && (
          <div className="analytics-empty">
            Add subjects and assessment marks in Academic Management
            to see your academic performance.
          </div>
        )}
      </section>

      {/* Goals and Projects */}
      <div className="analytics-content-grid">
        <section className="analytics-panel">
          <div className="analytics-panel-header">
            <div>
              <h2>Goals Progress</h2>
              <p>Progress across your saved goals</p>
            </div>

            <Target size={20} style={{ color: goalColor.color }} />
          </div>

          <div className="analytics-progress-list">
            {validGoals.length === 0 ? (
              <div className="analytics-empty">
                No goals available yet.
              </div>
            ) : (
              validGoals.map((goal, index) => {
                const progress = safeProgress(goal.progress);

                return (
                  <div
                    className="analytics-progress-item"
                    key={goal.id || `goal-${index}`}
                  >
                    <div className="analytics-progress-label">
                      <span>{goal.title || "Untitled Goal"}</span>
                      <strong>{progress}%</strong>
                    </div>

                    <div className="analytics-progress-track">
                      <div
                        className="analytics-progress-fill goal-fill"
                        style={{
                          width: `${progress}%`,
                          backgroundColor: goalColor.color,
                        }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        <section className="analytics-panel">
          <div className="analytics-panel-header">
            <div>
              <h2>Project Progress</h2>
              <p>Progress across your saved projects</p>
            </div>

            <FolderKanban
              size={20}
              style={{ color: projectColor.color }}
            />
          </div>

          <div className="analytics-progress-list">
            {validProjects.length === 0 ? (
              <div className="analytics-empty">
                No projects available yet.
              </div>
            ) : (
              validProjects.map((project, index) => {
                const progress = safeProgress(project.progress);

                return (
                  <div
                    className="analytics-progress-item"
                    key={project.id || `project-${index}`}
                  >
                    <div className="analytics-progress-label">
                      <span>{project.name || "Untitled Project"}</span>
                      <strong>{progress}%</strong>
                    </div>

                    <div className="analytics-progress-track">
                      <div
                        className="analytics-progress-fill project-fill"
                        style={{
                          width: `${progress}%`,
                          backgroundColor: projectColor.color,
                        }}
                      />
                    </div>

                    <small className="analytics-project-status">
                      {project.status || "Not specified"}
                    </small>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>

      {/* Goal Categories and Deadlines */}
      <div className="analytics-content-grid">
        <section className="analytics-panel">
          <div className="analytics-panel-header">
            <div>
              <h2>Goal Categories</h2>
              <p>Distribution of your goals</p>
            </div>

            <BarChart3 size={20} style={{ color: goalColor.color }} />
          </div>

          {categoryStats.length === 0 ? (
            <div className="analytics-empty">
              Create goals to see category analytics.
            </div>
          ) : (
            <div className="analytics-category-list">
              {categoryStats.map((category) => (
                <div
                  className="analytics-category-item"
                  key={category.name}
                >
                  <div className="analytics-category-label">
                    <span>{category.name}</span>
                    <strong>
                      {category.count} ({category.percentage}%)
                    </strong>
                  </div>

                  <div className="analytics-progress-track">
                    <div
                      className="analytics-progress-fill category-fill"
                      style={{
                        width: `${category.percentage}%`,
                        backgroundColor: goalColor.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="analytics-panel">
          <div className="analytics-panel-header">
            <div>
              <h2>Upcoming Goal Deadlines</h2>
              <p>Your next goal milestones</p>
            </div>

            <Clock size={20} style={{ color: goalColor.color }} />
          </div>

          {upcomingDeadlines.length === 0 ? (
            <div className="analytics-empty">
              No upcoming goal deadlines.
            </div>
          ) : (
            <div className="analytics-deadline-list">
              {upcomingDeadlines.map((goal, index) => (
                <div
                  className="analytics-deadline-item"
                  key={goal.id || `deadline-${index}`}
                >
                  <div
                    className="analytics-deadline-icon"
                    style={{
                      color: goalColor.color,
                      backgroundColor: goalColor.background,
                    }}
                  >
                    <CalendarDays size={18} />
                  </div>

                  <div>
                    <strong>{goal.title || "Untitled Goal"}</strong>
                    <span>{formatDate(goal.date)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Achievement Message */}
      <section className="analytics-achievement-panel">
        <div
          className="analytics-achievement-icon"
          style={{ color: projectColor.color }}
        >
          <Award size={27} />
        </div>

        <div>
          <h2>Keep moving forward!</h2>
          <p>
            Every completed goal, project, task and assessment is progress.
            Keep updating your records to make your analytics meaningful.
          </p>
        </div>
      </section>

      <p className="analytics-data-note">
        Analytics are calculated from saved browser records. Academic
        percentages use total marks obtained divided by total maximum
        marks. Overall productivity is an equal-weight average of goal
        and project progress, not a weighted score.
      </p>
    </div>
  );
}

export default Analytics;
