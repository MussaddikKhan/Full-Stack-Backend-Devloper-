import Roadmap from "./Roadmap";
import { useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ChevronDown,
  Download,
  BookOpen,
  CodeXml,
  BriefcaseBusiness,
  X,
  ListTree,
} from "lucide-react";
import { courses } from "./course";
function Contents({ course, lesson, read, close }) {
  const navigate = useNavigate();
  return (
    <>
      <div className="row side-head">
        <span>{lesson.group ? "ROADMAP" : "CURRICULUM"}</span>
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
      <Roadmap key={course.id} {...{ course, lesson, read, close }} />
      <div className="side-bottom">
        {course.id === "java" && (
          <a href="./core-java.zip" download="Core-Java.zip">
            <Download />
            All {course.chapters.length} Java programs
          </a>
        )}
        {lesson.lab && (
          <a href="./library-api.zip" download="library-api.zip">
            <Download /> Spring lab project
          </a>
        )}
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
        {props.course.name} · Topics
        <ChevronDown />
      </button>
      <dialog className="drawer" ref={drawer} aria-label="Course curriculum">
        <Contents {...props} close={() => drawer.current.close()} />
      </dialog>
    </>
  );
}
