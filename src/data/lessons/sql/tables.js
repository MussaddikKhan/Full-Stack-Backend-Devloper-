export default {
  topic: "sql",
  id: "tables",
  name: "Tables, keys & NULL",
  title: "Read a table before writing SQL",
  related: [
    "keys",
    "normalize",
    "normalforms",
    "delete",
    "null",
    "bindsql",
    "migration",
  ],
  drills: [
    {
      id: "tables-1",
      section: "Tables, keys & NULL",
      title: "Why do we need NOT NULL when there is already a foreign key?",
      answer:
        "An ordinary nullable foreign key can be absent. The foreign key verifies matching values when supplied. NOT NULL makes participation mandatory.",
      followUp: "When is a nullable foreign key reasonable?",
      reply:
        "A top-level employee may have no manager. An optional relationship should reflect a real missing association.",
    },
    {
      id: "tables-2",
      section: "Tables, keys & NULL",
      title: "Can a CHECK constraint alone reject every missing value?",
      answer:
        "No. In PostgreSQL a check permits true or unknown. A simple positive-number check can still allow null.",
      followUp: "What should a required positive amount use?",
      reply:
        "Use both NOT NULL and a positive check. Add an explicit currency and precision rule.",
    },
  ],
  body: `A spreadsheet holds one row per student and a column called borrowed_books containing “7, 17, 41”. A search for 7 now risks matching 17. How do you record the return date of just one loan? The structure of the data makes ordinary questions hard.

## Recreate a return with pencil and paper

Asha borrows copies 7 and 17 on Monday. She returns only 7 on Tuesday. We want Tuesday’s record to tell us both what she still has and what she already returned. Deleting the 7 from a comma-separated string would lose part of that story.

~~~sequence
Member|ID 3|Store Asha’s name once. Use her stable member ID to connect future activity even if she changes her name.
Monday|Two loans|Give loan 101 copy 7 and loan 102 copy 17. Both rows refer to member 3. Each has its own borrowing date.
Tuesday|Close 101|Set the return date on loan 101 only. The missing return date on 102 still tells us that copy 17 is out.
~~~

The loan ID identifies an **event**. A later loan of copy 7 deserves its own row because it can have a different borrower and date. With that decision made, the table definitions below each have a clear job.

## Decide what one row represents

One student has a stable identity. One copy has a barcode. One loan represents the event of lending that copy to that student. Store them separately and connect them by identifiers. Now borrowing a second book creates a second event rather than editing one large piece of text.

~~~sql
CREATE TABLE member (
  id bigint PRIMARY KEY,
  name text NOT NULL
);

CREATE TABLE loan (
  id bigint PRIMARY KEY,
  member_id bigint NOT NULL REFERENCES member(id),
  copy_id bigint NOT NULL,
  borrowed_on date NOT NULL,
  returned_on date,
  CHECK (returned_on IS NULL OR returned_on >= borrowed_on)
);
~~~

This standalone sketch omits the copy table for space. In a complete schema copy_id would reference a real copy. A primary key identifies a row. A foreign key prevents references to missing parents. A check validates a condition on the row. Together they enforce rules even if a second application writes to the same database.

## Understand missing information

An active loan has no returned_on date yet. This absence is represented by NULL. The expression \`returned_on = NULL\` produces unknown. A WHERE condition keeps only rows for which its expression is true. Ask \`returned_on IS NULL\` instead.

~~~sql
SELECT COUNT(*) AS loans,
       COUNT(returned_on) AS returned,
       COUNT(*) - COUNT(returned_on) AS active
FROM loan;
~~~

With three rows and only one return date, the results are 3, 1 and 2. COUNT(column) ignores missing values. \`COALESCE\` supplies a fallback when a display requires one. Replacing all missing amounts with zero can change financial meaning, so define what “missing” means first.

## Fix one spelling mistake once

Asha has 40 loan rows. Her name is misspelled. If each row repeats her current name, correcting 39 rows leaves two spellings for one person. If every loan instead points to member 3, changing the name once in \`member\` corrects every lookup.

This is the reasoning behind **normalization**. A row should describe one thing. Keep a member’s current name with the member, a due date with the loan and an edition’s title with the edition. A legal receipt that intentionally preserves the original spelling is a different fact with a different lifetime.

Now check what our table definitions protect. A loan for an unknown member violates the foreign key. A return before the borrowing date violates the check constraint. But two rows for copy 42 with no return date can still satisfy both rules.

~~~sql
CREATE UNIQUE INDEX one_active_loan_per_copy
ON loan (copy_id)
WHERE returned_on IS NULL;
~~~

This PostgreSQL index includes only loans that are still open. While copy 42 is out, another open loan for 42 is rejected. Recording the first return takes that entry out of the index and allows a future loan. History stays intact.

Run this against the singular \`loan\` table defined in this lesson. The separate practice dataset uses a different schema for its reports.`,
};
