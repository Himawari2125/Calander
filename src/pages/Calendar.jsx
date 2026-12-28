
import { useEffect, useMemo, useRef, useState } from "react";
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

const HOLIDAYS_2027 = [
  ["2027-01-01", "New Year's Day", "restricted"],
  ["2027-01-13", "Lohri", "restricted"],
  ["2027-01-14", "Makar Sankranti", "restricted"],
  ["2027-01-15", "Guru Gobind Singh Ji's Birthday", "gazetted"],
  ["2027-01-25", "Himachal Pradesh Statehood Day", "gazetted"],
  ["2027-01-26", "Republic Day", "gazetted"],
  ["2027-01-27", "Nirwan Diwas of Bhagwan Adinath Ji", "restricted"],

  ["2027-02-11", "Basant Panchami", "restricted"],
  ["2027-02-20", "Guru Ravidas Jayanti", "gazetted"],

  ["2027-03-02", "Swami Dayananda Saraswati Jayanti", "restricted"],
  ["2027-03-06", "Maha Shivratri", "gazetted"],
  ["2027-03-08", "International Women's Day", "restricted"],
  ["2027-03-10", "Id-ul-Fitr", "gazetted"],
  ["2027-03-23", "Holi / Shaheedi Diwas / Hola Mohalla", "gazetted"],
  ["2027-03-26", "Good Friday", "gazetted"],
  ["2027-03-28", "Easter Sunday", "restricted"],

  ["2027-04-08", "Guru Nabha Dass Ji's Birthday", "gazetted"],
  ["2027-04-14", "Vaisakhi / Dr. B. R. Ambedkar Jayanti", "gazetted"],
  ["2027-04-15", "Himachal Day / Ram Navami", "gazetted"],
  ["2027-04-19", "Mahavir Jayanti", "restricted"],

  ["2027-05-01", "May Day", "gazetted"],
  ["2027-05-08", "Parshuram Jayanti", "gazetted"],
  ["2027-05-09", "Rabindranath Tagore's Birthday", "restricted"],
  ["2027-05-17", "Id-ul-Zuha (Bakrid)", "gazetted"],
  ["2027-05-20", "Buddha Purnima", "restricted"],

  ["2027-06-07", "Maharana Pratap Jayanti", "gazetted"],
  ["2027-06-08", "Guru Arjun Dev Ji's Martyrdom Day", "gazetted"],
  ["2027-06-14", "Nirjala Ekadashi", "restricted"],
  ["2027-06-16", "Muharram", "gazetted"],
  ["2027-06-18", "Sant Kabir Jayanti", "gazetted"],
  ["2027-06-29", "Maharaja Ranjit Singh Ji's Death Anniversary", "restricted"],

  ["2027-07-31", "Shaheed Udham Singh Martyrdom Day", "gazetted"],

  ["2027-08-15", "Independence Day", "gazetted"],
  ["2027-08-17", "Raksha Bandhan", "gazetted"],
  ["2027-08-25", "Janmashtami", "gazetted"],

  ["2027-09-01", "Pehla Parkash Utsav", "restricted"],
  ["2027-09-04", "Ganesh Chaturthi / Samvatsari Diwas", "restricted"],
  ["2027-09-05", "Baba Jiwan Singh Ji's Birthday", "restricted"],
  ["2027-09-09", "Baba Sri Chand Ji's Birthday", "restricted"],
  ["2027-09-12", "Saragarhi Day", "restricted"],
  ["2027-09-14", "Anant Chaturdashi", "restricted"],
  ["2027-09-28", "Shaheed Bhagat Singh Ji's Birthday", "restricted"],
  ["2027-09-30", "Maharaja Agrasain Jayanti", "gazetted"],

  ["2027-10-02", "Gandhi Jayanti", "gazetted"],
  ["2027-10-07", "Dussehra (Mahashtami)", "restricted"],
  ["2027-10-09", "Dussehra", "gazetted"],
  ["2027-10-15", "Maharishi Valmiki Jayanti", "gazetted"],
  ["2027-10-16", "Baba Banda Singh Bahadur's Birthday", "restricted"],
  ["2027-10-17", "Guru Ram Das Ji's Birthday", "restricted"],
  ["2027-10-18", "Karva Chauth", "restricted"],
  ["2027-10-18", "Karva Chauth (Women employees)", "women"],
  ["2027-10-29", "Diwali", "gazetted"],
  ["2027-10-30", "Govardhan Puja / Vishwakarma Day", "restricted"],
  ["2027-10-31", "Bhai Duj (Women employees)", "women"],
  ["2027-10-31", "Guru Gaddi Diwas", "restricted"],

  ["2027-11-01", "New Punjab Day", "restricted"],
  ["2027-11-04", "Chhath Puja", "restricted"],
  ["2027-11-10", "Sant Namdev Ji's Birthday", "restricted"],
  ["2027-11-14", "Guru Nanak Dev Ji's Birthday", "gazetted"],
  ["2027-11-16", "Kartar Singh Sarabha Martyrdom Day", "gazetted"],
  ["2027-11-24", "Guru Teg Bahadur Martyrdom Day", "restricted"],

  ["2027-12-03", "Guru Teg Bahadur Ji's Martyrdom Day", "gazetted"],
  ["2027-12-24", "Christmas Eve", "restricted"],
  ["2027-12-25", "Christmas", "gazetted"],
  ["2027-12-26", "Shaheedi Sabha, Fatehgarh Sahib", "restricted"],
  ["2027-12-27", "Shaheedi Sabha, Fatehgarh Sahib", "restricted"],
  ["2027-12-28", "Shaheedi Sabha, Fatehgarh Sahib", "gazetted"],
  ["2027-12-29", "Shaheedi Sabha, Fatehgarh Sahib", "restricted"],
];

