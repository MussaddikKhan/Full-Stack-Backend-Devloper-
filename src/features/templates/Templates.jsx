import source from "../../data/Templates.java?raw";
import download from "../../data/Templates.java?url";
import { Download } from "lucide-react";
const entries = source
  .trim()
  .slice(0, -1)
  .split(/^    \/\/ (?=[^\n]+\n    \/\/ )/m)
  .slice(1);
export default function Templates() {
  return (
    <div className="page templates">
      <div className="row">
        <h2>DSA Java templates</h2>
        <a className="button" href={download} download="Templates.java">
          <Download />
          Download Java file
        </a>
      </div>
      <p>
        Java 17 · Use import java.util.*; and place these methods inside your
        class.
      </p>
      {entries.map((entry) => {
        const [name, description, ...lines] = entry.trimEnd().split("\n");
        return (
          <details key={name}>
            <summary>{name}</summary>
            <p>{description.slice(7)}</p>
            <pre>{lines.map((line) => line.slice(4)).join("\n")}</pre>
          </details>
        );
      })}
    </div>
  );
}
