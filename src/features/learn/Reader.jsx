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
  FileCode2,
  BookOpen,
} from "lucide-react";
import { chapters, courses, backendPath, stage, lessonFor } from "./course";
import Syllabus from "./Syllabus";
import "../../styles/reader.css";
const SpringLab = lazy(() => import("./SpringLab"));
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
    "Solved questions (" + lesson.questions.length + ")",
    "Self-check",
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
    </aside>
  );
}
export default function Reader() {
  const { subject, chapter } = useParams();
  const [params] = useSearchParams();
  const target = params.get("open");
  const [history, setHistory] = useState(readingState);
  const { read = [] } = history;
  const [unavailable, warn] = useState(false);
  const course = courses.find((c) => c.id === subject);
  const lesson = chapter
    ? course?.chapters.find((l) => l.id === chapter)
    : undefined;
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
  // Bookmarks from older editions may refer to an answer that moved chapters.
  const destination = lessonFor(target);
  if (
    destination &&
    destination.topic === subject &&
    !lesson?.questions.some((q) => q.id === target)
  )
    return <Navigate replace to={destination.path + "?" + params} />;
  if (!lesson)
    return (
      <Navigate
        replace
        to={
          (
            course?.chapters[0] ||
            (!subject && chapters.find((l) => l.id === history.last)) ||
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
  function showExample() {
    const optional = document.querySelector(".paper .optional-example");
    if (optional) optional.open = true;
    document
      .querySelector(".paper .program, .paper .spring-lab")
      ?.scrollIntoView();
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
        {lesson.lab && (
          <div
            className="backend-path"
            role="group"
            aria-label="Spring learning order"
          >
            {backendPath.map(({ name, path }, index) => (
              <Link
                key={name}
                aria-current={stage(lesson) === name ? "step" : undefined}
                to={path}
              >
                {index + 1}. {name}
              </Link>
            ))}
          </div>
        )}
        <h1>{lesson.title}</h1>
        <div className="byline">
          <span>
            <Clock3 />
            {Math.ceil(lesson.body.split(/\s+/).length / 160)} min read
          </span>
          <button onClick={() => go(lesson.parts.length)}>
            <MessagesSquare />
            {lesson.questions.length} answers
          </button>
          {(lesson.lab || (course.id === "java" && codeSection >= 0)) && (
            <button className="jump-code" onClick={showExample}>
              <FileCode2 />
              {lesson.lab ? "Run lab" : "Code"}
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
          {lesson.parts.map((part) => (
            <section key={part.heading} className="lesson-part">
              <h2>{part.heading}</h2>
              <Prose text={part.text} lesson={lesson} />
            </section>
          ))}
          {lesson.lab && (
            <details className="optional-example">
              <summary>Optional · Code and setup for this example</summary>
              <SpringLab test={lesson.lab} />
            </details>
          )}
          <Solved lesson={lesson} />
        </Suspense>
        <Checkpoint lesson={lesson} />
        <div className="study-end">
          <button className="button" onClick={toggle} aria-pressed={completed}>
            <Check />
            {completed ? "Completed" : "Mark complete"}
          </button>
          {next && (
            <Link className="button primary" to={next.path}>
              {lesson.lab && stage(next) !== stage(lesson)
                ? "Next · " + stage(next)
                : "Next lesson"}{" "}
              <ArrowRight />
            </Link>
          )}
        </div>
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
