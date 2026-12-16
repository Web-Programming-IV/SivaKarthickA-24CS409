import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useNotification } from "../context/NotificationContext.jsx";
import { hasErrors, validateRegisterForm } from "../utils/validators.js";

function RegisterPage() {
  const { register } = useAuth();
  const { notify } = useNotification();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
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
    const errors = validateRegisterForm(formData);
    if (errors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: errors[name] }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    const validationErrors = validateRegisterForm(formData);
    if (hasErrors(validationErrors)) {
      setFieldErrors(validationErrors);
      setFormError("Please fix the highlighted fields before continuing.");
      return;
    }

    setSubmitting(true);
    setFieldErrors({});

    try {
      await register({
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
      });
      notify("Account created successfully! Welcome to the portal.", "success");
      navigate("/", { replace: true });
    } catch (err) {
      setFormError(err.message || "Registration failed. Please try again.");
      if (err.errors) {
        setFieldErrors(err.errors);
      }
      notify(
        err.isNetworkError
          ? "Network error: unable to reach the server."
          : err.message || "Registration failed.",
        "error"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container main-content">
      <div className="auth-container">
        <div className="page-header auth-header">
          <h1>Create Account</h1>
          <p className="page-subtitle">
            Register to report lost or found belongings on campus.
          </p>
        </div>

        {formError && (
          <div className="alert alert-error" role="alert">
            {formError}
          </div>
        )}

        <form className="form-card" onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="name" className="form-label">
              Full Name <span className="required-mark">*</span>
            </label>
            <input
              id="name"
              name="name"
              type="text"
              className={`input ${fieldErrors.name ? "input-error" : ""}`}
              placeholder="e.g., Siva Karthick"
              value={formData.name}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={Boolean(fieldErrors.name)}
              aria-describedby={fieldErrors.name ? "name-error" : undefined}
            />
            {fieldErrors.name && (
              <span id="name-error" className="field-error" role="alert">
                {fieldErrors.name}
              </span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="email" className="form-label">
              Email Address <span className="required-mark">*</span>
            </label>
            <input
              id="email"
              name="email"
              type="email"
              className={`input ${fieldErrors.email ? "input-error" : ""}`}
              placeholder="student@campus.edu"
              value={formData.email}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? "email-error" : undefined}
            />
            {fieldErrors.email && (
              <span id="email-error" className="field-error" role="alert">
                {fieldErrors.email}
              </span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="password" className="form-label">
              Password <span className="required-mark">*</span>
            </label>
            <input
              id="password"
              name="password"
              type="password"
              className={`input ${fieldErrors.password ? "input-error" : ""}`}
              placeholder="Minimum 6 characters (letters & numbers)"
              value={formData.password}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby="password-hint"
            />
            <span id="password-hint" className="field-hint">
              Use at least 6 characters including a letter and a number.
            </span>
            {fieldErrors.password && (
              <span className="field-error" role="alert">
                {fieldErrors.password}
              </span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword" className="form-label">
              Confirm Password <span className="required-mark">*</span>
            </label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              className={`input ${
                fieldErrors.confirmPassword ? "input-error" : ""
              }`}
              placeholder="Re-enter your password"
              value={formData.confirmPassword}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={Boolean(fieldErrors.confirmPassword)}
              aria-describedby={
                fieldErrors.confirmPassword
                  ? "confirm-password-error"
                  : undefined
              }
            />
            {fieldErrors.confirmPassword && (
              <span
                id="confirm-password-error"
                className="field-error"
                role="alert"
              >
                {fieldErrors.confirmPassword}
              </span>
            )}
          </div>

          <button
            type="submit"
            className="btn-primary auth-submit"
            disabled={submitting}
          >
            {submitting ? "Creating Account..." : "Register"}
          </button>

          <p className="auth-switch">
            Already have an account?{" "}
            <Link to="/login" className="text-link">
              Login here
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default RegisterPage;
