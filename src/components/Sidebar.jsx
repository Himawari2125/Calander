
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
} from "lucide-react";

const navItems = [
  {
    label: "Dashboard",
    href: "#dashboard",
    Icon: LayoutDashboard,
  },
  {
    label: "Calendar",
    href: "#calendar",
    Icon: CalendarDays,
  },
  {
    label: "Tasks",
    href: "#tasks",
    Icon: CheckSquare,
  },
  {
    label: "Academics",
    href: "#academics",
    Icon: BookOpen,
  },
  {
    label: "Notes",
    href: "#notes",
    Icon: StickyNote,
  },
  {
    label: "Projects",
    href: "#projects",
    Icon: FolderKanban,
  },
  {
    label: "Goals",
    href: "#goals",
    Icon: Target,
  },
  {
    label: "Analytics",
    href: "#analytics",
    Icon: BarChart3,
  },
];

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-heading">
        WORKSPACE
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item) => {
          const Icon = item.Icon;

          return (
            <a
              key={item.label}
              href={item.href}
              className={
                item.label === "Dashboard"
                  ? "sidebar-link active"
                  : "sidebar-link"
              }
            >
              <Icon size={19} />
              <span>{item.label}</span>
            </a>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <a href="#settings" className="sidebar-link">
          <Settings size={19} />
          <span>Settings</span>
        </a>

        <div className="sidebar-version">
          CALANDER v1.0
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
