export default [
  {
    id: "loan-service",
    title: "Design checkout for the library’s last available copy.",
    brief:
      "Two students press Borrow on different servers. Both saw one copy in Redis.",
    clarify:
      "Are we tracking a specific barcode? Can one member hold several loans? I’ll track one physical copy and assume membership is valid.",
    design:
      "POST /loans takes copyId and a request ID. BookCopy has an ID, status and @Version. Loan stores copy, member, borrowedAt and returnedAt. In PostgreSQL a unique partial index on copy_id where returned_at IS NULL protects active loans.",
    flow: "A transactional service loads the copy from the database, checks AVAILABLE, sets ON_LOAN and creates the loan. A conflicting version or active-loan constraint rolls back the loser. Map that known conflict outside the failed transaction to 409. Invalidate the cache after commit.",
    tradeoff:
      "Optimistic locking works well for occasional contention. For a very hot title I would measure a conditional update or short pessimistic lock. Redis is a hint for browsing, never the authority for checkout.",
    test: "Use two independent transactions on the real database. Synchronize both reads before either writes. Assert one active loan and one winner. Then force loan insertion to fail and confirm the copy remains available.",
    followUp:
      "What if the successful borrower retries after losing the response?",
    reply:
      "Use a unique request ID scoped to the borrower and return the existing loan on a matching replay. Check the original payload before treating it as the same request.",
  },
  {
    id: "catalog-api",
    title: "Design a paged catalog that avoids hundreds of SQL calls.",
    brief:
      "A page shows 25 books, each with all its authors and a count of available copies. The current endpoint runs 76 statements.",
    clarify:
      "Does the client need an exact total? I’ll assume only a next cursor. Counts are for browsing and are rechecked on checkout.",
    design:
      "GET /books?after=... returns BookSummary(id, title, authors, available) plus nextCursor. Keep persistence entities inside the transaction. Use a read service and focused projection queries.",
    flow: "Fetch 26 IDs and titles after the last ordered title and ID. Keep 25 and use the extra row to decide if more exist. Fetch author pairs and grouped available counts for those 25 IDs in two separate queries. Assemble by ID in page order, filling missing counts with zero.",
    tradeoff:
      "Three bounded queries avoid an authors-by-copies product. If the page must reflect one snapshot, use a short repeatable-read transaction. Add indexes matching the sort and the copy lookup.",
    test: "Seed a book with three authors and four copies plus one with none. Verify correct counts, no repeated book at a cursor boundary and stable query count as the page fills.",
    followUp: "Why not mark every relationship EAGER?",
    reply:
      "It forces unrelated endpoints to load more data and still allows extra selects. This screen needs a deliberate query plan.",
  },
  {
    id: "summary-page",
    title:
      "Design a dashboard showing active loans and unpaid fines without multiplying totals.",
    brief:
      "A member has two open loans and three fines. Joining both collections produces six rows and a total that is too high.",
    clarify:
      "Do fines belong to the member or a specific loan? Here they belong to the member. The page needs counts and sums, not full loan records.",
    design:
      "Page member IDs in stable order. Fetch the open loan count grouped by member and the unpaid fine sum grouped by member in separate queries. Return a summary DTO with member ID, count and money in minor units.",
    flow: "Use the page IDs as bound inputs to each grouped query. Build two lookup maps, then assemble summaries in the original member order. Missing groups become zero where the domain allows it.",
    tradeoff:
      "Three small queries avoid a large join. Another option is database-side pre-aggregation. If values must describe one exact point in time, use an appropriate consistent snapshot.",
    test: "Seed two loans and fines of 10, 10 and 20. Assert a count of 2 and total of 40, alongside a member with no loans or fines. Verify statement count does not grow per member.",
    followUp: "Would SUM(DISTINCT amount) fix the money total?",
    reply:
      "No. Two genuine fines can have the same amount. Distinct amounts would discard a real charge. Aggregate at the fine or member level before combining results.",
  },
];
