
import {
  CalendarDays,
  Search,
  Bell,
  UserCircle,
  Menu,
  Plus,
} from "lucide-react";

function Navbar() {
  return (
    <nav className="navbar">

      {/* Brand */}
      <div className="navbar-brand">
        <CalendarDays size={28} />
        <span>CALANDER</span>
      </div>

      {/* Search Bar */}
      <div className="navbar-search">
        <Search size={18} />

        <input
          type="text"
          placeholder="Search tasks, events, notes..."
          aria-label="Search"
        />

        <span className="search-shortcut">Ctrl K</span>
      </div>

      {/* Navigation Actions */}
      <div className="navbar-actions">

        <button
          className="add-button"
          aria-label="Add new item"
        >
          <Plus size={18} />
          <span>New</span>
        </button>

        <button
          className="navbar-icon"
          aria-label="Notifications"
        >
          <Bell size={20} />
          <span className="notification-dot"></span>
        </button>

        <button
          className="navbar-icon"
          aria-label="User profile"
        >
          <UserCircle size={23} />
        </button>

        <button
          className="mobile-menu"
          aria-label="Open menu"
        >
          <Menu size={23} />
        </button>

      </div>

    </nav>
  );
}

export default Navbar;
