import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createItem } from "../services/api.js";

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

function ReportItemPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    type: "lost",
    title: "",
    category: "Electronics",
    description: "",
    location: "",
    date: new Date().toISOString().split("T")[0],
    contactInfo: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    setFieldErrors({});

    try {
      const result = await createItem(formData);
      navigate(`/items/${result.data._id}`);
    } catch (err) {
      setError(err.message || "Could not submit your report. Please try again.");
      if (err.errors) {
        setFieldErrors(err.errors);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container main-content">
      <div className="form-container">
        <div className="page-header">
          <h1>Report an Item</h1>
          <p className="page-subtitle">
            Share details about a lost or found item so other students can help.
          </p>
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        <form className="form-card" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Report Type</label>
            <div className="radio-group">
              <button
                type="button"
                className={`toggle-btn ${
                  formData.type === "lost" ? "toggle-lost" : ""
                }`}
                onClick={() => setFormData((prev) => ({ ...prev, type: "lost" }))}
              >
                Lost Item
              </button>
              <button
                type="button"
                className={`toggle-btn ${
                  formData.type === "found" ? "toggle-found" : ""
                }`}
                onClick={() =>
                  setFormData((prev) => ({ ...prev, type: "found" }))
                }
              >
                Found Item
              </button>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="title" className="form-label">
              Item Title
            </label>
            <input
              id="title"
              name="title"
              type="text"
              className="input"
              placeholder="e.g., Blue Scientific Calculator"
              value={formData.title}
              onChange={handleChange}
              required
            />
            {fieldErrors.title && (
              <span className="field-error">{fieldErrors.title}</span>
            )}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="category" className="form-label">
                Category
              </label>
              <select
                id="category"
                name="category"
                className="input"
                value={formData.category}
                onChange={handleChange}
                required
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              {fieldErrors.category && (
                <span className="field-error">{fieldErrors.category}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="date" className="form-label">
                Date {formData.type === "lost" ? "Lost" : "Found"}
              </label>
              <input
                id="date"
                name="date"
                type="date"
                className="input"
                value={formData.date}
                onChange={handleChange}
                required
              />
              {fieldErrors.date && (
                <span className="field-error">{fieldErrors.date}</span>
              )}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="location" className="form-label">
              Campus Location
            </label>
            <input
              id="location"
              name="location"
              type="text"
              className="input"
              placeholder="e.g., Main Library - 2nd Floor"
              value={formData.location}
              onChange={handleChange}
              required
            />
            {fieldErrors.location && (
              <span className="field-error">{fieldErrors.location}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="description" className="form-label">
              Description
            </label>
            <textarea
              id="description"
              name="description"
              rows={4}
              className="input textarea"
              placeholder="Include color, brand, distinguishing marks, or where it was last seen."
              value={formData.description}
              onChange={handleChange}
              required
            />
            {fieldErrors.description && (
              <span className="field-error">{fieldErrors.description}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="contactInfo" className="form-label">
              Contact Email or Phone
            </label>
            <input
              id="contactInfo"
              name="contactInfo"
              type="text"
              className="input"
              placeholder="e.g., student@campus.edu"
              value={formData.contactInfo}
              onChange={handleChange}
              required
            />
            {fieldErrors.contactInfo && (
              <span className="field-error">{fieldErrors.contactInfo}</span>
            )}
          </div>

          <div className="form-actions">
            <button
              type="submit"
              className="btn-primary"
              disabled={submitting}
            >
              {submitting ? "Submitting Report..." : "Submit Report"}
            </button>
            <button
              type="button"
              className="btn-outline"
              onClick={() => navigate(-1)}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ReportItemPage;
