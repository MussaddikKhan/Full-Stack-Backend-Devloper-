import { test } from "node:test";
import assert from "node:assert/strict";
import { glossary, tokens } from "../src/data/glossary/index.js";
import { chapters } from "../src/features/learn/course.js";

test("The walkthroughs use real, ordered code spans and complete diagram steps", () => {
  for (const { id, topic, body, parts } of chapters) {
    const diagrams = [
      ...body.matchAll(/^~~~(unpack|sequence)\n([\s\S]*?)\n~~~$/gm),
    ];
    assert.ok(diagrams.length, id);
    if (topic === "java")
      assert.ok(
        diagrams.some(([, type]) => type === "unpack"),
        id,
      );
    assert.equal(new Set(parts.map((p) => p.heading)).size, parts.length, id);
    for (const [, type, example] of diagrams) {
      const rows = example.split("\n");
      let rest = type === "unpack" ? rows.shift() : null;
      assert.equal(rows.length, 3, id);
      for (const row of rows) {
        const fields = row.split("|");
        assert.equal(fields.length, 3, id);
        assert.ok(
          fields.every((f) => f.trim()),
          id,
        );
        if (type === "unpack") {
          const [token] = fields;
          const index = rest.indexOf(token);
          assert.ok(index >= 0, id + " missing " + token);
          rest = rest.slice(index + token.length);
        }
      }
    }
  }
});
test("Class, interface and method explanations remain distinct and preserve the sentence", () => {
  const sentence =
    "A Thread can call worker.join(). Compare future.join() and future.get() on a CompletableFuture.";
  const parts = tokens(sentence);
  assert.equal(parts.map((p) => p.value ?? p).join(""), sentence);
  assert.deepEqual(
    parts.filter((p) => p.entry).map((p) => p.value),
    [
      "Thread",
      "worker.join()",
      "future.join()",
      "future.get()",
      "CompletableFuture",
    ],
  );
  assert.notEqual(
    glossary.get("worker.join()").meaning,
    glossary.get("future.join()").meaning,
  );
  assert.equal(glossary.get("AtomicInteger").kind, "Java class");
  assert.equal(glossary.get("List").kind, "Java interface");
  assert.equal(glossary.get("seats.compareAndSet(1, 0)").kind, "Method");
  assert.deepEqual(tokens("Do I get the same IDs after a join?"), [
    "Do I get the same IDs after a join?",
  ]);
  for (const [key, entry] of glossary) {
    assert.ok(entry.kind && entry.meaning, key);
    assert.equal(tokens(key)[0].entry, entry, key);
  }
});

test("Method explanations distinguish a thread, a fork/join task and a future", () => {
  const entries = ["worker.join()", "left.join()", "future.join()"].map((key) =>
    glossary.get(key),
  );
  assert.ok(entries.every((entry) => entry.kind === "Method"));
  assert.match(entries[0].meaning, /Thread/);
  assert.match(entries[1].meaning, /ForkJoinTask/);
  assert.match(entries[2].meaning, /CompletableFuture/);
  assert.equal(glossary.get("Spliterator").kind, "Java interface");
  assert.equal(glossary.get("ScopedValue").kind, "Java class");
});
