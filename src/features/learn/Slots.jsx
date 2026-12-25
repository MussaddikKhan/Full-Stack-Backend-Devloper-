import { useState } from "react";
import { ArrowRight, ArrowLeft } from "lucide-react";

const steps = [
  [
    "new ArrayList<>(3)",
    [],
    "All three slots are free. There is no element at index 0.",
  ],
  ["add(10)", [10], "Write into slot 0. The next free slot is 1."],
  ["add(30)", [10, 30], "Append 30. There is one free slot left."],
  [
    "add(1, 20)",
    [10, 20, 30],
    "Shift 30 to index 2 to make space for 20. Size now equals capacity.",
  ],
  [
    "add(40)",
    [10, 20, 30, 40],
    "In this OpenJDK 17 example, copy three references to a four-slot array, then append 40.",
  ],
  [
    "remove(1)",
    [10, 30, 40],
    "The int overload removes index 1. Shift 30 and 40 left and clear the unused slot.",
  ],
  [
    "remove(Integer.valueOf(30))",
    [10, 40],
    "Find 30 by value. Move 40 left to close the gap.",
  ],
  [
    "clear()",
    [],
    "Release the element references. The four-slot backing array is still available.",
  ],
];
export default function Slots() {
  const [i, set] = useState(0);
  const [op, values, why] = steps[i];
  const slots = i < 4 ? 3 : 4;
  return (
    <figure className="slots">
      <div className="row">
        <button
          disabled={!i}
          aria-label="Previous operation"
          onClick={() => set(i - 1)}
        >
          <ArrowLeft />
        </button>
        <code>{op}</code>
        <button
          aria-label={
            i === steps.length - 1 ? "Restart example" : "Next operation"
          }
          onClick={() => set((i + 1) % steps.length)}
        >
          {i === steps.length - 1 ? "Reset" : <ArrowRight />}
        </button>
      </div>
      <div className="cells">
        {Array.from({ length: slots }, (_, j) => (
          <div key={j} className={j >= values.length ? "free" : ""}>
            <small>index {j}</small>
            <b>{values[j] ?? "free"}</b>
          </div>
        ))}
      </div>
      <div className="row">
        <strong>
          Size {values.length} · Capacity {slots}
        </strong>
        <span>
          {i + 1} / {steps.length}
        </span>
      </div>
      <figcaption aria-live="polite">{why}</figcaption>
    </figure>
  );
}
