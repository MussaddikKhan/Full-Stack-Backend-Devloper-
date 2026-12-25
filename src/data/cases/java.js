export default [
  {
    id: "price-service",
    title: "Design a price comparison service with a 600 ms deadline.",
    brief:
      "A product page asks six sellers for prices. Two sellers are sometimes slow. A user should still see the offers that arrived in time.",
    clarify:
      "Do we need every seller or is a partial result acceptable? Are offers in the same currency? I’ll assume one currency, partial results and a deadline measured from request arrival.",
    design:
      "GET /offers?sku=42 returns offers, missing sellers and a timestamp. Each SellerClient returns an immutable Quote(sellerId, amount, currency, validUntil). OfferService owns the deadline and combines results. It never shares a mutable list across requests.",
    flow: "Reserve 100 ms for validation and rendering. Submit independent lookups to bounded workers. Collect completions until the common 500 ms budget expires. Discard invalid or expired offers and sort by amount then seller ID. If every lookup fails, return a clear unavailable response.",
    tradeoff:
      "Per-seller limits keep a slow seller from consuming every worker. A deadline per call alone can exceed the overall budget if tasks queue. Set transport timeouts and cancel leftover work where supported.",
    test: "Use controlled fake sellers. Four return quickly, one times out and one returns the wrong currency. Expect four sorted offers, two missing sellers and no leaked tasks after repeated requests.",
    followUp: "What would change on Java 21?",
    reply:
      "Virtual threads could simplify blocking calls. I would keep seller limits and deadlines because the downstream systems still have finite capacity.",
  },
  {
    id: "import",
    title: "Design a CSV importer that can resume after a crash.",
    brief:
      "A supplier uploads two million books. The JVM has limited memory. The same file may be submitted twice.",
    clarify:
      "Do valid rows survive a bad row? I’ll assume yes, the uploaded file is immutable and each book has a unique supplier code.",
    design:
      "POST /imports accepts a file reference and request key. Return 202 with a job ID. Store ImportJob(fileVersion, nextRecord, state) and a bounded error report. Reader, RowValidator and BookWriter have separate responsibilities.",
    flow: "Stream records through a CSV parser so quoted newlines work. Validate a bounded batch. Upsert valid rows by supplier and code, record invalid row numbers and advance the checkpoint in the same database transaction. Release the batch before reading more.",
    tradeoff:
      "Chunk commits limit memory and rollback cost but allow partial visibility. For all-or-nothing publication I would stage rows and switch the visible catalog version only after validation.",
    test: "Crash just before and just after a batch commit. Resume from the durable record number. Verify no duplicated books, stable error counts and a flat live heap as file size grows.",
    followUp: "What stops two workers running the same job?",
    reply:
      "Claim the job with a conditional update and a time-limited lease. Include the claim version when committing each batch so an expired worker cannot advance it.",
  },
];
