
import { useEffect, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  TrendingUp,
  Target,
  ListTodo,
} from "lucide-react";

import TaskCard from "../components/TaskCard";
import MiniCalendar from "../components/MiniCalendar";
import { ITEM_COLORS } from "../utils/itemColors";

const TASKS_KEY = "calander_tasks";
const EVENTS_KEY = "calander_events";
const GOALS_KEY = "calander_goals";

function readStorage(key) {
  try {
    const saved = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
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

function getTodayString() {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatEventDate(dateString) {
  if (!isValidDate(dateString)) return "";

  const [year, month, day] = dateString.split("-").map(Number);

  return new Date(year, month - 1, day).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function Dashboard({ setActivePage }) {
  const [tasks, setTasks] = useState(() => readStorage(TASKS_KEY));
  const [events, setEvents] = useState(() => readStorage(EVENTS_KEY));
  const [goals, setGoals] = useState(() => readStorage(GOALS_KEY));

  useEffect(() => {
    const refreshDashboard = () => {
      setTasks(readStorage(TASKS_KEY));
      setEvents(readStorage(EVENTS_KEY));
      setGoals(readStorage(GOALS_KEY));
    };

    window.addEventListener("focus", refreshDashboard);
    window.addEventListener("storage", refreshDashboard);

    return () => {
      window.removeEventListener("focus", refreshDashboard);
      window.removeEventListener("storage", refreshDashboard);
    };
  }, []);

  const today = getTodayString();

  // Task statistics
  const completedTasks = tasks.filter(
    (task) => task && Boolean(task.completed)
  );

  const totalTasks = tasks.length;

  const completionPercentage =
    totalTasks > 0
      ? Math.round((completedTasks.length / totalTasks) * 100)
      : 0;

  // Active goals
  const activeGoals = goals.filter(
    (goal) =>
      goal &&
      !goal.completed &&
      Number(goal.progress) < 100
  ).length;

  // Today's tasks and unfinished overdue tasks
  const todaysAndOverdueTasks = tasks
    .filter((task) => {
      if (!task || typeof task !== "object") return false;

      const deadline = task.deadline || task.dueDate;

      if (!isValidDate(deadline)) return false;

      return deadline <= today && (!task.completed || deadline === today);
    })
    .sort((a, b) => {
      const dateA = a.deadline || a.dueDate;
      const dateB = b.deadline || b.dueDate;

      if (dateA !== dateB) {
        return dateA.localeCompare(dateB);
      }

      if (Boolean(a.completed) !== Boolean(b.completed)) {
        return a.completed ? 1 : -1;
      }

      const priorityOrder = {
        High: 0,
        Medium: 1,
        Low: 2,
      };

      return (
        (priorityOrder[a.priority] ?? 3) -
        (priorityOrder[b.priority] ?? 3)
      );
    });

  // All upcoming events
  const allUpcomingEvents = events
    .filter(
      (event) =>
        event &&
        typeof event === "object" &&
        isValidDate(event.date) &&
        event.date >= today
    )
    .sort((a, b) => {
      const dateComparison = a.date.localeCompare(b.date);

      if (dateComparison !== 0) return dateComparison;

      return String(a.time || "").localeCompare(String(b.time || ""));
    });

  // Display only the next five events
  const upcomingEvents = allUpcomingEvents.slice(0, 5);

  // Update task completion
  const handleTaskComplete = (taskId, completed) => {
    const updatedTasks = tasks.map((task) =>
      task.id === taskId ? { ...task, completed } : task
    );

    setTasks(updatedTasks);

    try {
      localStorage.setItem(TASKS_KEY, JSON.stringify(updatedTasks));
    } catch (error) {
      console.error("Unable to save task updates:", error);
    }
  };

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <div>
          <h1>Dashboard</h1>
          <p>Here's an overview of your productivity.</p>
        </div>
      </div>

      {/* Statistics */}
      <div className="dashboard-stats">
        <div className="stat-card">
          <div
            className="stat-icon"
            style={{
              color: ITEM_COLORS.task.color,
              backgroundColor: ITEM_COLORS.task.background,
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
              color: ITEM_COLORS.task.color,
              backgroundColor: ITEM_COLORS.task.background,
            }}
          >
            <CheckCircle2 size={22} />
          </div>
          <div>
            <p>Completed Tasks</p>
            <h2>{completedTasks.length}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div
            className="stat-icon"
            style={{
              color: ITEM_COLORS.project.color,
              backgroundColor: ITEM_COLORS.project.background,
            }}
          >
            <TrendingUp size={22} />
          </div>
          <div>
            <p>Completion Rate</p>
            <h2>{completionPercentage}%</h2>
          </div>
        </div>

        <div className="stat-card">
          <div
            className="stat-icon"
            style={{
              color: ITEM_COLORS.goal.color,
              backgroundColor: ITEM_COLORS.goal.background,
            }}
          >
            <Target size={22} />
          </div>
          <div>
            <p>Active Goals</p>
            <h2>{activeGoals}</h2>
          </div>
        </div>
      </div>

      <div className="dashboard-content">
        <div className="dashboard-main-column">
          {/* Today's Tasks */}
          <section className="dashboard-section">
            <div className="section-header">
              <div>
                <h2>Today's Tasks & Overdue</h2>
                <p>Tasks due today and unfinished past tasks</p>
              </div>

              <button
                className="view-all-btn"
                onClick={() => setActivePage?.("tasks")}
              >
                View All
              </button>
            </div>

            <div className="dashboard-task-list">
              {todaysAndOverdueTasks.length > 0 ? (
                todaysAndOverdueTasks.slice(0, 5).map((task) => (
                  <div
                    key={task.id}
                    style={{
                      borderLeft: `4px solid ${ITEM_COLORS.task.color}`,
                      borderRadius: "10px",
                      backgroundColor: ITEM_COLORS.task.background,
                      padding: "4px 0 4px 8px",
                      marginBottom: "10px",
                    }}
                  >
                    <TaskCard
                      title={task.title}
                      description={task.description}
                      category={task.category}
                      priority={task.priority}
                      deadline={task.deadline || task.dueDate}
                      completed={Boolean(task.completed)}
                      onComplete={(completed) =>
                        handleTaskComplete(task.id, completed)
                      }
                    />
                  </div>
                ))
              ) : (
                <div className="dashboard-empty-state">
                  <CheckCircle2 size={28} />
                  <p>No tasks due today. You're all caught up!</p>
                </div>
              )}
            </div>
          </section>

          {/* Upcoming Events */}
          <section className="dashboard-section">
            <div className="section-header">
              <div>
                <h2>Upcoming Events</h2>
                <p>Your next scheduled events</p>
              </div>

              <button
                className="view-all-btn"
                onClick={() => setActivePage?.("calendar")}
              >
                View All
              </button>
            </div>

            <div className="dashboard-event-list">
              {upcomingEvents.length > 0 ? (
                upcomingEvents.map((event) => (
                  <div
                    className="dashboard-event-item"
                    key={event.id}
                    style={{
                      borderLeft: `4px solid ${ITEM_COLORS.event.color}`,
                      backgroundColor: ITEM_COLORS.event.background,
                      borderRadius: "10px",
                      padding: "12px",
                      marginBottom: "10px",
                    }}
                  >
                    <div
                      className="dashboard-event-icon"
                      style={{ color: ITEM_COLORS.event.color }}
                    >
                      <CalendarDays size={20} />
                    </div>

                    <div className="dashboard-event-details">
                      <h3>{event.title}</h3>
                      <p>
                        {formatEventDate(event.date)}
                        {event.time ? ` • ${event.time}` : ""}
                      </p>
                      {event.location && <span>{event.location}</span>}
                    </div>
                  </div>
                ))
              ) : (
                <div className="dashboard-empty-state">
                  <CalendarDays size={28} />
                  <p>No upcoming events scheduled.</p>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Sidebar */}
        <div className="dashboard-side-column">
          {/* Mini Calendar */}
          <section className="dashboard-section">
            <div className="section-header">
              <div>
                <h2>Calendar</h2>
                <p>Your monthly overview</p>
              </div>
            </div>

            <MiniCalendar
              onViewCalendar={() => setActivePage?.("calendar")}
            />
          </section>

          {/* Quick Overview */}
          <section className="dashboard-section">
            <div className="section-header">
              <div>
                <h2>Quick Overview</h2>
                <p>Your productivity summary</p>
              </div>
            </div>

            <div className="dashboard-overview-item">
              <span>Pending Tasks</span>
              <strong style={{ color: ITEM_COLORS.task.color }}>
                {totalTasks - completedTasks.length}
              </strong>
            </div>

            <div className="dashboard-overview-item">
              <span>Upcoming Events</span>
              <strong style={{ color: ITEM_COLORS.event.color }}>
                {allUpcomingEvents.length}
              </strong>
            </div>

            <div className="dashboard-overview-item">
              <span>Active Goals</span>
              <strong style={{ color: ITEM_COLORS.goal.color }}>
                {activeGoals}
              </strong>
            </div>

            <div className="dashboard-overview-item">
              <span>Completion Rate</span>
              <strong style={{ color: ITEM_COLORS.project.color }}>
                {completionPercentage}%
              </strong>
            </div>
          </section>

          {/* Color Guide */}
          <section className="dashboard-section">
            <div className="section-header">
              <div>
                <h2>Color Guide</h2>
                <p>CALANDER item colors</p>
              </div>
            </div>

            {Object.entries(ITEM_COLORS).map(([type, item]) => (
              <div
                key={type}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  padding: "7px 0",
                }}
              >
                <span
                  style={{
                    width: "10px",
                    height: "10px",
                    borderRadius: "50%",
                    backgroundColor: item.color,
                    flexShrink: 0,
                  }}
                />
                <span style={{ fontSize: "0.9rem" }}>{item.name}</span>
              </div>
            ))}
          </section>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
