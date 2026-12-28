
import {
  Github,
  Heart,
  CalendarDays,
  ExternalLink,
} from "lucide-react";

const GITHUB_REPOSITORY = "https://github.com/Himawari2125/Calander";

function Footer({ setActivePage }) {
  const currentYear = new Date().getFullYear();

  const productLinks = [
    { label: "Dashboard", page: "dashboard" },
    { label: "Calendar", page: "calendar" },
    { label: "Tasks", page: "tasks" },
    { label: "Academics", page: "academics" },
    { label: "Notes", page: "notes" },
    { label: "Projects", page: "projects" },
    { label: "Goals", page: "goals" },
    { label: "Analytics", page: "analytics" },
  ];

  const navigateTo = (page) => {
    if (typeof setActivePage !== "function") return;

    setActivePage(page);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <footer className="footer">
      <div className="footer-container">

        {/* Brand Section */}
        <div className="footer-brand">
          <div className="footer-logo">
            <CalendarDays size={28} />
            <span>CALANDER</span>
          </div>

          <p>
            Organize your time, manage your goals,
            and make every day productive.
          </p>

          <div className="footer-socials">
            <a
              href={GITHUB_REPOSITORY}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Visit CALANDER GitHub repository"
              title="GitHub Repository"
            >
              <Github size={20} />
            </a>
          </div>
        </div>

        {/* Product Links */}
        <nav className="footer-section" aria-label="Product navigation">
          <h3>Product</h3>

          {productLinks.map((item) => (
            <button
              type="button"
              key={item.page}
              onClick={() => navigateTo(item.page)}
              disabled={typeof setActivePage !== "function"}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Resources */}
        <div className="footer-section">
          <h3>About CALANDER</h3>
          <span>Personal Productivity</span>
          <span>Task Management</span>
          <span>Academic Planning</span>
          <span>Calendar Management</span>
        </div>

        {/* Project Information */}
        <div className="footer-section">
          <h3>Project</h3>

          <a
            href={GITHUB_REPOSITORY}
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub Repository
            <ExternalLink size={13} />
          </a>

          <span>Local Data Storage</span>
          <span>Manual Data Backup</span>
          <span>Personal Productivity App</span>
        </div>
      </div>

      {/* Bottom Section */}
      <div className="footer-bottom">
        <p>
          © {currentYear} CALANDER. All rights reserved.
        </p>

        <p className="footer-made">
          Made with <Heart size={15} fill="currentColor" /> for productivity.
        </p>
      </div>
    </footer>
  );
}

export default Footer;
