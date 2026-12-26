import { useState } from "react";
import { ArrowDown } from "lucide-react";

const attempts = [
  { key: "P8", amount: 100, label: "New key" },
  { key: "P7", amount: 100, label: "Same key" },
  { key: "P7", amount: 150, label: "Changed amount" },
];

export default function PaymentRetry() {
  const [choice, choose] = useState(0);
  const { key, amount } = attempts[choice];
  const exists = key === "P7";
  const conflict = exists && amount !== 100;
  const total = exists ? 100 : 100 + amount;
  return (
    <figure
      className="walk-figure theatre"
      aria-label="Compare payment retries"
    >
      <div className="walk-tabs">
        {attempts.map(({ label }, i) => (
          <button
            className="button"
            key={label}
            aria-pressed={choice === i}
            onClick={() => choose(i)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="wait-demo">
        <div>
          <strong>P7 · ₹100</strong> Reply lost
        </div>
        <ArrowDown />
        <div>
          <strong>
            {key} · ₹{amount}
          </strong>{" "}
          Retry
        </div>
        <ArrowDown />
        <div className={conflict || !exists ? "failed" : "ok"}>
          <strong>₹{total} charged</strong>{" "}
          {conflict ? "Conflict" : exists ? "Receipt R1" : "Receipt R2"}
        </div>
      </div>
      <pre>
        <code>{`bank.charge("${key}", ${amount}, false)`}</code>
      </pre>
      <figcaption aria-live="polite">
        {conflict
          ? "P7 already represents ₹100. The bank rejects the different amount. The original ₹100 charge stays in place."
          : exists
            ? "The bank finds P7 with a matching amount and returns receipt R1. The total stays at ₹100."
            : "The bank has never seen P8. It creates a second receipt and charges another ₹100. The total is now ₹200."}
      </figcaption>
    </figure>
  );
}
