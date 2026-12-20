
import {
  Github,
  Instagram,
  Linkedin,
  Heart,
  CalendarDays,
} from "lucide-react";

function Footer() {
  const currentYear = new Date().getFullYear();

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
              rel="noreferrer"
              aria-label="GitHub"
            >
              <Github size={20} />
            </a>

            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
            >
              <Instagram size={20} />
            </a>

            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
            >
              <Linkedin size={20} />
            </a>

          </div>

        </div>

        {/* Product Links */}
        <div className="footer-section">

          <h3>Product</h3>

          <a href="#dashboard">Dashboard</a>
          <a href="#calendar">Calendar</a>
          <a href="#tasks">Tasks</a>
          <a href="#notes">Notes</a>
          <a href="#analytics">Analytics</a>

        </div>

        {/* Resources */}
        <div className="footer-section">

          <h3>Resources</h3>

          <a href="#help">Help Center</a>
          <a href="#documentation">Documentation</a>
          <a href="#features">Features</a>
          <a href="#updates">Updates</a>

        </div>

        {/* Company */}
        <div className="footer-section">

          <h3>Company</h3>

          <a href="#about">About Us</a>
          <a href="#contact">Contact</a>
          <a href="#privacy">Privacy Policy</a>
          <a href="#terms">Terms & Conditions</a>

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
