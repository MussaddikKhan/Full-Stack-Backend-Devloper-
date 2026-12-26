import Terms from "../learn/Terms";
import { useEffect, useRef } from "react";
import { Bookmark, Check, ChevronDown, ArrowRight } from "lucide-react";
import { useProgress } from "../../hooks/useProgress";
import { Link } from "react-router-dom";

const stages = [
  ["clarify", "Clarify the requirements"],
  ["design", "Define the API and data"],
  ["flow", "Walk through one request"],
  ["tradeoff", "Discuss the trade-off"],
  ["test", "Test the failure cases"],
];
export function Solution({ q }) {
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
          {q.code && <pre>{q.code}</pre>}
        </>
      )}
      <div className="follow">
        <div className="tag">FOLLOW-UP</div>
        <h3>
          <Terms>{q.followUp}</Terms>
        </h3>
        <p>
          <Terms>{q.reply}</Terms>
        </p>
      </div>
    </section>
  );
}

function ExpandedAnswer({ q, next, open, lesson, toggle }) {
  const { saved, done, notes, note } = useProgress();
  const content = useRef(null);
  useEffect(() => {
    const row = content.current.parentElement;
    const frame = requestAnimationFrame(() => {
      row.querySelector(".item").focus({ preventScroll: true });
      row.scrollIntoView({ block: "start" });
    });
    return () => cancelAnimationFrame(frame);
  }, [q.id]);
  return (
    <article
      ref={content}
      id={"solution-" + q.id}
      aria-labelledby={"question-" + q.id}
    >
      {q.brief && (
        <p>
          <Terms>{q.brief}</Terms>
        </p>
      )}
      <Solution q={q} />
      {lesson && (
        <Link className="review" to={lesson.path}>
          Read lesson · {lesson.name} <ArrowRight />
        </Link>
      )}
      <details className="notes">
        <summary>{notes[q.id] ? "My notes" : "Add a note"}</summary>
        <textarea
          aria-label="My notes"
          value={notes[q.id] || ""}
          onChange={(e) => note(q.id, e.target.value)}
        />
      </details>
      <div className="actions">
        <button
          aria-pressed={done.includes(q.id)}
          onClick={() => toggle("done", q.id)}
        >
          <Check />
          {done.includes(q.id) ? "Studied" : "Mark studied"}
        </button>
        <button
          aria-label="Save question"
          aria-pressed={saved.includes(q.id)}
          onClick={() => toggle("saved", q.id)}
        >
          <Bookmark />
        </button>
        <button className="primary" onClick={() => open(next)}>
          {next ? "Next question" : "Finish"}
          {next && <ArrowRight />}
        </button>
      </div>
    </article>
  );
}

export default function Question({
  q,
  label,
  saved,
  done,
  expanded,
  lesson,
  toggle,
  open,
  next,
}) {
  return (
    <div className="question-row">
      <button
        id={"question-" + q.id}
        className="item"
        aria-expanded={expanded}
        aria-controls={expanded ? "solution-" + q.id : undefined}
        onClick={() => open(expanded ? null : q)}
      >
        <span>
          <small>
            {label}
            {q.brief ? " · Design round" : q.scenario ? " · Scenario" : ""}
          </small>
          {q.title}
        </span>
        {saved && <Bookmark aria-label="Saved" />}
        {done && <Check aria-label="Studied" />}
        <ChevronDown />
      </button>
      {expanded && <ExpandedAnswer {...{ q, next, open, lesson, toggle }} />}
    </div>
  );
}
