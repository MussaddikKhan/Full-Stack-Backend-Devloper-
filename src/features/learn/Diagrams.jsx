import { useState } from "react";
import {
  ArrowRight,
  FileCode2,
  Cpu,
  Binary,
  Cog,
  RotateCcw,
} from "lucide-react";
export function Flow({ text }) {
  const [step, setStep] = useState(0);
  const items = text
    .trim()
    .split("\n")
    .map((line) => line.split("|"));
  return (
    <figure className="flow">
      <div className="flow-steps">
        {items.map(([title, label], i) => {
          const Icon = [FileCode2, Cog, Binary, Cpu][i];
          return (
            <button
              key={title}
              onClick={() => setStep(i)}
              aria-pressed={i === step}
            >
              <span>
                <Icon />
              </span>
              <b>{title}</b>
              <small>{label}</small>
              {i < items.length - 1 && <ArrowRight />}
            </button>
          );
        })}
      </div>
      <figcaption aria-live="polite">
        <b>
          {step + 1} / {items.length}
        </b>
        {items[step][2]}
      </figcaption>
    </figure>
  );
}
const unsafe = [
  ["A reads 1. It has permission to continue.", 1, "Saw 1", "Waiting"],
  ["B also reads 1 before A writes anything.", 1, "Saw 1", "Saw 1"],
  ["A writes 1 − 1 and approves its loan.", 0, "Approved", "Saw 1"],
  [
    "B uses its old value. Two loans were approved for one copy.",
    0,
    "Approved",
    "Approved",
  ],
];
const safe = [
  ["A holds the monitor and reads 1.", 1, "Saw 1", "Waiting"],
  ["B tries to enter but A still owns the monitor.", 1, "Saw 1", "Blocked"],
  [
    "A writes 0, approves the loan and releases the monitor.",
    0,
    "Approved",
    "Blocked",
  ],
  ["B now reads 0 and declines the second loan.", 0, "Approved", "Declined"],
];
export function Race() {
  const [locked, setLocked] = useState(false);
  const [step, setStep] = useState(0);
  const [text, copies, a, b] = step
    ? (locked ? safe : unsafe)[step - 1]
    : [
        "One copy. Both students press Borrow. Which steps can overlap?",
        1,
        "Ready",
        "Ready",
      ];
  return (
    <figure className="race">
      <div className="row">
        <strong>Borrowing timeline</strong>
        <label>
          <input
            type="checkbox"
            checked={locked}
            onChange={() => {
              setLocked(!locked);
              setStep(0);
            }}
          />
          Lock enabled
        </label>
      </div>
      <div className="states">
        {[
          ["Thread A", a],
          ["Copies", copies],
          ["Thread B", b],
        ].map(([key, x]) => (
          <div key={key}>
            <small>{key}</small>
            <b>{x}</b>
          </div>
        ))}
      </div>
      <p aria-live="polite">{text}</p>
      <div className="row">
        <button onClick={() => setStep(0)}>
          <RotateCcw />
          Reset
        </button>
        <small>{step} / 4</small>
        <button
          className="primary"
          onClick={() =>
            step < 4 ? setStep(step + 1) : (setLocked(!locked), setStep(0))
          }
        >
          {step < 4
            ? "Next step"
            : locked
              ? "Try without lock"
              : "Try with lock"}
          <ArrowRight />
        </button>
      </div>
    </figure>
  );
}
