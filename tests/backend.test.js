import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import {
  chapters,
  lessonFor,
  stage,
  practiceOrder,
} from "../src/features/learn/course.js";
import { topics, scenarios } from "../src/data/catalog.js";
import { companies, exams } from "../src/data/tracks.js";
import { checks } from "../src/data/checks.js";

const backend = chapters.filter((l) => ["spring", "jpa"].includes(l.topic));
test("The five study stages stay consecutive with every original chapter URL available", () => {
  const stops = backend.map(stage).filter((s, i, all) => s !== all[i - 1]);
  assert.deepEqual(stops, [
    "Spring Core",
    "Spring Boot",
    "JPA",
    "Hibernate",
    "Spring Security",
  ]);
  for (const id of [
    "container",
    "http",
    "workshop",
    "reliability",
    "security",
    "mapping",
    "fetching",
    "relations",
    "transactions",
  ])
    assert.ok(backend.find((l) => l.id === id));
  for (const l of backend) {
    assert.ok(l.group && l.lab && checks[l.id], l.id);
    for (const q of l.questions) assert.equal(lessonFor(q.id), l, q.id);
  }
});
test("Every lab command points to a named executable test and every test is used", () => {
  const base = new URL("../labs/library-api/src/test/java/", import.meta.url);
  const methods = new Set();
  for (const file of readdirSync(base, { recursive: true }).filter((f) =>
    f.endsWith("Test.java"),
  )) {
    const source = readFileSync(
      new URL(file.replaceAll("\\", "/"), base),
      "utf8",
    ).replaceAll("\r\n", "\n");
    const suite = source.match(/class (\w+Test)\s*\{/)[1];
    for (const match of source.matchAll(
      /    @Test\n(?:    @[^\n]+\n)*    void (\w+)\(/g,
    ))
      methods.add(suite + "#" + match[1]);
  }
  assert.deepEqual(new Set(backend.map((l) => l.lab)), methods);
});
test("Practice preserves the full bank in lesson order. Mixed tracks resolve the exact answer", () => {
  for (const topic of topics) {
    const rows = practiceOrder(topic);
    assert.deepEqual(new Set(rows), new Set(topic.questions));
    assert.ok(
      rows.every(
        (q, i) =>
          !i || lessonFor(q.id).index >= lessonFor(rows[i - 1].id).index,
      ),
    );
  }
  for (const q of [
    ...scenarios,
    ...companies.flatMap((t) => t.questions),
    ...exams.flatMap((t) => t.questions),
  ]) {
    if (q.topic !== "resume")
      assert.ok(lessonFor(q.id)?.questions.includes(q), q.id);
  }
});
