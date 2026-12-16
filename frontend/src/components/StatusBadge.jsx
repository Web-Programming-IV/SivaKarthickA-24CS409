function StatusBadge({ label, variant = "default" }) {
  return <span className={`badge badge-${variant}`}>{label}</span>;
}

export default StatusBadge;
