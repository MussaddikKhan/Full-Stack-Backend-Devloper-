import test from "node:test";
import assert from "node:assert/strict";
import {
  topics,
  core,
  questions,
  byId,
  rounds,
  scenarios,
  matches,
} from "../src/data/catalog.js";
import { companies, exams } from "../src/data/tracks.js";
import { readProgress, storageKey } from "../src/hooks/storage.js";
import { reading } from "../src/data/references.js";

test("All questions have stable, unique IDs and complete answers", () => {
  assert.equal(questions.length, byId.size);
  assert.equal(questions.length, new Set(questions.map((q) => q.title)).size);
  for (const q of questions) {
    assert.match(q.id, /^[a-z0-9-]+$/);
    const parts = q.brief
      ? ["clarify", "design", "flow", "tradeoff", "test"]
      : ["answer"];
    for (const field of ["section", "title", "followUp", "reply", ...parts])
      assert.ok(q[field]?.trim(), q.id + " " + field);
    assert.ok(reading[q.topic].links.length > 0);
  }
});
test("Six subjects cover fundamentals, applied scenarios and independent design rounds", () => {
  assert.deepEqual(
    topics.map((t) => t.id),
    ["java", "spring", "jpa", "ai", "lld", "sql"],
  );
  for (const t of topics) {
    assert.ok(t.questions.some((q) => !q.scenario));
    assert.ok(t.questions.some((q) => q.scenario && !q.brief));
    assert.ok(rounds.filter((q) => q.topic === t.id).length >= 2);
  }
  assert.deepEqual(new Set(scenarios), new Set(core.filter((q) => q.scenario)));
});
test("Every company and exam track refers to distinct existing questions", () => {
  for (const track of [...companies, ...exams]) {
    assert.equal(new Set(track.questions).size, track.questions.length);
    assert.ok(track.questions.length >= 5);
    assert.ok(
      track.questions.every((q) => questions.includes(q)),
      track.id,
    );
  }
});
test("Search matches multiple keywords across subject, answer, follow-up and code", () => {
  assert.ok(matches(byId.get("transfer-api"), "SPRING idempotency"));
  assert.ok(matches(byId.get("ledger"), "SQL midnight"));
  assert.ok(matches(byId.get("having"), "COUNT(*)"));
  assert.ok(!matches(byId.get("ledger"), "JVM garbage"));
});
test("Existing bookmarks and notes migrate by meaning, skipping retired DSA prompts", () => {
  const old = {
    saved: [0, 14, 19, 32],
    done: [13, 20, 33],
    notes: { 0: "A", 19: "B", 33: "C" },
  };
  assert.deepEqual(
    readProgress({
      getItem: (k) => (k === storageKey ? null : JSON.stringify(old)),
    }),
    {
      saved: ["encapsulation", "normalize", "wallet"],
      done: ["transaction", "library"],
      notes: { encapsulation: "A", library: "C" },
    },
  );
});
test("Current saved state ignores unknown IDs and keeps valid notes", () => {
  const data = {
    done: ["jwt", "jwt", "unknown"],
    saved: ["ai", "policy-bot"],
    notes: { jwt: "Check expiry", unknown: "old" },
  };
  assert.deepEqual(readProgress({ getItem: () => JSON.stringify(data) }), {
    done: ["jwt"],
    saved: ["policy-bot"],
    notes: { jwt: "Check expiry" },
  });
});
