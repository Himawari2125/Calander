
import {
  BookOpen,
  GraduationCap,
  ClipboardList,
  TrendingUp,
  Plus,
  CalendarDays,
  Award,
} from "lucide-react";

const subjects = [
  {
    name: "Data Structures",
    code: "CS201",
    marks: 78,
    total: 100,
    nextExam: "24 December 2026",
    color: "blue",
  },
  {
    name: "Machine Learning",
    code: "CS202",
    marks: 85,
    total: 100,
    nextExam: "27 December 2026",
    color: "purple",
  },
  {
    name: "Database Management",
    code: "CS203",
    marks: 68,
    total: 100,
    nextExam: "30 December 2026",
    color: "green",
  },
];

const upcomingExams = [
  {
    subject: "Data Structures",
    type: "End Semester Exam",
    date: "24 December 2026",
  },
  {
    subject: "Machine Learning",
    type: "Class Test",
    date: "27 December 2026",
  },
  {
    subject: "Database Management",
    type: "Quiz",
    date: "30 December 2026",
  },
];

function Academic() {
  const totalSubjects = subjects.length;

  const averageMarks =
    subjects.reduce(
      (total, subject) => total + subject.marks,
      0
    ) / totalSubjects;

  return (
    <div className="academic-page">

      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1>Academic Management</h1>
          <p>
            Manage your subjects, marks, exams and academic progress.
          </p>
        </div>

        <button className="primary-button">
          <Plus size={18} />
          Add Subject
        </button>
      </div>

      {/* Academic Statistics */}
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
            <p>Average Marks</p>
            <h2>{averageMarks.toFixed(1)}%</h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon purple">
            <ClipboardList size={22} />
          </div>
          <div>
            <p>Upcoming Exams</p>
            <h2>{upcomingExams.length}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon orange">
            <Award size={22} />
          </div>
          <div>
            <p>Academic Status</p>
            <h2>Active</h2>
          </div>
        </div>

      </div>

      {/* Subjects Section */}
      <section className="academic-section">

        <div className="section-header">
          <div>
            <h2>My Subjects</h2>
            <p>Track your performance in each subject.</p>
          </div>
        </div>

        <div className="subjects-grid">

          {subjects.map((subject) => (
            <div className="subject-card" key={subject.code}>

              <div className="subject-card-header">
                <div className={`subject-icon ${subject.color}`}>
                  <GraduationCap size={22} />
                </div>

                <span className="subject-code">
                  {subject.code}
                </span>
              </div>

              <h3>{subject.name}</h3>

              <div className="subject-marks">
                <span>Marks obtained</span>
                <strong>
                  {subject.marks}/{subject.total}
                </strong>
              </div>

              <div className="progress-bar">
                <div
                  className={`progress-fill ${subject.color}`}
                  style={{
                    width: `${
                      (subject.marks / subject.total) * 100
                    }%`,
                  }}
                ></div>
              </div>

              <div className="subject-exam">
                <CalendarDays size={15} />
                <span>Next: {subject.nextExam}</span>
              </div>

            </div>
          ))}

        </div>
      </section>

      {/* Upcoming Exams */}
      <section className="academic-section">

        <div className="section-header">
          <div>
            <h2>Upcoming Assessments</h2>
            <p>Keep track of your upcoming academic deadlines.</p>
          </div>
        </div>

        <div className="exam-list">

          {upcomingExams.map((exam, index) => (
            <div className="exam-item" key={index}>

              <div className="exam-icon">
                <ClipboardList size={20} />
              </div>

              <div className="exam-info">
                <h3>{exam.subject}</h3>
                <p>{exam.type}</p>
              </div>

              <div className="exam-date">
                <CalendarDays size={16} />
                {exam.date}
              </div>

            </div>
          ))}

        </div>
      </section>

    </div>
  );
}

export default Academic;
