import "./StatusCard.css";

const STATUS = {
  ok: { icon: "✓", label: "On track" },
  warn: { icon: "⚠", label: "Slow down" },
  danger: { icon: "!", label: "Running out" },
};

export default function StatusCard({ daysLeft, nextInDays, status }) {
  const { icon, label } = STATUS[status] || STATUS.ok;
  const hasNumber = daysLeft !== null && daysLeft !== undefined;

  return (
    <section className={`status-card status-card--${status}`}>
      {hasNumber ? (
        <p className="status-card__days">
          {daysLeft} {daysLeft === 1 ? "day" : "days"} left
        </p>
      ) : (
        <p className="status-card__empty">Not enough spending yet</p>
      )}

      <p className="status-card__label">
        <span aria-hidden="true">{icon}</span> {label}
      </p>

      {nextInDays > 0 && (
        <p className="status-card__next">Next allowance in {nextInDays} days</p>
      )}
    </section>
  );
}