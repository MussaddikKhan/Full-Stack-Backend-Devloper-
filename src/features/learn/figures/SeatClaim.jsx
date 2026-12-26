import { useState } from "react";
import { Armchair, UserRound, ArrowRight, ArrowLeft } from "lucide-react";
import { Steps } from "./Walkthrough";

const before = [
  [
    "One seat remains",
    "Mira and Ali are looking at the same concert. Each has a separate phone. Both requests reach one running Java program.",
  ],
  [
    "Both read 1",
    "Each request reads the shared counter. Both now have a local copy of 1. Changing the shared counter will not change either copy.",
  ],
];
const safe = [
  [
    "Mira wins the seat",
    "Mira asks to change 1 to 0. The real value is still 1. Java changes it to 0 and returns true, so Mira gets one confirmation.",
  ],
  [
    "Ali’s old value no longer matches",
    "Ali also expects 1, but the real value is 0. Java returns false and leaves 0 alone. Ali must read again before deciding what to do.",
  ],
  [
    "One ticket issued",
    "Ali reads 0 on the next pass and stops. The seat count and the number of confirmations agree.",
  ],
];
const unsafe = [
  [
    "Mira writes 0",
    "Mira subtracts one from her saved value of 1. The counter becomes 0 and she gets a confirmation.",
  ],
  [
    "Ali writes 0 too",
    "Ali is still using his saved 1. He writes 0 and also gets a confirmation. Neither request checked whether the other had already taken the seat.",
  ],
  [
    "Two tickets for one seat",
    "The final count looks right in both versions. The bug shows up when you count the confirmations. Switch to CAS and replay the same two requests.",
  ],
];

export default function SeatClaim() {
  const [step, set] = useState(0);
  const [cas, protect] = useState(false);
  const frames = before.concat(cas ? safe : unsafe);
  const [title, description] = frames[step];
  const sold = step >= 2;
  const result =
    step < 3 ? "Read 1" : cas ? (step === 3 ? "Retry" : "Sold out") : "Booked";
  return (
    <figure className="walk-figure theatre">
      <div className="walk-tabs" aria-label="Booking method">
        {["Separate read & write", "With CAS"].map((label, i) => (
          <button
            key={label}
            className="button"
            aria-pressed={cas === (i === 1)}
            onClick={() => {
              protect(i === 1);
              set(0);
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="seat-map">
        <div data-tone="0">
          <UserRound />
          <b>Mira</b>
          <span>{sold ? "Booked" : step ? "Read 1" : "Ready"}</span>
        </div>
        <ArrowRight />
        <div className="seat" data-tone={sold ? 2 : 1}>
          <Armchair />
          <b>{sold ? 0 : 1} left</b>
          <span>Shared count</span>
        </div>
        <ArrowLeft />
        <div data-tone="2">
          <UserRound />
          <b>Ali</b>
          <span>{step ? result : "Ready"}</span>
        </div>
      </div>
      <pre>
        <code>
          {step === 0
            ? "AtomicInteger seats = new AtomicInteger(1);"
            : step === 1
              ? "int seen = seats.get();  // 1"
              : step === 4
                ? cas
                  ? "if (seats.get() == 0) return false;"
                  : "// 0 left, but 2 tickets issued"
                : cas
                  ? "seats.compareAndSet(1, 0)  // " +
                    (step === 2 ? "true" : "false")
                  : "seats.set(seen - 1);  // 0"}
        </code>
      </pre>
      <figcaption aria-live="polite">
        <strong>{title}</strong>
        {description}
      </figcaption>
      <Steps step={step} set={set} count={frames.length} />
    </figure>
  );
}
