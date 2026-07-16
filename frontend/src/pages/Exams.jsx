import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import Modal from "../components/Modal";
import { useAuth } from "../context/AuthContext";
import * as examsApi from "../api/exams";
import * as subjectsApi from "../api/subjects";

function formatExamDate(iso) {
  const d = new Date(iso);
  return {
    day: d.toLocaleDateString(undefined, { day: "2-digit" }),
    month: d.toLocaleDateString(undefined, { month: "short" }),
  };
}

export default function Exams() {
  const { isCR } = useAuth();
  const [exams, setExams] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ subjectId: "", examType: "", date: "", time: "", notes: "" });
  const [error, setError] = useState("");

  const loadAll = async () => {
    const [examsRes, subjectsRes] = await Promise.all([examsApi.getExams(), subjectsApi.getSubjects()]);
    setExams(examsRes.data.data);
    setSubjects(subjectsRes.data.data);
    setLoading(false);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await examsApi.createExam(form);
      await loadAll();
      setShowModal(false);
      setForm({ subjectId: "", examType: "", date: "", time: "", notes: "" });
    } catch (err) {
      setError(err.response?.data?.message || "Could not add exam");
    }
  };

  const handleDelete = async (id) => {
    await examsApi.deleteExam(id);
    setExams(exams.filter((e) => e._id !== id));
  };

  if (loading) {
    return (
      <Layout>
        <div className="loading-text">Loading exams...</div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="page-header">
        <div>
          <h1 className="page-title">Exams</h1>
          <div className="page-subtitle">All exams, sorted by date</div>
        </div>
        {isCR && (
          <button className="btn btn-gold" onClick={() => setShowModal(true)}>
            Add exam
          </button>
        )}
      </div>

      {exams.length === 0 ? (
        <div className="empty-state">No exams scheduled yet.</div>
      ) : (
        <div className="exam-list">
          {exams.map((exam) => {
            const { day, month } = formatExamDate(exam.date);
            return (
              <div className={"exam-row" + (exam.isPast ? " past" : "")} key={exam._id}>
                <div className="exam-date">
                  {day} {month}
                  <span>{exam.time}</span>
                </div>
                <div>
                  <div className="exam-info-title">
                    {exam.subject?.name} · {exam.examType}
                  </div>
                  {exam.notes && <div className="exam-info-sub">{exam.notes}</div>}
                </div>
                <div className="badge badge-cr">{exam.subject?.code}</div>
                {isCR ? (
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(exam._id)}>
                    Delete
                  </button>
                ) : (
                  <span />
                )}
              </div>
            );
          })}
        </div>
      )}

      {showModal && (
        <Modal title="Add exam" onClose={() => setShowModal(false)}>
          {error && <div className="error-banner">{error}</div>}
          <form onSubmit={handleCreate}>
            <div className="form-field">
              <label>Subject</label>
              <select
                value={form.subjectId}
                onChange={(e) => setForm({ ...form, subjectId: e.target.value })}
                required
              >
                <option value="" disabled>
                  Select a subject
                </option>
                {subjects.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.name} ({s.code})
                  </option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label>Exam type</label>
              <input
                value={form.examType}
                onChange={(e) => setForm({ ...form, examType: e.target.value })}
                placeholder="Mid Sem, End Sem, Quiz..."
                required
              />
            </div>
            <div className="form-field">
              <label>Date</label>
              <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
            </div>
            <div className="form-field">
              <label>Time</label>
              <input type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} required />
            </div>
            <div className="form-field">
              <label>Additional notes</label>
              <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            </div>
            <button className="btn btn-primary" type="submit" style={{ width: "100%", justifyContent: "center" }}>
              Add exam
            </button>
          </form>
        </Modal>
      )}
    </Layout>
  );
}
