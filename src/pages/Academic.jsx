
import { useEffect, useMemo, useState } from "react";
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

const STORAGE_KEY = "calander_academics";

const assessmentTypes = [
  "MST",
  "Quiz",
  "Assignment",
  "Lab Evaluation",
  "End Semester",
  "Other",
];

const emptySubject = {
  name: "",
  code: "",
};

const emptyAssessment = {
  title: "",
  type: "MST",
  marks: "",
  total: "",
  date: "",
};

function loadSubjects() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return [];

    const parsed = JSON.parse(saved);

    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter((subject) => subject && typeof subject === "object")
      .map((subject) => ({
        id: subject.id || crypto.randomUUID(),
        name: String(subject.name || ""),
        code: String(subject.code || ""),
        assessments: Array.isArray(subject.assessments)
          ? subject.assessments
          : [],
      }));
  } catch (error) {
    console.error("Unable to load academic records:", error);
    return [];
  }
}

function formatDate(date) {
  if (!date) return "Date not set";

  const parsedDate = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date not set";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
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

  // Persist academic records.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(subjects));
    } catch (error) {
      console.error("Unable to save academic records:", error);
    }
  }, [subjects]);

  // Close the active popup with Escape.
  useEffect(() => {
    if (!showSubjectModal && !showAssessmentModal) return undefined;

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setShowSubjectModal(false);
        setShowAssessmentModal(false);
        setEditingSubjectId(null);
        setEditingAssessmentId(null);
        setSelectedSubjectId(null);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => window.removeEventListener("keydown", handleEscape);
  }, [showSubjectModal, showAssessmentModal]);

  // Prevent background scrolling while a popup is open.
  useEffect(() => {
    const isModalOpen = showSubjectModal || showAssessmentModal;

    if (!isModalOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [showSubjectModal, showAssessmentModal]);

  const totalSubjects = subjects.length;

  const allAssessments = subjects.flatMap((subject) =>
    subject.assessments.map((assessment) => ({
      ...assessment,
      subjectName: subject.name,
      subjectCode: subject.code,
      subjectId: subject.id,
    }))
  );

  const totalAssessments = allAssessments.length;

  const totalMarksObtained = allAssessments.reduce(
    (sum, assessment) => sum + Number(assessment.marks || 0),
    0
  );

  const totalMaximumMarks = allAssessments.reduce(
    (sum, assessment) => sum + Number(assessment.total || 0),
    0
  );

  const averageMarks =
    totalMaximumMarks > 0
      ? (totalMarksObtained / totalMaximumMarks) * 100
      : 0;

  const upcomingAssessments = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return allAssessments
      .filter((assessment) => {
        if (!assessment.date) return false;

        const assessmentDate = new Date(`${assessment.date}T00:00:00`);

        return (
          !Number.isNaN(assessmentDate.getTime()) &&
          assessmentDate >= today
        );
      })
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [allAssessments]);

  // Subject popup functions.
  const openAddSubject = () => {
    setSubjectForm({ ...emptySubject });
    setEditingSubjectId(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
    setShowSubjectModal(true);
  };

  const closeSubjectModal = () => {
    setShowSubjectModal(false);
    setEditingSubjectId(null);
    setSubjectForm({ ...emptySubject });
  };

  const openEditSubject = (subject) => {
    setSubjectForm({
      name: subject.name,
      code: subject.code,
    });

    setEditingSubjectId(subject.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
    setShowSubjectModal(true);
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
          id: crypto.randomUUID(),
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

  // Assessment popup functions.
  const openAddAssessment = (subjectId) => {
    setSelectedSubjectId(subjectId);
    setAssessmentForm({ ...emptyAssessment });
    setEditingAssessmentId(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
    setShowAssessmentModal(true);
  };

  const closeAssessmentModal = () => {
    setShowAssessmentModal(false);
    setSelectedSubjectId(null);
    setEditingAssessmentId(null);
    setAssessmentForm({ ...emptyAssessment });
  };

  const openEditAssessment = (subjectId, assessment) => {
    setSelectedSubjectId(subjectId);
    setEditingAssessmentId(assessment.id);

    setAssessmentForm({
      title: assessment.title,
      type: assessment.type,
      marks: String(assessment.marks),
      total: String(assessment.total),
      date: assessment.date || "",
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
    setShowAssessmentModal(true);
  };

  const saveAssessment = (event) => {
    event.preventDefault();

    const marks = Number(assessmentForm.marks);
    const total = Number(assessmentForm.total);
    const title = assessmentForm.title.trim();

    if (
      !title ||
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

    const newAssessment = {
      id: editingAssessmentId || crypto.randomUUID(),
      title,
      type: assessmentForm.type,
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

  return (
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
          <div className="stat-icon blue">
            <BookOpen size={22} />
          </div>
          <div>
            <p>Total Subjects</p>
            <h2>{totalSubjects}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon green">
            <TrendingUp size={22} />
          </div>
          <div>
            <p>Overall Marks</p>
            <h2>{averageMarks.toFixed(1)}%</h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon purple">
            <ClipboardList size={22} />
          </div>
          <div>
            <p>Assessments</p>
            <h2>{totalAssessments}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon orange">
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
              Your academic space is empty. Add your first subject to get started.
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
                (sum, item) => sum + Number(item.marks || 0),
                0
              );

              const maximum = assessments.reduce(
                (sum, item) => sum + Number(item.total || 0),
                0
              );

              const percentage =
                maximum > 0 ? (obtained / maximum) * 100 : 0;

              const isExpanded = expandedSubject === subject.id;

              return (
                <div className="subject-card" key={subject.id}>
                  <div className="subject-card-header">
                    <div className="subject-icon blue">
                      <GraduationCap size={22} />
                    </div>
                    <span className="subject-code">{subject.code}</span>
                  </div>

                  <h3>{subject.name}</h3>

                  <div className="subject-marks">
                    <span>Marks obtained</span>
                    <strong>{obtained}/{maximum}</strong>
                  </div>

                  <div className="progress-bar">
                    <div
                      className="progress-fill blue"
                      style={{
                        width: `${Math.min(100, percentage)}%`,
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
                      onClick={() => openEditSubject(subject)}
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
                          onClick={() => openAddAssessment(subject.id)}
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
                                {assessment.type} · {formatDate(assessment.date)}
                              </span>
                              <span>
                                Marks: {assessment.marks}/{assessment.total}
                              </span>
                            </div>

                            <div className="assessment-actions">
                              <button
                                type="button"
                                className="icon-button"
                                onClick={() =>
                                  openEditAssessment(subject.id, assessment)
                                }
                                aria-label="Edit assessment"
                              >
                                <Pencil size={14} />
                              </button>

                              <button
                                type="button"
                                className="icon-button danger"
                                onClick={() =>
                                  deleteAssessment(subject.id, assessment.id)
                                }
                                aria-label="Delete assessment"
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
              No upcoming assessments. Add a future date to an assessment record.
            </p>
          </div>
        ) : (
          <div className="exam-list">
            {upcomingAssessments.map((assessment) => (
              <div
                className="exam-item"
                key={`${assessment.subjectId}-${assessment.id}`}
              >
                <div className="exam-icon">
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

      {showSubjectModal && (
        <div
          className="modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeSubjectModal();
            }
          }}
        >
          <div
            className="task-modal academic-modal"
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
                  autoFocus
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
      )}

      {showAssessmentModal && (
        <div
          className="modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeAssessmentModal();
            }
          }}
        >
          <div
            className="task-modal academic-modal"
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
                  autoFocus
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
                  {editingAssessmentId
                    ? "Save Changes"
                    : "Add Assessment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Academic;
