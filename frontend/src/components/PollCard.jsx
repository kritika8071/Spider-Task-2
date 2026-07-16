import { useAuth } from "../context/AuthContext";

export default function PollCard({ poll, onVote, onClose }) {
  const { user, isCR } = useAuth();
  const totalVotes = poll.options.reduce((sum, o) => sum + o.votes, 0);
  const isOwner = poll.createdBy?._id === user?._id;

  return (
    <div className="card">
      <div className="poll-question">{poll.question}</div>
      <div>
        {poll.options.map((option, index) => {
          const percentage = totalVotes > 0 ? Math.round((option.votes / totalVotes) * 100) : 0;
          const isChosen = poll.yourChoice === index;
          const showResults = poll.hasVoted || poll.isClosed;

          return (
            <div
              key={index}
              className={"poll-option" + (isChosen ? " chosen" : "")}
              onClick={() => {
                if (!poll.hasVoted && !poll.isClosed) onVote(poll._id, index);
              }}
            >
              {showResults && (
                <div className="poll-option-bar" style={{ width: `${percentage}%` }} />
              )}
              <div className="poll-option-content">
                <span>{option.text}</span>
                {showResults && <span>{percentage}% ({option.votes})</span>}
              </div>
            </div>
          );
        })}
      </div>
      <div className="poll-meta">
        <span>
          {totalVotes} vote{totalVotes !== 1 ? "s" : ""} · {poll.createdBy?.fullName}
        </span>
        {poll.isClosed ? (
          <span className="tag-closed">Closed</span>
        ) : (
          (isOwner || isCR) && (
            <button className="btn btn-ghost btn-sm" onClick={() => onClose(poll._id)}>
              Close poll
            </button>
          )
        )}
      </div>
    </div>
  );
}
