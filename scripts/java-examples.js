import { examples, javaArchive } from "../build/coreJava.js";
import { writeFileSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";

const dir = mkdtempSync(join(tmpdir(), "prepare-java-"));
try {
  const programs = examples();
  const archive = javaArchive();
  for (const { file, code } of programs) {
    writeFileSync(join(dir, file), code + "\n");
  }
  const run = (command, args) =>
    execFileSync(command, args, { cwd: dir, encoding: "utf8", timeout: 30000 })
      .trim()
      .replaceAll("\r\n", "\n");
  // The compact Cloud JDK includes the compiler module but no javac executable or ct.sym.
  const compiler = process.argv.includes("--compact-jdk")
    ? [
        "java",
        "-m",
        "jdk.compiler/com.sun.tools.javac.Main",
        "-source",
        "17",
        "-target",
        "17",
      ]
    : ["javac", "--release", "17"];
  run(compiler[0], [
    ...compiler.slice(1),
    "-encoding",
    "UTF-8",
    ...programs.map((p) => p.file),
  ]);
  for (const { file, name, expected } of programs) {
    const actual = run("java", ["-cp", dir, name]);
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
  mkdirSync("offline", { recursive: true });
  writeFileSync("offline/Core-Java.zip", archive);
  console.log(programs.length, "programs and their outputs verified.");
} finally {
  rmSync(dir, { recursive: true, force: true });
}
