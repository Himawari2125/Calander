
import { useCallback, useEffect, useRef, useState } from "react";
import {
  CalendarDays,
  Search,
  Bell,
  UserCircle,
  Menu,
  Plus,
  CheckSquare,
  StickyNote,
  Clock,
  Target,
  X,
  FolderKanban,
} from "lucide-react";

const SEARCH_MODULES = [
  {
    key: "calander_tasks",
    page: "tasks",
    type: "Task",
    titleKey: "title",
    descriptionKey: "description",
  },
  {
    key: "calander_projects",
    page: "projects",
    type: "Project",
    titleKey: "name",
    descriptionKey: "description",
  },
  {
    key: "calander_goals",
    page: "goals",
    type: "Goal",
    titleKey: "title",
    descriptionKey: "description",
  },
  {
    key: "calander_notes",
    page: "notes",
    type: "Note",
    titleKey: "title",
    descriptionKey: "content",
  },
  {
    key: "calander_events",
    page: "calendar",
    type: "Event",
    titleKey: "title",
    descriptionKey: "description",
  },
];

function Navbar({
  setActivePage,
  onMenuClick,
  onCreateTask,
  onCreateNote,
  onCreateEvent,
  onCreateGoal,
  onCreateProject,
}) {
  const [showNewMenu, setShowNewMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const [search, setSearch] = useState("");
  const [showResults, setShowResults] = useState(false);
  const [results, setResults] = useState([]);

  const searchWrapperRef = useRef(null);
  const newMenuRef = useRef(null);
  const notificationRef = useRef(null);
  const profileRef = useRef(null);

  const searchModules = useCallback((queryText) => {
    const query = queryText.trim().toLowerCase();

    if (!query) {
      setResults([]);
      return;
    }

    const found = [];

    SEARCH_MODULES.forEach((module) => {
      try {
        const saved = localStorage.getItem(module.key);
        const items = saved ? JSON.parse(saved) : [];

        if (!Array.isArray(items)) return;

        items.forEach((item, index) => {
          if (!item || typeof item !== "object") return;

          const title = String(item[module.titleKey] || "");
          const description = String(item[module.descriptionKey] || "");

          if (
            title.toLowerCase().includes(query) ||
            description.toLowerCase().includes(query)
          ) {
            found.push({
              id: item.id || `${module.key}-${index}`,
              title: title || "Untitled",
              description,
              type: module.type,
              page: module.page,
            });
          }
        });
      } catch (error) {
        console.error(`Could not search ${module.type} data:`, error);
      }
    });

    setResults(found.slice(0, 10));
  }, []);

  useEffect(() => {
    searchModules(search);
  }, [search, searchModules]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault();

        document.getElementById("calander-global-search")?.focus();
        setShowResults(true);
      }

      if (event.key === "Escape") {
        setShowResults(false);
        setShowNewMenu(false);
        setShowNotifications(false);
        setShowProfile(false);
      }
    };

    const handleOutsideClick = (event) => {
      if (
        searchWrapperRef.current &&
        !searchWrapperRef.current.contains(event.target)
      ) {
        setShowResults(false);
      }

      if (
        newMenuRef.current &&
        !newMenuRef.current.contains(event.target)
      ) {
        setShowNewMenu(false);
      }

      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setShowNotifications(false);
      }

      if (
        profileRef.current &&
        !profileRef.current.contains(event.target)
      ) {
        setShowProfile(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("touchstart", handleOutsideClick);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("touchstart", handleOutsideClick);
    };
  }, []);

  const closeMenus = () => {
    setShowNewMenu(false);
    setShowNotifications(false);
    setShowProfile(false);
    setShowResults(false);
  };

  const openPage = (page) => {
    if (typeof setActivePage === "function") {
      setActivePage(page);
    }

    closeMenus();
  };

  const selectResult = (result) => {
    openPage(result.page);
    setSearch("");
    setResults([]);
  };

  const toggleMenu = (menu) => {
    setShowNewMenu(menu === "new" ? !showNewMenu : false);
    setShowNotifications(
      menu === "notifications" ? !showNotifications : false
    );
    setShowProfile(menu === "profile" ? !showProfile : false);
    setShowResults(false);
  };

  const newItems = [
    {
      label: "New Task",
      icon: CheckSquare,
      page: "tasks",
      callback: onCreateTask,
    },
    {
      label: "New Note",
      icon: StickyNote,
      page: "notes",
      callback: onCreateNote,
    },
    {
      label: "New Event",
      icon: Clock,
      page: "calendar",
      callback: onCreateEvent,
    },
    {
      label: "New Goal",
      icon: Target,
      page: "goals",
      callback: onCreateGoal,
    },
    {
      label: "New Project",
      icon: FolderKanban,
      page: "projects",
      callback: onCreateProject,
    },
  ];

  const handleCreate = (item) => {
    closeMenus();

    if (typeof item.callback === "function") {
      item.callback();
    } else {
      openPage(item.page);
    }
  };

  const getResultIcon = (type) => {
    const icons = {
      Task: CheckSquare,
      Project: FolderKanban,
      Goal: Target,
      Note: StickyNote,
      Event: Clock,
    };

    return icons[type] || Search;
  };

  return (
    <nav className="navbar">
      <button
        type="button"
        className="navbar-brand"
        onClick={() => openPage("dashboard")}
        aria-label="Go to Dashboard"
      >
        <CalendarDays size={28} />
        <span>CALANDER</span>
      </button>

      <div
        className="navbar-search-wrapper"
        ref={searchWrapperRef}
      >
        <div className="navbar-search">
          <Search size={18} />

          <input
            id="calander-global-search"
            type="text"
            placeholder="Search tasks, events, goals, projects, notes..."
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setShowResults(true);
            }}
            onFocus={() => {
              searchModules(search);
              setShowResults(true);
            }}
            aria-label="Search CALANDER"
            aria-expanded={showResults}
            aria-controls="calander-search-results"
            aria-autocomplete="list"
            role="combobox"
          />

          <span className="search-shortcut">Ctrl K</span>

          {search && (
            <button
              type="button"
              className="search-clear"
              onClick={() => {
                setSearch("");
                setResults([]);
                setShowResults(false);
              }}
              aria-label="Clear search"
            >
              <X size={16} />
            </button>
          )}
        </div>

        {showResults && search.trim() && (
          <div
            className="global-search-results"
            id="calander-search-results"
            role="listbox"
            aria-label="Search results"
          >
            {results.length > 0 ? (
              <>
                <div className="search-results-heading">
                  Search results ({results.length})
                </div>

                {results.map((result) => {
                  const Icon = getResultIcon(result.type);

                  return (
                    <button
                      type="button"
                      className="search-result-item"
                      key={`${result.type}-${result.id}`}
                      role="option"
                      aria-selected="false"
                      onClick={() => selectResult(result)}
                    >
                      <div className="search-result-icon">
                        <Icon size={18} />
                      </div>

                      <div className="search-result-text">
                        <strong>{result.title}</strong>
                        <span>
                          {result.type}
                          {result.description
                            ? ` · ${result.description}`
                            : ""}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </>
            ) : (
              <div className="search-no-results">
                <Search size={22} />
                <strong>No results found</strong>
                <span>Try another keyword.</span>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="navbar-actions">
        <div
          className="navbar-dropdown-wrapper"
          ref={newMenuRef}
        >
          <button
            className="add-button"
            type="button"
            aria-expanded={showNewMenu}
            aria-haspopup="true"
            onClick={() => toggleMenu("new")}
          >
            {showNewMenu ? <X size={18} /> : <Plus size={18} />}
            <span>New</span>
          </button>

          {showNewMenu && (
            <div className="navbar-dropdown">
              <h3>Create new</h3>

              {newItems.map((item) => {
                const Icon = item.icon;

                return (
                  <button
                    type="button"
                    key={item.page}
                    onClick={() => handleCreate(item)}
                  >
                    <Icon size={17} />
                    {item.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div
          className="navbar-dropdown-wrapper"
          ref={notificationRef}
        >
          <button
            className="navbar-icon"
            type="button"
            aria-label="Notifications"
            aria-expanded={showNotifications}
            aria-haspopup="true"
            onClick={() => toggleMenu("notifications")}
          >
            <Bell size={20} />
            <span className="notification-dot"></span>
          </button>

          {showNotifications && (
            <div className="navbar-dropdown notification-dropdown">
              <h3>Notifications</h3>
              <p>No new notifications right now.</p>
            </div>
          )}
        </div>

        <div
          className="navbar-dropdown-wrapper"
          ref={profileRef}
        >
          <button
            className="navbar-icon"
            type="button"
            aria-label="User profile"
            aria-expanded={showProfile}
            aria-haspopup="true"
            onClick={() => toggleMenu("profile")}
          >
            <UserCircle size={23} />
          </button>

          {showProfile && (
            <div className="navbar-dropdown">
              <h3>My Account</h3>

              <button
                type="button"
                onClick={() => openPage("settings")}
              >
                <UserCircle size={17} />
                Settings
              </button>

              <button
                type="button"
                onClick={closeMenus}
              >
                <X size={17} />
                Close menu
              </button>
            </div>
          )}
        </div>

        <button
          className="mobile-menu"
          type="button"
          aria-label="Open sidebar"
          onClick={onMenuClick}
        >
          <Menu size={23} />
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
