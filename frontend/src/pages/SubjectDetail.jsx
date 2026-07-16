import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import Layout from "../components/Layout";
import { useAuth } from "../context/AuthContext";
import * as subjectsApi from "../api/subjects";
import * as attendanceApi from "../api/attendance";
import * as notesApi from "../api/notes";

const STATUS_OPTIONS = ["Present", "Absent", "No Class"];

function statusClass(status) {
  if (status === "Present") return "present";
  if (status === "Absent") return "absent";
  return "noclass";
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function formatCellDate(iso) {
  const d = new Date(iso);
  return d.getDate();
}

function AttendanceTab({ subjectId }) {
  const { isCR } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(todayISO());
  const [roster, setRoster] = useState([]);
  const [draft, setDraft] = useState({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadAttendance = async () => {
    const res = await attendanceApi.getSubjectAttendance(subjectId);
    setData(res.data.data);
    setLoading(false);
  };

  useEffect(() => {
    loadAttendance();
  }, [subjectId]);

  useEffect(() => {
    if (!isCR) return;
    const loadRosterAndDate = async () => {
      const rosterRes = await attendanceApi.getRoster();
      setRoster(rosterRes.data.data);
      const dateRes = await attendanceApi.getAttendanceForDate(subjectId, selectedDate);
      const existing = dateRes.data.data;
      const nextDraft = {};
      rosterRes.data.data.forEach((student) => {
        const record = existing?.records?.find((r) => r.student._id === student._id);
        nextDraft[student._id] = record ? record.status : "Present";
      });
      setDraft(nextDraft);
    };
    loadRosterAndDate();
  }, [isCR, subjectId, selectedDate]);

  const handleSave = async () => {
    setSaving(true);
    setError("");
    try {
      const records = Object.entries(draft).map(([studentId, status]) => ({ studentId, status }));
      await attendanceApi.markAttendance({ subjectId, date: selectedDate, records });
      await loadAttendance();
    } catch (err) {
      setError(err.response?.data?.message || "Could not save attendance");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="loading-text">Loading attendance...</div>;

  return (
    <div>
      <div className="attendance-summary">
        <div className="summary-stat">
          <div className="summary-stat-value">{data.summary.totalPresent}</div>
          <div className="summary-stat-label">Total present</div>
        </div>
        <div className="summary-stat">
          <div className="summary-stat-value">{data.summary.totalAbsent}</div>
          <div className="summary-stat-label">Total absent</div>
        </div>
        <div className="summary-stat percentage">
          <div className="summary-stat-value">{data.summary.attendancePercentage}%</div>
          <div className="summary-stat-label">Attendance percentage</div>
        </div>
      </div>

      <div className="section-title">Calendar</div>
      {data.calendar.length === 0 ? (
        <div className="empty-state">No attendance marked yet for this subject.</div>
      ) : (
        <>
          <div className="register-grid">
            {data.calendar.map((entry) => (
              <div key={entry.date} className={"register-cell " + statusClass(entry.status)} title={entry.status}>
                {formatCellDate(entry.date)}
              </div>
            ))}
          </div>
          <div className="register-legend">
            <span><span className="legend-dot present"></span>Present</span>
            <span><span className="legend-dot absent"></span>Absent</span>
            <span><span className="legend-dot noclass"></span>No Class</span>
          </div>
        </>
      )}

      {isCR && (
        <div style={{ marginTop: 36 }}>
          <div className="section-title">Mark / edit attendance</div>
          <div className="attendance-toolbar">
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Date</label>
              <input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} />
            </div>
            <button className="btn btn-primary" onClick={handleSave} disabled={saving} style={{ marginTop: 20 }}>
              {saving ? "Saving..." : "Save attendance"}
            </button>
          </div>
          {error && <div className="error-banner">{error}</div>}
          <table className="roster-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Role</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {roster.map((student) => (
                <tr key={student._id}>
                  <td>{student.fullName}</td>
                  <td>{student.role}</td>
                  <td>
                    <div className="status-toggle">
                      {STATUS_OPTIONS.map((status) => (
                        <button
                          key={status}
                          className={
                            "status-btn" +
                            (draft[student._id] === status ? " selected " + statusClass(status) : "")
                          }
                          onClick={() => setDraft({ ...draft, [student._id]: status })}
                        >
                          {status}
                        </button>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function NotesTab({ subjectId }) {
  const { isCR, user } = useAuth();
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const loadNotes = async () => {
    const res = await notesApi.getNotesForSubject(subjectId);
    setNotes(res.data.data);
    setLoading(false);
  };

  useEffect(() => {
    loadNotes();
  }, [subjectId]);

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      await notesApi.uploadNote(subjectId, file);
      await loadNotes();
    } catch (err) {
      setError(err.response?.data?.message || "Upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleDelete = async (id) => {
    await notesApi.deleteNote(id);
    setNotes(notes.filter((n) => n._id !== id));
  };

  const apiBase = (import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api").replace("/api", "");

  if (loading) return <div className="loading-text">Loading notes...</div>;

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
        <div className="section-title" style={{ marginBottom: 0 }}>Study materials</div>
        <label className="btn btn-gold btn-sm" style={{ cursor: "pointer" }}>
          {uploading ? "Uploading..." : "Upload file"}
          <input type="file" onChange={handleUpload} style={{ display: "none" }} disabled={uploading} />
        </label>
      </div>
      {error && <div className="error-banner">{error}</div>}
      {notes.length === 0 ? (
        <div className="empty-state">No notes uploaded yet.</div>
      ) : (
        <div className="stack">
          {notes.map((note) => (
            <div className="note-row" key={note._id}>
              <div>
                <div className="note-info-name">{note.fileName}</div>
                <div className="note-info-meta">
                  {note.uploader?.fullName} · {new Date(note.createdAt).toLocaleString()}
                </div>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <a className="btn btn-ghost btn-sm" href={apiBase + note.fileUrl} target="_blank" rel="noreferrer">
                  Download
                </a>
                {(isCR || note.uploader?._id === user?._id) && (
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(note._id)}>
                    Delete
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function SubjectDetail() {
  const { id } = useParams();
  const [subject, setSubject] = useState(null);
  const [tab, setTab] = useState("attendance");

  useEffect(() => {
    subjectsApi.getSubjectById(id).then((res) => setSubject(res.data.data));
  }, [id]);

  return (
    <Layout>
      <Link to="/subjects" style={{ fontSize: 13, color: "var(--text-muted)", textDecoration: "none" }}>
        ← All subjects
      </Link>
      <div className="page-header" style={{ marginTop: 10 }}>
        <div>
          <h1 className="page-title">{subject ? subject.name : "Loading..."}</h1>
          <div className="page-subtitle">{subject?.code}</div>
        </div>
      </div>

      <div className="subject-tabs">
        <button className={"subject-tab" + (tab === "attendance" ? " active" : "")} onClick={() => setTab("attendance")}>
          Attendance
        </button>
        <button className={"subject-tab" + (tab === "notes" ? " active" : "")} onClick={() => setTab("notes")}>
          Notes
        </button>
      </div>

      {tab === "attendance" ? <AttendanceTab subjectId={id} /> : <NotesTab subjectId={id} />}
    </Layout>
  );
}
