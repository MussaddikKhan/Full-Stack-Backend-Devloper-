export default [
  {
    id: "ledger",
    title: "Design a daily reconciliation report for the wallet.",
    brief:
      "The dashboard balance differs from the payment provider’s closing file. Operations needs to locate every mismatch.",
    clarify:
      "Which time zone, currency and settlement status define a day? I’ll use one UTC settlement day, compare settled entries per currency and track later corrections separately.",
    design:
      "Keep immutable LedgerEntry(providerRef, currency, amount, settledAt) rows and import provider rows into a versioned staging table. Enforce unique source file and row identity. Store each reconciliation run with its cutoff and source file.",
    flow: "Filter both sources to the same half-open time interval. Aggregate amounts and row counts per reference and currency first. FULL OUTER JOIN the summaries to preserve missing rows on either side. Flag absent keys, amount differences and unexpected counts. Reconcile totals per currency too.",
    tradeoff:
      "Comparing only totals hides offsetting mistakes. A detailed join costs more but points to an exact reference. Index the time filter and profile the plan. Keep completed results for audit.",
    test: "Insert a missing local entry, one duplicate provider line, a mismatched amount and a transaction exactly at midnight. Rerunning the same snapshot must produce the same exceptions.",
    followUp: "What if a reversal arrives tomorrow?",
    reply:
      "Record a compensating entry and associate it with the original reference. Produce a new run or adjustment report without editing the historical file.",
  },
  {
    id: "migration",
    title: "Replace comma-separated mappings while the API stays online.",
    brief:
      "Legacy books store author IDs as text. We need searchable relationships in PostgreSQL without losing edits during migration.",
    clarify:
      "Are IDs unique? Does order matter? I’ll preserve order and quarantine invalid references. The old column remains authoritative until verification.",
    design:
      "Add book_author(book_id, author_id, position) with foreign keys, a primary key on the pair and an index on author_id. Add a migration checkpoint and an error table keyed by book ID.",
    flow: "Deploy writers that update both forms in one transaction. After old writers drain, backfill small batches. Lock each current book row before reading its latest list and replacing its mappings. Validate the parsed IDs, log invalid input and compare ordered reads. Switch reads behind a feature flag after resolving differences.",
    tradeoff:
      "Dual writes cost extra work but allow rollback. Keep the old field current through the rollback window. Stop old writes and remove the column only after all readers have migrated.",
    test: "Run the same batch twice, edit a book during backfill, and test blanks, duplicates and nonexistent authors. Compare both representations per book. Row counts alone can hide swapped relationships.",
    followUp: "How would you explain this in your internship interview?",
    reply:
      "The résumé confirms a normalized mapping and updated Hibernate queries. Describe this rollout as a proposed plan unless you personally used these steps.",
  },
];
