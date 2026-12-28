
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

// Validates dates using local date components.
// Avoids UTC date shifts.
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
    setCurrentMonth((previous) =>
      new Date(
        previous.getFullYear(),
        previous.getMonth() - 1,
        1
      )
    );
  };

  const goToNextMonth = () => {
    setCurrentMonth((previous) =>
      new Date(
        previous.getFullYear(),
        previous.getMonth() + 1,
        1
      )
    );
  };

  const goToCurrentMonth = () => {
    const today = new Date();

    setCurrentMonth(
      new Date(today.getFullYear(), today.getMonth(), 1)
    );
  };

  const handleDateClick = (dateString) => {
    if (typeof onViewCalendar === "function") {
      onViewCalendar(dateString);
    }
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
            aria-label="Go to previous month"
            title="Previous month"
          >
            <ChevronLeft size={17} />
          </button>

          <button
            type="button"
            onClick={goToNextMonth}
            aria-label="Go to next month"
            title="Next month"
          >
            <ChevronRight size={17} />
          </button>
        </div>
      </div>

      <div className="mini-calendar-weekdays">
        {WEEKDAYS.map((day) => (
          <span key={day} aria-label={day}>
            {day}
          </span>
        ))}
      </div>

      <div
        className="mini-calendar-grid"
        role="group"
        aria-label={`Calendar for ${monthName}`}
      >
        {calendarDays.map((day, index) => {
          if (!day) {
            return (
              <span
                key={`empty-${index}`}
                className="mini-calendar-empty"
                aria-hidden="true"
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

          const itemTypes = Array.from(
            itemTypesByDate[dateString] || []
          );

          const itemNames = itemTypes.map(
            (type) => ITEM_COLORS[type].name
          );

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
              onClick={() => handleDateClick(dateString)}
              title={
                itemTypes.length
                  ? `${dateString} — ${itemNames.join(", ")}`
                  : dateString
              }
              aria-label={`${dateString}${isToday ? ", Today" : ""}${
                itemNames.length ? `, ${itemNames.join(", ")}` : ""
              }`}
              aria-current={isToday ? "date" : undefined}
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
        onClick={() => handleDateClick(todayString)}
      >
        <CalendarDays size={15} />
        View full calendar
      </button>
    </div>
  );
}
