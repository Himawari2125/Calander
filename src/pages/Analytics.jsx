
import { useMemo, useState } from "react";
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

const readStorage = (key, fallback = []) => {
  try {
    const saved = localStorage.getItem(key);
    const parsed = saved ? JSON.parse(saved) : fallback;

    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
};

const safeProgress = (value) => {
  const number = Number(value) || 0;
  return Math.min(100, Math.max(0, number));
};

function Analytics() {
  const [goals] = useState(() => readStorage("calander_goals"));
  const [projects] = useState(() => readStorage("calander_projects"));
  const [tasks] = useState(() => readStorage("calander_tasks"));
  const [subjects] = useState(() => readStorage("calander_academics"));

  const goalStats = useMemo(() => {
    const total = goals.length;
    const completed = goals.filter((goal) => goal.completed).length;
    const active = total - completed;

    const progress = total
      ? Math.round(
          goals.reduce(
            (sum, goal) => sum + safeProgress(goal.progress),
            0
          ) / total
        )
      : 0;

    return { total, completed, active, progress };
  }, [goals]);

  const projectStats = useMemo(() => {
    const total = projects.length;

    const completed = projects.filter(
      (project) => project.status === "Completed"
    ).length;

    const active = projects.filter(
      (project) => project.status === "In Progress"
    ).length;

    const progress = total
      ? Math.round(
          projects.reduce(
            (sum, project) => sum + safeProgress(project.progress),
            0
          ) / total
        )
      : 0;

    return { total, completed, active, progress };
  }, [projects]);

  const taskStats = useMemo(() => {
    const total = tasks.length;

    const completed = tasks.filter(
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
  }, [tasks]);

  const academicStats = useMemo(() => {
    const totalSubjects = subjects.length;

    const assessments = subjects.flatMap((subject) =>
      Array.isArray(subject.assessments) ? subject.assessments : []
    );

    const marksObtained = assessments.reduce(
      (sum, assessment) => sum + (Number(assessment.marks) || 0),
      0
    );

    const maximumMarks = assessments.reduce(
      (sum, assessment) => sum + (Number(assessment.total) || 0),
      0
    );

    const average =
      maximumMarks > 0
        ? (marksObtained / maximumMarks) * 100
        : 0;

    return {
      totalSubjects,
      totalAssessments: assessments.length,
      marksObtained,
      maximumMarks,
      average,
    };
  }, [subjects]);

  const overallProgress = useMemo(() => {
    const records = [
      ...goals.map((goal) => safeProgress(goal.progress)),
      ...projects.map((project) => safeProgress(project.progress)),
    ];

    if (records.length === 0) return 0;

    return Math.round(
      records.reduce((sum, progress) => sum + progress, 0) /
        records.length
    );
  }, [goals, projects]);

  const categoryStats = useMemo(() => {
    const categories = {};

    goals.forEach((goal) => {
      const category = goal.category || "Other";
      categories[category] = (categories[category] || 0) + 1;
    });

    return Object.entries(categories).map(([name, count]) => ({
      name,
      count,
      percentage: goals.length
        ? Math.round((count / goals.length) * 100)
        : 0,
    }));
  }, [goals]);

  const upcomingDeadlines = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return goals
      .filter((goal) => goal.targetDate && !goal.completed)
      .map((goal) => ({
        ...goal,
        date: new Date(`${goal.targetDate}T00:00:00`),
      }))
      .filter(
        (goal) =>
          !Number.isNaN(goal.date.getTime()) && goal.date >= today
      )
      .sort((a, b) => a.date - b.date)
      .slice(0, 5);
  }, [goals]);

  const formatDate = (date) =>
    date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  const hasProductivityData =
    goals.length > 0 || projects.length > 0;

  const hasAnyData =
    hasProductivityData ||
    tasks.length > 0 ||
    subjects.length > 0;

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
              Average progress across saved goals and projects
            </span>
          </div>
        </div>

        <div className="analytics-overview-chart">
          <div
            className="analytics-circle"
            style={{ "--progress": `${overallProgress}%` }}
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
          <div className="analytics-stat-icon purple">
            <Target size={21} />
          </div>
          <div>
            <span>Total Goals</span>
            <h3>{goalStats.total}</h3>
            <small>{goalStats.completed} completed</small>
          </div>
        </div>

        <div className="analytics-stat-card">
          <div className="analytics-stat-icon blue">
            <FolderKanban size={21} />
          </div>
          <div>
            <span>Total Projects</span>
            <h3>{projectStats.total}</h3>
            <small>{projectStats.active} in progress</small>
          </div>
        </div>

        <div className="analytics-stat-card">
          <div className="analytics-stat-icon green">
            <CheckCircle2 size={21} />
          </div>
          <div>
            <span>Completed Tasks</span>
            <h3>{taskStats.completed}</h3>
            <small>{taskStats.pending} pending</small>
          </div>
        </div>

        <div className="analytics-stat-card">
          <div className="analytics-stat-icon orange">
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
          <BookOpen size={20} />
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
            <Target size={20} />
          </div>

          <div className="analytics-progress-list">
            {goals.length === 0 ? (
              <div className="analytics-empty">
                No goals available yet.
              </div>
            ) : (
              goals.map((goal) => {
                const progress = safeProgress(goal.progress);

                return (
                  <div
                    className="analytics-progress-item"
                    key={goal.id}
                  >
                    <div className="analytics-progress-label">
                      <span>{goal.title || "Untitled Goal"}</span>
                      <strong>{progress}%</strong>
                    </div>

                    <div className="analytics-progress-track">
                      <div
                        className="analytics-progress-fill goal-fill"
                        style={{ width: `${progress}%` }}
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
            <FolderKanban size={20} />
          </div>

          <div className="analytics-progress-list">
            {projects.length === 0 ? (
              <div className="analytics-empty">
                No projects available yet.
              </div>
            ) : (
              projects.map((project) => {
                const progress = safeProgress(project.progress);

                return (
                  <div
                    className="analytics-progress-item"
                    key={project.id}
                  >
                    <div className="analytics-progress-label">
                      <span>{project.name || "Untitled Project"}</span>
                      <strong>{progress}%</strong>
                    </div>

                    <div className="analytics-progress-track">
                      <div
                        className="analytics-progress-fill project-fill"
                        style={{ width: `${progress}%` }}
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
            <BarChart3 size={20} />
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
                      style={{ width: `${category.percentage}%` }}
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
            <Clock size={20} />
          </div>

          {upcomingDeadlines.length === 0 ? (
            <div className="analytics-empty">
              No upcoming goal deadlines.
            </div>
          ) : (
            <div className="analytics-deadline-list">
              {upcomingDeadlines.map((goal) => (
                <div
                  className="analytics-deadline-item"
                  key={goal.id}
                >
                  <div className="analytics-deadline-icon">
                    <CalendarDays size={18} />
                  </div>

                  <div>
                    <strong>{goal.title}</strong>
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
        <div className="analytics-achievement-icon">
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
        marks. This is not a weighted CGPA calculation.
      </p>
    </div>
  );
}

export default Analytics;
