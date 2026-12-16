import { Link } from "react-router-dom";

function EmptyState({ title, description, actionLabel, actionTo }) {
  return (
    <div className="state-box empty-state">
      <h3>{title}</h3>
      <p className="state-text">{description}</p>
      {actionLabel && actionTo && (
        <Link to={actionTo} className="btn-primary">
          {actionLabel}
        </Link>
      )}
    </div>
  );
}

export default EmptyState;
