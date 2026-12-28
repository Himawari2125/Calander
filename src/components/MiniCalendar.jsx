
import { useEffect, useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
} from "lucide-react";

import { ITEM_COLORS } from "../utils/itemColors";

const TASKS_KEY = "calander_tasks";
const EVENTS_KEY = "calander_events";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function getLocalDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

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

  const date = new Date(`${value}T00:00:00`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}

export default function MiniCalendar({ onViewCalendar }) {
  const [currentMonth, setCurrentMonth] = useState(() => {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });

  const [tasks, setTasks] = useState(() => readStorage(TASKS_KEY));
  const [events, setEvents] = useState(() => readStorage(EVENTS_KEY));

  useEffect(() => {
    const refreshData = () => {
      setTasks(readStorage(TASKS_KEY));
      setEvents(readStorage(EVENTS_KEY));
    };

    window.addEventListener("focus", refreshData);
    window.addEventListener("storage", refreshData);

    return () => {
      window.removeEventListener("focus", refreshData);
      window.removeEventListener("storage", refreshData);
    };
  }, []);

  const todayString = getLocalDateString(new Date());

  const monthName = currentMonth.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells = [];

    for (let i = 0; i < firstDay; i++) {
      cells.push(null);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      cells.push(day);
    }

    while (cells.length % 7 !== 0) {
      cells.push(null);
    }

    return cells;
  }, [currentMonth]);

  const itemTypesByDate = useMemo(() => {
    const dateMap = {};

    const addItem = (date, type) => {
      if (!isValidDate(date)) return;

      if (!dateMap[date]) {
        dateMap[date] = new Set();
      }

      dateMap[date].add(type);
    };

    tasks.forEach((task) => {
      addItem(task.deadline || task.dueDate, "task");
    });

    events.forEach((event) => {
      addItem(event.date, "event");
    });

    return dateMap;
  }, [tasks, events]);

  const goToPreviousMonth = () => {
    setCurrentMonth(
      (previous) =>
        new Date(
          previous.getFullYear(),
          previous.getMonth() - 1,
          1
        )
    );
  };

  const goToNextMonth = () => {
    setCurrentMonth(
      (previous) =>
        new Date(
          previous.getFullYear(),
          previous.getMonth() + 1,
          1
        )
    );
  };

  const goToCurrentMonth = () => {
    const today = new Date();
    setCurrentMonth(new Date(today.getFullYear(), today.getMonth(), 1));
  };

  return (
    <div className="mini-calendar">
      <div className="mini-calendar-header">
        <div>
          <h3>{monthName}</h3>
          <p>Personal calendar</p>
        </div>

        <div className="mini-calendar-navigation">
          <button
            type="button"
            onClick={goToPreviousMonth}
            aria-label="Previous month"
          >
            <ChevronLeft size={17} />
          </button>

          <button
            type="button"
            onClick={goToNextMonth}
            aria-label="Next month"
          >
            <ChevronRight size={17} />
          </button>
        </div>
      </div>

      <div className="mini-calendar-weekdays">
        {WEEKDAYS.map((day) => (
          <span key={day}>{day}</span>
        ))}
      </div>

      <div className="mini-calendar-grid">
        {calendarDays.map((day, index) => {
          if (!day) {
            return (
              <span
                key={`empty-${index}`}
                className="mini-calendar-empty"
              />
            );
          }

          const date = new Date(
            currentMonth.getFullYear(),
            currentMonth.getMonth(),
            day
          );

          const dateString = getLocalDateString(date);
          const isToday = dateString === todayString;
          const itemTypes = Array.from(itemTypesByDate[dateString] || []);

          return (
            <button
              key={dateString}
              type="button"
              className={[
                "mini-calendar-day",
                isToday ? "today" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              onClick={onViewCalendar}
              title={
                itemTypes.length
                  ? `${dateString} — ${itemTypes
                      .map((type) => ITEM_COLORS[type].name)
                      .join(", ")}`
                  : dateString
              }
              aria-label={`${dateString}${
                itemTypes.length
                  ? `, ${itemTypes.map((type) => ITEM_COLORS[type].name).join(", ")}`
                  : ""
              }`}
            >
              <span>{day}</span>

              {itemTypes.length > 0 && (
                <span className="mini-calendar-dots">
                  {itemTypes.map((type) => (
                    <span
                      key={type}
                      className="mini-calendar-event-dot"
                      style={{
                        backgroundColor: ITEM_COLORS[type].color,
                      }}
                    />
                  ))}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="mini-calendar-legend">
        <span>
          <span
            className="mini-calendar-legend-dot"
            style={{ backgroundColor: ITEM_COLORS.task.color }}
          />
          Tasks
        </span>

        <span>
          <span
            className="mini-calendar-legend-dot"
            style={{ backgroundColor: ITEM_COLORS.event.color }}
          />
          Events
        </span>
      </div>

      <div className="mini-calendar-footer">
        <button type="button" onClick={goToCurrentMonth}>
          Today
        </button>
      </div>

      <button
        type="button"
        className="mini-calendar-view-all"
        onClick={onViewCalendar}
      >
        <CalendarDays size={15} />
        View full calendar
      </button>
    </div>
  );
}
