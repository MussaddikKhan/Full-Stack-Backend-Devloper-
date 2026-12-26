import { useState } from "react";
export default function Counter() {
  const [counts, set] = useState([2, 3]);
  const sum = counts[0] + counts[1];
  function hit(i) {
    set((prev) => prev.map((n, j) => n + Number(i === j)));
  }
  return (
    <figure className="walk-figure">
      <div className="walk-tabs">
        <button className="button" onClick={() => hit(0)}>
          A adds 1
        </button>
        <button className="button" onClick={() => hit(1)}>
          B adds 1
        </button>
        <button className="button" onClick={() => set([2, 3])}>
          Reset
        </button>
      </div>
      <div className="counter-columns" aria-live="polite">
        <div>
          <strong>AtomicInteger</strong>
          <small>One shared value</small>
          <b>{sum}</b>
          <code>count.get()</code>
        </div>
        <div>
          <strong>LongAdder</strong>
          <small>Possible split under load</small>
          <div>
            <b>{counts[0]}</b> + <b>{counts[1]}</b>
          </div>
          <code>hits.sum() = {sum}</code>
        </div>
      </div>
      <figcaption>
        Both totals agree here because each update finishes before we read. The
        two cells illustrate a possible split. Java chooses the cells at
        runtime. If writers are still active, the sum can include some recent
        changes and miss others.
      </figcaption>
    </figure>
  );
}
