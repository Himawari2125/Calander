
import { useEffect, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  Clock,
  TrendingUp,
  Plus,
  ArrowRight,
  Target,
} from "lucide-react";

import TaskCard from "../components/TaskCard";
import Calendar from "../components/Calendar";

const TASKS_KEY = "calander_tasks";
const EVENTS_KEY = "calander_events";
const GOALS_KEY = "calander_goals";

function readStorage(key) {
  try {
    const saved = localStorage.getItem(key);

    if (!saved) return [];

    const parsed = JSON.parse(saved);

    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function formatEventDate(date) {
  if (!date) return "Date not set";

  const parsed = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsed.getTime())) {
    return date;
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  if (parsed.getTime() === today.getTime()) return "Today";
  if (parsed.getTime() === tomorrow.getTime()) return "Tomorrow";

  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function Dashboard({ setActivePage }) {
  const [tasks, setTasks] = useState(() => readStorage(TASKS_KEY));
  const [events, setEvents] = useState(() => readStorage(EVENTS_KEY));
  const [goals, setGoals] = useState(() => readStorage(GOALS_KEY));

  // Refresh dashboard data when the page becomes visible.
  useEffect(() => {
    const refreshData = () => {
      setTasks(readStorage(TASKS_KEY));
      setEvents(readStorage(EVENTS_KEY));
      setGoals(readStorage(GOALS_KEY));
    };

    window.addEventListener("focus", refreshData);

    return () => {
      window.removeEventListener("focus", refreshData);
    };
  }, []);

  const completedTasks = tasks.filter(
    (task) => Boolean(task.completed)
  ).length;

  const totalTasks = tasks.length;

  const completionPercentage =
    totalTasks > 0
      ? Math.round((completedTasks / totalTasks) * 100)
      : 0;

  const activeGoals = goals.filter(
    (goal) => !goal.completed && Number(goal.progress) < 100
  ).length;

  const upcomingEvents = [...events]
    .filter((event) => {
      if (!event.date) return true;

      const eventDate = new Date(`${event.date}T00:00:00`);
      const today = new Date();

      today.setHours(0, 0, 0, 0);

      return (
        !Number.isNaN(eventDate.getTime()) &&
        eventDate >= today
      );
    })
    .sort((a, b) => {
      if (!a.date) return 1;
      if (!b.date) return -1;

      return a.date.localeCompare(b.date);
    });

  const handleTaskComplete = (taskId, completed) => {
    const updatedTasks = tasks.map((task) =>
      task.id === taskId
        ? { ...task, completed }
        : task
    );

    setTasks(updatedTasks);

    try {
      localStorage.setItem(
        TASKS_KEY,
        JSON.stringify(updatedTasks)
      );
    } catch (error) {
      console.error("Unable to update task:", error);
    }
  };

  const navigateTo = (page) => {
    if (setActivePage) {
      setActivePage(page);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <div className="dashboard-page">

      {/* Welcome Header */}
      <div className="dashboard-header">
        <div>
          <p className="dashboard-greeting">
            YOUR PRODUCTIVITY SPACE
          </p>

          <h1>Welcome back!</h1>

          <p className="dashboard-subtitle">
            Organize your day, focus on your goals and make progress.
          </p>
        </div>

        <button
          type="button"
          className="primary-button"
          onClick={() => navigateTo("tasks")}
        >
          <Plus size={18} />
          Create New
        </button>
      </div>

      {/* Statistics */}
      <div className="dashboard-stats">

        <div className="stat-card">
          <div className="stat-icon blue">
            <CheckCircle2 size={22} />
          </div>

          <div>
            <p>Completed Tasks</p>
            <h2>{completedTasks}</h2>
            <span className="stat-description">
              Out of {totalTasks} tasks
            </span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon purple">
            <CalendarDays size={22} />
          </div>

          <div>
            <p>Upcoming Events</p>
            <h2>{upcomingEvents.length}</h2>
            <span className="stat-description">
              Scheduled events
            </span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon green">
            <TrendingUp size={22} />
          </div>

          <div>
            <p>Task Completion</p>
            <h2>{completionPercentage}%</h2>
            <span className="stat-description">
              Based on your saved tasks
            </span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon orange">
            <Target size={22} />
          </div>

          <div>
            <p>Active Goals</p>
            <h2>{activeGoals}</h2>
            <span className="stat-description">
              Goals in progress
            </span>
          </div>
        </div>

      </div>

      {/* Main Dashboard Content */}
      <div className="dashboard-content">

        {/* Tasks */}
        <section className="dashboard-section tasks-section">

          <div className="section-header">
            <div>
              <h2>Today's Tasks</h2>
              <p>Keep moving forward with your priorities.</p>
            </div>

            <button
              type="button"
              className="view-all-link"
              onClick={() => navigateTo("tasks")}
            >
              View all
              <ArrowRight size={16} />
            </button>
          </div>

          <div className="dashboard-task-list">
            {tasks.length === 0 ? (
              <div className="empty-state">
                <CheckCircle2 size={36} />
                <h3>No tasks yet</h3>
                <p>Add your first task to get started.</p>

                <button
                  type="button"
                  className="primary-button"
                  onClick={() => navigateTo("tasks")}
                >
                  <Plus size={16} />
                  Add Task
                </button>
              </div>
            ) : (
              tasks.slice(0, 5).map((task) => (
                <TaskCard
                  key={task.id}
                  title={task.title}
                  description={task.description}
                  category={task.category}
                  priority={task.priority}
                  deadline={task.deadline || task.dueDate || "Not set"}
                  completed={Boolean(task.completed)}
                  onComplete={(completed) =>
                    handleTaskComplete(task.id, completed)
                  }
                />
              ))
            )}
          </div>

        </section>

        {/* Calendar */}
        <section className="dashboard-section calendar-section">

          <div className="section-header">
            <div>
              <h2>Calendar</h2>
              <p>Keep track of your schedule.</p>
            </div>
          </div>

          <Calendar />

        </section>

      </div>

      {/* Upcoming Events */}
      <section className="dashboard-section upcoming-section">

        <div className="section-header">
          <div>
            <h2>Upcoming Events</h2>
            <p>Here is what is coming up next.</p>
          </div>

          <button
            type="button"
            className="view-all-link"
            onClick={() => navigateTo("calendar")}
          >
            View calendar
            <ArrowRight size={16} />
          </button>
        </div>

        <div className="upcoming-events-list">

          {upcomingEvents.length === 0 ? (
            <div className="empty-state">
              <CalendarDays size={36} />
              <h3>No upcoming events</h3>
              <p>Your scheduled events will appear here.</p>

              <button
                type="button"
                className="primary-button"
                onClick={() => navigateTo("calendar")}
              >
                <Plus size={16} />
                Add Event
              </button>
            </div>
          ) : (
            upcomingEvents.slice(0, 5).map((event) => (
              <div className="upcoming-event" key={event.id}>

                <div className="event-indicator"></div>

                <div className="event-information">
                  <h3>{event.title}</h3>
                  <p>{event.category || "General"}</p>
                </div>

                <div className="event-date">
                  <CalendarDays size={15} />
                  {formatEventDate(event.date)}
                </div>

                <div className="event-time">
                  <Clock size={15} />
                  {event.time || "Time not set"}
                </div>

              </div>
            ))
          )}

        </div>

      </section>

    </div>
  );
}

export default Dashboard;
