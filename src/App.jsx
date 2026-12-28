
import { useCallback, useEffect, useState } from "react";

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

const VALID_THEMES = ["light", "dark", "system"];
const VALID_SEASONS = ["none", "january"];

function getSavedPreferences() {
  try {
    const saved = localStorage.getItem(SETTINGS_KEY);

    if (!saved) {
      return { theme: "light", season: "none" };
    }

    const parsed = JSON.parse(saved);
    const preferences = parsed?.preferences || {};

    return {
      theme: VALID_THEMES.includes(preferences.theme)
        ? preferences.theme
        : "light",

      season: VALID_SEASONS.includes(preferences.season)
        ? preferences.season
        : "none",
    };
  } catch (error) {
    console.error("Unable to load saved preferences:", error);

    return { theme: "light", season: "none" };
  }
}

function getSystemTheme() {
  if (
    typeof window === "undefined" ||
    typeof window.matchMedia !== "function"
  ) {
    return false;
  }

  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function App() {
  const [activePage, setActivePage] = useState("dashboard");
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const [savedPreferences] = useState(getSavedPreferences);

  const [themePreference, setThemePreference] = useState(
    savedPreferences.theme
  );

  const [seasonPreference, setSeasonPreference] = useState(
    savedPreferences.season
  );

  const [systemDark, setSystemDark] = useState(getSystemTheme);

  const [taskCreateRequest, setTaskCreateRequest] = useState(0);

  // Detect operating system theme changes.
  useEffect(() => {
    if (typeof window.matchMedia !== "function") return undefined;

    const mediaQuery = window.matchMedia(
      "(prefers-color-scheme: dark)"
    );

    const handleSystemThemeChange = (event) => {
      setSystemDark(event.matches);
    };

    setSystemDark(mediaQuery.matches);

    // Modern browser support.
    if (typeof mediaQuery.addEventListener === "function") {
      mediaQuery.addEventListener("change", handleSystemThemeChange);

      return () => {
        mediaQuery.removeEventListener(
          "change",
          handleSystemThemeChange
        );
      };
    }

    // Older browser support.
    mediaQuery.addListener(handleSystemThemeChange);

    return () => {
      mediaQuery.removeListener(handleSystemThemeChange);
    };
  }, []);

  const activeTheme =
    themePreference === "system"
      ? systemDark
        ? "dark"
        : "light"
      : themePreference;

  // Apply regular light/dark theme.
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", activeTheme);
    document.documentElement.style.colorScheme = activeTheme;
  }, [activeTheme]);

  // Apply seasonal theme.
  useEffect(() => {
    if (seasonPreference === "none") {
      document.documentElement.removeAttribute("data-season");
    } else {
      document.documentElement.setAttribute(
        "data-season",
        seasonPreference
      );
    }
  }, [seasonPreference]);

  const handleThemeChange = useCallback((newTheme) => {
    if (!VALID_THEMES.includes(newTheme)) return;

    setThemePreference(newTheme);
  }, []);

  const handleSeasonChange = useCallback((newSeason) => {
    if (!VALID_SEASONS.includes(newSeason)) return;

    setSeasonPreference(newSeason);
  }, []);

  const handlePageChange = useCallback((page) => {
    setActivePage(page);
    setIsMobileOpen(false);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }, []);

  const handleCreateTask = useCallback(() => {
    setActivePage("tasks");
    setIsMobileOpen(false);

    setTaskCreateRequest((previous) => previous + 1);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }, []);

  const handleMobileMenuOpen = useCallback(() => {
    setIsMobileOpen(true);
  }, []);

  const handleMobileMenuClose = useCallback(() => {
    setIsMobileOpen(false);
  }, []);

  // Render the selected page.
  const renderPage = () => {
    switch (activePage) {
      case "dashboard":
        return <Dashboard setActivePage={handlePageChange} />;

      case "calendar":
        return <CalendarPage />;

      case "tasks":
        return <Tasks createRequest={taskCreateRequest} />;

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
        return (
          <Settings
            onThemeChange={handleThemeChange}
            onSeasonChange={handleSeasonChange}
          />
        );

      default:
        return <Dashboard setActivePage={handlePageChange} />;
    }
  };

  return (
    <div className="app-layout">
      <Sidebar
        activePage={activePage}
        setActivePage={handlePageChange}
        isMobileOpen={isMobileOpen}
        onClose={handleMobileMenuClose}
      />

      <div className="app-main">
        <Navbar
          setActivePage={handlePageChange}
          onMenuClick={handleMobileMenuOpen}
          onCreateTask={handleCreateTask}
        />

        <main className="main-content">
          {renderPage()}
        </main>

        <Footer setActivePage={handlePageChange} />
      </div>
    </div>
  );
}

export default App;
