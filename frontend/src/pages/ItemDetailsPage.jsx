import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { deleteItem, getItemById, updateItem } from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useNotification } from "../context/NotificationContext.jsx";
import { useSocket } from "../context/SocketContext.jsx";
import { hasErrors, validateItemForm } from "../utils/validators.js";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import StatusBadge from "../components/StatusBadge.jsx";

const CATEGORIES = [
  "Electronics",
  "ID Card / Documents",
  "Books & Notes",
  "Accessories",
  "Keys",
  "Bags & Wallets",
  "Clothing",
  "Other",
];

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

function toDateInputValue(dateString) {
  if (!dateString) return "";
  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toISOString().split("T")[0];
}

function ItemDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { notify } = useNotification();
  const { socket } = useSocket();
  const today = new Date().toISOString().split("T")[0];

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const [editing, setEditing] = useState(false);
  const [editData, setEditData] = useState({});
  const [editErrors, setEditErrors] = useState({});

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

  // Keep item details synchronized in real time across connected sessions
  useEffect(() => {
    if (!socket) return;

    const handleItemUpdated = (updated) => {
      if (updated._id === id) {
        setItem(updated);
      }
    };

    const handleItemDeleted = (deleted) => {
      if (deleted.id === id) {
        setError("This item report has been deleted by its owner.");
        setItem(null);
      }
    };

    socket.on("itemUpdated", handleItemUpdated);
    socket.on("itemDeleted", handleItemDeleted);

    return () => {
      socket.off("itemUpdated", handleItemUpdated);
      socket.off("itemDeleted", handleItemDeleted);
    };
  }, [socket, id]);

  const startEditing = () => {
    setEditData({
      title: item.title || "",
      type: item.type || "lost",
      category: item.category || "Electronics",
      description: item.description || "",
      location: item.location || "",
      date: toDateInputValue(item.date),
      contactInfo: item.contactInfo || "",
    });
    setEditErrors({});
    setError("");
    setEditing(true);
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditData((prev) => ({ ...prev, [name]: value }));
    if (editErrors[name]) {
      setEditErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateItemForm(editData);
    if (hasErrors(validationErrors)) {
      setEditErrors(validationErrors);
      setError("Please fix the highlighted fields before saving.");
      return;
    }

    setBusy(true);
    setError("");
    setActionMessage("");
    try {
      const result = await updateItem(id, {
        ...editData,
        title: editData.title.trim(),
        location: editData.location.trim(),
        description: editData.description.trim(),
        contactInfo: editData.contactInfo.trim(),
      });
      setItem(result.data);
      setEditing(false);
      setActionMessage("Item details updated successfully.");
      notify("Item details updated successfully!", "success");
    } catch (err) {
      setError(err.message || "Could not update item details.");
      if (err.errors) {
        setEditErrors(err.errors);
      }
      notify(err.message || "Could not update item details.", "error");
    } finally {
      setBusy(false);
    }
  };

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
          {editing ? (
            <form className="edit-form" onSubmit={handleEditSubmit} noValidate>
              <h2>Edit Item Details</h2>

              <div className="form-group">
                <label htmlFor="edit-title" className="form-label">
                  Item Title <span className="required-mark">*</span>
                </label>
                <input
                  id="edit-title"
                  name="title"
                  type="text"
                  className={`input ${editErrors.title ? "input-error" : ""}`}
                  value={editData.title}
                  onChange={handleEditChange}
                />
                {editErrors.title && (
                  <span className="field-error" role="alert">
                    {editErrors.title}
                  </span>
                )}
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="edit-category" className="form-label">
                    Category
                  </label>
                  <select
                    id="edit-category"
                    name="category"
                    className="input"
                    value={editData.category}
                    onChange={handleEditChange}
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="edit-date" className="form-label">
                    Date
                  </label>
                  <input
                    id="edit-date"
                    name="date"
                    type="date"
                    max={today}
                    className={`input ${editErrors.date ? "input-error" : ""}`}
                    value={editData.date}
                    onChange={handleEditChange}
                  />
                  {editErrors.date && (
                    <span className="field-error" role="alert">
                      {editErrors.date}
                    </span>
                  )}
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="edit-location" className="form-label">
                  Campus Location
                </label>
                <input
                  id="edit-location"
                  name="location"
                  type="text"
                  className={`input ${editErrors.location ? "input-error" : ""}`}
                  value={editData.location}
                  onChange={handleEditChange}
                />
                {editErrors.location && (
                  <span className="field-error" role="alert">
                    {editErrors.location}
                  </span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="edit-description" className="form-label">
                  Description
                </label>
                <textarea
                  id="edit-description"
                  name="description"
                  rows={4}
                  className={`input textarea ${
                    editErrors.description ? "input-error" : ""
                  }`}
                  value={editData.description}
                  onChange={handleEditChange}
                />
                {editErrors.description && (
                  <span className="field-error" role="alert">
                    {editErrors.description}
                  </span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="edit-contact" className="form-label">
                  Contact Information
                </label>
                <input
                  id="edit-contact"
                  name="contactInfo"
                  type="text"
                  className={`input ${
                    editErrors.contactInfo ? "input-error" : ""
                  }`}
                  value={editData.contactInfo}
                  onChange={handleEditChange}
                />
                {editErrors.contactInfo && (
                  <span className="field-error" role="alert">
                    {editErrors.contactInfo}
                  </span>
                )}
              </div>

              <div className="form-actions">
                <button
                  type="submit"
                  className="btn-primary btn-sm"
                  disabled={busy}
                >
                  {busy ? "Saving..." : "Save Changes"}
                </button>
                <button
                  type="button"
                  className="btn-outline btn-sm"
                  disabled={busy}
                  onClick={() => {
                    setEditing(false);
                    setError("");
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <>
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

                  <div className="owner-btn-group">
                    <button
                      type="button"
                      className="btn-outline btn-sm"
                      disabled={busy}
                      onClick={startEditing}
                    >
                      Edit Details
                    </button>
                    <button
                      type="button"
                      className="btn-danger btn-sm"
                      disabled={busy}
                      onClick={handleDelete}
                    >
                      Delete Report
                    </button>
                  </div>
                </div>
              ) : (
                <p className="owner-note">
                  {isAuthenticated
                    ? "Only the student who reported this item can update or delete it."
                    : "Log in as the reporter of this item to update its status or delete it."}
                </p>
              )}
            </>
          )}
        </article>
      </div>
    </div>
  );
}

export default ItemDetailsPage;
