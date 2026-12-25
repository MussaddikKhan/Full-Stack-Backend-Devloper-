import { useState } from "react";
import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";

// A walkthrough of ImportTrace.java restricted to these four rows.
const samples = ["book, 12 ", "book,12", "book,", "book,xyz"];
export default function ParserTrace() {
  const [row, select] = useState(samples[0]);
  const [strip, fix] = useState(false);
  const [step, move] = useState(0);
  const field = row.split(",")[1];
  const value = strip ? field.trim() : field;
  const valid = value === "12";
  const arg = strip ? "fields[1].strip()" : "fields[1]";
  const steps = [
    [
      "load(row)",
      "row = " + JSON.stringify(row),
      "The first field is a product. We need the quantity after the comma.",
    ],
    [
      'String[] fields = row.split(",", -1);',
      "fields[1] = " + JSON.stringify(field) + " · length " + field.length,
      "The negative split limit keeps even an empty final field. Inspect the quotes and count every character.",
    ],
    [
      "return Integer.parseInt(" + arg + ");",
      "argument = " + JSON.stringify(value),
      valid
        ? "Both characters are digits. The conversion returns the integer 12."
        : (field.trim() === "12"
            ? "Spaces are part of this argument. "
            : value.length
              ? "Letters are not decimal digits. "
              : "There are no digits to parse. ") +
          "Integer.parseInt throws NumberFormatException.",
    ],
    valid
      ? [
          "return quantity(row);",
          "result = 12",
          "The call returns normally. No catch block runs.",
        ]
      : [
          'throw new IllegalArgumentException("Invalid quantity", cause);',
          "cause = NumberFormatException",
          field.trim() === "12"
            ? "The wrapper preserves the cause. Enable strip to see the same line succeed."
            : "Removing whitespace alone cannot repair this input. The validated parser below defines which rows to reject.",
        ],
  ];
  const [line, state, reason] = steps[step];
  const end = step === steps.length - 1;
  return (
    <figure className="trace-lab">
      <div className="row">
        <label>
          Input{" "}
          <select value={row} onChange={(e) => select(e.target.value)}>
            {samples.map((sample) => (
              <option key={sample} value={sample}>
                {JSON.stringify(sample)}
              </option>
            ))}
          </select>
        </label>
        <label>
          <input
            type="checkbox"
            checked={strip}
            onChange={(e) => fix(e.target.checked)}
          />{" "}
          Apply strip()
        </label>
      </div>
      <div aria-live="polite">
        <pre>{line}</pre>
        <code>{state}</code>
        <p>{reason}</p>
      </div>
      <div className="row">
        <button disabled={step === 0} onClick={() => move(step - 1)}>
          <ArrowLeft />
          Back
        </button>
        <span>
          Step {step + 1} / {steps.length}
        </span>
        <button onClick={() => move(end ? 0 : step + 1)}>
          {end ? (
            <>
              Restart
              <RotateCcw />
            </>
          ) : (
            <>
              Next line
              <ArrowRight />
            </>
          )}
        </button>
      </div>
    </figure>
  );
}
