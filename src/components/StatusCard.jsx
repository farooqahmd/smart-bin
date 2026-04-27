/**
 * StatusCard — Reusable card wrapper with a label header.
 * Keeps each dashboard section visually consistent.
 */
function StatusCard({ label, children }) {
  return (
    <div className="card">
      <div className="card__label">{label}</div>
      {children}
    </div>
  );
}

export default StatusCard;
