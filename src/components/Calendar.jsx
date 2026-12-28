
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function getLocalDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function Calendar() {
  const [currentDate, setCurrentDate] = useState(() => new Date());
  const [selectedDate, setSelectedDate] = useState(() => new Date());

  const today = new Date();

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Convert Sunday-first to Monday-first.
  const startingDay = (firstDay + 6) % 7;

  const monthName = currentDate.toLocaleString("en-IN", {
    month: "long",
  });

  const calendarDays = [];

  for (let i = 0; i < startingDay; i++) {
    calendarDays.push(null);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    calendarDays.push(day);
  }

  // Complete the final week.
  while (calendarDays.length % 7 !== 0) {
    calendarDays.push(null);
  }

  const previousMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const goToToday = () => {
    const now = new Date();
    setCurrentDate(now);
    setSelectedDate(now);
  };

  const selectDate = (day) => {
    if (day === null) return;

    setSelectedDate(new Date(year, month, day));
  };

  const isToday = (day) => {
    if (day === null) return false;

    return (
      day === today.getDate() &&
      month === today.getMonth() &&
      year === today.getFullYear()
    );
  };

  const isSelected = (day) => {
    if (day === null) return false;

    return (
      day === selectedDate.getDate() &&
      month === selectedDate.getMonth() &&
      year === selectedDate.getFullYear()
    );
  };

  return (
    <div className="calendar">
      <div className="calendar-header">
        <h2>{monthName} {year}</h2>

        <div className="calendar-navigation">
          <button
            type="button"
            onClick={goToToday}
            aria-label="Go to today"
          >
            Today
          </button>

          <button
            type="button"
            onClick={previousMonth}
            aria-label="Previous month"
            title="Previous month"
          >
            <ChevronLeft size={20} />
          </button>

          <button
            type="button"
            onClick={nextMonth}
            aria-label="Next month"
            title="Next month"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      <div
        className="calendar-grid"
        role="group"
        aria-label={`${monthName} ${year} calendar`}
      >
        {WEEKDAYS.map((day) => (
          <div key={day} className="calendar-weekday">
            {day}
          </div>
        ))}

        {calendarDays.map((day, index) => {
          if (day === null) {
            return (
              <span
                key={`empty-${index}`}
                className="calendar-day"
                aria-hidden="true"
              />
            );
          }

          const date = new Date(year, month, day);
          const dateLabel = date.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric",
          });

          return (
            <button
              type="button"
              key={getLocalDateKey(date)}
              className={[
                "calendar-day",
                isToday(day) ? "today" : "",
                isSelected(day) ? "selected" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              onClick={() => selectDate(day)}
              aria-label={dateLabel}
              aria-pressed={isSelected(day)}
              aria-current={isToday(day) ? "date" : undefined}
            >
              {day}
            </button>
          );
        })}
      </div>

      <div className="selected-date" aria-live="polite">
        Selected:{" "}
        {selectedDate.toLocaleDateString("en-IN", {
          day: "numeric",
          month: "long",
          year: "numeric",
        })}
      </div>
    </div>
  );
}

export default Calendar;
