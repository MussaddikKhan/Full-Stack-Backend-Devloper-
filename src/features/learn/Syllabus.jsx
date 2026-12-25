import { useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ChevronDown,
  Check,
  BookOpen,
  CodeXml,
  BriefcaseBusiness,
  X,
  ListTree,
} from "lucide-react";
import { courses } from "./course";
function Contents({ course, lesson, read, close }) {
  const navigate = useNavigate();
  const active = useRef(null);
  useEffect(() => {
    const link = active.current;
    if (!link) return;
    const parent = link.parentElement;
    if (
      link.offsetTop < parent.scrollTop ||
      link.offsetTop + link.offsetHeight >
        parent.scrollTop + parent.clientHeight
    )
      parent.scrollTop = link.offsetTop - 160;
  }, [lesson]);
  return (
    <>
      <div className="row side-head">
        <span>CURRICULUM</span>
        {close && (
          <button aria-label="Close curriculum" onClick={close}>
            <X />
          </button>
        )}
      </div>
      <div className="course-picker">
        <BookOpen />
        <select
          aria-label="Choose subject"
          value={course.id}
          onChange={(event) => {
            const c = courses.find((c) => c.id === event.target.value);
            navigate(c.chapters[0].path);
            close?.();
          }}
        >
          {courses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <ChevronDown />
      </div>
      <div className="course-count">
        <div className="row">
          <span>Lessons completed</span>
          <strong>
            {course.chapters.filter((l) => read.includes(l.id)).length} /{" "}
            {course.chapters.length}
          </strong>
        </div>
        <progress
          max={course.chapters.length}
          value={course.chapters.filter((l) => read.includes(l.id)).length}
        />
      </div>
      <div className="chapter-list">
        {course.chapters.map((l) => (
          <Link
            key={l.id}
            to={l.path}
            onClick={close}
            ref={l === lesson ? active : null}
            aria-current={l === lesson ? "page" : undefined}
          >
            <span className={read.includes(l.id) ? "checked" : ""}>
              {read.includes(l.id) ? (
                <Check />
              ) : (
                String(l.index + 1).padStart(2, "0")
              )}
            </span>
            {l.name}
          </Link>
        ))}
      </div>
      <div className="side-bottom">
        <Link to="/resume" onClick={close}>
          <BriefcaseBusiness />
          Résumé & projects
        </Link>
        <Link to="/templates" onClick={close}>
          <CodeXml />
          Java templates
        </Link>
      </div>
    </>
  );
}
export default function Syllabus(props) {
  const drawer = useRef(null);
  return (
    <>
      <aside className="syllabus">
        <Contents {...props} />
      </aside>
      <button
        className="open-syllabus"
        onClick={() => {
          drawer.current.showModal();
          drawer.current
            .querySelector("[aria-current]")
            ?.scrollIntoView({ block: "nearest" });
        }}
      >
        <ListTree />
        {props.course.name}
        <ChevronDown />
      </button>
      <dialog className="drawer" ref={drawer} aria-label="Course curriculum">
        <Contents {...props} close={() => drawer.current.close()} />
      </dialog>
    </>
  );
}
