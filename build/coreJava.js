import { javaRuntime, h2File, h2Url } from "../src/data/javaRuntime.js";
import { javaRoadmap } from "../src/data/lessons/java/roadmap.js";
import { zipSync, strToU8 } from "fflate";

export function examples() {
  return javaRoadmap.map((lesson) => {
    const { id, name: title, group, branch, body } = lesson;
    const matches = [
      ...body.matchAll(
        /^~~~java\n([\s\S]*?)\n~~~(?:\s*~~~output\n([\s\S]*?)\n~~~)?/gm,
      ),
    ];
    const mains = matches.filter(([, code]) =>
      code.includes("static void main("),
    );
    if (mains.length !== 1)
      throw new Error("Expected one runnable example for " + id);
    const [, code, expected] = mains[0];
    const name = code.match(/^(?:public )?class (\w+) /m)[1];
    return {
      id,
      title,
      section: [group, branch].filter(Boolean).join(" / "),
      file: name + ".java",
      ...javaRuntime(lesson, name + ".java"),
      name,
      code,
      expected,
    };
  });
}

export function javaArchive() {
  const files = {};
  const guide = [
    "# Core Java examples",
    "",
    "Open a terminal in this folder. Check `java --version` against each example before running it. Save source files as UTF-8.",
    "",
    "For the two H2 database examples, download [" +
      h2File +
      "](" +
      h2Url +
      ") into this folder once. The database runs locally.",
    "",
  ];
  for (const [
    index,
    { file, code, section, title, expected, command, jdk, driver },
  ] of examples().entries()) {
    if (files[file]) throw new Error("Duplicate program " + file);
    files[file] = strToU8(code + "\n");
    guide.push(
      "## " + (index + 1) + ". " + section + " / " + title,
      "",
      "JDK " + jdk + "+" + (driver ? " with " + driver : ""),
      "",
      "`" + command + "`",
      "",
      "Expected output",
      "",
      "~~~text",
      expected ??
        "Accepted first, then Receipt on printer and Serving next student in either order, then Closing.",
      "~~~",
      "",
    );
  }
  files["README.md"] = strToU8(guide.join("\n"));
  return zipSync(files, { mtime: new Date(2024, 0, 1) });
}

export default function coreJava() {
  return {
    name: "core-java-examples",
    configureServer(server) {
      server.middlewares.use("/core-java.zip", (_, response) => {
        response.setHeader("Content-Type", "application/zip");
        response.end(javaArchive());
      });
    },
    generateBundle() {
      this.emitFile({
        type: "asset",
        fileName: "core-java.zip",
        source: javaArchive(),
      });
    },
  };
}
