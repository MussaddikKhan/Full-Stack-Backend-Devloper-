import { examples, javaArchive } from "../build/coreJava.js";
import { h2File, h2Url } from "../src/data/javaRuntime.js";
import {
  writeFileSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  existsSync,
} from "node:fs";
import { tmpdir, homedir } from "node:os";
import { join, delimiter, resolve } from "node:path";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";

const compact = process.argv.includes("--compact-jdk");
const full = process.argv.includes("--all");
const compiler = compact
  ? ["java", "-m", "jdk.compiler/com.sun.tools.javac.Main"]
  : ["javac"];
const h2 = process.env.H2_JAR
  ? resolve(process.env.H2_JAR)
  : [
      resolve(h2File),
      join(homedir(), ".m2/repository/com/h2database/h2/2.3.232", h2File),
    ].find((path) => existsSync(path));
const dir = mkdtempSync(join(tmpdir(), "prepare-java-"));
const run = (command, args) =>
  execFileSync(command, args, { cwd: dir, encoding: "utf8", timeout: 30000 })
    .trim()
    .replaceAll("\r\n", "\n");
try {
  const version = run(compiler[0], [...compiler.slice(1), "-version"]);
  const release = Number(version.match(/javac (\d+)/)?.[1]);
  assert.ok(release >= 17, "Use JDK 17 or newer to check these programs.");
  const programs = examples();
  const available = programs.filter(({ file, jdk, driver }) => {
    if (jdk > release) console.warn("Skipped", file, "requires JDK", jdk);
    else if (driver && (!h2 || !existsSync(h2)))
      console.warn("Skipped", file, "set H2_JAR to the local path of", h2Url);
    else return true;
    return false;
  });
  if (full)
    assert.equal(
      available.length,
      programs.length,
      "Install missing prerequisites for --all",
    );
  for (const { file, code } of available) {
    writeFileSync(join(dir, file), code + "\n");
  }
  // Compile by target and class path so a standard Java lesson cannot accidentally rely on H2.
  for (const group of Object.values(
    Object.groupBy(available, (p) => p.jdk + "/" + p.driver),
  )) {
    const { jdk, driver } = group[0];
    const classpath = driver ? [dir, h2].join(delimiter) : dir;
    const level = String(jdk);
    // Compact cloud runtimes may have a compiler module but no javac executable or ct.sym.
    run(compiler[0], [
      ...compiler.slice(1),
      ...(compact
        ? ["-source", level, "-target", level]
        : ["--release", level]),
      "-encoding",
      "UTF-8",
      "-cp",
      classpath,
      ...group.map((p) => p.file),
    ]);
    for (const { file, name, expected } of group) {
      const actual = run("java", ["-cp", classpath, name]);
      if (name === "FirstThread") {
        const lines = actual.split("\n");
        assert.equal(lines.shift(), "Accepted");
        assert.equal(lines.pop(), "Closing");
        assert.deepEqual(lines.sort(), [
          "Receipt on printer",
          "Serving next student",
        ]);
      } else {
        assert.equal(actual, expected, file);
      }
      console.log("Passed", file);
    }
  }
  mkdirSync("offline", { recursive: true });
  writeFileSync("offline/Core-Java.zip", javaArchive());
  console.log(
    available.length,
    "of",
    programs.length,
    "programs and their outputs verified.",
  );
} finally {
  rmSync(dir, { recursive: true, force: true });
}