const HOLIDAY_COLORS = {
  gazetted: "#dc4545",
  restricted: "#24965b",
  women: "#dc4545",
  observance: "#3478db",
};

const HOLIDAY_LABELS = {
  gazetted: "Public Holiday",
  restricted: "Restricted Holiday",
  women: "Special Holiday",
  observance: "Important Day",
};

const ALLOWED_CATEGORIES = ["Personal", "Study", "Work", "Other"];

const formatDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const isValidDate = (value) => {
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
};

const isValidTime = (value) =>
  typeof value === "string" &&
  /^([01]\d|2[0-3]):[0-5]\d$/.test(value);

const createId = () => {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }

  return `event-${Date.now()}-${Math.random().toString(36).slice(2)}`;
};

const sanitizeEvent = (event) => {
  if (!event || typeof event !== "object" || Array.isArray(event)) {
    return null;
  }

  if (
    typeof event.title !== "string" ||
    !event.title.trim() ||
    !isValidDate(event.date) ||
    !isValidTime(event.time)
  ) {
    return null;
  }

  const category = ALLOWED_CATEGORIES.includes(event.category)
    ? event.category
    : "Other";

  return {
    id: typeof event.id === "string" && event.id ? event.id : createId(),
    title: event.title.trim().slice(0, 80),
    date: event.date,
    time: event.time,
    category,
    description:
      typeof event.description === "string"
        ? event.description.slice(0, 1000)
        : "",
    location:
      typeof event.location === "string"
        ? event.location.slice(0, 200)
        : "",
  };
};

