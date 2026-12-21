
import {
  Github,
  Instagram,
  Linkedin,
  Heart,
  CalendarDays,
} from "lucide-react";

function Footer({ setActivePage }) {
  const currentYear = new Date().getFullYear();

  const navigateTo = (page) => {
    if (setActivePage) {
      setActivePage(page);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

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
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
            >
              <Github size={20} />
            </a>

            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
            >
              <Instagram size={20} />
            </a>

            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
            >
              <Linkedin size={20} />
            </a>
          </div>
        </div>

        {/* Product Links */}
        <div className="footer-section">
          <h3>Product</h3>

          {productLinks.map((item) => (
            <button
              type="button"
              key={item.page}
              onClick={() => navigateTo(item.page)}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Resources */}
        <div className="footer-section">
          <h3>Resources</h3>
          <span>Help Center</span>
          <span>Documentation</span>
          <span>Features</span>
          <span>Updates</span>
        </div>

        {/* Company */}
        <div className="footer-section">
          <h3>Company</h3>
          <span>About Us</span>
          <span>Contact</span>
          <span>Privacy Policy</span>
          <span>Terms & Conditions</span>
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
