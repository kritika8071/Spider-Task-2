import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import Modal from "../components/Modal";
import AnnouncementCard from "../components/AnnouncementCard";
import PollCard from "../components/PollCard";
import { useAuth } from "../context/AuthContext";
import * as announcementsApi from "../api/announcements";
import * as pollsApi from "../api/polls";

export default function Dashboard() {
  const { isCR } = useAuth();
  const [announcements, setAnnouncements] = useState([]);
  const [activePolls, setActivePolls] = useState([]);
  const [closedPolls, setClosedPolls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAnnouncementModal, setShowAnnouncementModal] = useState(false);
  const [showPollModal, setShowPollModal] = useState(false);
  const [announcementForm, setAnnouncementForm] = useState({ title: "", description: "" });
  const [pollForm, setPollForm] = useState({ question: "", options: ["", ""] });
  const [formError, setFormError] = useState("");

  const loadAll = async () => {
    setLoading(true);
    const [announcementsRes, activeRes, closedRes] = await Promise.all([
      announcementsApi.getAnnouncements(),
      pollsApi.getActivePolls(),
      pollsApi.getClosedPolls(),
    ]);
    setAnnouncements(announcementsRes.data.data);
    setActivePolls(activeRes.data.data);
    setClosedPolls(closedRes.data.data);
    setLoading(false);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleDeleteAnnouncement = async (id) => {
    await announcementsApi.deleteAnnouncement(id);
    setAnnouncements(announcements.filter((a) => a._id !== id));
  };

  const handleCreateAnnouncement = async (e) => {
    e.preventDefault();
    setFormError("");
    try {
      const res = await announcementsApi.createAnnouncement(announcementForm);
      setAnnouncements([res.data.data, ...announcements]);
      setShowAnnouncementModal(false);
      setAnnouncementForm({ title: "", description: "" });
    } catch (err) {
      setFormError(err.response?.data?.message || "Could not create announcement");
    }
  };

  const handleCreatePoll = async (e) => {
    e.preventDefault();
    setFormError("");
    const options = pollForm.options.map((o) => o.trim()).filter(Boolean);
    if (options.length < 2) {
      setFormError("Add at least 2 options");
      return;
    }
    try {
      const res = await pollsApi.createPoll({ question: pollForm.question, options });
      setActivePolls([{ ...res.data.data, hasVoted: false, yourChoice: null }, ...activePolls]);
      setShowPollModal(false);
      setPollForm({ question: "", options: ["", ""] });
    } catch (err) {
      setFormError(err.response?.data?.message || "Could not create poll");
    }
  };

  const handleVote = async (pollId, optionIndex) => {
    const res = await pollsApi.votePoll(pollId, optionIndex);
    setActivePolls(activePolls.map((p) => (p._id === pollId ? res.data.data : p)));
  };

  const handleClosePoll = async (pollId) => {
    await pollsApi.closePoll(pollId);
    const poll = activePolls.find((p) => p._id === pollId);
    setActivePolls(activePolls.filter((p) => p._id !== pollId));
    setClosedPolls([{ ...poll, isClosed: true }, ...closedPolls]);
  };

  const updatePollOption = (index, value) => {
    const next = [...pollForm.options];
    next[index] = value;
    setPollForm({ ...pollForm, options: next });
  };

  if (loading) {
    return (
      <Layout>
        <div className="loading-text">Loading dashboard...</div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <div className="page-subtitle">Announcements and polls for your class</div>
        </div>
      </div>

      <div className="dashboard-grid">
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <div className="section-title">Announcements</div>
            {isCR && (
              <button className="btn btn-gold btn-sm" onClick={() => setShowAnnouncementModal(true)}>
                New announcement
              </button>
            )}
          </div>
          {announcements.length === 0 ? (
            <div className="empty-state">No announcements yet.</div>
          ) : (
            <div className="stack">
              {announcements.map((a) => (
                <AnnouncementCard key={a._id} announcement={a} onDelete={handleDeleteAnnouncement} />
              ))}
            </div>
          )}
        </div>

        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <div className="section-title">Polls</div>
            <button className="btn btn-ghost btn-sm" onClick={() => setShowPollModal(true)}>
              New poll
            </button>
          </div>
          {activePolls.length === 0 ? (
            <div className="empty-state">No active polls.</div>
          ) : (
            <div className="stack">
              {activePolls.map((p) => (
                <PollCard key={p._id} poll={p} onVote={handleVote} onClose={handleClosePoll} />
              ))}
            </div>
          )}

          {closedPolls.length > 0 && (
            <>
              <div className="section-title" style={{ marginTop: 28 }}>
                Closed polls
              </div>
              <div className="stack">
                {closedPolls.map((p) => (
                  <PollCard key={p._id} poll={p} onVote={() => {}} onClose={() => {}} />
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {showAnnouncementModal && (
        <Modal title="New announcement" onClose={() => setShowAnnouncementModal(false)}>
          {formError && <div className="error-banner">{formError}</div>}
          <form onSubmit={handleCreateAnnouncement}>
            <div className="form-field">
              <label>Title</label>
              <input
                value={announcementForm.title}
                onChange={(e) => setAnnouncementForm({ ...announcementForm, title: e.target.value })}
                required
                autoFocus
              />
            </div>
            <div className="form-field">
              <label>Description</label>
              <textarea
                value={announcementForm.description}
                onChange={(e) => setAnnouncementForm({ ...announcementForm, description: e.target.value })}
                required
              />
            </div>
            <button className="btn btn-primary" type="submit" style={{ width: "100%", justifyContent: "center" }}>
              Post announcement
            </button>
          </form>
        </Modal>
      )}

      {showPollModal && (
        <Modal title="New poll" onClose={() => setShowPollModal(false)}>
          {formError && <div className="error-banner">{formError}</div>}
          <form onSubmit={handleCreatePoll}>
            <div className="form-field">
              <label>Question</label>
              <input
                value={pollForm.question}
                onChange={(e) => setPollForm({ ...pollForm, question: e.target.value })}
                required
                autoFocus
              />
            </div>
            {pollForm.options.map((option, index) => (
              <div className="form-field" key={index}>
                <label>Option {index + 1}</label>
                <input value={option} onChange={(e) => updatePollOption(index, e.target.value)} />
              </div>
            ))}
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              style={{ marginBottom: 16 }}
              onClick={() => setPollForm({ ...pollForm, options: [...pollForm.options, ""] })}
            >
              Add option
            </button>
            <button className="btn btn-primary" type="submit" style={{ width: "100%", justifyContent: "center" }}>
              Create poll
            </button>
          </form>
        </Modal>
      )}
    </Layout>
  );
}
