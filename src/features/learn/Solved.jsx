import Terms from "./Terms";
import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Bookmark, Check } from "lucide-react";
import { Solution } from "../study/Question";
import { useProgress } from "../../hooks/useProgress";

export default function Solved({ lesson }) {
  const [params] = useSearchParams();
  const target = params.get("open");
  const { done, saved, toggle, notes } = useProgress();
  useEffect(() => {
    if (!target) return;
    const frame = requestAnimationFrame(() =>
      document.getElementById("answer-" + target)?.scrollIntoView(),
    );
    return () => cancelAnimationFrame(frame);
  }, [target, lesson]);
  return (
    <section className="lesson-part solved">
      <h2>Interview questions & answers</h2>
      {lesson.questions.map((q, i) => (
        <article id={"answer-" + q.id} key={q.id}>
          <div className="row">
            <small>
              Q{String(i + 1).padStart(2, "0")} ·{" "}
              {q.brief ? "Service design" : q.scenario ? "Scenario" : "Concept"}
            </small>
            <div className="actions">
              <button
                aria-pressed={done.includes(q.id)}
                onClick={() => toggle("done", q.id)}
              >
                <Check />
                {done.includes(q.id) ? "Studied" : "Mark studied"}
              </button>
              <button
                aria-label={"Save question " + (i + 1)}
                aria-pressed={saved.includes(q.id)}
                onClick={() => toggle("saved", q.id)}
              >
                <Bookmark />
              </button>
            </div>
          </div>
          <h3>
            <Terms>{q.title}</Terms>
          </h3>
          {q.brief && (
            <p>
              <Terms>{q.brief}</Terms>
            </p>
          )}
          <Solution q={q} inline />
          {notes[q.id] && (
            <details>
              <summary>My previous notes</summary>
              <p>{notes[q.id]}</p>
            </details>
          )}
        </article>
      ))}
    </section>
  );
}
