
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Plus,
  Search,
  FileText,
  Pin,
  Trash2,
  Edit3,
  Clock,
  BookOpen,
  Briefcase,
  Lightbulb,
  X,
} from "lucide-react";

import { ITEM_COLORS } from "../utils/itemColors";

const STORAGE_KEY = "calander_notes";

const CATEGORIES = ["All", "Study", "Project", "Personal", "Ideas"];

const NOTE_COLOR = ITEM_COLORS.note;

const createId = () => {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }

  return `note-${Date.now()}-${Math.random().toString(36).slice(2)}`;
};

const getCurrentDate = () =>
  new Date().toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

const sanitizeNote = (note) => {
  if (!note || typeof note !== "object" || Array.isArray(note)) {
    return null;
  }

  const title =
    typeof note.title === "string" ? note.title.trim() : "";

  const content =
    typeof note.content === "string" ? note.content : "";

  if (!title || !content.trim()) return null;

  return {
    id:
      typeof note.id === "string" && note.id
        ? note.id
        : createId(),
    title: title.slice(0, 120),
    content: content.slice(0, 10000),
    category: CATEGORIES.includes(note.category) && note.category !== "All"
      ? note.category
      : "Personal",
    date:
      typeof note.date === "string"
        ? note.date
        : "",
    pinned: Boolean(note.pinned),
  };
};

function readNotes() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return [];

    const parsed = JSON.parse(saved);

    if (!Array.isArray(parsed)) return [];

    return parsed.map(sanitizeNote).filter(Boolean);
  } catch (error) {
    console.error("Unable to read notes:", error);
    return [];
  }
}

