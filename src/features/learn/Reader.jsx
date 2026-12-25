import Solved from "./Solved";
import Checkpoint from "./Checkpoint";
import { useEffect, useState, lazy, Suspense } from "react";
import { Link, useParams, useSearchParams, Navigate } from "react-router-dom";
import {
  ArrowRight,
  ArrowLeft,
  ChevronRight,
  Clock3,
  MessagesSquare,
  Check,
  Download,
  FileCode2,
  ListChecks,
  BookOpen,
} from "lucide-react";
import { chapters, courses } from "./course";
import { useProgress } from "../../hooks/useProgress";
import Syllabus from "./Syllabus";
import StudySession from "../study/Question";
import "../../styles/reader.css";
const Prose = lazy(() => import("./Prose"));
const key = "prepare-reading";
function readingState() {
  try {
    return JSON.parse(localStorage.getItem(key)) || {};
  } catch {
    return {};
  }
}
function Outline({ lesson, go }) {
  const [section, setSection] = useState(0);
  const heads = [
    ...lesson.parts.map((p) => p.heading),
    ...(lesson.topic === "java"
      ? ["Solved questions (" + lesson.questions.length + ")", "Self-check"]
      : ["Self-check", "Interview questions"]),
  ];
  useEffect(() => {
    function update() {
      const i = Array.from(
        document.querySelectorAll(".lesson-part"),
      ).findLastIndex((el) => el.getBoundingClientRect().top < 180);
      setSection(Math.max(i, 0));
    }
    window.addEventListener("scroll", update, { passive: true });
    update();
    return () => window.removeEventListener("scroll", update);
  }, [lesson]);
  return (
    <aside className="outline">
      <div>ON THIS PAGE</div>
      {heads.map((heading, i) => (
        <button
          key={heading}
          className={i === section ? "here" : ""}
          onClick={() => go(i)}
        >
          {heading}
        </button>
      ))}
      {lesson.topic !== "java" && (
        <button className="jump" onClick={() => go(lesson.parts.length + 1)}>
          <ListChecks />
          Practice ({lesson.questions.length})
        </button>
      )}
    </aside>
  );
}
function Exercises({ lesson }) {
  const { done } = useProgress();
  const [params, setParams] = useSearchParams();
  const active = lesson.questions.find((q) => q.id === params.get("open"));
  const open = (q) =>
    setParams(q ? { open: q.id } : {}, {
      replace: true,
      preventScrollReset: true,
    });
  return (
    <section className="lesson-part exercises">
      <h2>Interview questions</h2>
      <p>
        Explain the idea aloud first. Then check the answer and try the
        follow-up without looking.
      </p>
      {lesson.questions.map((q) => (
        <button key={q.id} className="item" onClick={() => open(q)}>
          <span>{q.title}</span>
          {done.includes(q.id) ? (
            <Check aria-label="Studied" />
          ) : (
            <ChevronRight />
          )}
        </button>
      ))}
      {active && (
        <StudySession
          q={active}
          open={open}
          items={lesson.questions}
          close={() => open(null)}
        />
      )}
    </section>
  );
}
export default function Reader() {
  const { subject, chapter } = useParams();
  const [history, setHistory] = useState(readingState);
  const { read = [] } = history;
  const [unavailable, warn] = useState(false);
  const course = courses.find((c) => c.id === subject);
  const lesson = course?.chapters.find((l) => l.id === chapter);
  useEffect(() => {
    if (lesson) setHistory((h) => ({ ...h, last: lesson.id }));
  }, [lesson]);
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(history));
    } catch {
      warn(true);
    }
  }, [history]);
  if (!lesson)
    return (
      <Navigate
        replace
        to={
          (
            course?.chapters[0] ||
            chapters.find((l) => l.id === history.last) ||
            chapters[0]
          ).path
        }
      />
    );
  const pos = chapters.indexOf(lesson),
    prev = chapters[pos - 1],
    next = chapters[pos + 1];
  const completed = read.includes(lesson.id);
  const codeSection = lesson.parts.findIndex((p) =>
    p.text.includes("static void main("),
  );
  function toggle() {
    setHistory({
      ...history,
      read: completed
        ? read.filter((x) => x !== lesson.id)
        : [...read, lesson.id],
    });
  }
  function go(i) {
    document
      .querySelectorAll(".lesson-part")
      [i]?.scrollIntoView({ block: "start" });
  }
  return (
    <div className="reader">
      <Syllabus course={course} lesson={lesson} read={read} />
      <div key={lesson.id} className="paper">
        <div className="crumb">
          <BookOpen /> {course.name} <ChevronRight />{" "}
          {lesson.group ? (
            <>
              {lesson.group}
              {lesson.branch && (
                <>
                  <ChevronRight />
                  {lesson.branch}
                </>
              )}
              <ChevronRight /> {lesson.index + 1} / {course.chapters.length}
            </>
          ) : (
            <>
              Lesson {lesson.index + 1} of {course.chapters.length}
            </>
          )}
        </div>
        <h1>{lesson.title}</h1>
        <div className="byline">
          <span>
            <Clock3 />
            {Math.ceil(lesson.body.split(/\s+/).length / 160)} min read
          </span>
          <button
            onClick={() =>
              go(lesson.parts.length + (course.id === "java" ? 0 : 1))
            }
          >
            <MessagesSquare />
            {lesson.questions.length}{" "}
            {course.id === "java" ? "answers" : "questions"}
          </button>
          {course.id === "java" && codeSection >= 0 && (
            <button
              className="jump-code"
              onClick={() =>
                document.querySelector(".paper .program")?.scrollIntoView()
              }
            >
              <FileCode2 />
              Code
            </button>
          )}
          <button
            className="complete"
            aria-pressed={completed}
            onClick={toggle}
          >
            <Check />
            {completed ? "Completed" : "Mark complete"}
          </button>
        </div>
        {unavailable && (
          <p role="alert">
            Reading progress is available for this session only.
          </p>
        )}
        <Suspense fallback={<p>Opening lesson…</p>}>
          <div className="lead">
            <Prose text={lesson.intro} />
          </div>
          {lesson.id === "workshop" && (
            <a
              className="button download-lab"
              href="./library-api.zip"
              download="library-api.zip"
            >
              <Download />
              Download Spring Boot lab
            </a>
          )}
          {lesson.topic === "jpa" && (
            <Link className="learn-more" to="/learn/spring/workshop">
              Try it in the library API lab →
            </Link>
          )}
          {lesson.parts.map((part) => (
            <section key={part.heading} className="lesson-part">
              <h2>{part.heading}</h2>
              <Prose text={part.text} />
            </section>
          ))}
          {course.id === "java" && <Solved lesson={lesson} />}
        </Suspense>
        <Checkpoint lesson={lesson} />
        <div className="study-end">
          <button className="button" onClick={toggle} aria-pressed={completed}>
            <Check />
            {completed ? "Completed" : "Mark complete"}
          </button>
          {next && (
            <Link className="button primary" to={next.path}>
              Next lesson <ArrowRight />
            </Link>
          )}
        </div>
        {course.id !== "java" && <Exercises lesson={lesson} />}
        <div className="turn-page">
          {prev && (
            <Link to={prev.path}>
              <ArrowLeft />
              {prev.name}
            </Link>
          )}
          {next && (
            <Link to={next.path}>
              {next.name}
              <ArrowRight />
            </Link>
          )}
        </div>
      </div>
      <Outline key={"outline-" + lesson.id} lesson={lesson} go={go} />
    </div>
  );
}
