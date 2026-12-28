
import { useState } from "react";
import {
  User,
  Bell,
  Palette,
  Shield,
  Globe,
  Save,
  Moon,
  Sun,
  Mail,
  Smartphone,
  Lock,
  Clock,
  Monitor,
  Database,
} from "lucide-react";

import DataBackup from "../components/DataBackup";

const STORAGE_KEY = "calander_settings";

const defaultSettings = {
  profile: {
    name: "CALANDER User",
    email: "user@example.com",
    bio: "Welcome to my productivity space.",
  },
  preferences: {
    theme: "light",
    season: "none",
    language: "English",
    timezone: "Asia/Kolkata",
    dateFormat: "DD/MM/YYYY",
  },
  notifications: {
    email: true,
    push: true,
    taskReminders: true,
    eventReminders: true,
    weeklySummary: false,
  },
};

function loadSettings() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return defaultSettings;

    const parsed = JSON.parse(saved);

    return {
      profile: {
        ...defaultSettings.profile,
        ...(parsed.profile || {}),
      },
      preferences: {
        ...defaultSettings.preferences,
        ...(parsed.preferences || {}),
      },
      notifications: {
        ...defaultSettings.notifications,
        ...(parsed.notifications || {}),
      },
    };
  } catch (error) {
    console.error("Unable to load settings:", error);
    return defaultSettings;
  }
}

