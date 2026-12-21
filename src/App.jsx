
import { useEffect, useState } from "react";

// Components
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import Footer from "./components/Footer";

// Pages
import Dashboard from "./pages/Dashboard";
import CalendarPage from "./pages/Calendar";
import Tasks from "./pages/Tasks";
import Academic from "./pages/Academic";
import Notes from "./pages/Notes";
import Projects from "./pages/Projects";
import Goals from "./pages/Goals";
import Analytics from "./pages/Analytics";
import Settings from "./pages/Settings";

const SETTINGS_KEY = "calander_settings";

function getSavedTheme() {
  try {
    const saved = localStorage.getItem(SETTINGS_KEY);

    if (saved) {
      const parsed = JSON.parse(saved);
      const theme = parsed?.preferences?.theme;

      if (["light", "dark", "system"].includes(theme)) {
        return theme;
      }
    }
  } catch (error) {
    console.error("Unable to load theme preference:", error);
  }

  return "light";
}

function App() {
  const [activePage, setActivePage] = useState("dashboard");
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [themePreference, setThemePreference] = useState(getSavedTheme);

  const [systemDark, setSystemDark] = useState(() =>
    window.matchMedia("(prefers-color-scheme: dark)").matches
  );

  // Follow the operating system theme when System Default is selected.
  useEffect(() => {
    const mediaQuery = window.matchMedia(
      "(prefers-color-scheme: dark)"
    );

    const handleSystemThemeChange = (event) => {
      setSystemDark(event.matches);
    };

    setSystemDark(mediaQuery.matches);
    mediaQuery.addEventListener("change", handleSystemThemeChange);

    return () => {
      mediaQuery.removeEventListener("change", handleSystemThemeChange);
    };
  }, []);

  const activeTheme =
    themePreference === "system"
      ? systemDark
        ? "dark"
        : "light"
      : themePreference;

  // Apply the selected theme to the entire document.
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", activeTheme);
    document.documentElement.style.colorScheme = activeTheme;
  }, [activeTheme]);

  // Receive theme changes from Settings.
  const handleThemeChange = (newTheme) => {
    setThemePreference(newTheme);
  };

  const closeMobileSidebar = () => {
    setIsMobileOpen(false);
  };

  const renderPage = () => {
    switch (activePage) {
      case "dashboard":
        return <Dashboard setActivePage={setActivePage} />;

      case "calendar":
        return <CalendarPage />;

      case "tasks":
        return <Tasks />;

      case "academics":
        return <Academic />;

      case "notes":
        return <Notes />;

      case "projects":
        return <Projects />;

      case "goals":
        return <Goals />;

      case "analytics":
        return <Analytics />;

      case "settings":
        return <Settings onThemeChange={handleThemeChange} />;

      default:
        return <Dashboard setActivePage={setActivePage} />;
    }
  };

  return (
    <div className="app-layout">
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        isMobileOpen={isMobileOpen}
        onClose={closeMobileSidebar}
      />

      <div className="app-main">
        <Navbar
          setActivePage={setActivePage}
          onMenuClick={() => setIsMobileOpen(true)}
        />

        <main className="main-content">
          {renderPage()}
        </main>

        <Footer setActivePage={setActivePage} />
      </div>
    </div>
  );
}

export default App;