const readEvents = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : [];

    if (!Array.isArray(parsed)) return [];

    return parsed.map(sanitizeEvent).filter(Boolean);
  } catch (error) {
    console.error("Unable to read calendar events:", error);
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
  const [showRestricted, setShowRestricted] = useState(true);
  const [formData, setFormData] = useState(() =>
    createEmptyForm(todayKey)
  );

  const modalRef = useRef(null);
  const previousFocusRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
    } catch (error) {
      console.error("Unable to save calendar events:", error);
    }
  }, [events]);

  useEffect(() => {
    if (!showForm) return;

    previousFocusRef.current = document.activeElement;

    const modal = modalRef.current;
    const firstInput = modal?.querySelector(
      "input:not([type='hidden']), select, textarea, button"
    );

    firstInput?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setShowForm(false);
      }

      if (event.key === "Tab" && modal) {
        const focusable = modal.querySelectorAll(
          "input:not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled])"
        );

        if (!focusable.length) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (
          !event.shiftKey &&
          document.activeElement === last
        ) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previousFocusRef.current?.focus?.();
    };
  }, [showForm]);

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

      if (day < 1 || day > daysInMonth) return null;

      return new Date(year, month, day);
    });
  }, [year, month]);

  const visibleHolidays = useMemo(
    () =>
      HOLIDAYS_2027.filter(
        (holiday) => showRestricted || holiday[2] !== "restricted"
      ).map((holiday, index) => ({
        id: `holiday-${index}`,
        date: holiday[0],
        title: holiday[1],
        type: holiday[2],
      })),
    [showRestricted]
  );

  const selectedEvents = useMemo(
    () =>
      events
        .filter((event) => event.date === selectedDate)
        .sort((a, b) => a.time.localeCompare(b.time)),
    [events, selectedDate]
  );

  const selectedHolidays = visibleHolidays.filter(
    (holiday) => holiday.date === selectedDate
  );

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

    if (!title || !isValidDate(formData.date) || !isValidTime(formData.time)) {
      alert("Please enter a valid title, date and time.");
      return;
    }

    if (!ALLOWED_CATEGORIES.includes(formData.category)) {
      alert("Please select a valid category.");
      return;
    }

    const newEvent = sanitizeEvent({
      id: createId(),
      ...formData,
      title,
      description: formData.description.trim(),
      location: formData.location.trim(),
    });

    if (!newEvent) {
      alert("Unable to create this event. Please check the details.");
      return;
    }

    setEvents((previousEvents) => [...previousEvents, newEvent]);
    setSelectedDate(newEvent.date);

    const [eventYear, eventMonth] = newEvent.date.split("-").map(Number);

    setCurrentDate(new Date(eventYear, eventMonth - 1, 1));
    setShowForm(false);
    setFormData(createEmptyForm(newEvent.date));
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

  const categoryClass = (category = "Other") => {
    const safeCategory = ALLOWED_CATEGORIES.includes(category)
      ? category
      : "Other";

    return safeCategory.toLowerCase();
  };

  const dateHolidays = (dateKey) =>
    visibleHolidays.filter((holiday) => holiday.date === dateKey);

  const holidayStyle = (type) => {
    const color = HOLIDAY_COLORS[type] || HOLIDAY_COLORS.observance;

    return {
      backgroundColor: `${color}18`,
      borderLeft: `3px solid ${color}`,
      color,
    };
  };

  const monthHolidayCount = visibleHolidays.filter((item) =>
    item.date.startsWith(
      `${year}-${String(month + 1).padStart(2, "0")}`
    )
  ).length;

  return (
    <div className="calendar-page">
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

      <div className="calendar-holiday-controls">
        <label className="calendar-restricted-toggle">
          <input
            type="checkbox"
            checked={showRestricted}
            onChange={(event) => setShowRestricted(event.target.checked)}
          />
          Show restricted holidays
        </label>
      </div>

      <div className="calendar-workspace">
        <section className="calendar-main-card">
          <div className="calendar-toolbar">
            <div className="calendar-month-title">
              <h2>{monthName}</h2>
              <span>
                {events.length} personal events · {monthHolidayCount} holidays
              </span>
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
              const dayHolidays = dateHolidays(dateKey);
              const isToday = dateKey === todayKey;
              const isSelected = dateKey === selectedDate;
              const totalEntries = dayEvents.length + dayHolidays.length;

              return (
                <button
                  type="button"
                  key={dateKey}
                  className={`calendar-full-day
                    ${isToday ? "is-today" : ""}
                    ${isSelected ? "is-selected" : ""}
                  `}
                  onClick={() => setSelectedDate(dateKey)}
                  aria-label={`${date.getDate()} ${monthName}, ${totalEntries} entries`}
                  aria-pressed={isSelected}
                >
                  <span className="calendar-day-number">
                    {date.getDate()}
                  </span>

                  <span className="calendar-day-events">
                    {dayHolidays.slice(0, 2).map((holiday) => (
                      <span
                        key={holiday.id}
                        className="calendar-event-dot calendar-holiday-dot"
                        style={holidayStyle(holiday.type)}
                        title={holiday.title}
                      >
                        {holiday.title}
                      </span>
                    ))}

                    {dayEvents.slice(0, 2).map((item) => (
                      <span
                        key={item.id}
                        className={`calendar-event-dot ${categoryClass(item.category)}`}
                        title={item.title}
                      >
                        {item.title}
                      </span>
                    ))}

                    {totalEntries > 4 && (
                      <span className="calendar-more-events">
                        +{totalEntries - 4} more
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="calendar-legend calendar-holiday-legend">
            <span>
              <i style={{ background: HOLIDAY_COLORS.gazetted }} />
              Public Holiday
            </span>
            <span>
              <i style={{ background: HOLIDAY_COLORS.restricted }} />
              Restricted Holiday
            </span>
            <span>
              <i style={{ background: HOLIDAY_COLORS.observance }} />
              Important Day
            </span>
            <span>
              <i className="legend-personal" />
              Personal
            </span>
            <span>
              <i className="legend-study" />
              Study
            </span>
            <span>
              <i className="legend-work" />
              Work
            </span>
          </div>
        </section>

        <aside className="calendar-agenda-card">
          <div className="calendar-agenda-header">
            <div>
              <span className="calendar-eyebrow">YOUR SCHEDULE</span>
              <h2>
                {new Date(`${selectedDate}T00:00:00`).toLocaleDateString(
                  "en-IN",
                  { day: "numeric", month: "long", year: "numeric" }
                )}
              </h2>
            </div>

            <CalendarCheck size={23} />
          </div>

          <p className="calendar-agenda-count">
            {selectedEvents.length + selectedHolidays.length} entries scheduled
          </p>

          {selectedHolidays.length === 0 && selectedEvents.length === 0 ? (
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
              {selectedHolidays.map((holiday) => (
                <article
                  className="calendar-agenda-event calendar-holiday-agenda"
                  key={holiday.id}
                  style={holidayStyle(holiday.type)}
                >
                  <div
                    className="agenda-event-marker"
                    style={{ background: HOLIDAY_COLORS[holiday.type] }}
                  />

                  <div className="agenda-event-content">
                    <span className="agenda-event-category">
                      {HOLIDAY_LABELS[holiday.type]}
                    </span>
                    <h3>{holiday.title}</h3>
                  </div>
                </article>
              ))}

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
            ref={modalRef}
            className="calendar-event-form"
            onSubmit={handleSubmit}
            aria-labelledby="calendar-form-title"
            aria-modal="true"
            role="dialog"
          >
            <div className="calendar-form-header">
              <div>
                <span className="calendar-eyebrow">CALENDAR</span>
                <h2 id="calendar-form-title">Create new event</h2>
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
                  setFormData({ ...formData, title: event.target.value })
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
                    setFormData({ ...formData, date: event.target.value })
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
                    setFormData({ ...formData, time: event.target.value })
                  }
                />
              </label>
            </div>

            <label>
              Category
              <select
                value={formData.category}
                onChange={(event) =>
                  setFormData({ ...formData, category: event.target.value })
                }
              >
                {ALLOWED_CATEGORIES.map((category) => (
                  <option key={category}>{category}</option>
                ))}
              </select>
            </label>

            <label>
              Location
              <input
                maxLength={200}
                placeholder="Optional location"
                value={formData.location}
                onChange={(event) =>
                  setFormData({ ...formData, location: event.target.value })
                }
              />
            </label>

            <label>
              Description
              <textarea
                rows="3"
                maxLength={1000}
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