function Notes() {
  const [notes, setNotes] = useState(readNotes);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [showEditor, setShowEditor] = useState(false);
  const [editingNote, setEditingNote] = useState(null);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("Study");

  const modalRef = useRef(null);
  const previousFocusRef = useRef(null);

  // Save notes.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    } catch (error) {
      console.error("Unable to save notes:", error);
    }
  }, [notes]);

  // Refresh notes when another browser tab changes them.
  useEffect(() => {
    const refreshNotes = () => {
      setNotes(readNotes());
    };

    window.addEventListener("storage", refreshNotes);
    window.addEventListener("focus", refreshNotes);

    return () => {
      window.removeEventListener("storage", refreshNotes);
      window.removeEventListener("focus", refreshNotes);
    };
  }, []);

  // Modal keyboard and focus handling.
  useEffect(() => {
    if (!showEditor) return;

    previousFocusRef.current = document.activeElement;

    const modal = modalRef.current;
    const firstInput = modal?.querySelector(
      "input, select, textarea, button"
    );

    firstInput?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        closeEditor();
      }

      if (event.key === "Tab" && modal) {
        const focusable = modal.querySelectorAll(
          "input:not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled])"
        );

        if (!focusable.length) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (
          !event.shiftKey &&
          document.activeElement === last
        ) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previousFocusRef.current?.focus?.();
    };
  }, [showEditor]);

  const filteredNotes = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return notes.filter((note) => {
      const matchesSearch =
        note.title.toLowerCase().includes(searchText) ||
        note.content.toLowerCase().includes(searchText);

      const matchesCategory =
        activeCategory === "All" ||
        note.category === activeCategory;

      return matchesSearch && matchesCategory;
    });
  }, [notes, search, activeCategory]);

  const sortedNotes = useMemo(() => {
    return [...filteredNotes].sort(
      (a, b) => Number(b.pinned) - Number(a.pinned)
    );
  }, [filteredNotes]);

  const pinnedNotes = useMemo(
    () => notes.filter((note) => note.pinned).length,
    [notes]
  );

  const openNewNote = () => {
    setEditingNote(null);
    setTitle("");
    setContent("");
    setCategory("Study");
    setShowEditor(true);
  };

  const openEditNote = (note) => {
    setEditingNote(note);
    setTitle(note.title);
    setContent(note.content);
    setCategory(note.category);
    setShowEditor(true);
  };

  const closeEditor = () => {
    setShowEditor(false);
    setEditingNote(null);
    setTitle("");
    setContent("");
    setCategory("Study");
  };

  const saveNote = (event) => {
    event.preventDefault();

    const cleanTitle = title.trim();
    const cleanContent = content.trim();

    if (!cleanTitle) {
      alert("Please enter a note title.");
      return;
    }

    if (!cleanContent) {
      alert("Please enter some note content.");
      return;
    }

    if (cleanTitle.length > 120 || cleanContent.length > 10000) {
      alert("The note exceeds the allowed length.");
      return;
    }

    if (!CATEGORIES.includes(category) || category === "All") {
      alert("Please select a valid category.");
      return;
    }

    if (editingNote) {
      setNotes((previousNotes) =>
        previousNotes.map((note) =>
          note.id === editingNote.id
            ? {
                ...note,
                title: cleanTitle,
                content: cleanContent,
                category,
              }
            : note
        )
      );
    } else {
      const newNote = {
        id: createId(),
        title: cleanTitle,
        content: cleanContent,
        category,
        date: getCurrentDate(),
        pinned: false,
      };

      setNotes((previousNotes) => [
        newNote,
        ...previousNotes,
      ]);
    }

    closeEditor();
  };

  const deleteNote = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this note?"
    );

    if (!confirmed) return;

    setNotes((previousNotes) =>
      previousNotes.filter((note) => note.id !== id)
    );
  };

  const togglePin = (id) => {
    setNotes((previousNotes) =>
      previousNotes.map((note) =>
        note.id === id
          ? { ...note, pinned: !note.pinned }
          : note
      )
    );
  };

  const getCategoryIcon = (noteCategory) => {
    switch (noteCategory) {
      case "Study":
        return <BookOpen size={17} />;

      case "Project":
        return <Briefcase size={17} />;

      case "Ideas":
        return <Lightbulb size={17} />;

      default:
        return <FileText size={17} />;
    }
  };

  return (
    <div className="notes-page">
      <div className="page-header">
        <div>
          <h1>My Notes</h1>
          <p>
            Capture ideas, organize information and keep everything in one place.
          </p>
        </div>

        <button
          type="button"
          className="primary-button"
          onClick={openNewNote}
        >
          <Plus size={18} />
          New Note
        </button>
      </div>

      {/* Notes Statistics */}
      <div className="notes-summary">
        <div className="stat-card">
          <div
            className="stat-icon"
            style={{
              color: NOTE_COLOR.color,
              backgroundColor: NOTE_COLOR.background,
            }}
          >
            <FileText size={22} />
          </div>

          <div>
            <p>Total Notes</p>
            <h2>{notes.length}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div
            className="stat-icon"
            style={{
              color: NOTE_COLOR.color,
              backgroundColor: NOTE_COLOR.background,
            }}
          >
            <Pin size={22} />
          </div>

          <div>
            <p>Pinned Notes</p>
            <h2>{pinnedNotes}</h2>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="notes-toolbar">
        <div className="notes-search">
          <Search size={19} />

          <input
            type="search"
            placeholder="Search your notes..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Search notes"
          />
        </div>
      </div>

      {/* Categories */}
      <div className="notes-categories">
        {CATEGORIES.map((item) => (
          <button
            type="button"
            key={item}
            className={
              activeCategory === item
                ? "category-button active"
                : "category-button"
            }
            onClick={() => setActiveCategory(item)}
            aria-pressed={activeCategory === item}
          >
            {item}
          </button>
        ))}
      </div>

      {/* Notes Grid */}
      {sortedNotes.length > 0 && (
        <div className="notes-grid">
          {sortedNotes.map((note) => (
            <div className="note-card" key={note.id}>
              <div className="note-card-header">
                <div
                  className="note-category"
                  style={{ color: NOTE_COLOR.color }}
                >
                  {getCategoryIcon(note.category)}
                  <span>{note.category}</span>
                </div>

                <div className="note-actions">
                  <button
                    type="button"
                    onClick={() => togglePin(note.id)}
                    aria-label={note.pinned ? "Unpin note" : "Pin note"}
                    title={note.pinned ? "Unpin note" : "Pin note"}
                  >
                    <Pin
                      size={17}
                      fill={note.pinned ? "currentColor" : "none"}
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => openEditNote(note)}
                    aria-label={`Edit ${note.title}`}
                    title="Edit note"
                  >
                    <Edit3 size={17} />
                  </button>

                  <button
                    type="button"
                    onClick={() => deleteNote(note.id)}
                    aria-label={`Delete ${note.title}`}
                    title="Delete note"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>

              <h3>{note.title}</h3>

              <p className="note-content">{note.content}</p>

              <div className="note-date">
                <Clock size={14} />
                {note.date || "Date not available"}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {sortedNotes.length === 0 && (
        <div className="empty-notes">
          <FileText size={40} />

          <h3>
            {notes.length === 0
              ? "Your notes space is empty"
              : "No notes found"}
          </h3>

          <p>
            {notes.length === 0
              ? "Start capturing your thoughts and ideas by creating your first note."
              : "Try another search or category filter."}
          </p>

          {notes.length === 0 && (
            <button
              type="button"
              className="primary-button"
              onClick={openNewNote}
            >
              <Plus size={17} />
              Create Your First Note
            </button>
          )}
        </div>
      )}

      {/* Create / Edit Note Modal */}
      {showEditor && (
        <div
          className="note-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeEditor();
            }
          }}
        >
          <div
            ref={modalRef}
            className="note-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="note-modal-title"
          >
            <div className="note-modal-header">
              <h2 id="note-modal-title">
                {editingNote ? "Edit Note" : "Create New Note"}
              </h2>

              <button
                type="button"
                onClick={closeEditor}
                aria-label="Close editor"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={saveNote}>
              <label htmlFor="note-title">Note Title *</label>

              <input
                id="note-title"
                type="text"
                placeholder="Enter note title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={120}
                required
              />

              <label htmlFor="note-category">Category</label>

              <select
                id="note-category"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
              >
                {CATEGORIES.filter((item) => item !== "All").map(
                  (item) => (
                    <option value={item} key={item}>
                      {item}
                    </option>
                  )
                )}
              </select>

              <label htmlFor="note-content">Note Content *</label>

              <textarea
                id="note-content"
                placeholder="Write your note here..."
                rows="6"
                maxLength={10000}
                value={content}
                onChange={(event) => setContent(event.target.value)}
                required
              />

              <div className="note-modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={closeEditor}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                >
                  {editingNote ? "Update Note" : "Save Note"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Notes;
