import { Link } from "react-router-dom";
import {
  ArrowRight,
  Coffee,
  Leaf,
  Boxes,
  BrainCircuit,
  Workflow,
  Database,
  Building2,
  GraduationCap,
  CodeXml,
  Briefcase,
  BookOpen,
} from "lucide-react";
import { topics, core, rounds } from "../../data/catalog";
import { companies, exams } from "../../data/tracks";
import { useProgress } from "../../hooks/useProgress";
import { practiceOrder } from "../learn/course";
import Progress from "../../components/Progress";

const symbols = [Coffee, Leaf, Boxes, BrainCircuit, Workflow, Database];
function Cards({ groups, path, icon }) {
  return (
    <div className="grid">
      {groups.map(({ id, name, description, questions }, i) => {
        const Icon = icon || symbols[i];
        return (
          <Link
            to={path + "/" + id}
            className={"card color-" + (i % 6)}
            key={id}
          >
            <div className="row">
              <span className="tile">
                <Icon />
              </span>
              <ArrowRight />
            </div>
            <h3>{name}</h3>
            <p>{description}</p>
            <Progress items={questions} compact />
          </Link>
        );
      })}
    </div>
  );
}
export function Tracks({ exam }) {
  return (
    <section className="page">
      <h2>{exam ? "Exam practice" : "Company practice"}</h2>
      <p>
        {exam
          ? "Rehearse these original exercises alongside your batch syllabus. Infosys formats can vary."
          : "Suggested practice routes for each company. These exercises are independent of official interview processes."}
      </p>
      <Cards
        groups={exam ? exams : companies}
        path={exam ? "/exams" : "/companies"}
        icon={exam ? GraduationCap : Building2}
      />
    </section>
  );
}
export function Home() {
  const { done } = useProgress();
  const next = topics.flatMap(practiceOrder).find((q) => !done.includes(q.id));
  const tried = core.some((q) => done.includes(q.id));
  const featured = rounds.find((q) => !done.includes(q.id)) || rounds[0];
  return (
    <>
      <section id="hero">
        <div>
          <div className="tag">
            <b />
            INTERVIEW PRACTICE
          </div>
          <h1>
            Practice <em>room</em>
          </h1>
          <p>
            Choose a topic below. Open a question for the solution and
            follow-up, then mark it studied.
          </p>
          <div className="actions">
            <Link
              className="button primary"
              to={
                "/topics/" +
                (next || core[0]).topic +
                "?open=" +
                (next || core[0]).id
              }
            >
              {!next
                ? "Review questions"
                : tried
                  ? "Continue · " + next.subject
                  : "Start · " + next.subject}
              <ArrowRight />
            </Link>
            <Link
              className="button"
              to={"/scenarios?type=round&open=" + featured.id}
            >
              <Workflow />
              Try a design round
            </Link>
          </div>
        </div>
        <img
          src="./assets/desk.svg"
          alt="A smiling computer beside a coffee mug"
        />
      </section>
      <section id="library">
        <div className="row">
          <h2>Study topics</h2>
          <Progress items={core} />
        </div>
        <Cards groups={topics} path="/topics" />
        <div className="extra">
          <Link to="/resume">
            <Briefcase />
            Résumé & projects
            <ArrowRight />
          </Link>
          <Link to="/templates">
            <CodeXml />
            DSA Java templates
            <ArrowRight />
          </Link>
          <Link to="/learn">
            <BookOpen />
            Read lessons
            <ArrowRight />
          </Link>
        </div>
      </section>
    </>
  );
}
