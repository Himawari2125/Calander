
import { useCallback, useEffect, useState } from "react";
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

function Navbar({ setActivePage, onMenuClick }) {
  const [showNewMenu, setShowNewMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const [search, setSearch] = useState("");
  const [showResults, setShowResults] = useState(false);
  const [results, setResults] = useState([]);

  // Search saved application data
  const searchModules = useCallback((queryText) => {
    const modules = [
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
    ];

    const query = queryText.trim().toLowerCase();

    if (!query) {
      setResults([]);
      return;
    }

    const found = [];

    modules.forEach((module) => {
      try {
        const saved = localStorage.getItem(module.key);
        const items = saved ? JSON.parse(saved) : [];

        if (!Array.isArray(items)) return;

        items.forEach((item) => {
          const title = String(item[module.titleKey] || "");
          const description = String(
            item[module.descriptionKey] || ""
          );

          if (
            title.toLowerCase().includes(query) ||
            description.toLowerCase().includes(query)
          ) {
            found.push({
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

  // Search whenever the search text changes
  useEffect(() => {
    searchModules(search);
  }, [search, searchModules]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault();

        document
          .getElementById("calander-global-search")
          ?.focus();

        setShowResults(true);
      }

      if (event.key === "Escape") {
        setShowResults(false);
        setShowNewMenu(false);
        setShowNotifications(false);
        setShowProfile(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  // Navigate between pages
  const openPage = (page) => {
    setActivePage(page);

    setShowNewMenu(false);
    setShowNotifications(false);
    setShowProfile(false);
    setShowResults(false);
  };

  // Select a search result
  const selectResult = (result) => {
    openPage(result.page);
    setSearch("");
    setResults([]);
  };

  // Refresh search when input receives focus
  const handleSearchFocus = () => {
    searchModules(search);
    setShowResults(true);
  };

  return (
    <nav className="navbar">

      {/* Brand */}
      <div className="navbar-brand">
        <CalendarDays size={28} />
        <span>CALANDER</span>
      </div>

      {/* Global Search */}
      <div className="navbar-search-wrapper">
        <div className="navbar-search">
          <Search size={18} />

          <input
            id="calander-global-search"
            type="text"
            placeholder="Search tasks, goals, projects, notes..."
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setShowResults(true);
            }}
            onFocus={handleSearchFocus}
            aria-label="Search CALANDER"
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

        {/* Search Results */}
        {showResults && search.trim() && (
          <div className="global-search-results">

            {results.length > 0 ? (
              <>
                <div className="search-results-heading">
                  Search results ({results.length})
                </div>

                {results.map((result, index) => (
                  <button
                    type="button"
                    className="search-result-item"
                    key={`${result.type}-${index}`}
                    onClick={() => selectResult(result)}
                  >
                    <div className="search-result-icon">
                      {result.type === "Task" && (
                        <CheckSquare size={18} />
                      )}

                      {result.type === "Project" && (
                        <FolderKanban size={18} />
                      )}

                      {result.type === "Goal" && (
                        <Target size={18} />
                      )}

                      {result.type === "Note" && (
                        <StickyNote size={18} />
                      )}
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
                ))}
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

      {/* Navbar Actions */}
      <div className="navbar-actions">

        {/* New Menu */}
        <div className="navbar-dropdown-wrapper">
          <button
            className="add-button"
            type="button"
            onClick={() => {
              setShowNewMenu((previous) => !previous);
              setShowNotifications(false);
              setShowProfile(false);
              setShowResults(false);
            }}
          >
            {showNewMenu ? <X size={18} /> : <Plus size={18} />}
            <span>New</span>
          </button>

          {showNewMenu && (
            <div className="navbar-dropdown">
              <h3>Create new</h3>

              <button type="button" onClick={() => openPage("tasks")}>
                <CheckSquare size={17} />
                New Task
              </button>

              <button type="button" onClick={() => openPage("notes")}>
                <StickyNote size={17} />
                New Note
              </button>

              <button type="button" onClick={() => openPage("calendar")}>
                <Clock size={17} />
                New Event
              </button>

              <button type="button" onClick={() => openPage("goals")}>
                <Target size={17} />
                New Goal
              </button>
            </div>
          )}
        </div>

        {/* Notifications */}
        <div className="navbar-dropdown-wrapper">
          <button
            className="navbar-icon"
            type="button"
            aria-label="Notifications"
            onClick={() => {
              setShowNotifications((previous) => !previous);
              setShowNewMenu(false);
              setShowProfile(false);
              setShowResults(false);
            }}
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

        {/* Profile */}
        <div className="navbar-dropdown-wrapper">
          <button
            className="navbar-icon"
            type="button"
            aria-label="User profile"
            onClick={() => {
              setShowProfile((previous) => !previous);
              setShowNewMenu(false);
              setShowNotifications(false);
              setShowResults(false);
            }}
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
                onClick={() => setShowProfile(false)}
              >
                Close menu
              </button>
            </div>
          )}
        </div>

        {/* Mobile Menu */}
        <button
          className="mobile-menu"
          type="button"
          aria-label="Toggle sidebar"
          onClick={onMenuClick}
        >
          <Menu size={23} />
        </button>

      </div>
    </nav>
  );
}

export default Navbar;
