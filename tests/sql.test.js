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

test("The reader's worked queries give the row counts and balances in the text", async (t) => {
  const { chapters } = await import("../src/features/learn/course.js");
  const db = new PGlite();
  t.after(() => db.close());
  await db.exec(
    await readFile(new URL("../public/practice.sql", import.meta.url), "utf8"),
  );
  const queries = (id) =>
    [
      ...chapters
        .find((l) => l.id === id)
        .body.matchAll(/^~~~sql\n([\s\S]*?)\n~~~$/gm),
    ].map((match) => match[1]);
  const lastQuery = async (id) => (await db.query(queries(id).at(-1))).rows;
  assert.deepEqual(await lastQuery("joins"), [
    { order_id: 1, total: 200, qty: 3 },
  ]);
  assert.deepEqual(
    (await lastQuery("reports")).map((r) => r.balance),
    [100, 80],
  );
  assert.deepEqual(await lastQuery("indexes"), [{ copies: 0 }]);
  assert.deepEqual(await lastQuery("indexes"), []);
  const [schema, counts, index] = queries("tables");
  await db.exec(schema);
  await db.exec(index);
  await db.exec(
    "INSERT INTO member VALUES (3,'Asha'); INSERT INTO loan VALUES(101,3,42,'2026-01-01',NULL);",
  );
  await assert.rejects(
    db.query("INSERT INTO loan VALUES(102,3,42,'2026-01-02',NULL)"),
    { code: "23505" },
  );
  await db.exec(
    "UPDATE loan SET returned_on='2026-01-02' WHERE id=101; INSERT INTO loan VALUES(102,3,42,'2026-01-03',NULL),(103,3,43,'2026-01-03',NULL);",
  );
  assert.deepEqual((await db.query(counts)).rows, [
    { loans: 3, returned: 1, active: 2 },
  ]);
});
