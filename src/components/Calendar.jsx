
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

function Calendar() {
  const today = new Date();

  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(today);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // First day of the month
  const firstDay = new Date(year, month, 1).getDay();

  // Total days in the month
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Convert Sunday-first to Monday-first
  const startingDay = (firstDay + 6) % 7;

  // Month names
  const monthName = currentDate.toLocaleString("default", {
    month: "long",
  });

  const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  // Generate calendar days
  const calendarDays = [];

  for (let i = 0; i < startingDay; i++) {
    calendarDays.push(null);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    calendarDays.push(day);
  }

  // Previous month
  const previousMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  // Next month
  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  // Check today's date
  const isToday = (day) => {
    return (
      day === today.getDate() &&
      month === today.getMonth() &&
      year === today.getFullYear()
    );
  };

  // Check selected date
  const isSelected = (day) => {
    return (
      day === selectedDate.getDate() &&
      month === selectedDate.getMonth() &&
      year === selectedDate.getFullYear()
    );
  };

  return (
    <div className="calendar">

      {/* Calendar Header */}
      <div className="calendar-header">

        <h2>{monthName} {year}</h2>

        <div className="calendar-navigation">
          <button onClick={previousMonth} aria-label="Previous month">
            <ChevronLeft size={20} />
          </button>

          <button onClick={nextMonth} aria-label="Next month">
            <ChevronRight size={20} />
          </button>
        </div>

      </div>

      {/* Weekday Names */}
      <div className="calendar-grid">

        {weekdays.map((day) => (
          <div key={day} className="calendar-weekday">
            {day}
          </div>
        ))}

        {/* Calendar Dates */}
        {calendarDays.map((day, index) => (

          <button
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

      {/* Selected Date */}
      <div className="selected-date">
        Selected: {selectedDate.toLocaleDateString("en-IN", {
          day: "numeric",
          month: "long",
          year: "numeric",
        })}
      </div>

    </div>
  );
}

export default Calendar;
