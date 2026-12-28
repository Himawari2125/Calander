
import { useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  GraduationCap,
  ClipboardList,
  TrendingUp,
  Plus,
  CalendarDays,
  Award,
  Pencil,
  Trash2,
  X,
  ChevronDown,
} from "lucide-react";
import { ITEM_COLORS } from "../utils/itemColors";

const STORAGE_KEY = "calander_academics";
const ACADEMIC_COLOR = ITEM_COLORS.academic;

const assessmentTypes = [
  "MST",
  "Quiz",
  "Assignment",
  "Lab Evaluation",
  "End Semester",
  "Other",
];

const emptySubject = { name: "", code: "" };

const emptyAssessment = {
  title: "",
  type: "MST",
  marks: "",
  total: "",
  date: "",
};

function createId() {
  return globalThis.crypto?.randomUUID?.() ||
    `academic-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function isValidDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);

  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

function getTodayString() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatDate(value) {
  if (!isValidDate(value)) return "Date not set";

  const [year, month, day] = value.split("-").map(Number);

  return new Date(year, month - 1, day).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function sanitizeAssessment(assessment) {
  if (!assessment || typeof assessment !== "object") return null;

  const marks = Number(assessment.marks);
  const total = Number(assessment.total);

  if (
    !Number.isFinite(marks) ||
    !Number.isFinite(total) ||
    marks < 0 ||
    total <= 0 ||
    marks > total
  ) {
    return null;
  }

  return {
    id: assessment.id || createId(),
    title: String(assessment.title || "Untitled Assessment"),
    type: assessmentTypes.includes(assessment.type)
      ? assessment.type
      : "Other",
    marks,
    total,
    date: isValidDate(assessment.date) ? assessment.date : "",
  };
}

function loadSubjects() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];

    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter((subject) => subject && typeof subject === "object")
      .map((subject) => ({
        id: subject.id || createId(),
        name: String(subject.name || ""),
        code: String(subject.code || ""),
        assessments: Array.isArray(subject.assessments)
          ? subject.assessments
              .map(sanitizeAssessment)
              .filter(Boolean)
          : [],
      }));
  } catch (error) {
    console.error("Unable to load academic records:", error);
    return [];
  }
}

function Academic() {
  const [subjects, setSubjects] = useState(loadSubjects);

  const [showSubjectModal, setShowSubjectModal] = useState(false);
  const [showAssessmentModal, setShowAssessmentModal] = useState(false);

  const [editingSubjectId, setEditingSubjectId] = useState(null);
  const [editingAssessmentId, setEditingAssessmentId] = useState(null);
  const [selectedSubjectId, setSelectedSubjectId] = useState(null);

  const [subjectForm, setSubjectForm] = useState({ ...emptySubject });
  const [assessmentForm, setAssessmentForm] = useState({
    ...emptyAssessment,
  });

  const [expandedSubject, setExpandedSubject] = useState(null);

  const modalRef = useRef(null);
  const previousFocusRef = useRef(null);
  const isModalOpen = showSubjectModal || showAssessmentModal;

  // Save academic records.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(subjects));
    } catch (error) {
      console.error("Unable to save academic records:", error);
    }
  }, [subjects]);

  // Modal keyboard and focus management.
  useEffect(() => {
    if (!isModalOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      const firstInput = modalRef.current?.querySelector(
        "input:not([disabled]), select:not([disabled]), button:not([disabled])"
      );
      firstInput?.focus();
    }, 0);

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        closeAllModals();
        return;
      }

      if (event.key !== "Tab") return;

      const focusable = modalRef.current?.querySelectorAll(
        'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );

      if (!focusable?.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isModalOpen]);

  // Restore focus after closing a modal.
  useEffect(() => {
    if (isModalOpen) return;

    previousFocusRef.current?.focus?.();
    previousFocusRef.current = null;
  }, [isModalOpen]);

  const closeAllModals = () => {
    setShowSubjectModal(false);
    setShowAssessmentModal(false);
    setEditingSubjectId(null);
    setEditingAssessmentId(null);
    setSelectedSubjectId(null);
    setSubjectForm({ ...emptySubject });
    setAssessmentForm({ ...emptyAssessment });
  };

  const allAssessments = useMemo(
    () =>
      subjects.flatMap((subject) =>
        subject.assessments.map((assessment) => ({
          ...assessment,
          subjectName: subject.name,
          subjectCode: subject.code,
          subjectId: subject.id,
        }))
      ),
    [subjects]
  );

  const totalSubjects = subjects.length;
  const totalAssessments = allAssessments.length;

  const totalMarksObtained = allAssessments.reduce(
    (sum, assessment) => sum + assessment.marks,
    0
  );

  const totalMaximumMarks = allAssessments.reduce(
    (sum, assessment) => sum + assessment.total,
    0
  );

  const averageMarks =
    totalMaximumMarks > 0
      ? (totalMarksObtained / totalMaximumMarks) * 100
      : 0;

  const upcomingAssessments = useMemo(() => {
    const today = getTodayString();

    return allAssessments
      .filter(
        (assessment) =>
          isValidDate(assessment.date) && assessment.date >= today
      )
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [allAssessments]);

  // SUBJECT FUNCTIONS

  const openAddSubject = (event) => {
    previousFocusRef.current = event?.currentTarget || document.activeElement;
    setSubjectForm({ ...emptySubject });
    setEditingSubjectId(null);
    setShowAssessmentModal(false);
    setShowSubjectModal(true);
  };

  const openEditSubject = (subject, event) => {
    previousFocusRef.current = event?.currentTarget || document.activeElement;
    setSubjectForm({
      name: subject.name,
      code: subject.code,
    });
    setEditingSubjectId(subject.id);
    setShowAssessmentModal(false);
    setShowSubjectModal(true);
  };

  const closeSubjectModal = () => {
    setShowSubjectModal(false);
    setEditingSubjectId(null);
    setSubjectForm({ ...emptySubject });
  };

  const saveSubject = (event) => {
    event.preventDefault();

    const name = subjectForm.name.trim();
    const code = subjectForm.code.trim();

    if (!name || !code) return;

    const duplicate = subjects.some(
      (subject) =>
        subject.code.toLowerCase() === code.toLowerCase() &&
        subject.id !== editingSubjectId
    );

    if (duplicate) {
      window.alert("A subject with this code already exists.");
      return;
    }

    if (editingSubjectId) {
      setSubjects((previous) =>
        previous.map((subject) =>
          subject.id === editingSubjectId
            ? { ...subject, name, code }
            : subject
        )
      );
    } else {
      setSubjects((previous) => [
        ...previous,
        {
          id: createId(),
          name,
          code,
          assessments: [],
        },
      ]);
    }

    closeSubjectModal();
  };

  const deleteSubject = (subjectId) => {
    const confirmed = window.confirm(
      "Delete this subject and all its assessment records?"
    );

    if (!confirmed) return;

    setSubjects((previous) =>
      previous.filter((subject) => subject.id !== subjectId)
    );

    if (expandedSubject === subjectId) {
      setExpandedSubject(null);
    }
  };

  // ASSESSMENT FUNCTIONS

  const openAddAssessment = (subjectId, event) => {
    previousFocusRef.current = event?.currentTarget || document.activeElement;
    setSelectedSubjectId(subjectId);
    setAssessmentForm({ ...emptyAssessment });
    setEditingAssessmentId(null);
    setShowSubjectModal(false);
    setShowAssessmentModal(true);
  };

  const openEditAssessment = (subjectId, assessment, event) => {
    previousFocusRef.current = event?.currentTarget || document.activeElement;
    setSelectedSubjectId(subjectId);
    setEditingAssessmentId(assessment.id);

    setAssessmentForm({
      title: assessment.title,
      type: assessment.type,
      marks: String(assessment.marks),
      total: String(assessment.total),
      date: assessment.date || "",
    });

    setShowSubjectModal(false);
    setShowAssessmentModal(true);
  };

  const closeAssessmentModal = () => {
    setShowAssessmentModal(false);
    setSelectedSubjectId(null);
    setEditingAssessmentId(null);
    setAssessmentForm({ ...emptyAssessment });
  };

  const saveAssessment = (event) => {
    event.preventDefault();

    const marks = Number(assessmentForm.marks);
    const total = Number(assessmentForm.total);
    const title = assessmentForm.title.trim();

    if (
      !title ||
      assessmentForm.marks === "" ||
      assessmentForm.total === "" ||
      !Number.isFinite(marks) ||
      !Number.isFinite(total) ||
      total <= 0 ||
      marks < 0 ||
      marks > total
    ) {
      window.alert(
        "Enter valid marks. Marks obtained cannot exceed maximum marks."
      );
      return;
    }

    if (
      assessmentForm.date &&
      !isValidDate(assessmentForm.date)
    ) {
      window.alert("Please enter a valid assessment date.");
      return;
    }

    const newAssessment = {
      id: editingAssessmentId || createId(),
      title,
      type: assessmentTypes.includes(assessmentForm.type)
        ? assessmentForm.type
        : "Other",
      marks,
      total,
      date: assessmentForm.date,
    };

    setSubjects((previous) =>
      previous.map((subject) => {
        if (subject.id !== selectedSubjectId) return subject;

        const updatedAssessments = editingAssessmentId
          ? subject.assessments.map((assessment) =>
              assessment.id === editingAssessmentId
                ? newAssessment
                : assessment
            )
          : [...subject.assessments, newAssessment];

        return {
          ...subject,
          assessments: updatedAssessments,
        };
      })
    );

    closeAssessmentModal();
  };

  const deleteAssessment = (subjectId, assessmentId) => {
    const confirmed = window.confirm("Delete this assessment record?");

    if (!confirmed) return;

    setSubjects((previous) =>
      previous.map((subject) =>
        subject.id === subjectId
          ? {
              ...subject,
              assessments: subject.assessments.filter(
                (assessment) => assessment.id !== assessmentId
              ),
            }
          : subject
      )
    );
  };

  const subjectModal = showSubjectModal && (
    <div
      className="academic-modal-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closeSubjectModal();
      }}
    >
      <div
        className="academic-dialog"
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="subject-modal-title"
      >
        <div className="modal-header">
          <h2 id="subject-modal-title">
            {editingSubjectId ? "Edit Subject" : "Add Subject"}
          </h2>

          <button
            type="button"
            className="icon-button"
            onClick={closeSubjectModal}
            aria-label="Close dialog"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={saveSubject}>
          <div className="form-group">
            <label htmlFor="subject-name">Subject Name</label>
            <input
              id="subject-name"
              type="text"
              placeholder="e.g. Data Structures"
              value={subjectForm.name}
              onChange={(event) =>
                setSubjectForm((previous) => ({
                  ...previous,
                  name: event.target.value,
                }))
              }
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="subject-code">Subject Code</label>
            <input
              id="subject-code"
              type="text"
              placeholder="e.g. PCS114"
              value={subjectForm.code}
              onChange={(event) =>
                setSubjectForm((previous) => ({
                  ...previous,
                  code: event.target.value,
                }))
              }
              required
            />
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="secondary-button"
              onClick={closeSubjectModal}
            >
              Cancel
            </button>

            <button type="submit" className="primary-button">
              {editingSubjectId ? "Save Changes" : "Add Subject"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  const assessmentModal = showAssessmentModal && (
    <div
      className="academic-modal-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closeAssessmentModal();
      }}
    >
      <div
        className="academic-dialog"
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="assessment-modal-title"
      >
        <div className="modal-header">
          <h2 id="assessment-modal-title">
            {editingAssessmentId ? "Edit Assessment" : "Add Assessment"}
          </h2>

          <button
            type="button"
            className="icon-button"
            onClick={closeAssessmentModal}
            aria-label="Close dialog"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={saveAssessment}>
          <div className="form-group">
            <label htmlFor="assessment-title">Assessment Name</label>
            <input
              id="assessment-title"
              type="text"
              placeholder="e.g. MST 1"
              value={assessmentForm.title}
              onChange={(event) =>
                setAssessmentForm((previous) => ({
                  ...previous,
                  title: event.target.value,
                }))
              }
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="assessment-type">Assessment Type</label>
            <select
              id="assessment-type"
              value={assessmentForm.type}
              onChange={(event) =>
                setAssessmentForm((previous) => ({
                  ...previous,
                  type: event.target.value,
                }))
              }
            >
              {assessmentTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="assessment-marks">Marks Obtained</label>
              <input
                id="assessment-marks"
                type="number"
                min="0"
                step="any"
                placeholder="e.g. 15"
                value={assessmentForm.marks}
                onChange={(event) =>
                  setAssessmentForm((previous) => ({
                    ...previous,
                    marks: event.target.value,
                  }))
                }
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="assessment-total">Maximum Marks</label>
              <input
                id="assessment-total"
                type="number"
                min="0.01"
                step="any"
                placeholder="e.g. 30"
                value={assessmentForm.total}
                onChange={(event) =>
                  setAssessmentForm((previous) => ({
                    ...previous,
                    total: event.target.value,
                  }))
                }
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="assessment-date">Assessment Date</label>
            <input
              id="assessment-date"
              type="date"
              value={assessmentForm.date}
              onChange={(event) =>
                setAssessmentForm((previous) => ({
                  ...previous,
                  date: event.target.value,
                }))
              }
            />
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="secondary-button"
              onClick={closeAssessmentModal}
            >
              Cancel
            </button>

            <button type="submit" className="primary-button">
              {editingAssessmentId ? "Save Changes" : "Add Assessment"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  return (
    <>
      <div className="academic-page">
        <div className="page-header">
          <div>
            <h1>Academic Management</h1>
            <p>
              Manage subjects, assessments, marks and academic progress.
            </p>
          </div>

          <button
            type="button"
            className="primary-button"
            onClick={openAddSubject}
          >
            <Plus size={18} />
            Add Subject
          </button>
        </div>

        <div className="academic-stats">
          <div className="stat-card">
            <div
              className="stat-icon"
              style={{
                color: ACADEMIC_COLOR.color,
                backgroundColor: ACADEMIC_COLOR.background,
              }}
            >
              <BookOpen size={22} />
            </div>
            <div>
              <p>Total Subjects</p>
              <h2>{totalSubjects}</h2>
            </div>
          </div>

          <div className="stat-card">
            <div
              className="stat-icon"
              style={{
                color: ACADEMIC_COLOR.color,
                backgroundColor: ACADEMIC_COLOR.background,
              }}
            >
              <TrendingUp size={22} />
            </div>
            <div>
              <p>Overall Marks</p>
              <h2>{averageMarks.toFixed(1)}%</h2>
            </div>
          </div>

          <div className="stat-card">
            <div
              className="stat-icon"
              style={{
                color: ACADEMIC_COLOR.color,
                backgroundColor: ACADEMIC_COLOR.background,
              }}
            >
              <ClipboardList size={22} />
            </div>
            <div>
              <p>Assessments</p>
              <h2>{totalAssessments}</h2>
            </div>
          </div>

          <div className="stat-card">
            <div
              className="stat-icon"
              style={{
                color: ACADEMIC_COLOR.color,
                backgroundColor: ACADEMIC_COLOR.background,
              }}
            >
              <Award size={22} />
            </div>
            <div>
              <p>Upcoming Assessments</p>
              <h2>{upcomingAssessments.length}</h2>
            </div>
          </div>
        </div>

        <section className="academic-section">
          <div className="section-header">
            <div>
              <h2>My Subjects</h2>
              <p>Manage each subject and its assessment records.</p>
            </div>
          </div>

          {subjects.length === 0 ? (
            <div className="academic-empty-state">
              <BookOpen size={40} />
              <h3>No subjects added yet</h3>
              <p>
                Your academic space is empty. Add your first subject to get
                started.
              </p>
              <button
                type="button"
                className="primary-button"
                onClick={openAddSubject}
              >
                <Plus size={18} />
                Add Your First Subject
              </button>
            </div>
          ) : (
            <div className="subjects-grid">
              {subjects.map((subject) => {
                const assessments = subject.assessments;

                const obtained = assessments.reduce(
                  (sum, item) => sum + item.marks,
                  0
                );

                const maximum = assessments.reduce(
                  (sum, item) => sum + item.total,
                  0
                );

                const percentage =
                  maximum > 0 ? (obtained / maximum) * 100 : 0;

                const isExpanded = expandedSubject === subject.id;

                return (
                  <div className="subject-card" key={subject.id}>
                    <div className="subject-card-header">
                      <div
                        className="subject-icon"
                        style={{
                          color: ACADEMIC_COLOR.color,
                          backgroundColor: ACADEMIC_COLOR.background,
                        }}
                      >
                        <GraduationCap size={22} />
                      </div>
                      <span className="subject-code">{subject.code}</span>
                    </div>

                    <h3>{subject.name}</h3>

                    <div className="subject-marks">
                      <span>Marks obtained</span>
                      <strong>
                        {obtained}/{maximum}
                      </strong>
                    </div>

                    <div className="progress-bar">
                      <div
                        className="progress-fill"
                        style={{
                          width: `${Math.min(100, percentage)}%`,
                          backgroundColor: ACADEMIC_COLOR.color,
                        }}
                      />
                    </div>

                    <p className="subject-performance">
                      {assessments.length} assessment
                      {assessments.length === 1 ? "" : "s"} recorded
                      {maximum > 0 ? ` · ${percentage.toFixed(1)}%` : ""}
                    </p>

                    <div className="academic-card-actions">
                      <button
                        type="button"
                        className="secondary-button"
                        onClick={() =>
                          setExpandedSubject(
                            isExpanded ? null : subject.id
                          )
                        }
                        aria-expanded={isExpanded}
                      >
                        {isExpanded ? "Hide Details" : "View Details"}
                        <ChevronDown
                          size={16}
                          style={{
                            transform: isExpanded
                              ? "rotate(180deg)"
                              : "none",
                          }}
                        />
                      </button>

                      <button
                        type="button"
                        className="icon-button"
                        onClick={(event) => openEditSubject(subject, event)}
                        aria-label={`Edit ${subject.name}`}
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        type="button"
                        className="icon-button danger"
                        onClick={() => deleteSubject(subject.id)}
                        aria-label={`Delete ${subject.name}`}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>

                    {isExpanded && (
                      <div className="subject-assessments">
                        <div className="subject-assessments-header">
                          <h4>Assessment Records</h4>
                          <button
                            type="button"
                            className="text-button"
                            onClick={(event) =>
                              openAddAssessment(subject.id, event)
                            }
                          >
                            <Plus size={15} />
                            Add
                          </button>
                        </div>

                        {assessments.length === 0 ? (
                          <p className="academic-no-assessments">
                            No assessments recorded yet.
                          </p>
                        ) : (
                          assessments.map((assessment) => (
                            <div
                              className="academic-assessment-item"
                              key={assessment.id}
                            >
                              <div>
                                <strong>{assessment.title}</strong>
                                <span>
                                  {assessment.type} ·{" "}
                                  {formatDate(assessment.date)}
                                </span>
                                <span>
                                  Marks: {assessment.marks}/
                                  {assessment.total}
                                </span>
                              </div>

                              <div className="assessment-actions">
                                <button
                                  type="button"
                                  className="icon-button"
                                  onClick={(event) =>
                                    openEditAssessment(
                                      subject.id,
                                      assessment,
                                      event
                                    )
                                  }
                                  aria-label={`Edit ${assessment.title}`}
                                >
                                  <Pencil size={14} />
                                </button>

                                <button
                                  type="button"
                                  className="icon-button danger"
                                  onClick={() =>
                                    deleteAssessment(
                                      subject.id,
                                      assessment.id
                                    )
                                  }
                                  aria-label={`Delete ${assessment.title}`}
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="academic-section">
          <div className="section-header">
            <div>
              <h2>Upcoming Assessments</h2>
              <p>Assessments with dates today or in the future.</p>
            </div>
          </div>

          {upcomingAssessments.length === 0 ? (
            <div className="academic-empty-state compact">
              <CalendarDays size={32} />
              <p>
                No upcoming assessments. Add a future date to an assessment
                record.
              </p>
            </div>
          ) : (
            <div className="exam-list">
              {upcomingAssessments.map((assessment) => (
                <div
                  className="exam-item"
                  key={`${assessment.subjectId}-${assessment.id}`}
                >
                  <div
                    className="exam-icon"
                    style={{
                      color: ACADEMIC_COLOR.color,
                      backgroundColor: ACADEMIC_COLOR.background,
                    }}
                  >
                    <ClipboardList size={20} />
                  </div>

                  <div className="exam-info">
                    <h3>{assessment.subjectName}</h3>
                    <p>
                      {assessment.title} · {assessment.type}
                    </p>
                  </div>

                  <div className="exam-date">
                    <CalendarDays size={16} />
                    {formatDate(assessment.date)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {subjectModal}
      {assessmentModal}
    </>
  );
}

export default Academic;
