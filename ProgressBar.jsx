import "./ProgressBar.css";

export default function ProgressBar({ value, max, label }) {
  const ratio = max > 0 ? value / max : 0;
  const percent = Math.min(100, Math.round(ratio * 100));
  const status = ratio >= 1 ? "danger" : ratio >= 0.8 ? "warn" : "ok";

  return (
    <div className="progress">
      <div className="progress__header">
        <span>{label}</span>
        <span>{percent}%</span>
      </div>
      <div
        className="progress__track"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
      >
        <div
          className={`progress__fill progress__fill--${status}`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}