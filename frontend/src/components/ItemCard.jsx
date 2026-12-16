import { Link } from "react-router-dom";
import StatusBadge from "./StatusBadge.jsx";

function formatDate(dateString) {
  if (!dateString) return "Unknown date";
  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) return "Unknown date";
  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function ItemCard({ item }) {
  const isLost = item.type === "lost";

  return (
    <article className="item-card">
      <div className="item-card-top">
        <StatusBadge
          label={isLost ? "Lost" : "Found"}
          variant={isLost ? "lost" : "found"}
        />
        <StatusBadge
          label={item.status || "open"}
          variant={`status-${item.status || "open"}`}
        />
      </div>

      <h3 className="item-card-title">{item.title}</h3>
      <p className="item-card-category">{item.category}</p>
      <p className="item-card-desc">
        {item.description.length > 110
          ? `${item.description.slice(0, 110)}...`
          : item.description}
      </p>

      <div className="item-card-meta">
        <span>
          <strong>Location:</strong> {item.location}
        </span>
        <span>
          <strong>Date:</strong> {formatDate(item.date)}
        </span>
      </div>

      <Link to={`/items/${item._id}`} className="btn-outline item-card-link">
        View Details
      </Link>
    </article>
  );
}

export default ItemCard;
