
import {
  LayoutDashboard,
  CalendarDays,
  CheckSquare,
  BookOpen,
  StickyNote,
  FolderKanban,
  Target,
  BarChart3,
  Settings,
  X,
} from "lucide-react";

const navItems = [
  { id: "dashboard", label: "Dashboard", Icon: LayoutDashboard },
  { id: "calendar", label: "Calendar", Icon: CalendarDays },
  { id: "tasks", label: "Tasks", Icon: CheckSquare },
  { id: "academics", label: "Academics", Icon: BookOpen },
  { id: "notes", label: "Notes", Icon: StickyNote },
  { id: "projects", label: "Projects", Icon: FolderKanban },
  { id: "goals", label: "Goals", Icon: Target },
  { id: "analytics", label: "Analytics", Icon: BarChart3 },
];

function Sidebar({
  activePage,
  setActivePage,
  isMobileOpen = false,
  onClose,
}) {
  const handleNavigation = (page) => {
    if (typeof setActivePage !== "function") return;

    setActivePage(page);

    if (typeof onClose === "function") {
      onClose();
    }
  };

  const closeSidebar = () => {
    if (typeof onClose === "function") {
      onClose();
    }
  };

  return (
    <>
      {isMobileOpen && (
        <button
          type="button"
          className="sidebar-overlay"
          aria-label="Close sidebar"
          onClick={closeSidebar}
          tabIndex={-1}
        />
      )}

      <aside
        className={`sidebar ${isMobileOpen ? "mobile-open" : ""}`}
        aria-label="Main sidebar"
        aria-hidden={!isMobileOpen && undefined}
      >
        <div className="sidebar-mobile-header">
          <div className="sidebar-heading">WORKSPACE</div>

          <button
            type="button"
            className="sidebar-close"
            onClick={closeSidebar}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          {navItems.map((item) => {
            const Icon = item.Icon;
            const isActive = activePage === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigation(item.id)}
                className={
                  isActive
                    ? "sidebar-link active"
                    : "sidebar-link"
                }
                aria-current={isActive ? "page" : undefined}
              >
                <Icon size={19} aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <button
            type="button"
            onClick={() => handleNavigation("settings")}
            className={
              activePage === "settings"
                ? "sidebar-link active"
                : "sidebar-link"
            }
            aria-current={
              activePage === "settings" ? "page" : undefined
            }
          >
            <Settings size={19} aria-hidden="true" />
            <span>Settings</span>
          </button>

          <div className="sidebar-version">
            CALANDER v1.0
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
