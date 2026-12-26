import { useState } from "react";
import { ArrowDown } from "lucide-react";

const calls = [
  [
    "worker.join()",
    "Thread",
    "Worker finishes",
    "void",
    "main waits for the thread named worker to finish. The call returns no value. If the worker throws an uncaught exception, that exception is handled on the worker’s side.",
  ],
  [
    "future.get()",
    "CompletableFuture",
    "Result ready",
    "₹520",
    "The caller waits for the calculation. If it succeeds, get() returns the price. The caller must also account for interruption while waiting.",
  ],
  [
    "future.join()",
    "CompletableFuture",
    "Result ready",
    "₹520",
    "The caller waits for the same calculation and receives the same price. The difference becomes visible when the calculation fails.",
  ],
];
export default function Waiting({ thread = false }) {
  const [index, pick] = useState(thread ? 0 : 2);
  const [failed, fail] = useState(!thread);
  const [method, type, event, value, why] = calls[index];
  const error = ["No result", "ExecutionException", "CompletionException"][
    index
  ];
  return (
    <figure className="walk-figure">
      <div className="walk-tabs">
        {calls.map(([name], i) => (
          <button
            className="button"
            aria-pressed={i === index}
            key={name}
            onClick={() => pick(i)}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="wait-demo">
        <div>
          Caller runs <code>{method}</code>
          <small>
            on a <b>{type}</b> object
          </small>
        </div>
        <ArrowDown />
        <div>
          {failed
            ? index === 0
              ? "Worker throws and stops"
              : "Calculation throws"
            : event}
          {failed && <small>IllegalStateException</small>}
        </div>
        <ArrowDown />
        <div className={failed && index ? "failed" : "ok"}>
          {failed && index ? "Caller catches" : "Call returns"}
          <strong>{failed && index ? error : value}</strong>
        </div>
      </div>
      <label className="wait-switch">
        <input
          type="checkbox"
          checked={failed}
          onChange={(e) => fail(e.target.checked)}
        />{" "}
        Make the task fail
      </label>
      <figcaption aria-live="polite">
        {!failed || index === 0
          ? why
          : index === 1
            ? "The task failed. The caller sees a checked ExecutionException. Catch it or declare it. Its getCause() points to the original IllegalStateException."
            : "The task failed. The caller sees an unchecked CompletionException. Java allows the call without a catch block, but the exception still travels up the call stack. Its getCause() reveals the original error."}
      </figcaption>
    </figure>
  );
}
