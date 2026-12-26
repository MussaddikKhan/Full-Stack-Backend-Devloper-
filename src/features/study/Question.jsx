import Terms from "../learn/Terms";
import { useRef, useEffect, useState } from "react";
import { Bookmark, X, ArrowRight, ArrowLeft, Check } from "lucide-react";
import { useProgress } from "../../hooks/useProgress";
import { Link } from "react-router-dom";
import { lessonFor } from "../learn/course";

const stages = [
  ["clarify", "Clarify the requirements"],
  ["design", "Define the API and data"],
  ["flow", "Walk through one request"],
  ["tradeoff", "Discuss the trade-off"],
  ["test", "Test the failure cases"],
];
export function Solution({ q, inline = false }) {
  return (
    <section className="solution">
      {q.brief ? (
        stages.map(([key, title], i) => (
          <div key={key}>
            <h3>
              {i + 1}. {title}
            </h3>
            <p>
              <Terms>{q[key]}</Terms>
            </p>
          </div>
        ))
      ) : (
        <>
          <p className="answer">
            <Terms>{q.answer}</Terms>
          </p>
          {q.code && (inline || !predict.has(q.id)) && <pre>{q.code}</pre>}
        </>
      )}
      <div className="follow">
        <div className="tag">FOLLOW-UP</div>
        <h3>
          <Terms>{q.followUp}</Terms>
        </h3>
        {inline ? (
          <p>
            <Terms>{q.reply}</Terms>
          </p>
        ) : (
          <details>
            <summary>Check your answer</summary>
            <p>
              <Terms>{q.reply}</Terms>
            </p>
          </details>
        )}
      </div>
      {!inline && lessonFor(q.id) && (
        <Link
          className="review"
          onClick={() => window.scrollTo(0, 0)}
          to={lessonFor(q.id).path}
        >
          Review lesson · {lessonFor(q.id).name} →
        </Link>
      )}
    </section>
  );
}
const predict = new Set(["string", "streams", "pass", "static", "pool"]);
function Notes({ id }) {
  const { notes, note } = useProgress();
  return (
    <textarea
      aria-label="Practice answer"
      placeholder="Try answering in your own words…"
      value={notes[id] || ""}
      onChange={(e) => note(id, e.target.value)}
    />
  );
}
// Keep the active sequence stable while the saved or unstudied list changes.
export default function StudySession({ q, items, close, open }) {
  const [order] = useState(items);
  return <Question key={q.id} q={q} items={order} close={close} open={open} />;
}
function Question({ q, items, close, open }) {
  const { done, saved, toggle } = useProgress();
  const [revealed, show] = useState(false);
  const dialog = useRef(null);
  const index = items.findIndex((item) => item.id === q.id);
  const last = index < 0 || index === items.length - 1;
  useEffect(() => {
    const el = dialog.current;
    el.showModal();
    return () => el.close();
  }, []);
  const marked = done.includes(q.id);
  return (
    <dialog
      ref={dialog}
      aria-labelledby="question"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <div className="top">
        <strong>{q.subject}</strong>
        <div className="actions">
          <button
            className={"save " + (saved.includes(q.id) ? "on" : "")}
            aria-pressed={saved.includes(q.id)}
            aria-label="Save question"
            onClick={() => toggle("saved", q.id)}
          >
            <Bookmark />
          </button>
          <button aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
      </div>
      <article>
        <small>
          {q.section}
          {index >= 0 ? " · " + (index + 1) + " of " + items.length : ""}
        </small>
        <h2 id="question">
          <Terms>{q.title}</Terms>
        </h2>
        {q.brief && (
          <>
            <p>
              <Terms>{q.brief}</Terms>
            </p>
            <p className="hint">
              Start with a clarifying question. Sketch your components, trace a
              request and explain how you would test a failure.
            </p>
          </>
        )}
        {predict.has(q.id) && <pre>{q.code}</pre>}
        <Notes id={q.id} />
        {revealed ? (
          <Solution q={q} />
        ) : (
          <button onClick={() => show(true)}>
            {q.brief ? "Show walkthrough" : "Show answer"}
          </button>
        )}
      </article>
      <div className="bottom actions">
        {index > 0 && (
          <button
            aria-label="Previous question"
            onClick={() => open(items[index - 1])}
          >
            <ArrowLeft />
          </button>
        )}
        <button aria-pressed={marked} onClick={() => toggle("done", q.id)}>
          {marked ? (
            <>
              <Check />
              Studied · Undo
            </>
          ) : (
            "Mark studied"
          )}
        </button>
        <button
          className="primary"
          onClick={() => (last ? close() : open(items[index + 1]))}
        >
          {last ? "Finish" : "Next question"}
          <ArrowRight />
        </button>
      </div>
    </dialog>
  );
}
