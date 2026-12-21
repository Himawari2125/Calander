
import { useEffect, useMemo, useState } from "react";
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

const STORAGE_KEY = "calander_notes";

const initialNotes = [
  {
    id: 1,
    title: "Machine Learning Notes",
    content:
      "Important concepts: supervised learning, unsupervised learning, regression, classification and clustering.",
    category: "Study",
    date: "20 December 2026",
    pinned: true,
  },
  {
    id: 2,
    title: "Project Development Ideas",
    content:
      "Improve the dashboard, add analytics, implement user authentication and connect the database.",
    category: "Project",
    date: "19 December 2026",
    pinned: false,
  },
  {
    id: 3,
    title: "Weekly Goals",
    content:
      "Complete pending assignments, revise important topics and organize the weekly schedule.",
    category: "Personal",
    date: "18 December 2026",
    pinned: false,
  },
  {
    id: 4,
    title: "Ideas for Future Features",
    content:
      "Add smart reminders, productivity reports, recurring tasks and calendar synchronization.",
    category: "Ideas",
    date: "17 December 2026",
    pinned: true,
  },
];

const categories = ["All", "Study", "Project", "Personal", "Ideas"];

const readNotes = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return initialNotes;

    const parsed = JSON.parse(saved);

    return Array.isArray(parsed) ? parsed : initialNotes;
  } catch {
    return initialNotes;
  }
};

function Notes() {
  const [notes, setNotes] = useState(readNotes);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [showEditor, setShowEditor] = useState(false);
  const [editingNote, setEditingNote] = useState(null);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("Study");

  // Save notes whenever they change.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    } catch (error) {
      console.error("Unable to save notes:", error);
    }
  }, [notes]);

  // Search and filter notes.
  const filteredNotes = useMemo(() => {
    return notes.filter((note) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        (note.title || "").toLowerCase().includes(searchText) ||
        (note.content || "").toLowerCase().includes(searchText);

      const matchesCategory =
        activeCategory === "All" ||
        note.category === activeCategory;

      return matchesSearch && matchesCategory;
    });
  }, [notes, search, activeCategory]);

  // Show pinned notes first.
  const sortedNotes = useMemo(() => {
    return [...filteredNotes].sort(
      (a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned))
    );
  }, [filteredNotes]);

  const pinnedNotes = notes.filter((note) => note.pinned).length;

  // Open a new note editor.
  const openNewNote = () => {
    setEditingNote(null);
    setTitle("");
    setContent("");
    setCategory("Study");
    setShowEditor(true);
  };

  // Open an existing note for editing.
  const openEditNote = (note) => {
    setEditingNote(note);
    setTitle(note.title || "");
    setContent(note.content || "");
    setCategory(note.category || "Study");
    setShowEditor(true);
  };

  // Close editor.
  const closeEditor = () => {
    setShowEditor(false);
    setEditingNote(null);
    setTitle("");
    setContent("");
    setCategory("Study");
  };

  // Create or update a note.
  const saveNote = (event) => {
    event.preventDefault();

    const cleanTitle = title.trim();
    const cleanContent = content.trim();

    if (!cleanTitle || !cleanContent) return;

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
        id: crypto.randomUUID(),
        title: cleanTitle,
        content: cleanContent,
        category,
        date: new Date().toLocaleDateString("en-IN", {
          day: "numeric",
          month: "long",
          year: "numeric",
        }),
        pinned: false,
      };

      setNotes((previousNotes) => [
        newNote,
        ...previousNotes,
      ]);
    }

    closeEditor();
  };

  // Delete a note.
  const deleteNote = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this note?"
    );

    if (!confirmed) return;

    setNotes((previousNotes) =>
      previousNotes.filter((note) => note.id !== id)
    );
  };

  // Pin or unpin a note.
  const togglePin = (id) => {
    setNotes((previousNotes) =>
      previousNotes.map((note) =>
        note.id === id
          ? { ...note, pinned: !note.pinned }
          : note
      )
    );
  };

  // Select category icon.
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
      {/* Header */}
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
          <div className="stat-icon blue">
            <FileText size={22} />
          </div>

          <div>
            <p>Total Notes</p>
            <h2>{notes.length}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon orange">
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
            type="text"
            placeholder="Search your notes..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
      </div>

      {/* Categories */}
      <div className="notes-categories">
        {categories.map((item) => (
          <button
            type="button"
            key={item}
            className={
              activeCategory === item
                ? "category-button active"
                : "category-button"
            }
            onClick={() => setActiveCategory(item)}
          >
            {item}
          </button>
        ))}
      </div>

      {/* Notes Grid */}
      <div className="notes-grid">
        {sortedNotes.map((note) => (
          <div className="note-card" key={note.id}>
            <div className="note-card-header">
              <div className="note-category">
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
                  aria-label="Edit note"
                  title="Edit note"
                >
                  <Edit3 size={17} />
                </button>

                <button
                  type="button"
                  onClick={() => deleteNote(note.id)}
                  aria-label="Delete note"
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
              {note.date}
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {sortedNotes.length === 0 && (
        <div className="empty-notes">
          <FileText size={40} />
          <h3>No notes found</h3>
          <p>Try another search or create a new note.</p>
        </div>
      )}

      {/* Note Editor */}
      {showEditor && (
        <div
          className="note-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeEditor();
            }
          }}
        >
          <div className="note-modal">
            <div className="note-modal-header">
              <h2>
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
              <label htmlFor="note-title">Note Title</label>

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
                <option value="Study">Study</option>
                <option value="Project">Project</option>
                <option value="Personal">Personal</option>
                <option value="Ideas">Ideas</option>
              </select>

              <label htmlFor="note-content">Note Content</label>

              <textarea
                id="note-content"
                placeholder="Write your note here..."
                rows="6"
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
