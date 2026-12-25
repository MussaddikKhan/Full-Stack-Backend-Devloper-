import { Link, Navigate, useParams, useSearchParams } from "react-router-dom";
import {
  Search,
  Shuffle,
  Check,
  ChevronRight,
  ArrowLeft,
  Bookmark,
} from "lucide-react";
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
import { FurtherReading } from "./Reading";
import Progress from "../../components/Progress";
import StudySession from "../study/Question";

function Profile() {
  return (
    <div className="profile">
      <h3>Musaddik Khan · Pune, India</h3>
      <p>
        Software Engineer Intern, Backend · RSquareSoft Technologies · Jan – Jun
        2026
        <br />
        MCA · Government College of Engineering, Karad · 8.87 CGPA
        <br />
        BCA · Yashwantrao Mohite Institute of Management · 9.58 CGPA
      </p>
      <div className="external">
        <a
          target="_blank"
          rel="noreferrer"
          href="https://github.com/MussaddikKhan"
        >
          GitHub ↗
        </a>
        <a
          target="_blank"
          rel="noreferrer"
          href="https://leetcode.com/u/Musaddik_Khan009/"
        >
          LeetCode ↗
        </a>
      </div>
    </div>
  );
}
function Collection({ group, kind }) {
  const { done, saved } = useProgress();
  const [params, set] = useSearchParams();
  const term = params.get("q") || "";
  const selected = params.get("type") || "";
  const subject = params.get("subject") || "";
  const active = byId.get(params.get("open"));
  const all = group.questions;
  const section = params.get("section") || "";
  const items = all.filter(
    (q) =>
      (!subject || q.topic === subject) &&
      (!section || q.section === section) &&
      (!selected ||
        {
          round: q.brief,
          scenario: q.scenario,
          concept: !q.scenario,
          new: !done.includes(q.id),
        }[selected]) &&
      matches(q, term),
  );
  function change(key, val) {
    const next = new URLSearchParams(params);
    if (val) next.set(key, val);
    else next.delete(key);
    set(next, { replace: true });
  }
  function open(q) {
    change("open", q?.id);
  }
  const parent = ["companies", "exams"].includes(kind) ? "/" + kind : "/";
  const label = { companies: "Companies", exams: "Exams" }[kind] || "Topics";
  const filters = kind === "scenarios";
  return (
    <section className="page collection">
      <Link className="back" to={parent}>
        <ArrowLeft />
        {label}
      </Link>
      <div className="row heading">
        <h2>{group.name}</h2>
        {all.length > 0 && <Progress items={all} />}
      </div>
      {kind === "resume" ? <Profile /> : <p>{group.description}</p>}
      {group.id === "sql" && (
        <div className="external">
          <a href="./practice.sql" download>
            Download PostgreSQL sample tables ↓
          </a>
        </div>
      )}
      {all.length > 0 && (
        <>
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
            {(filters || kind === "search") && (
              <select
                value={subject}
                aria-label="Subject"
                onChange={(e) => change("subject", e.target.value)}
              >
                <option value="">All subjects</option>
                {(filters ? topics : [...topics, projects]).map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            )}
            {kind === "topics" && (
              <select
                aria-label="Section"
                value={section}
                onChange={(e) => change("section", e.target.value)}
              >
                <option value="">All sections</option>
                {[...new Set(all.map((q) => q.section))].map((name) => (
                  <option key={name}>{name}</option>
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
          <div className="row list-title">
            <strong>
              {items.length} {items.length === 1 ? "question" : "questions"}
            </strong>
            {(term || selected || subject || section) && (
              <button onClick={() => set({}, { replace: true })}>
                Clear filters
              </button>
            )}
          </div>
        </>
      )}
      {items.map((q) => (
        <button className="item" key={q.id} onClick={() => open(q)}>
          <span>
            <small>
              {kind === "topics" ? q.section : q.subject}
              {q.brief ? " · Design round" : q.scenario ? " · Scenario" : ""}
            </small>
            {q.title}
          </span>
          {saved.includes(q.id) && <Bookmark aria-label="Saved" />}
          {done.includes(q.id) ? (
            <Check aria-label="Studied" />
          ) : (
            <ChevronRight />
          )}
        </button>
      ))}
      {!items.length && (
        <p>
          {all.length
            ? "No matching questions. Try another keyword."
            : "Select the bookmark on a question to save it here."}
        </p>
      )}
      {["topics", "resume"].includes(kind) && (
        <>
          <h3>Further reading</h3>
          <FurtherReading topic={group.id} />
        </>
      )}
      {active && (
        <StudySession
          q={active}
          items={items}
          close={() => open(null)}
          open={open}
        />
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
      description: "Search all subjects, scenarios and project answers.",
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
      questions: saved.map((id) => byId.get(id)),
    },
  };
  const group = groups[kind];
  return group ? (
    <Collection kind={kind} group={group} />
  ) : (
    <Navigate to="/" replace />
  );
}
