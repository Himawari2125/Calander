
import { useEffect, useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  CalendarDays,
  Clock,
  MapPin,
  Trash2,
  X,
  CalendarCheck,
} from "lucide-react";

const STORAGE_KEY = "calander_events";

const formatDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const readEvents = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : [];

    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const createEmptyForm = (date) => ({
  title: "",
  date,
  time: "09:00",
  category: "Personal",
  description: "",
  location: "",
});

function CalendarPage() {
  const today = new Date();
  const todayKey = formatDate(today);

  const [currentDate, setCurrentDate] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1)
  );

  const [selectedDate, setSelectedDate] = useState(todayKey);
  const [events, setEvents] = useState(readEvents);
  const [showForm, setShowForm] = useState(false);

  const [formData, setFormData] = useState(() =>
    createEmptyForm(todayKey)
  );

  // Save events whenever they change.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
    } catch (error) {
      console.error("Unable to save calendar events:", error);
    }
  }, [events]);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthName = currentDate.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  const calendarDays = useMemo(() => {
    const firstDay = new Date(year, month, 1);
    const startingDay = (firstDay.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const totalCells = Math.ceil((startingDay + daysInMonth) / 7) * 7;

    return Array.from({ length: totalCells }, (_, index) => {
      const day = index - startingDay + 1;

      if (day < 1 || day > daysInMonth) {
        return null;
      }

      return new Date(year, month, day);
    });
  }, [year, month]);

  const selectedEvents = events
    .filter((event) => event.date === selectedDate)
    .sort((a, b) => (a.time || "").localeCompare(b.time || ""));

  const previousMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const goToToday = () => {
    const now = new Date();

    setCurrentDate(new Date(now.getFullYear(), now.getMonth(), 1));
    setSelectedDate(formatDate(now));
  };

  const openNewEventForm = () => {
    setFormData(createEmptyForm(selectedDate));
    setShowForm(true);
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const title = formData.title.trim();

    if (!title || !formData.date || !formData.time) {
      alert("Please complete all required fields.");
      return;
    }

    const parsedDate = new Date(`${formData.date}T00:00:00`);

    if (Number.isNaN(parsedDate.getTime())) {
      alert("Please enter a valid event date.");
      return;
    }

    const newEvent = {
      id: crypto.randomUUID(),
      ...formData,
      title,
      description: formData.description.trim(),
      location: formData.location.trim(),
    };

    setEvents((previousEvents) => [...previousEvents, newEvent]);

    setSelectedDate(formData.date);

    setCurrentDate(
      new Date(parsedDate.getFullYear(), parsedDate.getMonth(), 1)
    );

    setShowForm(false);
    setFormData(createEmptyForm(formData.date));
  };

  const deleteEvent = (eventId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this event?"
    );

    if (!confirmed) return;

    setEvents((previousEvents) =>
      previousEvents.filter((event) => event.id !== eventId)
    );
  };

  const categoryClass = (category = "Other") =>
    category.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="calendar-page">
      {/* Page Header */}
      <div className="calendar-page-header">
        <div>
          <span className="calendar-eyebrow">PLAN YOUR TIME</span>
          <h1>Calendar</h1>
          <p>Manage your events, appointments and important dates.</p>
        </div>

        <button
          type="button"
          className="calendar-add-button"
          onClick={openNewEventForm}
        >
          <Plus size={18} />
          Add Event
        </button>
      </div>

      <div className="calendar-workspace">
        {/* Main Calendar */}
        <section className="calendar-main-card">
          <div className="calendar-toolbar">
            <div className="calendar-month-title">
              <h2>{monthName}</h2>
              <span>{events.length} total events</span>
            </div>

            <div className="calendar-toolbar-actions">
              <button
                type="button"
                className="calendar-today-button"
                onClick={goToToday}
              >
                Today
              </button>

              <button
                type="button"
                className="calendar-nav-button"
                onClick={previousMonth}
                aria-label="Previous month"
              >
                <ChevronLeft size={20} />
              </button>

              <button
                type="button"
                className="calendar-nav-button"
                onClick={nextMonth}
                aria-label="Next month"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </div>

          <div className="calendar-full-grid">
            {weekdays.map((weekday) => (
              <div className="calendar-full-weekday" key={weekday}>
                {weekday}
              </div>
            ))}

            {calendarDays.map((date, index) => {
              if (!date) {
                return (
                  <div
                    className="calendar-full-empty"
                    key={`empty-${index}`}
                  />
                );
              }

              const dateKey = formatDate(date);

              const dayEvents = events.filter(
                (event) => event.date === dateKey
              );

              const isToday = dateKey === todayKey;
              const isSelected = dateKey === selectedDate;

              return (
                <button
                  type="button"
                  key={dateKey}
                  className={`calendar-full-day
                    ${isToday ? "is-today" : ""}
                    ${isSelected ? "is-selected" : ""}
                  `}
                  onClick={() => setSelectedDate(dateKey)}
                  aria-label={`${date.getDate()} ${monthName}, ${dayEvents.length} events`}
                  aria-pressed={isSelected}
                >
                  <span className="calendar-day-number">
                    {date.getDate()}
                  </span>

                  <span className="calendar-day-events">
                    {dayEvents.slice(0, 2).map((item) => (
                      <span
                        key={item.id}
                        className={`calendar-event-dot ${categoryClass(item.category)}`}
                      >
                        {item.title}
                      </span>
                    ))}

                    {dayEvents.length > 2 && (
                      <span className="calendar-more-events">
                        +{dayEvents.length - 2} more
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="calendar-legend">
            <span><i className="legend-personal" /> Personal</span>
            <span><i className="legend-study" /> Study</span>
            <span><i className="legend-work" /> Work</span>
            <span><i className="legend-other" /> Other</span>
          </div>
        </section>

        {/* Selected Date Agenda */}
        <aside className="calendar-agenda-card">
          <div className="calendar-agenda-header">
            <div>
              <span className="calendar-eyebrow">YOUR SCHEDULE</span>

              <h2>
                {new Date(`${selectedDate}T00:00:00`).toLocaleDateString(
                  "en-IN",
                  { day: "numeric", month: "long" }
                )}
              </h2>
            </div>

            <CalendarCheck size={23} />
          </div>

          <p className="calendar-agenda-count">
            {selectedEvents.length} event
            {selectedEvents.length === 1 ? "" : "s"} scheduled
          </p>

          {selectedEvents.length === 0 ? (
            <div className="calendar-no-events">
              <CalendarDays size={34} />
              <h3>No events planned</h3>
              <p>Your schedule is clear for this date.</p>

              <button type="button" onClick={openNewEventForm}>
                <Plus size={16} />
                Add an event
              </button>
            </div>
          ) : (
            <div className="calendar-agenda-list">
              {selectedEvents.map((event) => (
                <article
                  className="calendar-agenda-event"
                  key={event.id}
                >
                  <div
                    className={`agenda-event-marker ${categoryClass(event.category)}`}
                  />

                  <div className="agenda-event-content">
                    <span className="agenda-event-time">
                      <Clock size={13} />
                      {event.time}
                    </span>

                    <h3>{event.title}</h3>

                    <span
                      className={`agenda-event-category ${categoryClass(event.category)}`}
                    >
                      {event.category}
                    </span>

                    {event.description && <p>{event.description}</p>}

                    {event.location && (
                      <span className="agenda-event-location">
                        <MapPin size={13} />
                        {event.location}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    className="agenda-delete-button"
                    onClick={() => deleteEvent(event.id)}
                    aria-label={`Delete ${event.title}`}
                    title="Delete event"
                  >
                    <Trash2 size={16} />
                  </button>
                </article>
              ))}
            </div>
          )}

          <button
            type="button"
            className="calendar-agenda-add"
            onClick={openNewEventForm}
          >
            <Plus size={17} />
            Add event
          </button>
        </aside>
      </div>

      {/* Create Event Modal */}
      {showForm && (
        <div
          className="calendar-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowForm(false);
            }
          }}
        >
          <form
            className="calendar-event-form"
            onSubmit={handleSubmit}
          >
            <div className="calendar-form-header">
              <div>
                <span className="calendar-eyebrow">CALENDAR</span>
                <h2>Create new event</h2>
              </div>

              <button
                type="button"
                className="calendar-close-button"
                onClick={() => setShowForm(false)}
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            <label>
              Event title *
              <input
                required
                autoFocus
                maxLength={80}
                placeholder="e.g. Project meeting"
                value={formData.title}
                onChange={(event) =>
                  setFormData({
                    ...formData,
                    title: event.target.value,
                  })
                }
              />
            </label>

            <div className="calendar-form-row">
              <label>
                Date *
                <input
                  required
                  type="date"
                  value={formData.date}
                  onChange={(event) =>
                    setFormData({
                      ...formData,
                      date: event.target.value,
                    })
                  }
                />
              </label>

              <label>
                Time *
                <input
                  required
                  type="time"
                  value={formData.time}
                  onChange={(event) =>
                    setFormData({
                      ...formData,
                      time: event.target.value,
                    })
                  }
                />
              </label>
            </div>

            <label>
              Category
              <select
                value={formData.category}
                onChange={(event) =>
                  setFormData({
                    ...formData,
                    category: event.target.value,
                  })
                }
              >
                <option>Personal</option>
                <option>Study</option>
                <option>Work</option>
                <option>Other</option>
              </select>
            </label>

            <label>
              Location
              <input
                placeholder="Optional location"
                value={formData.location}
                onChange={(event) =>
                  setFormData({
                    ...formData,
                    location: event.target.value,
                  })
                }
              />
            </label>

            <label>
              Description
              <textarea
                rows="3"
                placeholder="Add details about this event..."
                value={formData.description}
                onChange={(event) =>
                  setFormData({
                    ...formData,
                    description: event.target.value,
                  })
                }
              />
            </label>

            <div className="calendar-form-actions">
              <button
                type="button"
                className="calendar-cancel-button"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="calendar-save-button"
              >
                Save Event
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default CalendarPage;
