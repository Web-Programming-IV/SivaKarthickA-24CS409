import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { deleteItem, getItemById, updateItem } from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useNotification } from "../context/NotificationContext.jsx";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import StatusBadge from "../components/StatusBadge.jsx";

function formatDate(dateString) {
  if (!dateString) return "Unknown date";
  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) return "Unknown date";
  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function ItemDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { notify } = useNotification();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const loadItem = async () => {
      setLoading(true);
      setError("");
      try {
        const result = await getItemById(id);
        setItem(result.data);
      } catch (err) {
        setError(err.message || "Item could not be loaded.");
      } finally {
        setLoading(false);
      }
    };

    loadItem();
  }, [id]);

  const handleStatusChange = async (newStatus) => {
    setBusy(true);
    setActionMessage("");
    setError("");
    try {
      const result = await updateItem(id, { status: newStatus });
      setItem(result.data);
      setActionMessage(`Item status updated to "${newStatus}".`);
      notify(`Item status updated to "${newStatus}".`, "success");
    } catch (err) {
      setError(err.message || "Could not update status.");
      notify(err.message || "Could not update status.", "error");
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this item report?"
    );
    if (!confirmed) return;

    setBusy(true);
    setError("");
    try {
      await deleteItem(id);
      notify("Item report deleted successfully.", "success");
      navigate(item?.type === "found" ? "/found" : "/lost");
    } catch (err) {
      setError(err.message || "Could not delete item.");
      notify(err.message || "Could not delete item.", "error");
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="container main-content">
        <LoadingSpinner message="Loading item details..." />
      </div>
    );
  }

  if (error && !item) {
    return (
      <div className="container main-content">
        <div className="alert alert-error" role="alert">
          {error}
        </div>
        <Link to="/" className="btn-outline">
          &larr; Back to Home
        </Link>
      </div>
    );
  }

  const isLost = item.type === "lost";
  const isOwner =
    isAuthenticated &&
    user?.id &&
    item.createdBy &&
    String(item.createdBy) === String(user.id);

  return (
    <div className="container main-content">
      <div className="details-wrapper">
        <Link
          to={isLost ? "/lost" : "/found"}
          className="text-link back-link"
        >
          &larr; Back to {isLost ? "Lost" : "Found"} Items
        </Link>

        {actionMessage && (
          <div className="alert alert-success" role="status">
            {actionMessage}
          </div>
        )}

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        <article className="details-card">
          <div className="details-badges">
            <StatusBadge
              label={isLost ? "Lost Item" : "Found Item"}
              variant={isLost ? "lost" : "found"}
            />
            <StatusBadge
              label={`Status: ${item.status}`}
              variant={`status-${item.status}`}
            />
          </div>

          <h1>{item.title}</h1>
          <p className="details-category">{item.category}</p>

          <div className="details-description">
            <h2>Description</h2>
            <p>{item.description}</p>
          </div>

          <dl className="details-grid">
            <div>
              <dt>Campus Location</dt>
              <dd>{item.location}</dd>
            </div>
            <div>
              <dt>Date {isLost ? "Lost" : "Found"}</dt>
              <dd>{formatDate(item.date)}</dd>
            </div>
            <div>
              <dt>Contact Information</dt>
              <dd>{item.contactInfo}</dd>
            </div>
            <div>
              <dt>Reported By</dt>
              <dd>{item.createdByName || "Campus Student"}</dd>
            </div>
            <div>
              <dt>Reported On</dt>
              <dd>{formatDate(item.createdAt)}</dd>
            </div>
          </dl>

          {isOwner ? (
            <div className="details-actions">
              <div className="status-actions">
                <span className="form-label">Update Status:</span>
                {["open", "claimed", "returned"].map((st) => (
                  <button
                    key={st}
                    type="button"
                    disabled={busy || item.status === st}
                    className={
                      item.status === st
                        ? "btn-primary btn-sm"
                        : "btn-outline btn-sm"
                    }
                    onClick={() => handleStatusChange(st)}
                  >
                    {st.charAt(0).toUpperCase() + st.slice(1)}
                  </button>
                ))}
              </div>

              <button
                type="button"
                className="btn-danger btn-sm"
                disabled={busy}
                onClick={handleDelete}
              >
                Delete Report
              </button>
            </div>
          ) : (
            <p className="owner-note">
              {isAuthenticated
                ? "Only the student who reported this item can update or delete it."
                : "Log in as the reporter of this item to update its status or delete it."}
            </p>
          )}
        </article>
      </div>
    </div>
  );
}

export default ItemDetailsPage;
