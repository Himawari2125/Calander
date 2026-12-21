
import { useState } from "react";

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

function App() {
  const [activePage, setActivePage] = useState("dashboard");
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  // Close mobile sidebar
  const closeMobileSidebar = () => {
    setIsMobileOpen(false);
  };

  // Navigate to selected page
  const renderPage = () => {
    switch (activePage) {
      case "dashboard":
        return <Dashboard />;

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
        return <Settings />;

      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="app-layout">

      {/* Sidebar */}
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        isMobileOpen={isMobileOpen}
        onClose={closeMobileSidebar}
      />

      {/* Main Application */}
      <div className="app-main">

        {/* Navbar */}
        <Navbar
          setActivePage={setActivePage}
          onMenuClick={() => setIsMobileOpen(true)}
        />

        {/* Page Content */}
        <main className="main-content">
          {renderPage()}
        </main>

        {/* Footer */}
        <Footer setActivePage={setActivePage} />

      </div>
    </div>
  );
}

export default App;
