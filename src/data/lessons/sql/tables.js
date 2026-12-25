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

## Why normalize?

Suppose each loan row repeats a member’s current name. Correcting a spelling mistake now requires editing many rows. Keeping that name in member gives the current fact a single home. If a historical receipt must retain an old legal name, storing a deliberate snapshot represents a different business fact.

A useful first pass is to remove repeating groups, move facts depending on only part of a composite key to the appropriate parent, and avoid storing facts about another non-key field as though they were facts about this row.

> Pehle bolo ek row kis cheez ki hai. Uske baad hi decide karo ki kaunsa column yahan belong karta hai.

**Practice.** Insert an invalid member ID and watch the foreign key reject it. Then insert two open loans for one copy. The current schema allows that mistake. A PostgreSQL unique partial index on copy_id for rows with no return date can express the missing rule.`,
};
