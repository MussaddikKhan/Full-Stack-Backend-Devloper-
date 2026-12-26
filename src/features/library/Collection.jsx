import { Link, Navigate, useParams, useSearchParams } from "react-router-dom";
import { Search, Shuffle, ArrowLeft } from "lucide-react";
import {
  byId,
  questions,
  topics,
  projects,
  scenarios,
  matches,
} from "../../data/catalog";
import { companies, exams } from "../../data/tracks";
import { useProgress } from "../../hooks/useProgress";
import {
  courses,
  articleMatches,
  lessonFor,
  practiceOrder,
  stage,
} from "../learn/course";
import Progress from "../../components/Progress";
import Question from "../study/Question";

function Profile() {
  return (
    <div className="profile">
      <h3>Build your interview story</h3>
      <p>
        For every résumé bullet, write down what you personally did, how you
        checked it and what remains a proposed design. Remove unsupported claims
        before applying. The exercises below help you turn a topic into
        something you can demonstrate.
      </p>
    </div>
  );
}
function Collection({ group, kind }) {
  const { done, saved, toggle } = useProgress();

  const [params, set] = useSearchParams();
  const term = params.get("q") || "";
  const selected = params.get("type") || "";
  const subject = params.get("subject") || "";
  const active = params.get("open");
  const all = kind === "topics" ? practiceOrder(group) : group.questions;
  const focus = params.get("focus") || "";
  const chapter = params.get("chapter") || "";
  const course = courses.find(
    (c) => c.id === (kind === "topics" ? group.id : subject),
  );
  const section = params.get("section") || "";
  const chapterLesson = course?.chapters.find((l) => l.id === chapter);
  const readFrom =
    chapterLesson || course?.chapters.find((l) => !focus || stage(l) === focus);
  const area = focus
    ? all.filter((q) => {
        const lesson = lessonFor(q.id);
        return lesson && stage(lesson) === focus;
      })
    : all;
  const items = area.filter((q) => {
    const lesson = chapterLesson || lessonFor(q.id);
    return (
      (!subject || q.topic === subject) &&
      (!chapter || chapterLesson?.questions.includes(q)) &&
      (!section || q.section === section) &&
      (!selected ||
        {
          round: q.brief,
          scenario: q.scenario,
          concept: !q.scenario,
          new: !done.includes(q.id),
        }[selected]) &&
      matches({ ...q, area: lesson?.group, chapter: lesson?.name }, term)
    );
  });
  function updateProgress(field, id) {
    if (
      (field === "done" && selected === "new") ||
      (field === "saved" && kind === "saved")
    )
      open(null);
    toggle(field, id);
  }
  function change(key, val) {
    const next = new URLSearchParams(params);
    if (key !== "open") next.delete("open");
    if (key === "chapter" || key === "focus") next.delete("section");
    if (key === "focus" || key === "subject") next.delete("chapter");
    if (key === "subject") next.delete("focus");
    if (val) next.set(key, val);
    else next.delete(key);
    set(next, { replace: true });
  }
  function open(q) {
    change("open", q?.id);
  }
  const parent = ["companies", "exams"].includes(kind)
    ? "/" + kind
    : "/practice";
  const label = { companies: "Companies", exams: "Exams" }[kind] || "Practice";
  const filters = kind === "scenarios";
  const progressItems = kind === "topics" ? area : all;
  return (
    <section className="page collection">
      <Link className="back" to={parent}>
        <ArrowLeft />
        {label}
      </Link>
      <div className="row heading">
        <h2>{kind === "topics" && focus ? focus : group.name}</h2>
        {progressItems.length > 0 && <Progress items={progressItems} />}
      </div>
      {kind === "resume" ? <Profile /> : <p>{group.description}</p>}
      {kind === "topics" && readFrom && (
        <Link className="learn-more" to={readFrom.path}>
          Read lesson · {readFrom.name} →
        </Link>
      )}
      {group.id === "sql" && (
        <div className="external">
          <a href="./practice.sql" download="practice.sql">
            Download PostgreSQL sample tables ↓
          </a>
        </div>
      )}
      {all.length > 0 && (
        <>
          {course?.chapters[0].lab && (
            <div
              className="topic-stages"
              role="group"
              aria-label="Choose a study area"
            >
              {[
                "",
                ...new Set(
                  course.chapters
                    .filter((l) => l.questions.some((q) => all.includes(q)))
                    .map(stage),
                ),
              ].map((name) => (
                <button
                  key={name}
                  aria-pressed={focus === name}
                  onClick={() => change("focus", name)}
                >
                  {name || "All"}
                </button>
              ))}
            </div>
          )}
          <div className="filters">
            <label>
              <Search />
              <input
                type="search"
                aria-label="Search questions"
                placeholder={
                  kind === "search"
                    ? "Search Java, Spring AI, SQL…"
                    : "Filter questions…"
                }
                autoFocus={kind === "search" && !active}
                value={term}
                onChange={(e) => change("q", e.target.value)}
              />
            </label>
            {(filters ||
              kind === "search" ||
              kind === "companies" ||
              kind === "exams" ||
              kind === "saved") && (
              <select
                value={subject}
                aria-label="Subject"
                onChange={(e) => change("subject", e.target.value)}
              >
                <option value="">All subjects</option>
                {[...topics, projects]
                  .filter((t) => all.some((q) => q.topic === t.id))
                  .map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
              </select>
            )}
            {kind === "topics" && (
              <select
                aria-label="Chapter"
                value={section ? "legacy" : chapter}
                onChange={(e) => change("chapter", e.target.value)}
              >
                <option value="">All chapters</option>
                {section && <option value="legacy">{section}</option>}
                {course.chapters
                  .filter((l) => !focus || stage(l) === focus)
                  .map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.index + 1}. {l.name}
                    </option>
                  ))}
              </select>
            )}
            <select
              value={selected}
              aria-label="Question type"
              onChange={(e) => change("type", e.target.value)}
            >
              <option value="">
                {filters ? "All scenarios" : "All questions"}
              </option>
              {!filters && (
                <>
                  <option value="concept">Concepts</option>
                  <option value="scenario">Scenarios</option>
                </>
              )}
              {all.some((q) => q.brief) && (
                <option value="round">Design rounds</option>
              )}
              <option value="new">Unstudied</option>
            </select>
            <button
              disabled={!items.length}
              onClick={() =>
                open(items[Math.floor(Math.random() * items.length)])
              }
            >
              <Shuffle />
              Random
            </button>
          </div>
          {kind === "search" && term.trim() && (
            <LessonMatches term={term} subject={subject} focus={focus} />
          )}
          <div className="row list-title">
            <strong>
              {items.length} {items.length === 1 ? "question" : "questions"}
            </strong>
            {(term || selected || subject || section || chapter || focus) && (
              <button onClick={() => set({}, { replace: true })}>
                Clear filters
              </button>
            )}
          </div>
        </>
      )}
      {active && !items.some((q) => q.id === active) && (
        <p role="status">
          This question is outside the current list.{" "}
          <button onClick={() => open(null)}>Dismiss</button>
        </p>
      )}
      {items.map((q, i) => (
        <Question
          key={q.id}
          q={q}
          next={items[i + 1]}
          expanded={active === q.id}
          label={
            kind === "topics"
              ? chapterLesson?.name || lessonFor(q.id)?.name || q.section
              : (lessonFor(q.id) ? stage(lessonFor(q.id)) : q.subject) +
                (q.brief ? "" : " · " + q.section)
          }
          done={done.includes(q.id)}
          saved={saved.includes(q.id)}
          open={open}
          lesson={chapterLesson || lessonFor(q.id)}
          toggle={updateProgress}
        />
      ))}
      {!items.length && (
        <p>
          {all.length
            ? "No matching questions. Try another keyword."
            : "Select the bookmark on a question to save it here."}
        </p>
      )}
    </section>
  );
}
export default function Library({ kind }) {
  const { slug } = useParams();
  const { saved } = useProgress();
  const groups = {
    topics: topics.find((t) => t.id === slug),
    companies: companies.find((t) => t.id === slug),
    exams: exams.find((t) => t.id === slug),
    resume: projects,
    search: {
      name: "Search questions",
      description: "Search lessons, code, scenarios and interview answers.",
      questions,
    },
    scenarios: {
      name: "Scenario practice",
      description:
        "Start with a full service design round or choose a shorter debugging question. Explain what you would check first and why.",
      questions: scenarios,
    },
    saved: {
      name: "Saved questions",
      description:
        "Your bookmarks and practice notes are stored in this browser.",
      questions: saved.map((id) => byId.get(id)).filter(Boolean),
    },
  };
  const group = groups[kind];
  return group ? (
    <Collection kind={kind} group={group} />
  ) : (
    <Navigate to={kind === "topics" ? "/practice" : "/" + kind} replace />
  );
}

function LessonMatches({ term, subject, focus }) {
  const results = articleMatches(term, subject).filter(
    (l) => !focus || stage(l) === focus,
  );
  if (!results.length) return null;
  return (
    <details open className="lesson-matches">
      <summary>{results.length} matching lessons</summary>
      {results.map((l) => (
        <Link key={l.id} to={l.path}>
          {l.subject} · {l.title} →
        </Link>
      ))}
    </details>
  );
}
