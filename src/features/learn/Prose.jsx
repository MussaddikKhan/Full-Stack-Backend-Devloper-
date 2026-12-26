import PaymentRetry from "./figures/PaymentRetry";
import Terms, { InlineCode } from "./Terms";
import { Unpack, Sequence } from "./figures/Walkthrough";
import SeatClaim from "./figures/SeatClaim";
import Counter from "./figures/Counter";
import Waiting from "./figures/Waiting";
import "../../styles/figures.css";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import Prism from "prismjs";
import "prismjs/components/prism-java";
import "prismjs/components/prism-sql";
import "prismjs/components/prism-bash";
import { useState, createContext, useContext } from "react";
import { javaRuntime } from "../../data/javaRuntime";
import ParserTrace from "./ParserTrace";
import Slots from "./Slots";
import { Copy, Download, Check } from "lucide-react";
import { Flow, Race } from "./Diagrams";
const Lesson = createContext({});
function Code({ children }) {
  const lesson = useContext(Lesson);
  const lang = children.props.className?.replace("language-", "");
  const text = String(children.props.children ?? "").trimEnd();
  const [status, setStatus] = useState("Copy");
  if (lang === "unpack") return <Unpack text={text} />;
  if (lang === "sequence") return <Sequence text={text} />;
  if (lang === "retry") return <PaymentRetry />;
  if (lang === "booking") return <SeatClaim />;
  if (lang === "counter") return <Counter />;
  if (lang === "waiting") return <Waiting thread={text === "thread"} />;
  if (lang === "parser") return <ParserTrace />;
  if (lang === "slots") return <Slots />;
  const file =
    lang === "java" &&
    text.includes("static void main(") &&
    text.match(/^(?:public )?class (\w+) /m)?.[1];
  if (lang === "flow") return <Flow text={text} />;
  if (lang === "race") return <Race />;
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("Copied");
    } catch {
      setStatus("Select text to copy");
    }
    setTimeout(() => setStatus("Copy"), 1900);
  }
  const grammar = Prism.languages[lang === "java-files" ? "java" : lang];
  const runtime = file && javaRuntime(lesson, file + ".java");
  return (
    <div
      className={
        "sample " + (lang === "output" ? "output" : file ? "program" : "")
      }
    >
      <div className="row">
        <span>
          {file
            ? file + ".java"
            : lang === "output"
              ? "Expected output"
              : lang || "Example"}
        </span>
        {file && (
          <a
            download={file + ".java"}
            href={
              "data:text/plain;charset=utf-8," + encodeURIComponent(text + "\n")
            }
          >
            <Download />
            Download
          </a>
        )}
        <button onClick={copy}>
          {status === "Copied" ? <Check /> : <Copy />}
          {status}
        </button>
      </div>
      <pre>
        {grammar ? (
          <code
            dangerouslySetInnerHTML={{
              __html: Prism.highlight(text, grammar, lang),
            }}
          />
        ) : (
          <code>{text}</code>
        )}
      </pre>
      {file && (
        <div className="run-line">
          Run in the download folder · JDK {runtime.jdk}+
          {runtime.driver &&
            " · Place " + runtime.driver + " beside the source file"}
          <br />
          <strong>{runtime.command}</strong>
        </div>
      )}
    </div>
  );
}
const components = {
  p: ({ children }) => (
    <p>
      <Terms>{children}</Terms>
    </p>
  ),
  li: ({ children }) => (
    <li>
      <Terms>{children}</Terms>
    </li>
  ),
  td: ({ children }) => (
    <td>
      <Terms>{children}</Terms>
    </td>
  ),
  strong: ({ children }) => (
    <strong>
      <Terms>{children}</Terms>
    </strong>
  ),
  code: InlineCode,
  pre: Code,
  table: ({ children }) => (
    <div className="table-scroll">
      <table>{children}</table>
    </div>
  ),
};
export default function Prose({ text, lesson = {} }) {
  return (
    <Lesson.Provider value={lesson}>
      <Markdown remarkPlugins={[remarkGfm]} components={components}>
        {text}
      </Markdown>
    </Lesson.Provider>
  );
}
