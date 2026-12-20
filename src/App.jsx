
import { useState } from "react";

// Layout components
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import Footer from "./components/Footer";

// Application pages
import Dashboard from "./pages/Dashboard";
import Academic from "./pages/Academic";
import Notes from "./pages/Notes";
import Tasks from "./pages/Tasks";
import Settings from "./pages/Settings";

function App() {
  const [activePage, setActivePage] = useState("dashboard");

  // Display the selected page
  const renderPage = () => {
    switch (activePage) {
      case "dashboard":
        return <Dashboard />;

      case "calendar":
        return (
          <div className="placeholder-page">
            <h1>Calendar</h1>
            <p>Calendar module is coming soon.</p>
          </div>
        );

      case "tasks":
        return <Tasks />;

      case "academics":
        return <Academic />;

      case "notes":
        return <Notes />;

      case "projects":
        return (
          <div className="placeholder-page">
            <h1>Projects</h1>
            <p>Project management module is coming soon.</p>
          </div>
        );

      case "goals":
        return (
          <div className="placeholder-page">
            <h1>Goals</h1>
            <p>Goal tracking module is coming soon.</p>
          </div>
        );

      case "analytics":
        return (
          <div className="placeholder-page">
            <h1>Analytics</h1>
            <p>Productivity analytics module is coming soon.</p>
          </div>
        );

      case "settings":
        return <Settings />;

      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="app-layout">

      {/* Sidebar navigation */}
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
      />

      {/* Main application area */}
      <div className="app-main">

        <Navbar />

        <main className="main-content">
          {renderPage()}
        </main>

        <Footer />

      </div>
    </div>
  );
}

export default App;
