
import { useEffect, useState } from "react";

// Authentication
import { supabase } from "./lib/supabase";
import Auth from "./pages/Auth";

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

function getSavedTheme() {
  try {
    const saved = localStorage.getItem(SETTINGS_KEY);

    if (!saved) return "light";

    const parsed = JSON.parse(saved);
    const theme = parsed?.preferences?.theme;

    return VALID_THEMES.includes(theme) ? theme : "light";
  } catch (error) {
    console.error("Unable to load theme preference:", error);
    return "light";
  }
}

function getSystemTheme() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
  );
}

function App() {
  // Authentication state
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [activePage, setActivePage] = useState("dashboard");
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const [themePreference, setThemePreference] = useState(getSavedTheme);
  const [systemDark, setSystemDark] = useState(getSystemTheme);

  const [taskCreateRequest, setTaskCreateRequest] = useState(0);

  // Check login status and listen for authentication changes.
  useEffect(() => {
    let isMounted = true;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      if (isMounted) {
        setSession(newSession);
        setAuthLoading(false);
      }
    });

    const checkSession = async () => {
      const { data, error } = await supabase.auth.getSession();

      if (!isMounted) return;

      if (error) {
        console.error("Unable to check login session:", error);
      }

      setSession(data?.session ?? null);
      setAuthLoading(false);
    };

    checkSession();

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // Detect operating system theme changes.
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
      mediaQuery.removeEventListener(
        "change",
        handleSystemThemeChange
      );
    };
  }, []);

  const activeTheme =
    themePreference === "system"
      ? systemDark
        ? "dark"
        : "light"
      : themePreference;

  // Apply theme throughout the application.
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", activeTheme);
    document.documentElement.style.colorScheme = activeTheme;
  }, [activeTheme]);

  const handleThemeChange = (newTheme) => {
    if (!VALID_THEMES.includes(newTheme)) return;

    setThemePreference(newTheme);
  };

  const handlePageChange = (page) => {
    setActivePage(page);
    setIsMobileOpen(false);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleCreateTask = () => {
    setActivePage("tasks");
    setIsMobileOpen(false);
    setTaskCreateRequest((previous) => previous + 1);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleMobileMenuOpen = () => {
    setIsMobileOpen(true);
  };

  const handleMobileMenuClose = () => {
    setIsMobileOpen(false);
  };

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
        return <Settings onThemeChange={handleThemeChange} />;

      default:
        return <Dashboard setActivePage={handlePageChange} />;
    }
  };

  // Wait until Supabase checks the saved session.
  if (authLoading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "var(--background, #f5f6fa)",
          color: "var(--text-primary, #222)",
        }}
      >
        Loading CALANDER...
      </div>
    );
  }

  // Show authentication screen when logged out.
  if (!session) {
    return <Auth />;
  }

  // Show the existing application after login.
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
