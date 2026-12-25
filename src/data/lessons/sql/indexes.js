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

## Protect the last unit

A fast index alone cannot stop two transactions reading the last available copy. Use a conditional update and check the affected row count. Create the loan in that same transaction. If you lock several rows, visit them in a consistent order to reduce deadlocks.

> Index se data jaldi milta hai. Sahi customer ko last copy milegi ya nahi, woh transaction aur constraint decide karte hain.

Test with two sessions. Let A update a row without committing. Let B attempt a conflicting update, observe the wait, then commit A. Check the final count and decide what B should report. Use test data and release both transactions promptly.`,
};
