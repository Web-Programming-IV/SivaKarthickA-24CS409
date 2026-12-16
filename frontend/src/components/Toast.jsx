function Toast({ message, type = "success", onClose }) {
  return (
    <div
      className={`toast toast-${type}`}
      role={type === "error" ? "alert" : "status"}
    >
      <span className="toast-message">{message}</span>
      <button
        type="button"
        className="toast-close"
        aria-label="Dismiss notification"
        onClick={onClose}
      >
        &times;
      </button>
    </div>
  );
}

export default Toast;
