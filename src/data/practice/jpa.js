export default [
  {
    id: "finder",
    section: "Repository decisions",
    scenario: true,
    title:
      "When do you choose books.findById(id) instead of books.getReferenceById(id)?",
    answer:
      "I use books.findById(id) when I need to check if the book exists. I get an Optional that can be empty. If I already know the book exists and only need a relationship for a new loan, books.getReferenceById(id) can give me a reference without reading every column first.",
    followUp: "Does getting a reference validate that the row exists?",
    reply:
      "No. A missing row may fail when the proxy is initialized or when a foreign key is checked. Use an explicit lookup if the caller needs a clear not-found response.",
  },
  {
    id: "derived",
    section: "Repository decisions",
    scenario: true,
    title: "How do you return a student’s three latest loans?",
    answer:
      "Spring Data can derive a query from a method name. Use a limit and a deterministic order. If the name becomes hard to parse, write a JPQL query with a pageable argument.",
    followUp: "What does the underscore do here?",
    reply:
      "It explicitly traverses Loan.student.id, distinguishing the relationship from a possible studentId scalar property.",
    code: "interface Loans extends JpaRepository<Loan, Long> {\n  List<Loan> findTop3ByStudent_IdOrderByBorrowedAtDescIdDesc(long studentId);\n}",
  },
  {
    id: "graph",
    section: "Repository decisions",
    scenario: true,
    title:
      "A detail screen needs authors but a list screen does not. What would you do?",
    answer:
      "Keep the mapping lazy and use an entity graph for the detail lookup. This expresses which associations the use case needs without burdening every reader.",
    followUp: "Does an entity graph guarantee one SQL statement?",
    reply:
      "No. It defines a fetch plan. Inspect the provider’s SQL and statement count. For a read-only list a DTO query can be smaller.",
    code: '@EntityGraph(attributePaths = "authors")\nOptional<Book> findByIsbn(String isbn);',
  },
  {
    id: "inheritance",
    section: "Repository decisions",
    scenario: true,
    title: "How would you persist different payment types?",
    answer:
      "SINGLE_TABLE stores the hierarchy together with a discriminator. JOINED puts shared columns in a parent table and specialized fields in child tables. TABLE_PER_CLASS duplicates common columns in concrete tables.",
    followUp: "Which would you choose for frequent mixed payment searches?",
    reply:
      "If subtype fields are few I would consider a single table for straightforward reads. Many subtype-specific constraints may justify joined tables. Compare real query plans.",
  },
  {
    id: "enum",
    section: "Repository decisions",
    scenario: true,
    title: "A new enum constant changes the meaning of old database rows. Why?",
    answer:
      "If enum ordinals are stored, adding a value in the middle changes subsequent positions. Store explicit stable codes or use EnumType.STRING with controlled name migrations.",
    followUp: "Can you just change the annotation on existing rows?",
    reply:
      "No. Migrate existing numeric values using the original mapping and coordinate readers during rollout. Verify every historic code before switching.",
    code: "@Enumerated(EnumType.STRING)\nprivate LoanStatus status;",
  },
  {
    id: "readonly",
    section: "Repository decisions",
    scenario: true,
    title: "Can @Transactional(readOnly = true) prevent all writes?",
    answer:
      "It signals read intent and may change Hibernate flush behavior or enable database optimizations. Enforcement depends on the transaction manager and database. I would not rely on it to protect restricted data.",
    followUp: "How would you enforce a read-only reporting service?",
    reply:
      "Give its database role read-only grants and separate reporting credentials. Test that writes fail at the database boundary.",
  },
];
