import { useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";

// An annotated line and three named pieces. Keep all definitions visible.
export function Unpack({ text }) {
  const [line, ...rows] = text.split("\n");
  const parts = rows.map((row) => row.split("|"));
  let rest = line;
  const highlights = [];
  for (const [i, [token]] of parts.entries()) {
    const at = rest.indexOf(token);
    if (at < 0) continue;
    highlights.push(
      rest.slice(0, at),
      <mark key={i} data-tone={i}>
        {token}
      </mark>,
    );
    rest = rest.slice(at + token.length);
  }
  return (
    <figure
      className="explain-line"
      aria-label="Read the code one piece at a time"
    >
      <pre>
        <code>
          {highlights}
          {rest}
        </code>
      </pre>
      <dl>
        {parts.map(([token, kind, why], i) => (
          <div key={i} data-tone={i}>
            <dt>
              <code>{token}</code>
              <small>{kind}</small>
            </dt>
            <dd>{why}</dd>
          </div>
        ))}
      </dl>
    </figure>
  );
}

export function Steps({ step, set, count }) {
  return (
    <div className="step-controls">
      <button className="button" disabled={!step} onClick={() => set(step - 1)}>
        <ChevronLeft /> Back
      </button>
      <small>
        {step + 1} / {count}
      </small>
      <button className="button" onClick={() => set((step + 1) % count)}>
        {step === count - 1 ? (
          <>
            Replay <RotateCcw />
          </>
        ) : (
          <>
            Next step <ChevronRight />
          </>
        )}
      </button>
    </div>
  );
}

export function Sequence({ text }) {
  const [step, set] = useState(0);
  const rows = text.split("\n").map((line) => line.split("|"));
  return (
    <figure className="walk-figure">
      <div className="walk-path">
        {rows.map(([label, value], i) => (
          <div key={i}>
            <button
              className="button"
              aria-pressed={i === step}
              data-tone={i}
              onClick={() => set(i)}
            >
              <small>{label}</small>
              <strong>{value}</strong>
            </button>
            {i < rows.length - 1 && <ArrowRight />}
          </div>
        ))}
      </div>
      <figcaption aria-live="polite">{rows[step][2]}</figcaption>
      <Steps step={step} set={set} count={rows.length} />
    </figure>
  );
}
