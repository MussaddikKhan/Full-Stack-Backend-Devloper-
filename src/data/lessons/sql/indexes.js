export default {
  topic: "sql",
  id: "indexes",
  name: "Indexes & transactions",
  title: "Diagnose a database under load",
  related: [
    "index",
    "composite",
    "plan",
    "cursor",
    "acid",
    "mvcc",
    "isolation",
    "copy",
    "upsert",
    "partialindex",
    "jobs",
    "ledger",
  ],
  drills: [
    {
      id: "indexes-1",
      section: "Indexes & transactions",
      title: "What does an index-only scan require in PostgreSQL?",
      answer:
        "The index must contain the values the query needs and support returning them. Visibility information also matters because the executor may need heap checks.",
      followUp: "Why can an index-only scan still show heap fetches?",
      reply:
        "Recently changed pages may not yet be marked all-visible in the visibility map.",
    },
    {
      id: "indexes-2",
      section: "Indexes & transactions",
      scenario: true,
      title: "Why can adding an index make an import slower?",
      answer:
        "Each inserted row may update more index pages, adding write and memory pressure. Unused indexes still cost maintenance.",
      followUp: "How do you evaluate the trade-off?",
      reply:
        "Compare representative read plans, write throughput and storage before and after. Preserve indexes required for uniqueness or other constraints.",
    },
  ],
  body: `A wallet page needs the latest 20 transfers for one customer. It is fast with 500 rows and slow with five million. Adding indexes to every column could slow writes and still leave this query sorting far too much data.

## Arrange the rows for the question you ask

Think of a large filing cabinet. The wallet owner asks for the newest 20 transfers. A cabinet arranged only by date mixes every customer’s transfers. One arranged only by wallet leaves you sorting that customer’s entire history.

~~~sequence
Find wallet|Wallet 1|Start the index with wallet_id. Entries for this particular wallet are next to one another.
Read newest|Time ↓|Within that wallet, keep the most recent timestamps first. This matches the order requested by the page.
Break ties|ID 2, ID 1|Two practice transfers have the same timestamp. Descending ID gives them a stable order. Stop after enough matching entries.
~~~

The database maintains this additional ordered structure when data changes. That costs storage and write time. For the tiny practice table it may still be cheaper to read all rows. Check what the database actually chose before promising a speed-up.

## Start from the query

~~~sql
SELECT id, created_at FROM transfers
WHERE wallet_id = 1
ORDER BY created_at DESC, id DESC
LIMIT 20;

CREATE INDEX transfer_feed
ON transfers (wallet_id, created_at DESC, id DESC);
~~~

A B-tree index stores ordered keys in a branching structure. Internal pages guide the search toward the relevant leaf pages. With the wallet ID first, the database can find that wallet’s range. Within the range the keys already follow the desired time and ID order. It can often stop after enough visible rows.

An index takes space. New rows and changes to indexed values can require extra writes. A full table scan may be cheaper for a tiny table or a query reading most rows. Do not treat every sequential scan as a bug.

## Read a plan like a detective

Run EXPLAIN first. For a safe read on test data, EXPLAIN (ANALYZE, BUFFERS) executes the query and reports actual work. Compare estimated and actual row counts. If the estimate is tiny but actual rows are huge, investigate stale statistics or skew. Look for sorts, repeated loops, disk reads and filters discarding most rows.

For later pages use a cursor containing the final timestamp and ID. Add a condition comparing that pair with the previous pair using the less-than operator. Under descending order, that means older results. A stable tie-breaker keeps equal timestamps from skipping each other.

## Understand concurrent readers

PostgreSQL uses multiple row versions. An ordinary SELECT sees a snapshot. A writer may create a newer version while another reader still sees an earlier committed one. VACUUM can reclaim obsolete versions once they are no longer needed. Long transactions can delay cleanup.

Under Read Committed two statements in one transaction may see different committed totals. Repeatable Read supplies a stable snapshot for a report. Serializable is appropriate when a business decision must behave as though concurrent transactions ran in some serial order. Handle serialization failures by retrying the entire decision from fresh state when safe.

## Why a fast lookup can still sell twice

An index can locate book 1 quickly. Two buyers could still both read one available copy before either saves a change. Put the condition where the change happens.

~~~sql
UPDATE books
SET copies = copies - 1
WHERE id = 1 AND copies > 0
RETURNING copies;
~~~

Use the fresh PostgreSQL practice data where book 1 has one copy. Run the statement twice. The first call returns a row containing **0**. The second returns **no row**. Both screens might look like zero availability, but only the first caller successfully took a copy.

For a two-session test at PostgreSQL’s default Read Committed isolation, start a transaction in A and issue the update. Before committing it, run the same update in B. B waits for the row. Commit A. B rechecks the latest value and finds that \`copies > 0\` is now false. If A rolled back instead, B could succeed. End both transactions after the test.

Create the actual loan inside the same transaction as the claim. If either write fails, roll back both. For operations touching several rows, acquire them in a consistent order to reduce deadlocks.`,
};
