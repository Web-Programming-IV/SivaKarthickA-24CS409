import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createItem } from "../services/api.js";
import { useNotification } from "../context/NotificationContext.jsx";
import { hasErrors, validateItemForm } from "../utils/validators.js";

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
  const { notify } = useNotification();
  const today = new Date().toISOString().split("T")[0];

  const [formData, setFormData] = useState({
    type: "lost",
    title: "",
    category: "Electronics",
    description: "",
    location: "",
    date: today,
    contactInfo: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: "" }));
    }
    if (formError) setFormError("");
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    const errors = validateItemForm(formData);
    if (errors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: errors[name] }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    const validationErrors = validateItemForm(formData);
    if (hasErrors(validationErrors)) {
      setFieldErrors(validationErrors);
      setFormError("Please fix the highlighted fields before submitting.");
      return;
    }

    setSubmitting(true);
    setFieldErrors({});

    try {
      const result = await createItem({
        ...formData,
        title: formData.title.trim(),
        location: formData.location.trim(),
        description: formData.description.trim(),
        contactInfo: formData.contactInfo.trim(),
      });
      notify("Item report submitted successfully!", "success");
      navigate(`/items/${result.data._id}`);
    } catch (err) {
      setFormError(
        err.message || "Could not submit your report. Please try again."
      );
      if (err.errors) {
        setFieldErrors(err.errors);
      }
      notify(
        err.isNetworkError
          ? "Network error: unable to reach the server."
          : err.message || "Failed to submit report.",
        "error"
      );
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

        {formError && (
          <div className="alert alert-error" role="alert">
            {formError}
          </div>
        )}

        <form className="form-card" onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label className="form-label">
              Report Type <span className="required-mark">*</span>
            </label>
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
            {fieldErrors.type && (
              <span className="field-error" role="alert">
                {fieldErrors.type}
              </span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="title" className="form-label">
              Item Title <span className="required-mark">*</span>
            </label>
            <input
              id="title"
              name="title"
              type="text"
              className={`input ${fieldErrors.title ? "input-error" : ""}`}
              placeholder="e.g., Blue Scientific Calculator"
              value={formData.title}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={Boolean(fieldErrors.title)}
            />
            {fieldErrors.title && (
              <span className="field-error" role="alert">
                {fieldErrors.title}
              </span>
            )}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="category" className="form-label">
                Category <span className="required-mark">*</span>
              </label>
              <select
                id="category"
                name="category"
                className={`input ${fieldErrors.category ? "input-error" : ""}`}
                value={formData.category}
                onChange={handleChange}
                onBlur={handleBlur}
                aria-invalid={Boolean(fieldErrors.category)}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              {fieldErrors.category && (
                <span className="field-error" role="alert">
                  {fieldErrors.category}
                </span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="date" className="form-label">
                Date {formData.type === "lost" ? "Lost" : "Found"}{" "}
                <span className="required-mark">*</span>
              </label>
              <input
                id="date"
                name="date"
                type="date"
                max={today}
                className={`input ${fieldErrors.date ? "input-error" : ""}`}
                value={formData.date}
                onChange={handleChange}
                onBlur={handleBlur}
                aria-invalid={Boolean(fieldErrors.date)}
              />
              {fieldErrors.date && (
                <span className="field-error" role="alert">
                  {fieldErrors.date}
                </span>
              )}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="location" className="form-label">
              Campus Location <span className="required-mark">*</span>
            </label>
            <input
              id="location"
              name="location"
              type="text"
              className={`input ${fieldErrors.location ? "input-error" : ""}`}
              placeholder="e.g., Main Library - 2nd Floor"
              value={formData.location}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={Boolean(fieldErrors.location)}
            />
            {fieldErrors.location && (
              <span className="field-error" role="alert">
                {fieldErrors.location}
              </span>
            )}
          </div>

          <div className="form-group">
            <div className="label-row">
              <label htmlFor="description" className="form-label">
                Description <span className="required-mark">*</span>
              </label>
              <span className="char-counter">
                {formData.description.length} / 1000
              </span>
            </div>
            <textarea
              id="description"
              name="description"
              rows={4}
              maxLength={1000}
              className={`input textarea ${
                fieldErrors.description ? "input-error" : ""
              }`}
              placeholder="Include color, brand, distinguishing marks, or where it was last seen."
              value={formData.description}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={Boolean(fieldErrors.description)}
            />
            {fieldErrors.description && (
              <span className="field-error" role="alert">
                {fieldErrors.description}
              </span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="contactInfo" className="form-label">
              Contact Email or Phone <span className="required-mark">*</span>
            </label>
            <input
              id="contactInfo"
              name="contactInfo"
              type="text"
              className={`input ${
                fieldErrors.contactInfo ? "input-error" : ""
              }`}
              placeholder="e.g., student@campus.edu or 9876543210"
              value={formData.contactInfo}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={Boolean(fieldErrors.contactInfo)}
            />
            {fieldErrors.contactInfo && (
              <span className="field-error" role="alert">
                {fieldErrors.contactInfo}
              </span>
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
