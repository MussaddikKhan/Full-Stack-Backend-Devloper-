import { test } from "node:test";
import assert from "node:assert/strict";
import {
  chapters,
  courses,
  lessonFor,
  articleMatches,
} from "../src/features/learn/course.js";
import { core } from "../src/data/catalog.js";
import { checks } from "../src/data/checks.js";
test("All technical questions map to lessons, including every full design round", () => {
  for (const q of core) assert.equal(lessonFor(q.id)?.topic, q.topic, q.id);
  for (const course of courses) {
    assert.ok(course.chapters.length >= 4);
    for (const lesson of course.chapters) {
      assert.ok(lesson.intro);
      assert.ok(lesson.parts.length >= 3, lesson.id);
      assert.ok(lesson.questions.length >= 4, lesson.id);
      assert.equal(new Set(lesson.questions).size, lesson.questions.length);
      for (const q of lesson.questions)
        assert.equal(q?.topic, course.id, lesson.id);
      for (const { heading, text } of lesson.parts) {
        assert.ok(heading && text);
        assert.equal((text.match(/^~~~/gm) || []).length % 2, 0, lesson.id);
      }
    }
  }
});
test("Every chapter has a unique address, a prediction and feedback for each choice", () => {
  assert.equal(new Set(chapters.map((l) => l.id)).size, chapters.length);
  assert.deepEqual(
    new Set(chapters.map((l) => l.id)),
    new Set(Object.keys(checks)),
  );
  for (const { id } of chapters) {
    const [prompt, index, ...options] = checks[id];
    assert.ok(prompt && options[index]);
    assert.equal(options.length, 3);
    assert.equal(new Set(options.map(([label]) => label)).size, options.length);
    for (const [label, reason] of options) assert.ok(label && reason);
  }
});
test("Lesson search can find text within a worked example and respects subject filters", () => {
  assert.ok(
    articleMatches("DOnO visibility", "java").some((l) => l.id === "races"),
  );
  assert.equal(articleMatches("DOnO visibility", "spring").length, 0);
  assert.ok(articleMatches("LoanTest").some((l) => l.id === "workshop"));
});
