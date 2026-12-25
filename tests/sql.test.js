import { PGlite } from "@electric-sql/pglite";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import assert from "node:assert/strict";
import { byId, questions } from "../src/data/catalog.js";

test("PostgreSQL examples produce the expected results on the downloadable dataset", async (t) => {
  const db = new PGlite();
  t.after(() => db.close());
  await db.exec(
    await readFile(new URL("../public/practice.sql", import.meta.url), "utf8"),
  );
  const checked = new Set();
  async function run(id, ...args) {
    checked.add(id);
    let n = 0;
    const sql = byId.get(id).code.replace(/:\w+|\?/g, () => "$" + ++n);
    return db.query(sql, args);
  }
  const rows = async (...args) => (await run(...args)).rows;
  assert.equal((await rows("left")).find((r) => r.id === 2).loans, 0);
  assert.equal((await rows("leftfilter")).find((r) => r.id === 8).paid, 0);
  assert.deepEqual(await rows("having"), [{ customer_id: 7, paid: 3 }]);
  assert.equal((await rows("second"))[0].max, 90);
  assert.deepEqual((await rows("rank")).map((r) => r.id).sort(), [1, 2, 3]);
  assert.deepEqual((await rows("latest")).map((r) => r.id).sort(), [2, 3]);
  assert.equal((await rows("balance")).find((r) => r.id === 2).balance, 80);
  assert.deepEqual(await rows("exists"), [{ id: 2 }]);
  assert.deepEqual(await rows("duplicates"), [
    { address: "abc@example.org", count: 2 },
  ]);
  assert.deepEqual(await rows("fanout"), [{ order_id: 1, total: 200, qty: 3 }]);
  assert.ok((await rows("plan")).length);
  assert.deepEqual(
    (await rows("cursor", 1, "2026-01-02", 2)).map((r) => r.id),
    [1],
  );
  assert.equal((await run("copy", 1)).affectedRows, 1);
  assert.equal((await run("copy", 1)).affectedRows, 0);
  assert.equal((await rows("upsert", "demo", "payment-1")).length, 1);
  assert.equal((await rows("upsert", "demo", "payment-1")).length, 0);
  assert.deepEqual(
    (await rows("dates")).map((r) => r.sales),
    [300, 0, 400, 0, 0, 0, 0],
  );
  assert.deepEqual(
    (await rows("lag")).map((r) => r.delta),
    [null, -300, 400],
  );
  await run("partialindex");
  assert.equal((await rows("jobs")).length, 2);
  assert.equal((await rows("jobs")).length, 0);
  assert.equal(
    (await rows("selfjoin")).find((r) => r.employee === "Joe").manager,
    "Sara",
  );
  assert.equal((await rows("bindsql", "O'Neil"))[0].id, 1);
  assert.deepEqual(
    checked,
    new Set(
      questions.filter((q) => q.topic === "sql" && q.code).map((q) => q.id),
    ),
  );
});
