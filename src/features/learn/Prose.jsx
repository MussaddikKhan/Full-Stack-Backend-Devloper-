import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import Prism from "prismjs";
import "prismjs/components/prism-java";
import "prismjs/components/prism-sql";
import "prismjs/components/prism-bash";
import { useState } from "react";
import { Copy, Check } from "lucide-react";
import { Flow, Race } from "./Diagrams";
function Code({ children }) {
  const lang = children.props.className?.replace("language-", "");
  const text = String(children.props.children ?? "").trimEnd();
  const [status, setStatus] = useState("Copy");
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
  const grammar = Prism.languages[lang];
  return (
    <div className="sample">
      <div className="row">
        <span>{lang || "Example"}</span>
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
    </div>
  );
}
const components = {
  pre: Code,
  table: ({ children }) => (
    <div className="table-scroll">
      <table>{children}</table>
    </div>
  ),
};
export default function Prose({ text }) {
  return (
    <Markdown remarkPlugins={[remarkGfm]} components={components}>
      {text}
    </Markdown>
  );
}
