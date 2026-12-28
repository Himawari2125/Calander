
import { useRef, useState } from "react";
import {
  Download,
  Upload,
  ShieldCheck,
  FileJson,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";

const BACKUP_META_KEY = "calander_backup_last_export";
const BACKUP_PREFIX = "calander_";
const MAX_BACKUP_SIZE = 25 * 1024 * 1024;

function getBackupData() {
  const data = {};

  for (let i = 0; i < localStorage.length; i += 1) {
    const key = localStorage.key(i);

    if (
      key &&
      key.startsWith(BACKUP_PREFIX) &&
      key !== BACKUP_META_KEY
    ) {
      data[key] = localStorage.getItem(key);
    }
  }

  return data;
}

function downloadBackup(data, filename = null) {
  const backup = {
    app: "CALANDER",
    formatVersion: 1,
    createdAt: new Date().toISOString(),
    data,
  };

  const blob = new Blob(
    [JSON.stringify(backup, null, 2)],
    { type: "application/json" }
  );

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  const date = new Date().toISOString().slice(0, 10);

  link.href = url;
  link.download = filename || `CALANDER_Backup_${date}.json`;

  document.body.appendChild(link);
  link.click();
  link.remove();

  // Give the browser time to start the download.
  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}

function validateBackup(backup) {
  if (
    !backup ||
    typeof backup !== "object" ||
    Array.isArray(backup)
  ) {
    throw new Error("Invalid backup file.");
  }

  if (backup.app !== "CALANDER") {
    throw new Error("This file is not a CALANDER backup.");
  }

  if (backup.formatVersion !== 1) {
    throw new Error("Unsupported backup file version.");
  }

  if (
    !backup.data ||
    typeof backup.data !== "object" ||
    Array.isArray(backup.data)
  ) {
    throw new Error("Backup data is missing or invalid.");
  }

  for (const [key, value] of Object.entries(backup.data)) {
    if (
      typeof key !== "string" ||
      !key.startsWith(BACKUP_PREFIX) ||
      key === BACKUP_META_KEY ||
      typeof value !== "string"
    ) {
      throw new Error("Backup contains invalid data.");
    }
  }

  return backup.data;
}

function DataBackup() {
  const fileInputRef = useRef(null);

  const [lastBackup, setLastBackup] = useState(() => {
    try {
      return localStorage.getItem(BACKUP_META_KEY);
    } catch {
      return null;
    }
  });

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");
  const [isProcessing, setIsProcessing] = useState(false);

  const showMessage = (text, type = "success") => {
    setMessage(text);
    setMessageType(type);
  };

  const handleExport = () => {
    try {
      setIsProcessing(true);

      const data = getBackupData();

      if (Object.keys(data).length === 0) {
        showMessage("No CALANDER data was found to back up.", "error");
        return;
      }

      downloadBackup(data);

      const timestamp = new Date().toISOString();

      try {
        localStorage.setItem(BACKUP_META_KEY, timestamp);
        setLastBackup(timestamp);
      } catch (error) {
        console.warn("Could not save backup timestamp:", error);
      }

      showMessage("Your CALANDER backup was downloaded successfully.");
    } catch (error) {
      console.error("Backup export failed:", error);
      showMessage("Unable to create backup. Please try again.", "error");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRestoreClick = () => {
    setMessage("");
    fileInputRef.current?.click();
  };

  const handleRestore = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    try {
      setIsProcessing(true);

      if (!file.name.toLowerCase().endsWith(".json")) {
        throw new Error("Please select a valid JSON backup file.");
      }

      if (file.size > MAX_BACKUP_SIZE) {
        throw new Error("Backup file is too large. Maximum size is 25 MB.");
      }

      const fileText = await file.text();
      const backup = JSON.parse(fileText);
      const importedData = validateBackup(backup);

      const confirmed = window.confirm(
        "Restoring this backup will replace your current CALANDER data. " +
        "A safety backup of your current data will be downloaded first. Continue?"
      );

      if (!confirmed) {
        showMessage("Restore cancelled.");
        return;
      }

      const currentData = getBackupData();

      // Download a safety backup before changing anything.
      if (Object.keys(currentData).length > 0) {
        downloadBackup(
          currentData,
          `CALANDER_Safety_Backup_${new Date()
            .toISOString()
            .slice(0, 10)}.json`
        );
      }

      try {
        // Remove existing CALANDER data not present in the backup.
        Object.keys(currentData).forEach((key) => {
          if (!Object.prototype.hasOwnProperty.call(importedData, key)) {
            localStorage.removeItem(key);
          }
        });

        // Restore imported data.
        Object.entries(importedData).forEach(([key, value]) => {
          localStorage.setItem(key, value);
        });
      } catch (restoreError) {
        // Attempt to roll back to the previous data.
        try {
          Object.keys(getBackupData()).forEach((key) => {
            localStorage.removeItem(key);
          });

          Object.entries(currentData).forEach(([key, value]) => {
            localStorage.setItem(key, value);
          });
        } catch (rollbackError) {
          console.error("Backup rollback failed:", rollbackError);
        }

        throw restoreError;
      }

      showMessage(
        "Backup restored successfully. Reload CALANDER to apply the restored data."
      );
    } catch (error) {
      console.error("Backup restore failed:", error);

      showMessage(
        error.message || "Unable to restore backup.",
        "error"
      );
    } finally {
      setIsProcessing(false);

      // Allow the same file to be selected again.
      event.target.value = "";
    }
  };

  const formattedLastBackup = lastBackup
    ? new Date(lastBackup).toLocaleString("en-IN")
    : "No backup created yet";

  return (
    <div className="settings-panel">
      <h2>Data Backup & Restore</h2>

      <p>
        Protect your CALANDER tasks, notes, calendar, projects, goals,
        and other saved application data.
      </p>

      <div className="settings-option">
        <div className="settings-option-info">
          <FileJson size={24} />

          <div>
            <h3>Export Backup</h3>
            <p>
              Download your CALANDER data as a JSON file.
              Keep this file somewhere safe.
            </p>
          </div>
        </div>

        <button
          type="button"
          className="primary-button"
          onClick={handleExport}
          disabled={isProcessing}
        >
          <Download size={17} />
          Export
        </button>
      </div>

      <div className="settings-option">
        <div className="settings-option-info">
          <Upload size={24} />

          <div>
            <h3>Restore Backup</h3>
            <p>
              Restore your application data from a previous
              CALANDER JSON backup.
            </p>
          </div>
        </div>

        <button
          type="button"
          className="secondary-button"
          onClick={handleRestoreClick}
          disabled={isProcessing}
        >
          <Upload size={17} />
          Restore
        </button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        onChange={handleRestore}
        hidden
      />

      <div className="settings-option">
        <div className="settings-option-info">
          <ShieldCheck size={24} />

          <div>
            <h3>Last Backup</h3>
            <p>{formattedLastBackup}</p>
          </div>
        </div>
      </div>

      <div className="settings-option">
        <div className="settings-option-info">
          <AlertTriangle size={22} />

          <div>
            <h3>Important Information</h3>
            <p>
              Backup files are stored on your device. CALANDER
              does not automatically upload them to the cloud.
              Download and keep backups in a safe location.
            </p>
          </div>
        </div>
      </div>

      {message && (
        <div
          className="settings-message"
          role="status"
          aria-live="polite"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            marginTop: "16px",
          }}
        >
          {messageType === "success" ? (
            <CheckCircle2 size={18} />
          ) : (
            <AlertTriangle size={18} />
          )}

          {message}
        </div>
      )}

      <button
        type="button"
        className="primary-button"
        style={{ marginTop: "16px" }}
        onClick={() => window.location.reload()}
        disabled={isProcessing}
      >
        Reload CALANDER
      </button>
    </div>
  );
}

export default DataBackup;
