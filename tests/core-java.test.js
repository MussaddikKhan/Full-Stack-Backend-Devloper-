import { test } from "node:test";
import assert from "node:assert/strict";
import { unzipSync, strFromU8 } from "fflate";
import { examples, javaArchive } from "../build/coreJava.js";
import { courses, lessonFor } from "../src/features/learn/course.js";
import { topics } from "../src/data/catalog.js";

const java = courses.find((c) => c.id === "java");
test("The Java reading order matches the nested syllabus and covers all saved question links", () => {
  const ordered = new Map();
  for (const l of java.chapters) {
    assert.ok(l.group);
    const key = [l.group, l.branch].join("/");
    if (!ordered.has(key)) ordered.set(key, []);
    ordered.get(key).push(l);
    for (const q of l.questions) assert.ok(q?.answer || q?.brief);
  }
  assert.deepEqual([...ordered.values()].flat(), java.chapters);
  assert.ok(ordered.get("Collections/List").some((l) => l.id === "arraylist"));
  assert.ok(ordered.get("Collections/Map").some((l) => l.id === "hashing"));
  for (const q of topics.find((t) => t.id === "java").questions) {
    assert.ok(lessonFor(q.id).questions.some((item) => item.id === q.id));
  }
});
test("All Java chapters include the exact program downloaded with the course", () => {
  const bundle = unzipSync(javaArchive());
  const programs = examples();
  assert.equal(programs.length, java.chapters.length);
  assert.equal(Object.keys(bundle).length, programs.length + 1);
  for (const { id, file, code, expected, command } of programs) {
    assert.equal(strFromU8(bundle[file]), code + "\n", id);
    assert.ok(strFromU8(bundle["README.md"]).includes(command));
    assert.ok(expected || id === "threads", id);
  }
});

test("Downloaded examples use the right JDK and JDBC driver for each lesson", () => {
  const programs = examples();
  const guide = strFromU8(unzipSync(javaArchive())["README.md"]);
  const special = programs.filter((p) => p.driver || p.jdk !== 17);
  assert.deepEqual(
    special.map((p) => [p.id, p.jdk, p.command]),
    [
      ["batch", 17, "java --class-path h2-2.3.232.jar OrderBatch.java"],
      ["pooling", 17, "java --class-path h2-2.3.232.jar PoolReturn.java"],
      ["java25", 25, "java RequestContext.java"],
    ],
  );
  assert.match(guide, /JDK 25\+\s+`java RequestContext.java`/);
  for (const chapter of java.chapters.filter((l) => l.driver)) {
    const url = chapter.body.match(/https:\/\/repo.maven.apache.org\/[^)]+/)[0];
    assert.ok(guide.includes(url));
  }
});
