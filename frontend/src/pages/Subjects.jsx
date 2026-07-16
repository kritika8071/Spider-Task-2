import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Layout from "../components/Layout";
import Modal from "../components/Modal";
import { useAuth } from "../context/AuthContext";
import * as subjectsApi from "../api/subjects";

export default function Subjects() {
  const { isCR } = useAuth();
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: "", code: "" });
  const [error, setError] = useState("");

  useEffect(() => {
    subjectsApi.getSubjects().then((res) => {
      setSubjects(res.data.data);
      setLoading(false);
    });
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await subjectsApi.createSubject(form);
      setSubjects([...subjects, res.data.data]);
      setShowModal(false);
      setForm({ name: "", code: "" });
    } catch (err) {
      setError(err.response?.data?.message || "Could not create subject");
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="loading-text">Loading subjects...</div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="page-header">
        <div>
          <h1 className="page-title">Subjects</h1>
          <div className="page-subtitle">Attendance, notes, and exams live inside each subject</div>
        </div>
        {isCR && (
          <button className="btn btn-gold" onClick={() => setShowModal(true)}>
            New subject
          </button>
        )}
      </div>

      {subjects.length === 0 ? (
        <div className="empty-state">No subjects added yet.</div>
      ) : (
        <div className="subject-grid">
          {subjects.map((subject) => (
            <Link key={subject._id} to={`/subjects/${subject._id}`} className="subject-tile">
              <div className="subject-tile-code">{subject.code}</div>
              <div className="subject-tile-name">{subject.name}</div>
              <div className="subject-tile-links">Attendance · Notes · view details</div>
            </Link>
          ))}
        </div>
      )}

      {showModal && (
        <Modal title="New subject" onClose={() => setShowModal(false)}>
          {error && <div className="error-banner">{error}</div>}
          <form onSubmit={handleCreate}>
            <div className="form-field">
              <label>Subject name</label>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required autoFocus />
            </div>
            <div className="form-field">
              <label>Subject code</label>
              <input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} required />
            </div>
            <button className="btn btn-primary" type="submit" style={{ width: "100%", justifyContent: "center" }}>
              Create subject
            </button>
          </form>
        </Modal>
      )}
    </Layout>
  );
}
