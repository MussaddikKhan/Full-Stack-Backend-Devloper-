import Terms from "./Terms";
import { useState } from "react";
import { Check, RotateCcw, Download } from "lucide-react";
import { checks } from "../../data/checks.js";
export default function Checkpoint({ lesson }) {
  const [choice, pick] = useState(null);
  const [prompt, correct, ...options] = checks[lesson.id];
  const lab = [
    "collections",
    "streams",
    "races",
    "threads",
    "async",
    "hashing",
  ].includes(lesson.id);
  return (
    <>
      {lab && (
        <div className="lab">
          <h3>Try it on your machine</h3>
          <p>
            Download the file and run <code>java LibraryLab.java</code> from its
            folder with JDK 17 or later. The lab uses only standard Java.
          </p>
          <p>
            {["collections", "streams", "hashing"].includes(lesson.id)
              ? "Predict the four collection outputs. Add a second SQL visit, run it again and explain which outputs changed."
              : "Predict how many students get the last copy. A barrier forces both unsafe calls to read first. Compare the synchronized and atomic versions. Explain why all three print zero copies left."}
          </p>
          <a href="./LibraryLab.java" download="LibraryLab.java">
            <Download />
            LibraryLab.java
          </a>
        </div>
      )}
      {lesson.topic === "sql" && (
        <div className="lab">
          <h3>Practise in PostgreSQL</h3>
          <p>
            Use a fresh practice database. Run this setup once to create the
            sample rows for the interview queries. The member and loan schema in
            the first lesson is a separate exercise.
          </p>
          <a href="./practice.sql" download="practice.sql">
            <Download />
            practice.sql
          </a>
        </div>
      )}
      <section className="lesson-part checkpoint">
        <div className="row">
          <h2>Check your understanding</h2>
          {choice !== null && (
            <button aria-label="Retry question" onClick={() => pick(null)}>
              <RotateCcw />
            </button>
          )}
        </div>
        <p>
          <Terms>{prompt}</Terms>
        </p>
        {options.map(([label], i) => (
          <button
            className={
              "option " +
              (choice === i ? (correct === i ? "correct" : "incorrect") : "")
            }
            key={label}
            onClick={() => pick(i)}
            aria-pressed={choice === i}
          >
            <span>
              {choice === correct && i === choice ? <Check /> : "ABC"[i]}
            </span>
            {label}
          </button>
        ))}
        <div aria-live="polite">
          {choice !== null && (
            <p>
              <strong>
                {choice === correct ? "Correct. " : "Try again. "}
              </strong>
              <Terms>{options[choice][1]}</Terms>
            </p>
          )}
        </div>
      </section>
    </>
  );
}
