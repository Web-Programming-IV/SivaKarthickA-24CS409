import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useNotification } from "../context/NotificationContext.jsx";
import { hasErrors, validateLoginForm } from "../utils/validators.js";

function LoginPage() {
  const { login } = useAuth();
  const { notify } = useNotification();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || "/";

  const [formData, setFormData] = useState({ email: "", password: "" });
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
    const errors = validateLoginForm(formData);
    if (errors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: errors[name] }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    const validationErrors = validateLoginForm(formData);
    if (hasErrors(validationErrors)) {
      setFieldErrors(validationErrors);
      setFormError("Please enter a valid email and password.");
      return;
    }

    setSubmitting(true);
    setFieldErrors({});

    try {
      const result = await login({
        email: formData.email.trim(),
        password: formData.password,
      });
      notify(`Welcome back, ${result.user?.name || "Student"}!`, "success");
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setFormError(err.message || "Login failed. Please check your credentials.");
      if (err.errors) {
        setFieldErrors(err.errors);
      }
      notify(
        err.isNetworkError
          ? "Network error: unable to reach the server."
          : err.message || "Login failed.",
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
          <h1>Sign In</h1>
          <p className="page-subtitle">
            Log in with your campus account to report and manage items.
          </p>
        </div>

        {formError && (
          <div className="alert alert-error" role="alert">
            {formError}
          </div>
        )}

        <form className="form-card" onSubmit={handleSubmit} noValidate>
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
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={
                fieldErrors.password ? "password-error" : undefined
              }
            />
            {fieldErrors.password && (
              <span id="password-error" className="field-error" role="alert">
                {fieldErrors.password}
              </span>
            )}
          </div>

          <button
            type="submit"
            className="btn-primary auth-submit"
            disabled={submitting}
          >
            {submitting ? "Signing in..." : "Login"}
          </button>

          <p className="auth-switch">
            Don&apos;t have an account?{" "}
            <Link to="/register" className="text-link">
              Register here
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default LoginPage;
