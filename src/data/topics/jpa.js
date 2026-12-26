export default [
  {
    id: "provider",
    section: "Entities & mappings",
    title: "How are JDBC, JPA, Hibernate and Spring Data JPA related?",
    answer:
      "JDBC lets Java execute SQL. Jakarta Persistence, often called JPA, defines how Java objects map to tables. Hibernate implements that contract. Spring Data JPA generates repository implementations that use it.",
    followUp: "When would you use plain SQL?",
    reply:
      "For a reporting query with several window functions I might prefer explicit SQL and a projection. I would compare the query plan with the ORM version.",
  },
  {
    id: "entity",
    section: "Entities & mappings",
    title: "What makes a Java class a JPA entity?",
    answer:
      "An @Entity maps an object with an identity to persistent data. I mark its identifier with @Id, provide a public or protected no-argument constructor and keep it non-final for portable proxy support.",
    followUp: "Where should I put annotations?",
    reply:
      "Putting @Id on the field normally selects field access. Putting it on the getter selects property access. Be consistent or use @Access explicitly.",
    code: "@Entity\nclass Book {\n  @Id @GeneratedValue Long id;\n  String title;\n  protected Book() {}\n}",
  },
  {
    id: "lifecycle",
    section: "Entities & mappings",
    title: "Walk through the four entity states.",
    answer:
      "A newly constructed book is new. Persisting it makes it managed by the persistence context. Closing or clearing that context detaches it. Removing a managed book schedules deletion.",
    followUp: "What happens if I edit a detached entity?",
    reply:
      "Changes are no longer tracked. Load a managed instance and apply permitted changes, or call em.merge(book) and use the returned object.",
  },
  {
    id: "merge",
    section: "Entities & mappings",
    title:
      "How do em.persist(book), em.merge(book) and books.save(book) differ?",
    answer:
      "With em.persist(book), the new book itself becomes managed. With em.merge(book), JPA copies its state into a managed instance and returns that instance. If book was detached, keep editing the returned object. Spring Data JPA uses its new-entity check to choose between these operations when you call books.save(book).",
    followUp: "Why can a manually assigned ID be tricky?",
    reply:
      "A non-null ID may make a new object appear existing. Check nullable version detection or implement Persistable.isNew() when needed.",
  },
  {
    id: "relation",
    section: "Entities & mappings",
    scenario: true,
    title: "I added a loan to student.loans. Why is student_id still null?",
    answer:
      "In a typical bidirectional one-to-many mapping the Loan side owns the foreign key. The collection with mappedBy mirrors it. I set loan.student and update the collection together.",
    followUp: "How would you stop callers forgetting one side?",
    reply:
      "Expose an addLoan(loan) helper that updates both references and test by flushing, clearing and reloading the loan.",
    code: "void addLoan(Loan loan) {\n  loans.add(loan);\n  loan.setStudent(this);\n}",
  },
  {
    id: "cascade",
    section: "Entities & mappings",
    scenario: true,
    title: "Removing a line from an order leaves a row. Why?",
    answer:
      "Cascade REMOVE propagates deletion of the parent. orphanRemoval can delete a privately owned child when it is removed from the relationship, even if the parent remains.",
    followUp: "Would you cascade remove to shared authors?",
    reply:
      "No. Deleting one book must preserve authors of other books. Remove only the association and model ownership explicitly.",
  },
  {
    id: "joinentity",
    section: "Entities & mappings",
    scenario: true,
    title:
      "A book can have several authors and each has a credit order. How do you map it?",
    answer:
      "I model BookCredit as an entity with references to Book and Author plus position. This gives the relationship its own data and constraints.",
    followUp: "What would you make unique?",
    reply:
      "A book and author pair if an author appears once, plus book and position if each place is exclusive. Enforce these rules in the database.",
  },
  {
    id: "value",
    section: "Entities & mappings",
    title: "When should an address be @Embeddable?",
    answer:
      "If the address belongs to its owner and has no separate identity, embed its columns in the owner table. For a shared address managed independently use an entity and reference it.",
    followUp: "Can billing and shipping both use Address?",
    reply:
      "Yes. Use attribute overrides to map the two copies to distinct column names.",
  },
  {
    id: "fetch",
    section: "Fetching & queries",
    title: "Lazy or eager fetching?",
    answer:
      "Lazy allows loading data on access. Eager requires the data to be available when the entity is returned, but the provider may use extra selects. To-many defaults to lazy and to-one defaults to eager in standard JPA.",
    followUp: "Does LAZY guarantee no query?",
    reply:
      "It is a hint. I check actual SQL, especially for to-one relationships and proxies. Choose the fetch plan per use case.",
  },
  {
    id: "nplus",
    section: "Fetching & queries",
    scenario: true,
    title: "What is the JPA N+1 query problem?",
    answer:
      "One query loads a list of books. Reading the author for each book can trigger another query per book. For ten distinct authors that could be eleven queries.",
    followUp: "How would you investigate it?",
    reply:
      "Inspect SQL logs and count statements. For this screen, fetch the author with a join fetch or select only the fields needed in a projection. Measure again.",
  },
  {
    id: "lazy",
    section: "Fetching & queries",
    scenario: true,
    title: "Why does serializing a book throw LazyInitializationException?",
    answer:
      "The controller touches an unloaded relationship after the Hibernate session closed. I would load the fields needed inside the service transaction and return a response DTO.",
    followUp: "Would you keep the session open throughout rendering?",
    reply:
      "It can hide the error but move extra queries into serialization. A projection or targeted fetch plan makes cost easier to see.",
  },
  {
    id: "jpql",
    section: "Fetching & queries",
    title: "How do JPQL, native SQL and Criteria differ?",
    answer:
      "JPQL targets entities and their properties. Native SQL names database tables and columns. Criteria builds a query from Java objects, useful for optional filters.",
    followUp: "How would you handle a user’s search text?",
    reply:
      "Use bound parameters. For sort fields choose from an allowlist of known properties. A field name cannot be safely treated as an ordinary value parameter.",
    code: "select b from Book b where b.title = :title",
  },
  {
    id: "search",
    section: "Fetching & queries",
    scenario: true,
    title:
      "A book search has six optional filters. Do you write a method for every combination?",
    answer:
      "I would build predicates only for supplied filters with Spring Data Specifications or Criteria. I would page results, choose a stable order and inspect plans for common combinations.",
    followUp: "What if the client only needs titles?",
    reply:
      "Project IDs and titles directly into a DTO. Loading every entity and relationship wastes memory and can add queries.",
  },
  {
    id: "pages",
    section: "Fetching & queries",
    scenario: true,
    title: "Why does a collection fetch join break pagination?",
    answer:
      "One parent can generate several joined rows. Limiting those rows can cut a collection in half, so Hibernate may load all results and page in memory.",
    followUp: "What is a safer plan?",
    reply:
      "Page parent IDs in a deterministic order. Fetch those parents with children using IN, then restore the ID order. Use Slice instead of Page if a total count is unnecessary.",
  },
  {
    id: "cache",
    section: "Fetching & queries",
    title: "What is the first-level cache?",
    answer:
      "The persistence context maintains one managed object per entity identity. Repeated find calls for the same ID normally reuse it. A second-level cache can optionally share entity state across contexts.",
    followUp: "Will an arbitrary JPQL query skip SQL?",
    reply:
      "Usually no. The query may still run to identify matches. Reusing managed instances is different from caching query results.",
  },
  {
    id: "transaction",
    section: "Transactions & performance",
    title: "What does @Transactional do?",
    answer:
      "Spring can wrap a service call in a database transaction. Its changes commit together on success. By default an unchecked exception escaping the method triggers rollback.",
    followUp: "Does that also undo an HTTP request?",
    reply:
      "No. An external API has its own state. A workflow across services needs explicit recovery such as a compensating operation.",
  },
  {
    id: "dirty",
    section: "Transactions & performance",
    title: "How does dirty checking differ from flush and commit?",
    answer:
      "Hibernate detects changes to managed entities. Flush synchronizes pending changes with the database. Commit finalizes the transaction, normally flushing pending changes first.",
    followUp: "Can a flushed change be rolled back?",
    reply:
      "Yes. SQL may run before commit, including before a query with automatic flushing. A rollback can still undo it in a transactional database.",
  },
  {
    id: "selfcall",
    section: "Transactions & performance",
    scenario: true,
    title:
      "Why did @Transactional on a helper fail to start a new transaction?",
    answer:
      "In standard proxy mode a call through this stays inside the object. The transactional interceptor never sees that call. I would put the boundary on an externally called service method or delegate to another bean.",
    followUp: "Can I catch an error and still expect automatic rollback?",
    reply:
      "A swallowed exception may look like success to the interceptor. Propagate the failure or explicitly mark rollback. A persistence exception may already have marked the transaction.",
  },
  {
    id: "propagate",
    section: "Transactions & performance",
    title: "REQUIRED or REQUIRES_NEW for audit records?",
    answer:
      "REQUIRED joins an existing transaction or starts one. REQUIRES_NEW suspends an outer transaction and opens an independent one. Use it only when the audit record should survive outer rollback.",
    followUp: "What could go wrong under load?",
    reply:
      "An outer transaction may hold a connection while waiting for a second one. Size the pool carefully and avoid touching rows locked by the outer transaction.",
  },
  {
    id: "version",
    section: "Transactions & performance",
    scenario: true,
    title: "Two administrators edit the same price. How does @Version help?",
    answer:
      "Hibernate includes the old version in the update condition and advances it on success. If no matching row remains, it detects a stale edit and raises an optimistic locking failure.",
    followUp: "Should every conflict be retried?",
    reply:
      "For a user edit return a conflict and the latest version for review. For a safe automatic retry, start a new transaction and recompute from fresh state.",
    code: "@Version private long version;",
  },
  {
    id: "lock",
    section: "Transactions & performance",
    scenario: true,
    title: "When would you use a pessimistic write lock?",
    answer:
      "For a hot inventory row with expensive conflicts I might lock it while checking and changing stock in one short transaction. Other writers may wait.",
    followUp: "What do you keep outside the lock?",
    reply:
      "Remote calls, user confirmation and slow computation. Take multiple locks in a consistent order, bound waits and measure contention.",
  },
  {
    id: "bulk",
    section: "Transactions & performance",
    scenario: true,
    title:
      "A bulk price update succeeded but the page still shows old prices. Why?",
    answer:
      "Bulk JPQL updates bypass normal managed object tracking. An already loaded product can remain stale in the persistence context. Flush pending edits before the bulk statement and clear or refresh afterwards.",
    followUp: "What about version checks?",
    reply:
      "Bulk updates do not automatically apply normal per-entity optimistic checks. Include a version condition and update where required, or use managed writes.",
  },
  {
    id: "batch",
    section: "Transactions & performance",
    scenario: true,
    title: "A 100,000-row import runs out of memory. What would you change?",
    answer:
      "Stream the input. Process bounded chunks, enable and measure JDBC batching, then call em.flush() followed by em.clear() after each chunk. Separate chunk transactions limit rollback size if partial success is acceptable.",
    followUp: "Why might books.saveAll(batch) still issue individual inserts?",
    reply:
      "It does not guarantee JDBC batching. Check batch settings, generated SQL and ID strategy. Hibernate identity generation often needs the insert immediately to obtain the key.",
  },
];
