
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

function Calendar() {
  const today = new Date();

  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Convert Sunday-first to Monday-first
  const startingDay = (firstDay + 6) % 7;

  const monthName = currentDate.toLocaleString("en-IN", {
    month: "long",
  });

  const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  const calendarDays = [];

  for (let i = 0; i < startingDay; i++) {
    calendarDays.push(null);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    calendarDays.push(day);
  }

  const previousMonth = () => {
    const newDate = new Date(year, month - 1, 1);
    setCurrentDate(newDate);
    setSelectedDate(newDate);
  };

  const nextMonth = () => {
    const newDate = new Date(year, month + 1, 1);
    setCurrentDate(newDate);
    setSelectedDate(newDate);
  };

  const goToToday = () => {
    const now = new Date();
    setCurrentDate(now);
    setSelectedDate(now);
  };

  const isToday = (day) => {
    return (
      day !== null &&
      day === today.getDate() &&
      month === today.getMonth() &&
      year === today.getFullYear()
    );
  };

  const isSelected = (day) => {
    return (
      day !== null &&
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
          >
            <ChevronLeft size={20} />
          </button>

          <button
            type="button"
            onClick={nextMonth}
            aria-label="Next month"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      <div className="calendar-grid">
        {weekdays.map((day) => (
          <div key={day} className="calendar-weekday">
            {day}
          </div>
        ))}

        {calendarDays.map((day, index) => (
          <button
            type="button"
            key={index}
            disabled={day === null}
            className={`calendar-day
              ${isToday(day) ? "today" : ""}
              ${isSelected(day) ? "selected" : ""}
            `}
            onClick={() => {
              if (day !== null) {
                setSelectedDate(new Date(year, month, day));
              }
            }}
          >
            {day}
          </button>
        ))}
      </div>

      <div className="selected-date">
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
