
import { useState } from "react";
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

const categories = [
  "All",
  "Study",
  "Project",
  "Personal",
  "Ideas",
];

function Notes() {
  const [notes, setNotes] = useState(initialNotes);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [showEditor, setShowEditor] = useState(false);
  const [editingNote, setEditingNote] = useState(null);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("Study");

  const filteredNotes = notes.filter((note) => {
    const matchesSearch =
      note.title.toLowerCase().includes(search.toLowerCase()) ||
      note.content.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      activeCategory === "All" ||
      note.category === activeCategory;

    return matchesSearch && matchesCategory;
  });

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

  const saveNote = (event) => {
    event.preventDefault();

    if (!title.trim() || !content.trim()) {
      return;
    }

    if (editingNote) {
      setNotes((previousNotes) =>
        previousNotes.map((note) =>
          note.id === editingNote.id
            ? { ...note, title, content, category }
            : note
        )
      );
    } else {
      const newNote = {
        id: Date.now(),
        title,
        content,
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

    setShowEditor(false);
  };

  const deleteNote = (id) => {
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

  const sortedNotes = [...filteredNotes].sort(
    (a, b) => Number(b.pinned) - Number(a.pinned)
  );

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
            <h2>{notes.filter((note) => note.pinned).length}</h2>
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
                  onClick={() => togglePin(note.id)}
                  aria-label="Pin note"
                  title="Pin note"
                  type="button"
                >
                  <Pin
                    size={17}
                    fill={note.pinned ? "currentColor" : "none"}
                  />
                </button>

                <button
                  onClick={() => openEditNote(note)}
                  aria-label="Edit note"
                  title="Edit note"
                  type="button"
                >
                  <Edit3 size={17} />
                </button>

                <button
                  onClick={() => deleteNote(note.id)}
                  aria-label="Delete note"
                  title="Delete note"
                  type="button"
                >
                  <Trash2 size={17} />
                </button>

              </div>
            </div>

            <h3>{note.title}</h3>

            <p className="note-content">
              {note.content}
            </p>

            <div className="note-date">
              <Clock size={14} />
              {note.date}
            </div>

          </div>
        ))}

      </div>

      {sortedNotes.length === 0 && (
        <div className="empty-notes">
          <FileText size={40} />
          <h3>No notes found</h3>
          <p>Try another search or create a new note.</p>
        </div>
      )}

      {/* Note Editor */}
      {showEditor && (
        <div className="note-modal-overlay">

          <div className="note-modal">

            <div className="note-modal-header">
              <h2>
                {editingNote ? "Edit Note" : "Create New Note"}
              </h2>

              <button
                onClick={() => setShowEditor(false)}
                aria-label="Close editor"
                type="button"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={saveNote}>

              <label htmlFor="note-title">
                Note Title
              </label>

              <input
                id="note-title"
                type="text"
                placeholder="Enter note title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                required
              />

              <label htmlFor="note-category">
                Category
              </label>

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

              <label htmlFor="note-content">
                Note Content
              </label>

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
                  onClick={() => setShowEditor(false)}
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
