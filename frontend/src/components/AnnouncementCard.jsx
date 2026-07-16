import { useAuth } from "../context/AuthContext";

function formatTimestamp(iso) {
  const date = new Date(iso);
  return date.toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function AnnouncementCard({ announcement, onDelete }) {
  const { isCR } = useAuth();

  return (
    <div className="card announcement-card">
      <div className="announcement-title">{announcement.title}</div>
      <div className="announcement-meta">
        {formatTimestamp(announcement.createdAt)} · {announcement.createdBy?.fullName}
      </div>
      <div className="announcement-body">{announcement.description}</div>
      {isCR && (
        <div className="card-actions">
          <button className="btn btn-danger btn-sm" onClick={() => onDelete(announcement._id)}>
            Delete
          </button>
        </div>
      )}
    </div>
  );
}
