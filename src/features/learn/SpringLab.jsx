import HighlightedCode from "./HighlightedCode";
import { useState } from "react";
import { Download, Copy, Check } from "lucide-react";

const sources = import.meta.glob("/labs/library-api/src/test/java/**/*.java", {
  query: "?raw",
  eager: true,
  import: "default",
});

// The code below the article is the exact source packaged by build/libraryLab.js.
export default function SpringLab({ test }) {
  const [copied, setCopied] = useState(false);
  const [suite, method] = test.split("#");
  const path = Object.keys(sources).find((p) =>
    p.endsWith("/" + suite + ".java"),
  );
  const source = sources[path].replaceAll("\r\n", "\n");
  const command = 'mvn "-Dtest=' + test + '" test';
  const start = source.indexOf("    void " + method + "(");
  const snippet = source
    .slice(
      source.lastIndexOf("    @Test", start),
      source.indexOf("\n    }", start) + 6,
    )
    .replace(/^    /gm, "");
  async function copy() {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window
        .getSelection()
        ?.selectAllChildren(document.getElementById("lab-command"));
    }
  }
  return (
    <div className="spring-lab">
      <div className="row">
        <h3>Run this example</h3>
        <a
          className="download-lab"
          href="./library-api.zip"
          download="library-api.zip"
        >
          <Download /> Library API lab
        </a>
      </div>
      <p>
        Download once and unzip. Open a terminal beside <code>pom.xml</code>{" "}
        with a full JDK 17 or 21 and Maven 3.9. The first run downloads
        dependencies.
      </p>
      <div className="row lab-command">
        <code id="lab-command">{command}</code>
        <button aria-label="Copy Maven command" onClick={copy}>
          {copied ? <Check /> : <Copy />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <p>
        Read each assertion as an expected result. A passing test ends with{" "}
        <strong>BUILD SUCCESS</strong>. No running server is needed.
      </p>
      <HighlightedCode text={snippet} lang="java" />
      <details>
        <summary>See all of {suite}.java</summary>
        <HighlightedCode text={source} lang="java" />
      </details>
    </div>
  );
}