function Settings({ onThemeChange, onSeasonChange }) {
  const [activeTab, setActiveTab] = useState("profile");
  const [settings, setSettings] = useState(loadSettings);
  const [message, setMessage] = useState("");

  const { profile, preferences, notifications } = settings;

  const tabs = [
    { id: "profile", label: "Profile", Icon: User },
    { id: "appearance", label: "Appearance", Icon: Palette },
    { id: "notifications", label: "Notifications", Icon: Bell },
    { id: "preferences", label: "Preferences", Icon: Globe },
    { id: "security", label: "Security", Icon: Shield },
    { id: "backup", label: "Data Backup", Icon: Database },
  ];

  // Update profile information.
  const updateProfile = (field, value) => {
    setSettings((previous) => ({
      ...previous,
      profile: {
        ...previous.profile,
        [field]: value,
      },
    }));

    setMessage("");
  };

  // Update application preferences.
  const updatePreference = (field, value) => {
    setSettings((previous) => ({
      ...previous,
      preferences: {
        ...previous.preferences,
        [field]: value,
      },
    }));

    if (field === "theme") {
      onThemeChange?.(value);
    }

    if (field === "season") {
      onSeasonChange?.(value);
    }

    setMessage("");
  };

  // Update notification preferences.
  const updateNotification = (field) => {
    setSettings((previous) => ({
      ...previous,
      notifications: {
        ...previous.notifications,
        [field]: !previous.notifications[field],
      },
    }));

    setMessage("");
  };

  // Save settings to localStorage.
  const saveSettings = (event) => {
    event.preventDefault();

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      setMessage("Settings saved successfully!");
    } catch (error) {
      console.error("Unable to save settings:", error);
      setMessage("Unable to save settings. Please try again.");
    }
  };

  // Profile section.
  const renderProfile = () => (
    <div className="settings-panel">
      <h2>Profile Information</h2>
      <p>Manage your personal information.</p>

      <div className="profile-avatar">
        <User size={38} />
      </div>

      <div className="settings-form-group">
        <label htmlFor="profile-name">Full Name</label>
        <input
          id="profile-name"
          type="text"
          maxLength={100}
          value={profile.name}
          onChange={(event) =>
            updateProfile("name", event.target.value)
          }
        />
      </div>

      <div className="settings-form-group">
        <label htmlFor="profile-email">Email Address</label>
        <input
          id="profile-email"
          type="email"
          value={profile.email}
          onChange={(event) =>
            updateProfile("email", event.target.value)
          }
        />
      </div>

      <div className="settings-form-group">
        <label htmlFor="profile-bio">About Me</label>
        <textarea
          id="profile-bio"
          rows="4"
          maxLength={500}
          value={profile.bio}
          onChange={(event) =>
            updateProfile("bio", event.target.value)
          }
        />
      </div>
    </div>
  );

  // Appearance section.
  const renderAppearance = () => {
    const themes = [
      {
        id: "light",
        title: "Light Theme",
        description: "Use a bright and clean appearance.",
        Icon: Sun,
      },
      {
        id: "dark",
        title: "Dark Theme",
        description: "Use a darker appearance.",
        Icon: Moon,
      },
      {
        id: "system",
        title: "System Default",
        description: "Follow your device's appearance setting.",
        Icon: Monitor,
      },
    ];

    return (
      <div className="settings-panel">
        <h2>Appearance</h2>
        <p>Customize how CALANDER looks.</p>

        {themes.map((theme) => {
          const Icon = theme.Icon;

          return (
            <label className="settings-option" key={theme.id}>
              <div className="settings-option-info">
                <Icon size={21} />

                <div>
                  <h3>{theme.title}</h3>
                  <p>{theme.description}</p>
                </div>
              </div>

              <input
                type="radio"
                name="theme"
                value={theme.id}
                checked={preferences.theme === theme.id}
                onChange={() =>
                  updatePreference("theme", theme.id)
                }
              />
            </label>
          );
        })}

        <div className="settings-divider"></div>

        <h2>Seasonal Appearance</h2>
        <p>Give CALANDER a seasonal look throughout the year.</p>

        <label className="settings-option">
          <div className="settings-option-info">
            <Sun size={21} />

            <div>
              <h3>Default Theme</h3>
              <p>Use your normal CALANDER appearance.</p>
            </div>
          </div>

          <input
            type="radio"
            name="season"
            value="none"
            checked={(preferences.season || "none") === "none"}
            onChange={() => updatePreference("season", "none")}
          />
        </label>

        <label className="settings-option">
          <div className="settings-option-info">
            <span style={{ fontSize: "22px" }}>❄️</span>

            <div>
              <h3>January — Winter</h3>
              <p>
                Cool icy blue colors and a fresh winter appearance.
              </p>
            </div>
          </div>

          <input
            type="radio"
            name="season"
            value="january"
            checked={preferences.season === "january"}
            onChange={() => updatePreference("season", "january")}
          />
        </label>

        <div className="settings-option">
          <div className="settings-option-info">
            <Palette size={21} />

            <div>
              <h3>Accent Color</h3>
              <p>Default CALANDER accent color.</p>
            </div>
          </div>

          <span className="accent-preview"></span>
        </div>
      </div>
    );
  };

  // Notifications section.
  const renderNotifications = () => {
    const notificationOptions = [
      {
        id: "email",
        title: "Email Notifications",
        description: "Receive important updates by email.",
        Icon: Mail,
      },
      {
        id: "push",
        title: "Push Notifications",
        description: "Receive notifications in your browser.",
        Icon: Smartphone,
      },
      {
        id: "taskReminders",
        title: "Task Reminders",
        description: "Get reminders about upcoming tasks.",
        Icon: Clock,
      },
      {
        id: "eventReminders",
        title: "Event Reminders",
        description: "Get reminders before scheduled events.",
        Icon: Bell,
      },
      {
        id: "weeklySummary",
        title: "Weekly Summary",
        description: "Receive a weekly productivity overview.",
        Icon: Globe,
      },
    ];

    return (
      <div className="settings-panel">
        <h2>Notifications</h2>
        <p>Choose which notifications you want to receive.</p>

        {notificationOptions.map((option) => {
          const Icon = option.Icon;

          return (
            <div className="settings-option" key={option.id}>
              <div className="settings-option-info">
                <Icon size={21} />

                <div>
                  <h3>{option.title}</h3>
                  <p>{option.description}</p>
                </div>
              </div>

              <input
                type="checkbox"
                checked={notifications[option.id]}
                onChange={() => updateNotification(option.id)}
                aria-label={option.title}
              />
            </div>
          );
        })}
      </div>
    );
  };

  // General preferences section.
  const renderPreferences = () => (
    <div className="settings-panel">
      <h2>General Preferences</h2>
      <p>Configure your regional and calendar preferences.</p>

      <div className="settings-form-group">
        <label htmlFor="language">Language</label>

        <select
          id="language"
          value={preferences.language}
          onChange={(event) =>
            updatePreference("language", event.target.value)
          }
        >
          <option value="English">English</option>
          <option value="Hindi">Hindi</option>
        </select>
      </div>

      <div className="settings-form-group">
        <label htmlFor="timezone">Time Zone</label>

        <select
          id="timezone"
          value={preferences.timezone}
          onChange={(event) =>
            updatePreference("timezone", event.target.value)
          }
        >
          <option value="Asia/Kolkata">
            India Standard Time (IST)
          </option>
          <option value="UTC">UTC</option>
          <option value="Europe/London">London</option>
          <option value="America/New_York">New York</option>
        </select>
      </div>

      <div className="settings-form-group">
        <label htmlFor="date-format">Date Format</label>

        <select
          id="date-format"
          value={preferences.dateFormat}
          onChange={(event) =>
            updatePreference("dateFormat", event.target.value)
          }
        >
          <option value="DD/MM/YYYY">DD/MM/YYYY</option>
          <option value="MM/DD/YYYY">MM/DD/YYYY</option>
          <option value="YYYY-MM-DD">YYYY-MM-DD</option>
        </select>
      </div>
    </div>
  );

  // Security section.
  const renderSecurity = () => (
    <div className="settings-panel">
      <h2>Security</h2>
      <p>Manage your account security.</p>

      <div className="settings-option">
        <div className="settings-option-info">
          <Lock size={21} />

          <div>
            <h3>Password</h3>
            <p>Change your account password.</p>
          </div>
        </div>

        <button
          className="secondary-button"
          type="button"
          disabled
        >
          Coming Soon
        </button>
      </div>

      <div className="settings-option">
        <div className="settings-option-info">
          <Shield size={21} />

          <div>
            <h3>Two-Factor Authentication</h3>
            <p>Add another layer of account security.</p>
          </div>
        </div>

        <button
          className="secondary-button"
          type="button"
          disabled
        >
          Coming Soon
        </button>
      </div>
    </div>
  );

  // Select the active settings panel.
  const renderActivePanel = () => {
    switch (activeTab) {
      case "profile":
        return renderProfile();

      case "appearance":
        return renderAppearance();

      case "notifications":
        return renderNotifications();

      case "preferences":
        return renderPreferences();

      case "security":
        return renderSecurity();

      case "backup":
        return <DataBackup />;

      default:
        return renderProfile();
    }
  };

  return (
    <div className="settings-page">
      <div className="page-header">
        <div>
          <h1>Settings</h1>
          <p>
            Manage your account, preferences and application settings.
          </p>
        </div>
      </div>

      <div className="settings-layout">
        <aside className="settings-sidebar">
          {tabs.map((tab) => {
            const Icon = tab.Icon;

            return (
              <button
                type="button"
                key={tab.id}
                className={
                  activeTab === tab.id
                    ? "settings-tab active"
                    : "settings-tab"
                }
                onClick={() => {
                  setActiveTab(tab.id);
                  setMessage("");
                }}
              >
                <Icon size={19} />
                {tab.label}
              </button>
            );
          })}
        </aside>

        <form className="settings-content" onSubmit={saveSettings}>
          {renderActivePanel()}

          {activeTab !== "backup" && (
            <div className="settings-footer">
              <button type="submit" className="primary-button">
                <Save size={17} />
                Save Changes
              </button>

              {message && (
                <span className="settings-message" role="status">
                  {message}
                </span>
              )}
            </div>
          )}
        </form>
      </div>
    </div>
  );
}

export default Settings;
