import { useId } from "react";
import "./AmountInput.css";

export default function AmountInput({ label = "Amount", value, onChange, error }) {
  const id = useId();
  const errorId = `${id}-error`;

  function handleChange(event) {
    const next = event.target.value;
    // Allow only digits and at most 2 decimal places
    if (next === "" || /^\d*\.?\d{0,2}$/.test(next)) {
      onChange(next);
    }
  }

  return (
    <div className="amount-input">
      <label htmlFor={id} className="amount-input__label">
        {label}
      </label>

      <div className={`amount-input__box${error ? " amount-input__box--error" : ""}`}>
        <span className="amount-input__prefix" aria-hidden="true">GH₵</span>
        <input
          id={id}
          className="amount-input__field"
          type="text"
          inputMode="decimal"
          autoComplete="off"
          placeholder="0.00"
          value={value}
          onChange={handleChange}
          aria-invalid={error ? "true" : "false"}
          aria-describedby={error ? errorId : undefined}
        />
      </div>

      {error && (
        <p id={errorId} className="amount-input__error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}