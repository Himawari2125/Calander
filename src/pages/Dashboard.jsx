
import { useState } from "react";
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

const initialTasks = [
  {
    id: 1,
    title: "Complete Machine Learning assignment",
    description: "Finish the clustering practical and revise the results.",
    category: "Study",
    priority: "High",
    deadline: "Today",
    completed: false,
  },
  {
    id: 2,
    title: "Review project progress",
    description: "Check development tasks and update milestones.",
    category: "Project",
    priority: "Medium",
    deadline: "Today",
    completed: false,
  },
  {
    id: 3,
    title: "Organize weekly schedule",
    description: "Plan important activities for the coming week.",
    category: "Personal",
    priority: "Low",
    deadline: "Tomorrow",
    completed: false,
  },
];

const upcomingEvents = [
  {
    id: 1,
    title: "Team Meeting",
    date: "Today",
    time: "10:00 AM",
    category: "Work",
  },
  {
    id: 2,
    title: "Project Submission",
    date: "Tomorrow",
    time: "02:00 PM",
    category: "Project",
  },
  {
    id: 3,
    title: "Weekly Review",
    date: "Friday",
    time: "05:00 PM",
    category: "Personal",
  },
];

function Dashboard({ setActivePage }) {
  const [tasks, setTasks] = useState(initialTasks);

  const completedTasks = tasks.filter((task) => task.completed).length;
  const totalTasks = tasks.length;

  const completionPercentage =
    totalTasks > 0
      ? Math.round((completedTasks / totalTasks) * 100)
      : 0;

  const activeGoals = 4;

  const handleTaskComplete = (taskId, completed) => {
    setTasks((previousTasks) =>
      previousTasks.map((task) =>
        task.id === taskId ? { ...task, completed } : task
      )
    );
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
              Dashboard task progress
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
            {tasks.map((task) => (
              <TaskCard
                key={task.id}
                title={task.title}
                description={task.description}
                category={task.category}
                priority={task.priority}
                deadline={task.deadline}
                completed={task.completed}
                onComplete={(completed) =>
                  handleTaskComplete(task.id, completed)
                }
              />
            ))}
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
          {upcomingEvents.map((event) => (
            <div className="upcoming-event" key={event.id}>
              <div className="event-indicator"></div>

              <div className="event-information">
                <h3>{event.title}</h3>
                <p>{event.category}</p>
              </div>

              <div className="event-date">
                <CalendarDays size={15} />
                {event.date}
              </div>

              <div className="event-time">
                <Clock size={15} />
                {event.time}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default Dashboard;
